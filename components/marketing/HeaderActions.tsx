"use client";

import Link from "next/link";
import { ArrowRight, Menu } from "lucide-react";
import { useSession } from "@/lib/backend/useSession";

const primary =
    "group inline-flex h-10 items-center gap-1.5 rounded-xl bg-paper-ink px-4 font-medium text-paper shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-opacity hover:opacity-90";
const quiet =
    "rounded-lg px-3 py-1.5 text-paper-ink-2 transition-colors hover:bg-paper-ink/[0.06] hover:text-paper-ink";

/** Signed out: Sign in and Get started. Signed in: Dashboard only. */
export function HeaderActions({ links }: { links: { href: string; label: string }[] }) {
    const session = useSession();
    const signedIn = session.status === "signed-in";
    const ready = session.status !== "loading";

    const menuLinks = signedIn ? links : [...links, { href: "/login", label: "Sign in" }];

    return (
        <div className="ml-auto flex items-center gap-1.5 text-sm">
            {/* Keeps its width while the session loads, so nothing jumps */}
            <div className={`flex items-center gap-1.5 transition-opacity duration-150 ${ready ? "opacity-100" : "opacity-0"}`}>
                {signedIn ? (
                    <Link href="/dashboard" className={primary}>
                        Dashboard
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                    </Link>
                ) : (
                    <>
                        <Link href="/login" className={`hidden sm:inline ${quiet}`}>
                            Sign in
                        </Link>
                        <Link href="/dashboard" className={primary}>
                            Get started
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                        </Link>
                    </>
                )}
            </div>

            <details className="relative md:hidden [&_summary::-webkit-details-marker]:hidden">
                <summary
                    aria-label="Menu"
                    className="flex size-10 cursor-pointer list-none items-center justify-center rounded-xl text-paper-ink-2 transition-colors hover:bg-paper-ink/[0.06]"
                >
                    <Menu className="size-5" strokeWidth={1.5} />
                </summary>
                <nav
                    aria-label="Mobile"
                    className="absolute top-12 right-0 w-52 rounded-xl border border-paper-ink/10 bg-paper p-1.5 shadow-[0_12px_32px_-8px_rgba(40,30,20,0.25)]"
                >
                    {menuLinks.map((l) => (
                        <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-paper-ink-2 hover:bg-paper-ink/[0.06] hover:text-paper-ink">
                            {l.label}
                        </Link>
                    ))}
                </nav>
            </details>
        </div>
    );
}
