import mammoth from "mammoth";
import { BY_EXTENSION, MAX_PAGES, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, OCR_TIMEOUT_MS, type Kind, type UploadPayload } from "./formats";

/**
 * Server-side text extraction for uploaded resumes.
 *
 * Primary: Mistral OCR (`mistral-ocr-latest`), which reads text PDFs, scanned PDFs, Word and
 * OpenDocument files and photos, and returns markdown that keeps headings and lists.
 * Fallback (no MISTRAL_API_KEY, or Mistral unavailable): local extraction for PDF, DOCX and TXT.
 */

export class ExtractionError extends Error {}

export interface Extracted {
    text: string;
    method: "mistral-ocr" | "local";
}

function detect(file: { name: string; type: string }) {
    const ext = file.name.toLowerCase().split(".").pop() ?? "";
    const known = BY_EXTENSION[ext];
    if (known) return known;
    const byMime = Object.values(BY_EXTENSION).find((v) => v.mime === file.type);
    if (byMime) return byMime;
    throw new ExtractionError(
        "That file type isn't supported. Upload a PDF, Word (.docx/.doc), OpenDocument (.odt), image (PNG/JPG/WEBP) or text file."
    );
}

function tidy(text: string): string {
    return text
        .replace(/\r\n/g, "\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

async function mistralOcr(buffer: Buffer, mime: string, kind: Kind): Promise<string> {
    const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
    const document =
        kind === "image"
            ? { type: "image_url", image_url: dataUrl }
            : { type: "document_url", document_url: dataUrl };

    const res = await fetch("https://api.mistral.ai/v1/ocr", {
        method: "POST",
        headers: {
            "content-type": "application/json",
            authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
        },
        body: JSON.stringify({
            model: process.env.MISTRAL_OCR_MODEL || "mistral-ocr-latest",
            document,
            pages: Array.from({ length: MAX_PAGES }, (_, i) => i),
        }),
        signal: AbortSignal.timeout(OCR_TIMEOUT_MS),
        cache: "no-store",
    });
    if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`Mistral OCR ${res.status}: ${detail.slice(0, 300)}`);
    }
    const body = (await res.json()) as { pages?: { markdown?: string }[] };
    return (body.pages ?? []).map((p) => p.markdown ?? "").join("\n\n");
}

async function localExtract(buffer: Buffer, kind: Kind): Promise<string> {
    if (kind === "text") return buffer.toString("utf8");
    if (kind === "docx") return (await mammoth.extractRawText({ buffer })).value;
    if (kind === "pdf") {
        // The package entry runs a self-test on import; the lib file is the parser itself.
        const { default: pdfParse } = await import("pdf-parse/lib/pdf-parse.js");
        return (await pdfParse(buffer, { max: MAX_PAGES })).text;
    }
    throw new ExtractionError(
        "Reading this file type needs the document reader, which is unavailable right now. Try a PDF or DOCX, or paste your resume as text."
    );
}

export async function extractDocumentText(file: UploadPayload): Promise<Extracted> {
    if (!file || typeof file.base64 !== "string" || typeof file.name !== "string") {
        throw new ExtractionError("That upload was incomplete. Please try again.");
    }
    const buffer = Buffer.from(file.base64, "base64");
    if (buffer.length === 0) throw new ExtractionError("That file is empty.");
    if (buffer.length > MAX_UPLOAD_BYTES) {
        throw new ExtractionError(`That file is over ${MAX_UPLOAD_LABEL}. Upload a smaller file.`);
    }

    const { kind, mime } = detect(file);

    let text = "";
    let method: Extracted["method"] = "local";

    if (kind !== "text" && process.env.MISTRAL_API_KEY) {
        try {
            text = tidy(await mistralOcr(buffer, mime, kind));
            method = "mistral-ocr";
        } catch (error) {
            console.error("Mistral OCR failed, falling back to local extraction:", error);
        }
    }
    if (!text) {
        text = tidy(await localExtract(buffer, kind));
        method = "local";
    }
    if (!text) {
        throw new ExtractionError(
            kind === "image" || kind === "pdf"
                ? "We couldn't find any text in this file. Try a clearer scan or a different file."
                : "This file has no readable text."
        );
    }
    return { text, method };
}
