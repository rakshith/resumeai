"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CloudOff, FileDown, FileText, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ResumeHtml, ScaledSheet } from "@/components/resume/ResumeHtml";
import {
    AiButton,
    EditorSection,
    Field,
    ItemControls,
    SkillsEditor,
    StringListEditor,
    moveItem,
} from "@/components/builder/fields";
import {
    compactResume,
    emptyEducation,
    emptyExperience,
    toResumeData,
    type ResumeDocument,
    type ResumeExperience,
} from "@/lib/resume/document";
import { TEMPLATES, getTemplate } from "@/lib/resume/templates";
import { updateResume, type ResumeRow } from "@/lib/resume/store";
import { assistBullets, assistSkills, assistSummary } from "@/app/actions/assist";
import { exportToPdf, resumeFileName } from "@/utils/exportPdf";
import { exportToDocx } from "@/utils/exportDocx";

type SaveState = "saved" | "unsaved" | "saving" | "error";
const AUTOSAVE_MS = 1000;

export function ResumeEditor({ initial }: { initial: ResumeRow }) {
    const [title, setTitle] = useState(initial.title);
    const [templateId, setTemplateId] = useState(initial.template_id);
    const [doc, setDoc] = useState<ResumeDocument>(initial.data);
    const [saveState, setSaveState] = useState<SaveState>("saved");
    const [busy, setBusy] = useState<string | null>(null);
    const [skillSuggestions, setSkillSuggestions] = useState<string[]>([]);
    const [exporting, setExporting] = useState<"pdf" | "docx" | null>(null);

    const template = getTemplate(templateId);

    /* ---------- automatic name until the user renames it ---------- */
    const [autoTitle, setAutoTitle] = useState(initial.title === "Untitled resume");
    const derivedTitle = [doc.name.trim(), doc.title.trim()].filter(Boolean).join(" – ").slice(0, 120);
    const shownTitle = autoTitle && derivedTitle ? derivedTitle : title;
    const preview = compactResume(doc);

    /* ---------- autosave ---------- */
    const latest = useRef({ title: shownTitle, templateId, doc });
    const dirty = useRef(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const inFlight = useRef<Promise<void> | null>(null);

    const save = useCallback(async () => {
        if (timer.current) clearTimeout(timer.current);
        if (inFlight.current) await inFlight.current;
        if (!dirty.current) return;
        dirty.current = false;
        setSaveState("saving");
        const { title, templateId, doc } = latest.current;
        inFlight.current = (async () => {
            const res = await updateResume(initial.id, {
                title: title.trim() || "Untitled resume",
                template_id: templateId,
                data: doc,
            });
            if (res.error !== null) {
                dirty.current = true;
                setSaveState("error");
            } else {
                setSaveState(dirty.current ? "unsaved" : "saved");
            }
        })();
        await inFlight.current;
        inFlight.current = null;
    }, [initial.id]);

    const isFirstRender = useRef(true);
    useEffect(() => {
        latest.current = { title: shownTitle, templateId, doc };
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }
        dirty.current = true;
        setSaveState("unsaved");
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(save, AUTOSAVE_MS);
    }, [shownTitle, templateId, doc, save]);

    useEffect(() => {
        const warn = (e: BeforeUnloadEvent) => {
            if (dirty.current) e.preventDefault();
        };
        window.addEventListener("beforeunload", warn);
        return () => {
            window.removeEventListener("beforeunload", warn);
            if (dirty.current) void save(); // leaving the page inside the app
        };
    }, [save]);

    /* ---------- editing helpers ---------- */
    const set = <K extends keyof ResumeDocument>(key: K, value: ResumeDocument[K]) =>
        setDoc((d) => ({ ...d, [key]: value }));
    const setExp = (i: number, patch: Partial<ResumeExperience>) =>
        setDoc((d) => ({ ...d, experience: d.experience.map((e, j) => (j === i ? { ...e, ...patch } : e)) }));

    /** Replaces content with an AI result and offers an undo. */
    const applyWithUndo = (label: string, before: ResumeDocument, after: ResumeDocument) => {
        setDoc(after);
        toast.success(label, { action: { label: "Undo", onClick: () => setDoc(before) } });
    };

    /* ---------- AI assist ---------- */
    async function writeSummary() {
        setBusy("summary");
        const before = doc;
        const r = await assistSummary({
            title: doc.title,
            skills: doc.skills,
            experience: doc.experience,
            current: doc.summary,
        });
        setBusy(null);
        if (!r.ok) return toast.error(r.error);
        applyWithUndo(doc.summary ? "Summary improved" : "Summary written", before, { ...before, summary: r.value });
    }

    async function improveBullets(i: number) {
        setBusy(`exp-${i}`);
        const before = doc;
        const e = doc.experience[i];
        const r = await assistBullets({ targetTitle: doc.title, role: e.role, company: e.company, notes: e.bullets });
        setBusy(null);
        if (!r.ok) return toast.error(r.error);
        applyWithUndo("Bullet points rewritten", before, {
            ...before,
            experience: before.experience.map((x, j) => (j === i ? { ...x, bullets: r.value } : x)),
        });
    }

    async function suggestSkills() {
        setBusy("skills");
        const r = await assistSkills({ title: doc.title, existing: doc.skills, experience: doc.experience });
        setBusy(null);
        if (!r.ok) return toast.error(r.error);
        if (!r.value.length) return toast.message("No new skills to suggest — your list looks complete.");
        setSkillSuggestions(r.value);
    }

    /* ---------- export ---------- */
    async function onExport(kind: "pdf" | "docx") {
        setExporting(kind);
        try {
            await save();
            if (kind === "pdf") {
                await exportToPdf(doc, template, resumeFileName(doc, "pdf"));
                toast.success("PDF downloaded");
            } else {
                await exportToDocx(toResumeData(compactResume(doc)), resumeFileName(doc, "docx"), "1");
            }
        } catch (e) {
            console.error(e);
            if (kind === "pdf") toast.error("Couldn't create the PDF. Please try again.");
        } finally {
            setExporting(null);
        }
    }

    /* ---------- preview sizing ---------- */
    const previewBox = useRef<HTMLDivElement>(null);
    const [previewWidth, setPreviewWidth] = useState(0);
    useEffect(() => {
        const el = previewBox.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => setPreviewWidth(Math.floor(entry.contentRect.width)));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    return (
        <div className="p-4 md:p-6 lg:p-8">
            {/* Toolbar */}
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div className="flex items-center gap-2 min-w-0">
                    <Button asChild variant="ghost" size="icon-sm" aria-label="Back to my resumes">
                        <Link href="/dashboard/resumes">
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <Input
                        aria-label="Resume name"
                        value={shownTitle}
                        maxLength={120}
                        onChange={(e) => {
                            setAutoTitle(false);
                            setTitle(e.target.value);
                        }}
                        className="h-9 max-w-xs border-transparent bg-transparent text-lg font-medium shadow-none hover:border-input focus-visible:border-input"
                    />
                    <SaveIndicator state={saveState} onRetry={save} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Select value={templateId} onValueChange={setTemplateId}>
                        <SelectTrigger className="w-[210px]" aria-label="Template">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {TEMPLATES.map((t) => (
                                <SelectItem key={t.id} value={t.id}>
                                    <span className="inline-block size-2.5 min-w-2.5 shrink-0 rounded-full" style={{ background: t.accent }} />
                                    {t.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button onClick={() => onExport("pdf")} disabled={!!exporting} className="gap-2">
                        {exporting === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                        PDF
                    </Button>
                    <Button variant="outline" onClick={() => onExport("docx")} disabled={!!exporting} className="gap-2">
                        {exporting === "docx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                        DOCX
                    </Button>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
                {/* ---------------- Form ---------------- */}
                <div className="space-y-5 min-w-0">
                    <EditorSection title="Personal details" description="How employers reach you.">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field id="name" label="Full name" value={doc.name} autoComplete="name" onChange={(e) => set("name", e.target.value)} placeholder="Jane Smith" />
                            <Field id="title" label="Target job title" value={doc.title} onChange={(e) => set("title", e.target.value)} placeholder="Registered Nurse" />
                            <Field id="email" label="Email" type="email" value={doc.email} autoComplete="email" onChange={(e) => set("email", e.target.value)} placeholder="jane@email.com" />
                            <Field id="phone" label="Phone" type="tel" value={doc.phone} autoComplete="tel" onChange={(e) => set("phone", e.target.value)} placeholder="+1 555 010 2030" />
                            <Field id="location" label="Location" className="sm:col-span-2" value={doc.location} onChange={(e) => set("location", e.target.value)} placeholder="City, Country" />
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-xs font-medium text-muted-foreground">Links (LinkedIn, portfolio, GitHub)</p>
                            <StringListEditor idPrefix="link" noun="link" items={doc.links} onChange={(v) => set("links", v)} placeholder="linkedin.com/in/janesmith" addLabel="Add link" />
                        </div>
                    </EditorSection>

                    <EditorSection
                        title="Summary"
                        description="Two or three sentences on who you are and the value you bring."
                        action={
                            <AiButton busy={busy === "summary"} disabled={!!busy} onClick={writeSummary}>
                                {doc.summary.trim() ? "Improve" : "Write for me"}
                            </AiButton>
                        }
                    >
                        <Textarea
                            aria-label="Summary"
                            rows={4}
                            value={doc.summary}
                            onChange={(e) => set("summary", e.target.value)}
                            placeholder="Compassionate registered nurse with 6 years in acute care…"
                        />
                    </EditorSection>

                    <EditorSection
                        title="Experience"
                        description="Most recent first. Rough notes are fine — AI can polish them."
                    >
                        <div className="space-y-4">
                            {doc.experience.map((e, i) => (
                                <div key={i} className="rounded-lg border bg-background p-3 md:p-4 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-sm font-medium truncate">
                                            {e.role || e.company ? [e.role, e.company].filter(Boolean).join(" at ") : `Position ${i + 1}`}
                                        </p>
                                        <ItemControls
                                            index={i}
                                            count={doc.experience.length}
                                            noun="position"
                                            onMove={(a, b) => set("experience", moveItem(doc.experience, a, b))}
                                            onRemove={() => set("experience", doc.experience.filter((_, j) => j !== i))}
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <Field id={`exp-role-${i}`} label="Job title" value={e.role} onChange={(ev) => setExp(i, { role: ev.target.value })} />
                                        <Field id={`exp-company-${i}`} label="Company" value={e.company} onChange={(ev) => setExp(i, { company: ev.target.value })} />
                                        <Field id={`exp-dates-${i}`} label="Dates" value={e.duration} onChange={(ev) => setExp(i, { duration: ev.target.value })} placeholder="Jan 2021 – Present" />
                                        <Field id={`exp-location-${i}`} label="Location" value={e.location} onChange={(ev) => setExp(i, { location: ev.target.value })} placeholder="Remote" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs font-medium text-muted-foreground">Achievements and responsibilities</p>
                                            <AiButton busy={busy === `exp-${i}`} disabled={!!busy} onClick={() => improveBullets(i)}>
                                                {e.bullets.some((b) => b.trim()) ? "Polish bullets" : "Suggest bullets"}
                                            </AiButton>
                                        </div>
                                        <StringListEditor
                                            idPrefix={`exp-${i}-bullet`}
                                            noun="bullet"
                                            items={e.bullets}
                                            onChange={(v) => setExp(i, { bullets: v })}
                                            placeholder="What did you do, and what changed because of it?"
                                            addLabel="Add bullet"
                                        />
                                    </div>
                                </div>
                            ))}
                            <Button type="button" variant="outline" className="w-full gap-2" onClick={() => set("experience", [...doc.experience, emptyExperience()])}>
                                <Plus className="h-4 w-4" /> Add position
                            </Button>
                        </div>
                    </EditorSection>

                    <EditorSection
                        title="Skills"
                        action={
                            <AiButton busy={busy === "skills"} disabled={!!busy} onClick={suggestSkills}>
                                Suggest skills
                            </AiButton>
                        }
                    >
                        <SkillsEditor
                            skills={doc.skills}
                            onChange={(v) => set("skills", v)}
                            suggestions={skillSuggestions}
                            onAcceptSuggestion={(s) => {
                                set("skills", [...doc.skills, s]);
                                setSkillSuggestions((list) => list.filter((x) => x !== s));
                            }}
                            onDismissSuggestions={() => setSkillSuggestions([])}
                        />
                    </EditorSection>

                    <EditorSection title="Education">
                        <div className="space-y-3">
                            {doc.education.map((e, i) => (
                                <div key={i} className="rounded-lg border bg-background p-3 space-y-3">
                                    <div className="flex justify-end -mb-2">
                                        <ItemControls
                                            index={i}
                                            count={doc.education.length}
                                            noun="education"
                                            onMove={(a, b) => set("education", moveItem(doc.education, a, b))}
                                            onRemove={() => set("education", doc.education.filter((_, j) => j !== i))}
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_120px]">
                                        <Field id={`edu-degree-${i}`} label="Degree / qualification" value={e.degree} onChange={(ev) => set("education", doc.education.map((x, j) => (j === i ? { ...x, degree: ev.target.value } : x)))} />
                                        <Field id={`edu-school-${i}`} label="School" value={e.institution} onChange={(ev) => set("education", doc.education.map((x, j) => (j === i ? { ...x, institution: ev.target.value } : x)))} />
                                        <Field id={`edu-year-${i}`} label="Year" value={e.year} onChange={(ev) => set("education", doc.education.map((x, j) => (j === i ? { ...x, year: ev.target.value } : x)))} />
                                    </div>
                                </div>
                            ))}
                            <Button type="button" variant="outline" className="w-full gap-2" onClick={() => set("education", [...doc.education, emptyEducation()])}>
                                <Plus className="h-4 w-4" /> Add education
                            </Button>
                        </div>
                    </EditorSection>

                    <EditorSection title="Projects" description="Optional. One line each: name and impact.">
                        <StringListEditor idPrefix="project" noun="project" items={doc.projects} onChange={(v) => set("projects", v)} placeholder="Patient intake redesign — cut wait times 20%" addLabel="Add project" />
                    </EditorSection>

                    <EditorSection title="Certifications & licences" description="Optional.">
                        <StringListEditor idPrefix="cert" noun="certification" items={doc.certifications} onChange={(v) => set("certifications", v)} placeholder="PMP — Project Management Institute, 2023" addLabel="Add certification" />
                    </EditorSection>
                </div>

                {/* ---------------- Preview ---------------- */}
                <div className="min-w-0">
                    <div className="lg:sticky lg:top-6 space-y-2">
                        <div className="flex items-center justify-between px-1">
                            <span className="text-sm text-muted-foreground">Live preview, A4</span>
                            <Link href="/dashboard/templates" className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline">
                                Browse templates
                            </Link>
                        </div>
                        <div ref={previewBox} className="rounded-[4px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_12px_32px_-12px_rgba(0,0,0,0.16)] overflow-hidden lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
                            {previewWidth > 0 && (
                                <ScaledSheet width={previewWidth}>
                                    <ResumeHtml resume={preview} template={template} />
                                </ScaledSheet>
                            )}
                        </div>
                        <p className="px-1 text-[11px] text-muted-foreground">
                            Single-column with real text, so applicant tracking systems read it correctly. The PDF matches this preview.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function SaveIndicator({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
    if (state === "saving" || state === "unsaved")
        return (
            <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" /> Saving…
            </span>
        );
    if (state === "error")
        return (
            <button type="button" onClick={onRetry} className="flex shrink-0 items-center gap-1 text-xs text-destructive">
                <CloudOff className="h-3 w-3" /> Not saved — retry
            </button>
        );
    return (
        <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
            <Check className="h-3 w-3" /> Saved
        </span>
    );
}
