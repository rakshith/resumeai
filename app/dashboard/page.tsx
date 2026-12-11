"use client"

import { useState, useRef } from "react"
import { PromptBox } from "@/components/PromptBox"
import { ResumePreview } from "@/components/ResumePreview"
import { ExportActions } from "@/components/ExportActions"
import { ATSInsightsDialog, ATSInsightsButton } from "@/components/ATSInsightsDialog"
import { DashboardLayout } from "@/components/DashboardLayout"
import { PageHeader } from "@/components/PageHeader"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import type { ResumeJSON, ATSInsights as ATSInsightsType } from "@/app/actions/optimizeResume"

export default function Dashboard() {
    const [resumeData, setResumeData] = useState<ResumeJSON | null>(null)
    const [atsInsights, setAtsInsights] = useState<ATSInsightsType | null>(null)
    const [resumeLength, setResumeLength] = useState<"1" | "2">("1")
    const [showInsights, setShowInsights] = useState(false)
    const [showFullscreenResume, setShowFullscreenResume] = useState(false)
    const printRef = useRef<HTMLDivElement>(null)

    const handleOptimize = (resume: ResumeJSON, insights: ATSInsightsType, length: "1" | "2") => {
        setResumeData(resume)
        setAtsInsights(insights)
        setResumeLength(length)
        // Auto-open insights dialog after optimization
        setShowInsights(true)
    }

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-4xl px-6 py-8 lg:px-8 lg:py-10">
                <PageHeader
                    title="Optimize a resume"
                    description="Paste your resume or attach a file, add the job post, and get a version written for that role"
                    actions={atsInsights && <ATSInsightsButton onClick={() => setShowInsights(true)} />}
                />

                <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-300 ease-out">
                    <PromptBox onOptimize={handleOptimize} />

                    <ResumePreview
                        resume={resumeData || undefined}
                        onMaximize={() => setShowFullscreenResume(true)}
                        printRef={printRef}
                        resumeLength={resumeLength}
                    />

                    <ExportActions
                        printRef={printRef}
                        resumeLength={resumeLength}
                        resume={resumeData ? {
                            name: resumeData.name,
                            title: resumeData.title,
                            summary: resumeData.summary,
                            skills: resumeData.skills,
                            experience: resumeData.experience.map(exp => ({
                                company: exp.company,
                                role: exp.role,
                                duration: exp.duration,
                                bullets: exp.bullets
                            })),
                            projects: resumeData.projects,
                            education: resumeData.education
                        } : undefined}
                    />
                </div>

                {/* Fullscreen Resume Modal */}
                <Dialog open={showFullscreenResume} onOpenChange={setShowFullscreenResume}>
                    <DialogContent className="!max-w-[210mm] !w-[210mm] max-h-[90vh] overflow-y-auto bg-muted p-0 scrollbar-thin">
                        <DialogTitle className="sr-only">Resume preview</DialogTitle>
                        <div className="py-10 px-4 md:px-10 flex justify-center">
                            <ResumePreview
                                resume={resumeData || undefined}
                                isFullscreen={true}
                                resumeLength={resumeLength}
                            />
                        </div>
                    </DialogContent>
                </Dialog>

                {/* ATS Insights Dialog */}
                {atsInsights && (
                    <ATSInsightsDialog
                        insights={atsInsights}
                        open={showInsights}
                        onOpenChange={setShowInsights}
                    />
                )}
            </div>
        </DashboardLayout>
    )
}
