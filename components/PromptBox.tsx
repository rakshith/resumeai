"use client"

import { useState } from "react"
import { optimizeResume, type ResumeJSON, type ATSInsights } from "@/app/actions/optimizeResume"
import { parseResumeFile } from "@/app/actions/parseResumeFile"
import { ACCEPTED_EXTENSIONS, MAX_UPLOAD_BYTES, MAX_UPLOAD_LABEL, toUploadPayload } from "@/lib/documents/formats"
import { toast } from "sonner"
import { chunkResumeText } from "@/app/actions/chunkResume"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Settings2, Paperclip, Loader2, X, Wand2 } from "lucide-react"
import { usePreferences, type Preferences } from "@/lib/preferences"

interface PromptBoxProps {
    onOptimize?: (resume: ResumeJSON, insights: ATSInsights, resumeLength: "1" | "2") => void
}

export function PromptBox({ onOptimize }: PromptBoxProps) {
    const [file, setFile] = useState<File | null>(null)
    const [resumeText, setResumeText] = useState("")
    const [goal, setGoal] = useState("fix")
    const [targetRole, setTargetRole] = useState("")
    const [jobDescription, setJobDescription] = useState("")
    // Defaults come from Settings; a choice made here overrides them for this session.
    const [prefs] = usePreferences()
    const [levelOverride, setExperienceLevel] = useState<string | null>(null)
    const [lengthOverride, setResumeLength] = useState<"1" | "2" | null>(null)
    const [toneOverride, setTone] = useState<string | null>(null)
    const experienceLevel = levelOverride ?? prefs.experienceLevel
    const resumeLength = lengthOverride ?? prefs.resumeLength
    const tone = toneOverride ?? prefs.tone
    const [isLoading, setIsLoading] = useState(false)
    const [isParsing, setIsParsing] = useState(false)
    const [isChunking, setIsChunking] = useState(false)
    const [showAdvanced, setShowAdvanced] = useState(false)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const input = e.target
            const uploadedFile = input.files![0]
            if (uploadedFile.size > MAX_UPLOAD_BYTES) {
                toast.error(`That file is over ${MAX_UPLOAD_LABEL}. Upload a smaller file.`)
                input.value = ""
                return
            }
            setFile(uploadedFile)
            setResumeText("")

            setIsParsing(true)
            try {
                const result = await parseResumeFile(await toUploadPayload(uploadedFile))
                if (result.ok) {
                    setResumeText(result.text)
                } else {
                    toast.error(result.error)
                    setFile(null)
                    input.value = ""
                }
            } catch {
                toast.error("We couldn't read that file. Please try again, or paste your resume as text.")
                setFile(null)
                input.value = ""
            } finally {
                setIsParsing(false)
            }
        }
    }

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setResumeText(e.target.value)
        if (e.target.value.length > 0) {
            setFile(null)
        }
    }

    const isFileUploadDisabled = resumeText.length > 0 && file === null
    const isTextDescriptionDisabled = file !== null

    const hasContent = resumeText.trim().length > 0
    const isFormValid = hasContent && goal && !isParsing

    const handleSubmit = async () => {
        if (!isFormValid || isLoading) return

        setIsLoading(true)
        try {
            const isLongResume = resumeText.length > 8000
            let result

            if (isLongResume) {
                setIsChunking(true)
                const factualData = await chunkResumeText(resumeText)
                setIsChunking(false)

                result = await optimizeResume({
                    factualData,
                    goal,
                    targetRole,
                    jobDescription,
                    experienceLevel,
                    resumeLength,
                    tone,
                })
            } else {
                result = await optimizeResume({
                    resumeText,
                    goal,
                    targetRole,
                    jobDescription,
                    experienceLevel,
                    resumeLength,
                    tone,
                })
            }

            // Auto-set detected experience level from API
            if (result.detected_experience_level) {
                setExperienceLevel(result.detected_experience_level)
            }

            if (onOptimize) {
                onOptimize(result.resume, result.ats_insights, resumeLength)
            }
        } catch (error) {
            console.error("Failed to optimize resume:", error)
            toast.error("The resume couldn't be optimized. Please try again.")
        } finally {
            setIsChunking(false)
            setIsLoading(false)
        }
    }

    const labelClass = "text-sm font-medium text-foreground"
    const goalClass = (active: boolean) =>
        `h-7 rounded-md px-3 text-[13px] transition-colors ${active
            ? "bg-card font-medium text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgba(0,0,0,0.05)]"
            : "text-muted-foreground hover:text-foreground"}`
    const hasRunSettings = Boolean(targetRole || jobDescription)

    return (
        <div className="w-full overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <div className="space-y-3 p-5">
                <Label htmlFor="resume-text" className="sr-only">Resume text</Label>
                <Textarea
                    id="resume-text"
                    placeholder="Paste your resume, or attach a file"
                    className="h-[140px] w-full resize-none border-0 bg-transparent p-0 text-[15px] leading-relaxed shadow-none placeholder:text-muted-foreground focus-visible:ring-0 md:h-[180px] md:text-[15px] scrollbar-thin"
                    value={resumeText}
                    onChange={handleTextChange}
                    disabled={isTextDescriptionDisabled}
                />

                {file && (
                    <div className="flex w-fit max-w-full items-center gap-2 rounded-lg border bg-muted py-1.5 pr-1.5 pl-3 text-sm">
                        <Paperclip className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                        <span className="truncate">{file.name}</span>
                        <button
                            type="button"
                            aria-label="Remove file"
                            onClick={() => { setFile(null); setResumeText(""); }}
                            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
                        >
                            <X className="size-3.5" strokeWidth={1.75} />
                        </button>
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/50 px-3 py-3">
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className={`text-muted-foreground hover:text-foreground ${isFileUploadDisabled ? "opacity-50" : ""}`}
                        asChild
                    >
                        <label className="cursor-pointer" title={`Attach a file, up to ${MAX_UPLOAD_LABEL}`}>
                            <Paperclip className="size-[18px]" strokeWidth={1.5} />
                            <span className="sr-only">Attach a file</span>
                            <input
                                type="file"
                                accept={ACCEPTED_EXTENSIONS}
                                className="hidden"
                                onChange={handleFileChange}
                                disabled={isFileUploadDisabled}
                            />
                        </label>
                    </Button>

                    <Button
                        variant="ghost"
                        onClick={() => setShowAdvanced(true)}
                        className="gap-2 px-2.5 font-normal text-muted-foreground hover:text-foreground"
                    >
                        <Settings2 className="size-[18px]" strokeWidth={1.5} />
                        <span className="hidden sm:inline">Job details</span>
                        {hasRunSettings && <span className="size-1.5 rounded-full bg-primary" aria-label="Job details added" />}
                    </Button>

                    <div role="radiogroup" aria-label="Goal" className="ml-1 flex items-center gap-0.5 rounded-lg bg-accent p-0.5 shadow-[inset_0_0_0_1px_var(--border)]">
                        <button type="button" role="radio" aria-checked={goal === "fix"} onClick={() => setGoal("fix")} className={goalClass(goal === "fix")}>
                            Fix for ATS
                        </button>
                        <button type="button" role="radio" aria-checked={goal === "generate"} onClick={() => setGoal("generate")} className={goalClass(goal === "generate")}>
                            Generate
                        </button>
                    </div>
                </div>

                <Button
                    className="h-9 gap-2 px-4 transition-[background-color,transform] active:scale-[0.98]"
                    disabled={!isFormValid || isLoading || isParsing}
                    onClick={handleSubmit}
                >
                    {(isParsing || isChunking || isLoading) ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        <Wand2 className="size-4" strokeWidth={1.75} />
                    )}
                    {isParsing ? "Reading file" : isChunking ? "Reading resume" : isLoading ? "Optimizing" : "Optimize resume"}
                </Button>
            </div>

            <Dialog open={showAdvanced} onOpenChange={setShowAdvanced}>
                <DialogContent className="gap-0 p-0 sm:max-w-[520px]">
                    <DialogHeader className="border-b px-6 py-5">
                        <DialogTitle className="text-lg font-medium">Job details</DialogTitle>
                        <DialogDescription>
                            Used for this optimization. Set your usual defaults in Settings.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 p-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="target-role" className={labelClass}>Target role</Label>
                                <Input
                                    id="target-role"
                                    placeholder="Frontend Engineer"
                                    value={targetRole}
                                    onChange={(e) => setTargetRole(e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label className={labelClass}>Experience level</Label>
                                <Select value={experienceLevel || "auto"} onValueChange={(v) => setExperienceLevel(v === "auto" ? "" : v)}>
                                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="auto">Detect from resume</SelectItem>
                                        <SelectItem value="fresher">Entry level</SelectItem>
                                        <SelectItem value="mid">Mid-level</SelectItem>
                                        <SelectItem value="senior">Senior</SelectItem>
                                        <SelectItem value="staff">Staff or lead</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className={labelClass}>Tone</Label>
                                <Select value={tone} onValueChange={setTone}>
                                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="professional">Professional</SelectItem>
                                        <SelectItem value="impact">Results first</SelectItem>
                                        <SelectItem value="technical">Technical</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className={labelClass}>Length</Label>
                                <Select value={resumeLength} onValueChange={(v) => setResumeLength(v as Preferences["resumeLength"])}>
                                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1 page</SelectItem>
                                        <SelectItem value="2">2 pages</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="job-description" className={labelClass}>Job description</Label>
                            <Textarea
                                id="job-description"
                                placeholder="Paste the job post"
                                className="min-h-[140px] resize-none text-sm leading-relaxed"
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground">Recommended. Your resume is matched against its keywords.</p>
                        </div>

                        <div className="flex justify-end">
                            <Button onClick={() => setShowAdvanced(false)}>Done</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
