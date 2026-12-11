import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/components/Brand";
import { ThemeSwitch } from "@/components/ThemeToggle";

const COLUMNS = [
    {
        title: "Product",
        links: [
            { href: "/dashboard", label: "Optimize a resume" },
            { href: "/dashboard/builder/new", label: "Build a resume" },
            { href: "/#templates", label: "Templates" },
            { href: "/pricing", label: "Pricing" },
        ],
    },
    {
        title: "Help",
        links: [
            { href: "/#faq", label: "FAQ" },
            { href: "/contact", label: "Contact" },
            { href: "/forgot-password", label: "Reset your password" },
        ],
    },
    {
        title: "Legal",
        links: [
            { href: "/privacy", label: "Privacy policy" },
            { href: "/terms", label: "Terms of use" },
        ],
    },
];

/**
 * A dark ink band in both themes. The `dark` class scopes the dark tokens to the
 * footer, so the theme switch and text inside it use their dark values.
 */
export function SiteFooter() {
    return (
        <footer className="dark overflow-hidden border-t border-paper-ink/10 bg-[#121110] text-paper-ink">
            <div className="mx-auto max-w-[1240px] px-6 pt-20 lg:px-8">
                <div className="grid gap-12 lg:grid-cols-[1.5fr_repeat(3,1fr)]">
                    <div className="max-w-sm">
                        <Brand />
                        <p className="mt-5 text-[15px] leading-[1.6] text-paper-ink-2">
                            Rewrite your resume for the job you want, or build one from scratch, in a format applicant tracking systems can read.
                        </p>
                        <Link
                            href="/dashboard"
                            className="group mt-7 inline-flex h-10 items-center gap-1.5 rounded-xl bg-paper-ink px-4 text-sm font-medium text-[#121110] transition-opacity hover:opacity-90"
                        >
                            Get started free
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                        </Link>
                    </div>
                    {COLUMNS.map((col) => (
                        <div key={col.title}>
                            <p className="font-mono text-xs text-paper-ink-3">{col.title}</p>
                            <ul className="mt-5 space-y-3 text-[15px]">
                                {col.links.map((l) => (
                                    <li key={l.href}>
                                        <Link href={l.href} className="text-paper-ink-2 transition-colors hover:text-paper-ink">
                                            {l.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-16 flex flex-col gap-4 border-t border-paper-ink/10 py-6 text-sm text-paper-ink-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="tabular-nums">© {new Date().getFullYear()} ResumeAI. Resumes stay private to your account.</span>
                    <ThemeSwitch size="sm" />
                </div>
            </div>

            {/* Wordmark set large and cropped by the bottom edge */}
            <p
                aria-hidden
                className="pointer-events-none mx-auto -mb-[0.24em] max-w-[1240px] px-4 text-center font-serif text-[22vw] leading-[0.9] tracking-[-0.04em] text-paper-ink/[0.07] select-none lg:text-[260px]"
            >
                ResumeAI
            </p>
        </footer>
    );
}
