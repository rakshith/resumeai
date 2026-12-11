"use client";

import { Check } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PageHeader } from "@/components/PageHeader";
import { SettingsSection } from "@/components/SettingsSection";
import { ThemeSwitch } from "@/components/ThemeToggle";
import { TemplateThumb } from "@/components/resume/TemplateThumb";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { sampleResume } from "@/lib/resume/document";
import { TEMPLATES, getTemplate } from "@/lib/resume/templates";
import { resetPreferences, usePreferences, type Preferences } from "@/lib/preferences";

export default function SettingsPage() {
    const [prefs, update] = usePreferences();

    function chooseTemplate(id: string) {
        if (id === prefs.defaultTemplate) return;
        update({ defaultTemplate: id });
        toast.success(`New resumes will start with ${getTemplate(id).name}`);
    }

    return (
        <DashboardLayout>
            <div className="max-w-5xl px-6 py-8 lg:px-8 lg:py-10">
                <PageHeader title="Settings" description="Appearance and defaults for new resumes and the optimizer, saved in this browser" />

                <SettingsSection title="Appearance" description="Light, dark, or follow your device's setting. Resumes always preview on white paper.">
                    <ThemeSwitch />
                </SettingsSection>

                <SettingsSection
                    title="Default template"
                    description="New resumes start with this template. You can switch a resume's template at any time in the builder."
                >
                    <div role="radiogroup" aria-label="Default template" className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {TEMPLATES.map((t) => {
                            const selected = prefs.defaultTemplate === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => chooseTemplate(t.id)}
                                    className={`group rounded-xl border bg-card p-2 text-left transition-colors ${selected
                                        ? "border-primary shadow-[0_0_0_1px_var(--primary)]"
                                        : "hover:border-foreground/20"
                                        }`}
                                >
                                    <div className="overflow-hidden rounded-[4px] ring-1 ring-black/5">
                                        <TemplateThumb template={t} resume={sampleResume} />
                                    </div>
                                    <div className="flex items-center justify-between gap-2 px-1 pt-2.5 pb-0.5">
                                        <span className="truncate text-sm font-medium">{t.name}</span>
                                        {selected && <Check className="size-4 shrink-0 text-primary" strokeWidth={2} />}
                                    </div>
                                    <p className="truncate px-1 text-xs text-muted-foreground">{t.industries.slice(0, 2).join(", ")}</p>
                                </button>
                            );
                        })}
                    </div>
                </SettingsSection>

                <SettingsSection
                    title="Optimizer defaults"
                    description="Starting values in Job details on the Optimize page. You can still change them for each resume."
                >
                    <div className="grid max-w-xl gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label>Experience level</Label>
                            <Select
                                value={prefs.experienceLevel || "auto"}
                                onValueChange={(v) => update({ experienceLevel: (v === "auto" ? "" : v) as Preferences["experienceLevel"] })}
                            >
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
                            <Label>Tone</Label>
                            <Select value={prefs.tone} onValueChange={(v) => update({ tone: v as Preferences["tone"] })}>
                                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="professional">Professional</SelectItem>
                                    <SelectItem value="impact">Results first</SelectItem>
                                    <SelectItem value="technical">Technical</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Length</Label>
                            <Select value={prefs.resumeLength} onValueChange={(v) => update({ resumeLength: v as Preferences["resumeLength"] })}>
                                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="1">1 page</SelectItem>
                                    <SelectItem value="2">2 pages</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </SettingsSection>

                <SettingsSection
                    title="Reset"
                    description="Go back to the Classic ATS template and the standard optimizer settings."
                >
                    <Button
                        variant="outline"
                        onClick={() => {
                            resetPreferences();
                            toast.success("Settings reset");
                        }}
                    >
                        Reset settings
                    </Button>
                </SettingsSection>
            </div>
        </DashboardLayout>
    );
}
