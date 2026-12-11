import type { ReactNode } from "react";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";

/** Long-form text page (privacy, terms) on the marketing shell. */
export function LegalPage({ title, updated, intro, children }: {
    title: string;
    updated: string;
    intro?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="paper-page min-h-screen bg-paper text-paper-ink">
            <SiteHeader />
            <main className="mx-auto max-w-[720px] px-6 pt-16 pb-24 lg:pt-24">
                <p className="font-mono text-xs text-paper-ink-3">Last updated {updated}</p>
                <h1 className="mt-3 font-serif text-[44px] font-normal leading-[1.08] tracking-[-0.02em]">{title}</h1>
                {intro && <div className="mt-6 text-[17px] leading-[1.65] text-paper-ink-2">{intro}</div>}
                <div className="legal mt-12 space-y-10 text-[15px] leading-[1.7] text-paper-ink-2">{children}</div>
            </main>
            <SiteFooter />
        </div>
    );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-3 [&_a]:font-medium [&_a]:text-mark [&_a:hover]:underline [&_strong]:font-medium [&_strong]:text-paper-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
            <h2 className="text-xl font-medium text-paper-ink">{title}</h2>
            {children}
        </section>
    );
}
