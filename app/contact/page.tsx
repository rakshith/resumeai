import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, KeyRound, Mail, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";

export const metadata: Metadata = {
    title: "Contact",
    description: "Get help with ResumeAI, your account or your data.",
    alternates: { canonical: "/contact" },
};

// The address is a runtime setting (CONTACT_EMAIL), so read it per request.
export const dynamic = "force-dynamic";

const SELF_SERVE = [
    { icon: KeyRound, title: "Forgot your password", body: "Get a reset link by email.", href: "/forgot-password", cta: "Reset password" },
    { icon: ShieldCheck, title: "Download or delete your data", body: "Both are in Profile, under Your data and Delete account.", href: "/dashboard/profile", cta: "Open profile" },
];

export default function ContactPage() {
    const email = process.env.CONTACT_EMAIL?.trim();

    return (
        <div className="paper-page min-h-screen bg-paper text-paper-ink">
            <SiteHeader />
            <main className="mx-auto max-w-[1240px] px-6 pt-16 pb-24 lg:px-8 lg:pt-24">
                <div className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
                    <div>
                        <p className="font-mono text-xs text-paper-ink-3">Contact</p>
                        <h1 className="mt-3 font-serif text-[44px] font-normal leading-[1.08] tracking-[-0.02em]">
                            Questions, problems or feedback
                        </h1>
                        <p className="mt-5 max-w-md text-[17px] leading-[1.6] text-paper-ink-2">
                            Tell us what happened and, if it&apos;s about your account, the email you signed up with. Please don&apos;t send
                            your password.
                        </p>

                        {email ? (
                            <a
                                href={`mailto:${email}`}
                                className="mt-8 inline-flex h-12 items-center gap-2.5 rounded-[10px] bg-[#1f6f4a] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#195c3d]"
                            >
                                <Mail className="size-4" strokeWidth={1.75} />
                                {email}
                            </a>
                        ) : (
                            <p className="mt-8 max-w-md rounded-xl border border-paper-ink/10 bg-paper-raised px-5 py-4 text-[15px] text-paper-ink-2">
                                Email support isn&apos;t set up yet. Until it is, the answers to most questions are in the{" "}
                                <Link href="/#faq" className="font-medium text-mark hover:underline">FAQ</Link>.
                            </p>
                        )}
                    </div>

                    <div>
                        <p className="text-sm font-medium">You can do these yourself, right now</p>
                        <ul className="mt-4 divide-y divide-paper-ink/10 border-y border-paper-ink/10">
                            {SELF_SERVE.map(({ icon: Icon, title, body, href, cta }) => (
                                <li key={title} className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex gap-4">
                                        <Icon className="mt-0.5 size-5 shrink-0 text-paper-ink-3" strokeWidth={1.5} />
                                        <div>
                                            <p className="text-[15px] font-medium">{title}</p>
                                            <p className="mt-1 text-[15px] text-paper-ink-2">{body}</p>
                                        </div>
                                    </div>
                                    <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 pl-9 text-[15px] font-medium text-mark hover:underline sm:pl-0">
                                        {cta} <ArrowRight className="size-4" strokeWidth={1.75} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
