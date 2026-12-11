import Link from "next/link";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";

export default function NotFound() {
    return (
        <div className="paper-page flex min-h-screen flex-col bg-paper text-paper-ink">
            <SiteHeader />
            <main className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col justify-center px-6 py-24 lg:px-8">
                <p className="font-mono text-sm text-paper-ink-3 tabular-nums">404</p>
                <h1 className="mt-3 font-serif text-[44px] font-normal leading-[1.08] tracking-[-0.02em] sm:text-[56px]">
                    This page isn&apos;t here
                </h1>
                <p className="mt-4 max-w-md text-[17px] leading-[1.6] text-paper-ink-2">
                    The link may be old, or the page may have moved. Your saved resumes are still in your dashboard.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Link href="/dashboard/resumes" className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[#1f6f4a] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#195c3d]">
                        My resumes
                    </Link>
                    <Link href="/" className="inline-flex h-11 items-center justify-center rounded-[10px] border border-paper-ink/10 bg-paper-raised px-5 text-[15px] font-medium transition-opacity hover:opacity-80">
                        Home
                    </Link>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
