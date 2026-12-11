import Link from "next/link";
import { Brand } from "@/components/Brand";
import { HeaderActions } from "@/components/marketing/HeaderActions";

const LINKS = [
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#templates", label: "Templates" },
    { href: "/pricing", label: "Pricing" },
    { href: "/#faq", label: "FAQ" },
];

/** Floating bar: a raised surface with a hairline, so it reads apart from the page as it scrolls. */
export function SiteHeader() {
    return (
        <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
            <div className="mx-auto flex h-14 max-w-[1240px] items-center gap-6 rounded-2xl border border-paper-ink/10 bg-paper-raised/80 pr-2 pl-4 shadow-[0_1px_2px_rgba(40,30,20,0.05),0_8px_24px_-12px_rgba(40,30,20,0.18)] backdrop-blur-md sm:pl-5">
                <Brand />

                <nav aria-label="Main" className="hidden items-center gap-1 text-sm md:flex">
                    {LINKS.map((l) => (
                        <Link
                            key={l.href}
                            href={l.href}
                            className="rounded-lg px-3 py-1.5 text-paper-ink-2 transition-colors hover:bg-paper-ink/[0.06] hover:text-paper-ink"
                        >
                            {l.label}
                        </Link>
                    ))}
                </nav>

                <HeaderActions links={LINKS} />
            </div>
        </header>
    );
}
