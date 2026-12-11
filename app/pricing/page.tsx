import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { TEMPLATES } from "@/lib/resume/templates";

export const metadata: Metadata = {
    title: "Pricing",
    description: "ResumeAI is free to use while paid plans are being set up.",
    alternates: { canonical: "/pricing" },
};

const INCLUDED = [
    "Resume optimizer, tailored to each job post",
    "Upload PDF, Word, OpenDocument or a photo of your resume",
    "Resume builder with help on every section",
    `All ${TEMPLATES.length} templates`,
    "PDF and Word exports",
    "Resumes saved to your account",
];

export default function Pricing() {
    return (
        <div className="paper-page min-h-screen bg-paper text-paper-ink">
            <SiteHeader />
            <main className="mx-auto max-w-[1240px] px-6 pt-16 pb-24 lg:px-8 lg:pt-24">
                <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-20">
                    <div>
                        <p className="font-mono text-xs text-paper-ink-3">Pricing</p>
                        <h1 className="mt-3 font-serif text-[44px] font-normal leading-[1.08] tracking-[-0.02em] sm:text-[56px]">
                            Free while we set up plans
                        </h1>
                        <p className="mt-5 max-w-md text-[17px] leading-[1.6] text-paper-ink-2">
                            Everything in ResumeAI is free to use right now. Paid plans haven&apos;t been set yet; when they are, they&apos;ll
                            appear here, and nothing will be charged without your say-so.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-paper-ink/10 bg-card p-8 text-card-foreground shadow-[0_1px_2px_rgba(40,30,20,0.04)]">
                        <div className="flex items-baseline justify-between gap-4">
                            <h2 className="text-xl font-medium">Free</h2>
                            <p className="tabular-nums">
                                <span className="font-serif text-[44px] leading-none">$0</span>
                                <span className="ml-1 text-sm text-muted-foreground">a month</span>
                            </p>
                        </div>
                        <p className="mt-2 text-[15px] text-muted-foreground">Everything, for everyone, for now</p>
                        <ul className="mt-8 space-y-3 border-t pt-8">
                            {INCLUDED.map((item) => (
                                <li key={item} className="flex gap-3 text-[15px] leading-[1.55]">
                                    <Check className="mt-[3px] size-4 shrink-0 text-primary" strokeWidth={2} />
                                    {item}
                                </li>
                            ))}
                        </ul>
                        <Link
                            href="/dashboard"
                            className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[opacity,transform] hover:opacity-90 active:scale-[0.98]"
                        >
                            Start now <ArrowRight className="size-4" strokeWidth={1.75} />
                        </Link>
                        <p className="mt-3 text-center text-xs text-muted-foreground">No card needed. No account needed to optimize.</p>
                    </div>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
