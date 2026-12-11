import Link from "next/link";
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

export function SiteFooter() {
    return (
        <footer className="border-t border-paper-ink/10 bg-paper text-paper-ink">
            <div className="mx-auto grid max-w-[1240px] gap-12 px-6 py-16 lg:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-8">
                <div className="max-w-xs">
                    <Brand />
                    <p className="mt-4 text-sm leading-[1.6] text-paper-ink-2">
                        Rewrite your resume for the job you want, or build one from scratch, in a format applicant tracking systems can read.
                    </p>
                </div>
                {COLUMNS.map((col) => (
                    <div key={col.title}>
                        <p className="text-sm font-medium">{col.title}</p>
                        <ul className="mt-4 space-y-3 text-sm">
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
            <div className="border-t border-paper-ink/10">
                <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-6 py-6 text-sm text-paper-ink-3 sm:flex-row sm:items-center sm:justify-between lg:px-8">
                    <span className="tabular-nums">© {new Date().getFullYear()} ResumeAI</span>
                    <ThemeSwitch size="sm" />
                </div>
            </div>
        </footer>
    );
}

