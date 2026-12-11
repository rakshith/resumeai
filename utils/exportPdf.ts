"use client";

import { createElement } from "react";
import { saveAs } from "file-saver";
import { compactResume, type ResumeDocument } from "@/lib/resume/document";
import type { ResumeTemplate } from "@/lib/resume/templates";

/**
 * Builds the PDF in the browser from the resume JSON and a template: no server, no headless
 * browser, no per-export cost. The PDF library loads only when the user first exports.
 */
export async function exportToPdf(
    resume: ResumeDocument,
    template: ResumeTemplate,
    filename: string = "resume.pdf"
): Promise<void> {
    const [{ pdf }, { ResumePdf }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/resume/ResumePdf"),
    ]);
    const element = createElement(ResumePdf, { resume: compactResume(resume), template });
    // ResumePdf renders a <Document>, which is what pdf() expects.
    const blob = await pdf(element as Parameters<typeof pdf>[0]).toBlob();
    saveAs(blob, filename);
}

export function resumeFileName(resume: ResumeDocument, ext: "pdf" | "docx"): string {
    const base = (resume.name || "resume").trim().replace(/[^\w\- ]+/g, "").replace(/\s+/g, "_");
    return `${base || "resume"}.${ext}`;
}
