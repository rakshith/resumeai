"use client";

import { useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { TemplateThumb } from "@/components/resume/TemplateThumb";
import { sampleResume } from "@/lib/resume/document";
import { ALL_INDUSTRIES, TEMPLATES } from "@/lib/resume/templates";

export default function TemplatesPage() {
    const [industry, setIndustry] = useState<string | null>(null);
    const shown = industry ? TEMPLATES.filter((t) => t.industries.includes(industry)) : TEMPLATES;

    return (
        <DashboardLayout>
            <div className="px-6 py-8 lg:px-8 lg:py-10">
                <PageHeader
                    title="Templates"
                    description="Every template is single column and readable by applicant tracking systems. Switch any time without retyping."
                />

                <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by industry">
                    <FilterChip active={!industry} onClick={() => setIndustry(null)}>All</FilterChip>
                    {ALL_INDUSTRIES.map((i) => (
                        <FilterChip key={i} active={industry === i} onClick={() => setIndustry(i)}>
                            {i}
                        </FilterChip>
                    ))}
                </div>

                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {shown.map((t) => (
                        <article key={t.id} className="group overflow-hidden rounded-xl border bg-card shadow-xs transition-colors hover:border-foreground/20">
                            <div className="border-b bg-muted/40 p-4">
                                <div className="overflow-hidden rounded-sm shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/5">
                                    <TemplateThumb template={t} resume={sampleResume} />
                                </div>
                            </div>
                            <div className="space-y-3 p-4">
                                <div className="flex items-center gap-2">
                                    <span className="size-2.5 rounded-full" style={{ background: t.accent }} />
                                    <h2 className="font-medium">{t.name}</h2>
                                </div>
                                <p className="text-sm text-muted-foreground">{t.description}</p>
                                <p className="text-xs text-muted-foreground">{t.industries.join(" · ")}</p>
                                <Button asChild variant="outline" className="w-full">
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
            className={`h-8 rounded-lg border px-3 text-[13px] transition-colors ${
                active ? "border-foreground/15 bg-accent font-medium text-foreground" : "bg-card text-muted-foreground hover:text-foreground"
            }`}
        >
            {children}
        </button>
    );
}
