"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { TemplateThumb } from "@/components/resume/TemplateThumb";
import { sampleResume } from "@/lib/resume/document";
import { ALL_INDUSTRIES, TEMPLATES } from "@/lib/resume/templates";

export default function TemplatesPage() {
    const [industry, setIndustry] = useState<string | null>(null);
    const shown = industry ? TEMPLATES.filter((t) => t.industries.includes(industry)) : TEMPLATES;

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 lg:p-8 space-y-6">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Templates</h1>
                    <p className="text-muted-foreground mt-1 text-sm md:text-base">
                        Every template is ATS-friendly. Pick one to start — you can switch any time without retyping.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by industry">
                    <FilterChip active={!industry} onClick={() => setIndustry(null)}>All</FilterChip>
                    {ALL_INDUSTRIES.map((i) => (
                        <FilterChip key={i} active={industry === i} onClick={() => setIndustry(i)}>
                            {i}
                        </FilterChip>
                    ))}
                </div>

                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {shown.map((t) => (
                        <article key={t.id} className="group overflow-hidden rounded-xl border bg-card shadow-xs transition-shadow hover:shadow-lg">
                            <div className="border-b bg-muted/40 p-4">
                                <div className="overflow-hidden rounded-sm shadow-md ring-1 ring-black/5">
                                    <TemplateThumb template={t} resume={sampleResume} />
                                </div>
                            </div>
                            <div className="space-y-3 p-4">
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full" style={{ background: t.accent }} />
                                    <h2 className="font-semibold">{t.name}</h2>
                                </div>
                                <p className="text-sm text-muted-foreground">{t.description}</p>
                                <p className="text-xs text-muted-foreground">{t.industries.join(" · ")}</p>
                                <Button asChild className="w-full">
                                    <Link href={`/dashboard/builder/new?template=${t.id}`}>Use this template</Link>
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </DashboardLayout>
    );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                active ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"
            }`}
        >
            {children}
        </button>
    );
}
