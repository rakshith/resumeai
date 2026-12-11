import Link from "next/link";

/** A sheet with two lines of text; the last line is the ink-green keyword mark. */
export function BrandMark({ className = "size-5" }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="3.75" y="2.75" width="12.5" height="14.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 7.5h6M7 10.5h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M7 13.5h4" stroke="var(--mark)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
    );
}

export function Brand({ href = "/", className = "" }: { href?: string; className?: string }) {
    return (
        <Link href={href} className={`inline-flex items-center gap-2 text-[17px] font-medium leading-none ${className}`}>
            <BrandMark />
            ResumeAI
        </Link>
    );
}
