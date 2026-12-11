import Link from "next/link";
import { Brand } from "@/components/Brand";

const LINKS = [
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#templates", label: "Templates" },
    { href: "/pricing", label: "Pricing" },
    { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
    return (
        <header className="sticky top-0 z-40 border-b border-transparent bg-paper/90 backdrop-blur-sm supports-[backdrop-filter]:bg-paper/80">
            <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-8 px-6 lg:px-8">
                <Brand />
                <nav aria-label="Main" className="hidden items-center gap-6 text-sm md:flex">
                    {LINKS.map((l) => (
                        <Link key={l.href} href={l.href} className="text-paper-ink-2 transition-colors hover:text-paper-ink">
                            {l.label}
                        </Link>
                    ))}
                </nav>
                <div className="ml-auto flex items-center gap-5 text-sm">
                    <Link href="/login" className="hidden text-paper-ink-2 transition-colors hover:text-paper-ink sm:inline">
                        Sign in
                    </Link>
                    <Link
                        href="/dashboard"
                        className="inline-flex h-9 items-center rounded-lg bg-paper-ink px-4 font-medium text-paper transition-opacity hover:opacity-90"
                    >
                        Dashboard
                    </Link>
                </div>
            </div>
        </header>
    );
}
