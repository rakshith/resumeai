"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileDown, FileText, Lock, Loader2 } from "lucide-react";
import { exportToDocx } from "@/utils/exportDocx";
import { exportToPdf } from "@/utils/exportPdf";
import { dummyResume, ResumeData } from "@/lib/resumeData";
import { normalizeResume } from "@/lib/resume/document";
import { getTemplate } from "@/lib/resume/templates";
import { toast } from "sonner";

interface ExportActionsProps {
    /** No longer used: the PDF is built from `resume`, not from the preview DOM. */
    printRef?: React.RefObject<HTMLDivElement | null>;
    resumeLength?: "1" | "2";
    resume?: Omit<ResumeData, 'email' | 'phone' | 'location'> & Partial<Pick<ResumeData, 'email' | 'phone' | 'location'>>;
}

export function ExportActions({ resumeLength = "1", resume }: ExportActionsProps) {
    // Simulated Pro status - set to false for paywall gating
    const isPro = true;
    const [isExportingPdf, setIsExportingPdf] = useState(false);
    const [isExportingDocx, setIsExportingDocx] = useState(false);

    const handleExportPDF = async () => {
        if (!isPro) return;
        
        setIsExportingPdf(true);
        try {
            // Same look as the on-screen preview: the Classic ATS template.
            await exportToPdf(normalizeResume(resume ?? dummyResume), getTemplate("classic"), "resume.pdf");
        } catch (error) {
            console.error("Failed to export PDF:", error);
            toast.error("Failed to export PDF. Please try again.");
        } finally {
            setIsExportingPdf(false);
        }
    };

    const handleExportDOCX = async () => {
        if (!isPro || !resume) return;

        setIsExportingDocx(true);
        try {
            // Convert to full ResumeData with optional fields
            const fullResume: ResumeData = {
                ...resume,
                email: resume.email || '',
                phone: resume.phone || '',
                location: resume.location || ''
            };
            await exportToDocx(fullResume, "resume.docx", resumeLength);
        } catch (error) {
            console.error("Failed to export DOCX:", error);
        } finally {
            setIsExportingDocx(false);
        }
    };

    return (
        <div className="w-full max-w-[210mm] mx-auto">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 py-4">
                <Button
                    variant="outline"
                    size="lg"
                    disabled={!isPro || isExportingPdf}
                    onClick={handleExportPDF}
                    className="w-full sm:w-auto gap-2"
                >
                    {!isPro && <Lock className="h-4 w-4" />}
                    {isExportingPdf ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <FileDown className="h-4 w-4" />
                    )}
                    {isExportingPdf ? "Generating..." : "Export PDF"}
                </Button>

                <Button
                    variant="outline"
                    size="lg"
                    disabled={!isPro || isExportingDocx}
                    onClick={handleExportDOCX}
                    className="w-full sm:w-auto gap-2"
                >
                    {!isPro && <Lock className="h-4 w-4" />}
                    {isExportingDocx ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <FileText className="h-4 w-4" />
                    )}
                    {isExportingDocx ? "Generating..." : "Export DOCX"}
                </Button>
            </div>

            {!isPro && (
                <p className="text-center text-sm text-muted-foreground pb-2">
                    Upgrade to Pro to export your resume
                </p>
            )}
        </div>
    );
}
