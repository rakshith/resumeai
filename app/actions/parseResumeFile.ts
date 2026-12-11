"use server";

import { ExtractionError, extractDocumentText } from "@/lib/documents/extract";
import type { UploadPayload } from "@/lib/documents/formats";

export type ParseResumeResult = { ok: true; text: string } | { ok: false; error: string };

/**
 * Extracts the text of an uploaded resume (PDF, Word, OpenDocument, image or text).
 * Returns a result instead of throwing: Next.js hides thrown error messages in production.
 */
export async function parseResumeFile(file: UploadPayload): Promise<ParseResumeResult> {
    try {
        const { text } = await extractDocumentText(file);
        return { ok: true, text };
    } catch (error) {
        if (error instanceof ExtractionError) return { ok: false, error: error.message };
        console.error("Resume extraction failed:", error);
        return { ok: false, error: "We couldn't read that file. Please try again, or paste your resume as text." };
    }
}
