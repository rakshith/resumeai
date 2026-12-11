/** Upload formats and limits, safe to import from browser code. */
// Uploads travel as base64 text (about 4/3 the size), and Amplify caps request bodies at 6 MB.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_LABEL = "4 MB";
export const MAX_PAGES = 5; // resumes are short; also caps the per-page OCR cost
export const OCR_TIMEOUT_MS = 30_000; // well inside Amplify's 60 s request limit

export type Kind = "pdf" | "docx" | "doc" | "odt" | "image" | "text";

export const BY_EXTENSION: Record<string, { kind: Kind; mime: string }> = {
    pdf: { kind: "pdf", mime: "application/pdf" },
    docx: { kind: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
    doc: { kind: "doc", mime: "application/msword" },
    odt: { kind: "odt", mime: "application/vnd.oasis.opendocument.text" },
    png: { kind: "image", mime: "image/png" },
    jpg: { kind: "image", mime: "image/jpeg" },
    jpeg: { kind: "image", mime: "image/jpeg" },
    webp: { kind: "image", mime: "image/webp" },
    txt: { kind: "text", mime: "text/plain" },
    md: { kind: "text", mime: "text/markdown" },
};

/** For the file picker's `accept` attribute. */
export const ACCEPTED_EXTENSIONS = Object.keys(BY_EXTENSION).map((e) => `.${e}`).join(",");

/**
 * A file as it is sent to the server: base64 text, not raw bytes. The managed firewall scans
 * request bodies for attack patterns, and raw file bytes can match one by chance (an image
 * upload was blocked with a 403); base64's alphabet cannot form those patterns.
 */
export interface UploadPayload {
    name: string;
    type: string;
    size: number;
    base64: string;
}

export async function toUploadPayload(file: File): Promise<UploadPayload> {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    return { name: file.name, type: file.type, size: file.size, base64: btoa(binary) };
}
