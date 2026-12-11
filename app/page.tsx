import type { Metadata } from "next";
import Link from "next/link";
import {
    ArrowRight,
    Check,
    FileDown,
    FilePen,
    FileSearch,
    FileText,
    LockKeyhole,
    ScanText,
    Trash2,
    Wand2,
} from "lucide-react";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { TemplateThumb } from "@/components/resume/TemplateThumb";
import { MAX_PAGES, MAX_UPLOAD_LABEL } from "@/lib/documents/formats";
import { sampleResume } from "@/lib/resume/document";
import { TEMPLATES } from "@/lib/resume/templates";

export const metadata: Metadata = {
    alternates: { canonical: "/" },
};

const STEPS = [
    {
        title: "Add your resume",
        body: `Paste the text, or upload a PDF, Word or OpenDocument file, or a photo of a printed page. Files up to ${MAX_UPLOAD_LABEL}; the first ${MAX_PAGES} pages are read.`,
    },
    {
        title: "Add the job post",
        body: "Paste the job description and, if you like, the role, your experience level, the tone and the length you want.",
    },
    {
        title: "Review and export",
        body: "See what was changed and why, check every line, then download a PDF or a Word file.",
    },
];

const OPTIMIZER = [
    "Summary and bullets rewritten around the job post's keywords",
    "Only facts already in your resume: nothing is invented",
    "A short list of what was likely getting it filtered out, and what changed",
    "Works without an account",
];

const BUILDER = [
    "Guided sections for experience, education, skills, projects and certifications",
    "Help writing your summary, polishing bullets and suggesting skills",
    "Switch templates at any time without retyping",
    "Saved to your account as you type",
];

const ATS_RULES = [
    { title: "One column", body: "Read top to bottom in the order a recruiter reads it, with no side panels or tables to scramble." },
    { title: "Real text", body: "Every word is selectable text in the PDF, not an image, so it can be searched and parsed." },
    { title: "Standard headings", body: "Experience, Education and Skills where parsers look for them." },
    { title: "Plain fonts", body: "Built-in fonts that render the same on every system, with no icons in place of words." },
];

const DATA = [
    { icon: ScanText, title: "Uploads aren't kept", body: "A file you upload is read for its text and then discarded. It isn't stored." },
    { icon: LockKeyhole, title: "Resumes are private", body: "Resumes you build are saved to your account, and only you can open them." },
    { icon: Trash2, title: "Delete everything", body: "Download all your resumes, or delete your account and everything in it, from your profile." },
];

const FAQ = [
    {
        q: "What is an applicant tracking system?",
        a: "Software employers use to collect applications and search them. It reads the text of your resume and matches it against the job, so a resume it can't read, or one that never uses the job's own words, can be passed over before a person sees it.",
    },
    {
        q: "Will it make things up?",
        a: "No. It rewrites and reorders what is already in your resume and won't add jobs, skills, dates or numbers you didn't give it. Read the result before you send it: you know your work best.",
    },
    {
        q: "Which files can I upload?",
        a: `PDF, Word (DOCX and DOC), OpenDocument (ODT), plain text, and photos or scans as PNG, JPG or WEBP. Files can be up to ${MAX_UPLOAD_LABEL}, and the first ${MAX_PAGES} pages are read.`,
    },
    {
        q: "Do I need an account?",
        a: "Not to optimize a resume. You need one to build resumes from scratch, because they're saved to your account so you can come back to them.",
    },
    {
        q: "Is my resume stored?",
        a: "Files you upload to the optimizer are read and discarded. Resumes you build are stored in your account and only you can see them. See the privacy policy for the details.",
    },
    {
        q: "What does it cost?",
        a: "Everything is free to use right now. Paid plans haven't been set yet; the pricing page will show them when they are.",
    },
    {
        q: "Can I delete my account?",
        a: "Yes. Open Profile in the dashboard and choose Delete account. It removes your account and every resume saved in it.",
    },
];

function SectionHeading({ eyebrow, title, body }: { eyebrow?: string; title: string; body?: string }) {
    return (
        <div className="max-w-2xl">
            {eyebrow && <p className="font-mono text-xs text-paper-ink-3">{eyebrow}</p>}
            <h2 className="mt-3 font-serif text-[34px] font-normal leading-[1.12] tracking-[-0.015em] sm:text-[40px]">{title}</h2>
            {body && <p className="mt-4 text-[17px] leading-[1.6] text-paper-ink-2">{body}</p>}
        </div>
    );
}

function CheckList({ items }: { items: string[] }) {
    return (
        <ul className="mt-6 space-y-3">
            {items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-[1.55] text-paper-ink-2">
                    <Check className="mt-[3px] size-4 shrink-0 text-mark" strokeWidth={2} />
                    {item}
                </li>
            ))}
        </ul>
    );
}

/** A keyword from the job post, marked the way the product marks it. */
function Kw({ children }: { children: React.ReactNode }) {
    return (
        <span className="underline decoration-[#1f6f4a] decoration-[1.5px] underline-offset-[3px]">{children}</span>
    );
}

/** The hero's moment: an A4 sheet mid-edit, with one bullet rewritten for the job post. */
function ResumeSheet() {
    return (
        <div className="relative mx-auto w-full max-w-[560px] rounded-t-[6px] bg-white px-6 pt-8 pb-0 text-[#1c1c1c] shadow-[0_1px_2px_rgba(40,30,20,0.06),0_24px_48px_-12px_rgba(40,30,20,0.18)] sm:px-12 sm:pt-12">
            <header className="border-b border-black/10 pb-4">
                <p className="text-[22px] font-medium leading-tight">Maya Okafor</p>
                <p className="mt-1 text-[13px] text-[#525252]">Senior Frontend Engineer</p>
                <p className="mt-2 text-[11px] text-[#6b6b6b] tabular-nums">maya.okafor@mail.com · +351 912 448 107 · Lisbon</p>
            </header>

            <section className="pt-4">
                <p className="text-[11px] font-medium text-[#6b6b6b]">Summary</p>
                <p className="mt-1.5 text-[12px] leading-[1.6]">
                    Frontend engineer who builds fast, accessible checkout and account flows in <Kw>React</Kw> and{" "}
                    <Kw>TypeScript</Kw>, and mentors the engineers around her.
                </p>
            </section>

            <section className="pt-4">
                <p className="text-[11px] font-medium text-[#6b6b6b]">Experience</p>
                <div className="mt-1.5 flex items-baseline justify-between gap-4 text-[12px]">
                    <p>
                        <span className="font-medium">Senior Frontend Engineer</span>, Lumen Payments
                    </p>
                    <p className="shrink-0 text-[11px] text-[#6b6b6b] tabular-nums">2021 – present</p>
                </div>

                <div className="relative mt-3 rounded-[6px] bg-[#1f6f4a]/[0.08] px-3 py-3 -mx-3">
                    <p className="font-mono text-[11px] text-[#6b6b6b]">Before</p>
                    <p className="mt-0.5 text-[12px] leading-[1.6] text-[#8a8a8a] line-through decoration-[#8a8a8a]/60">
                        Worked on the checkout page and made it faster.
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-[#1f6f4a]">After</p>
                    <p className="mt-0.5 text-[12px] leading-[1.6]">
                        Rebuilt the checkout flow in <Kw>React</Kw> and <Kw>TypeScript</Kw>, cutting{" "}
                        <Kw>page load</Kw> from 4.1 s to 1.6 s.
                    </p>
                </div>

                <ul className="mt-3 space-y-1.5 text-[12px] leading-[1.6]">
                    <li className="flex gap-2">
                        <span className="text-[#9a9a9a]">–</span>
                        <span>
                            Led the move to a shared component library used by 4 product teams, with <Kw>WCAG 2.1 AA</Kw> checks in CI.
                        </span>
                    </li>
                    <li className="flex gap-2">
                        <span className="text-[#9a9a9a]">–</span>
                        <span>Mentored 3 engineers through their first year on the team.</span>
                    </li>
                </ul>

                <div className="mt-4 flex items-baseline justify-between gap-4 text-[12px]">
                    <p>
                        <span className="font-medium">Frontend Engineer</span>, Atlas Travel
                    </p>
                    <p className="shrink-0 text-[11px] text-[#6b6b6b] tabular-nums">2018 – 2021</p>
                </div>
                <ul className="mt-1.5 space-y-1.5 text-[12px] leading-[1.6]">
                    <li className="flex gap-2">
                        <span className="text-[#9a9a9a]">–</span>
                        <span>Built the booking search used by 1.2 million visitors a month.</span>
                    </li>
                    <li className="flex gap-2">
                        <span className="text-[#9a9a9a]">–</span>
                        <span>Added end-to-end tests to the release process, cutting rollbacks from 9 to 2 a quarter.</span>
                    </li>
                </ul>
            </section>

            <section className="pt-4">
                <p className="text-[11px] font-medium text-[#6b6b6b]">Skills</p>
                <p className="mt-1.5 text-[12px] leading-[1.6]">
                    <Kw>React</Kw>, <Kw>TypeScript</Kw>, Next.js, GraphQL, <Kw>accessibility</Kw>, Playwright, design systems
                </p>
            </section>

            <section className="pt-4 pb-12">
                <p className="text-[11px] font-medium text-[#6b6b6b]">Education</p>
                <div className="mt-1.5 flex items-baseline justify-between gap-4 text-[12px]">
                    <p>BSc Computer Science, University of Porto</p>
                    <p className="shrink-0 text-[11px] text-[#6b6b6b] tabular-nums">2018</p>
                </div>
            </section>
        </div>
    );
}

export default function Home() {
    return (
        <div className="paper-page min-h-screen bg-paper text-paper-ink">
            <SiteHeader />

            <main>
                {/* Hero */}
                <section className="mx-auto grid max-w-[1240px] items-center gap-12 overflow-hidden px-6 pt-12 lg:min-h-[calc(100svh-64px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 lg:px-8 lg:pt-0">
                    <div className="max-w-[520px] lg:pb-16">
                        <h1 className="font-serif text-[40px] font-normal leading-[1.06] tracking-[-0.02em] sm:text-[56px] lg:text-[64px] lg:tracking-[-0.03em]">
                            Your resume, rewritten for the job you want
                        </h1>
                        <p className="mt-6 max-w-[36rem] text-lg leading-[1.6] text-paper-ink-2">
                            Paste your resume and the job post. ResumeAI rewrites your summary and bullets around the role&apos;s
                            keywords, without inventing experience, and exports a PDF that applicant tracking systems can read.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/dashboard"
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-[#1f6f4a] px-5 text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-[#195c3d] active:scale-[0.98]"
                            >
                                Optimize my resume
                                <ArrowRight className="size-4" strokeWidth={1.75} />
                            </Link>
                            <Link
                                href="/dashboard/builder/new"
                                className="inline-flex h-12 items-center justify-center rounded-[10px] border border-paper-ink/10 bg-paper-raised px-5 text-[15px] font-medium transition-opacity hover:opacity-80"
                            >
                                Build one from scratch
                            </Link>
                        </div>
                        <p className="mt-5 text-sm text-paper-ink-3">Free to use. No account needed to optimize.</p>
                    </div>

                    <div className="relative self-end lg:pt-12">
                        <ResumeSheet />
                    </div>
                </section>

                {/* How it works */}
                <section id="how-it-works" className="scroll-mt-16 border-t border-paper-ink/10">
                    <div className="mx-auto max-w-[1240px] px-6 py-24 lg:px-8 lg:py-28">
                        <SectionHeading eyebrow="How it works" title="Three steps from the resume you have to the one the job asks for" />
                        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
                            {STEPS.map((step, i) => (
                                <li key={step.title} className="border-t border-paper-ink/15 pt-6">
                                    <span className="font-mono text-sm text-mark tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                                    <h3 className="mt-3 text-lg font-medium">{step.title}</h3>
                                    <p className="mt-2 text-[15px] leading-[1.6] text-paper-ink-2">{step.body}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* Two ways to start */}
                <section className="border-t border-paper-ink/10 bg-paper-raised/50">
                    <div className="mx-auto max-w-[1240px] px-6 py-24 lg:px-8 lg:py-28">
                        <SectionHeading
                            eyebrow="Two ways to start"
                            title="Fix the resume you have, or write a new one"
                        />
                        <div className="mt-14 grid gap-6 lg:grid-cols-2">
                            <article className="rounded-2xl border border-paper-ink/10 bg-paper p-8">
                                <Wand2 className="size-5 text-paper-ink-3" strokeWidth={1.5} />
                                <h3 className="mt-5 text-xl font-medium">Optimizer</h3>
                                <p className="mt-2 text-[15px] leading-[1.6] text-paper-ink-2">
                                    For the resume you already have, tailored to one job at a time.
                                </p>
                                <CheckList items={OPTIMIZER} />
                                <Link href="/dashboard" className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-medium text-mark hover:underline">
                                    Optimize a resume <ArrowRight className="size-4" strokeWidth={1.75} />
                                </Link>
                            </article>
                            <article className="rounded-2xl border border-paper-ink/10 bg-paper p-8">
                                <FilePen className="size-5 text-paper-ink-3" strokeWidth={1.5} />
                                <h3 className="mt-5 text-xl font-medium">Builder</h3>
                                <p className="mt-2 text-[15px] leading-[1.6] text-paper-ink-2">
                                    For starting fresh, section by section, with a live A4 preview.
                                </p>
                                <CheckList items={BUILDER} />
                                <Link href="/dashboard/builder/new" className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-medium text-mark hover:underline">
                                    Build a resume <ArrowRight className="size-4" strokeWidth={1.75} />
                                </Link>
                            </article>
                        </div>
                    </div>
                </section>

                {/* Templates */}
                <section id="templates" className="scroll-mt-16 border-t border-paper-ink/10">
                    <div className="mx-auto max-w-[1240px] px-6 py-24 lg:px-8 lg:py-28">
                        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                            <SectionHeading
                                eyebrow="Templates"
                                title="A template for your kind of work"
                                body="Each one is single column and readable by applicant tracking systems. Pick one now and switch later without retyping."
                            />
                            <Link href="/dashboard/templates" className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-medium text-mark hover:underline">
                                See all templates <ArrowRight className="size-4" strokeWidth={1.75} />
                            </Link>
                        </div>
                        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-6">
                            {TEMPLATES.map((t) => (
                                <li key={t.id}>
                                    <Link href={`/dashboard/builder/new?template=${t.id}`} className="group block">
                                        <div className="overflow-hidden rounded-[4px] shadow-[0_0_0_1px_rgba(40,30,20,0.08),0_8px_24px_-8px_rgba(40,30,20,0.18)] transition-transform group-hover:-translate-y-0.5">
                                            <TemplateThumb template={t} resume={sampleResume} />
                                        </div>
                                        <p className="mt-4 text-[15px] font-medium">{t.name}</p>
                                        <p className="mt-1 text-sm text-paper-ink-3">{t.industries.slice(0, 2).join(", ")}</p>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* ATS-safe output */}
                <section className="border-t border-paper-ink/10 bg-paper-raised/50">
                    <div className="mx-auto grid max-w-[1240px] gap-14 px-6 py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-8 lg:py-28">
                        <SectionHeading
                            eyebrow="Built to be read"
                            title="Resumes a parser reads the way a person does"
                            body="Many resumes are filtered out because software can't read them, not because of what they say. Every PDF and Word file ResumeAI exports follows the same rules."
                        />
                        <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
                            {ATS_RULES.map((r) => (
                                <div key={r.title} className="border-t border-paper-ink/15 pt-5">
                                    <dt className="flex items-center gap-2.5 text-[15px] font-medium">
                                        <FileSearch className="size-[18px] text-paper-ink-3" strokeWidth={1.5} />
                                        {r.title}
                                    </dt>
                                    <dd className="mt-2 text-[15px] leading-[1.6] text-paper-ink-2">{r.body}</dd>
                                </div>
                            ))}
                            <div className="border-t border-paper-ink/15 pt-5 sm:col-span-2">
                                <p className="flex items-center gap-2.5 text-[15px] font-medium">
                                    <FileDown className="size-[18px] text-paper-ink-3" strokeWidth={1.5} />
                                    PDF or Word
                                </p>
                                <p className="mt-2 text-[15px] leading-[1.6] text-paper-ink-2">
                                    Send the PDF where a job post asks for one, or download a DOCX to keep editing in Word or Google Docs.
                                </p>
                            </div>
                        </dl>
                    </div>
                </section>

                {/* Data */}
                <section className="border-t border-paper-ink/10">
                    <div className="mx-auto max-w-[1240px] px-6 py-24 lg:px-8 lg:py-28">
                        <SectionHeading eyebrow="Your data" title="Your resume stays yours" />
                        <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
                            {DATA.map(({ icon: Icon, title, body }) => (
                                <li key={title}>
                                    <Icon className="size-5 text-paper-ink-3" strokeWidth={1.5} />
                                    <h3 className="mt-4 text-[17px] font-medium">{title}</h3>
                                    <p className="mt-2 text-[15px] leading-[1.6] text-paper-ink-2">{body}</p>
                                </li>
                            ))}
                        </ul>
                        <Link href="/privacy" className="mt-10 inline-flex items-center gap-1.5 text-[15px] font-medium text-mark hover:underline">
                            Read the privacy policy <ArrowRight className="size-4" strokeWidth={1.75} />
                        </Link>
                    </div>
                </section>

                {/* FAQ */}
                <section id="faq" className="scroll-mt-16 border-t border-paper-ink/10 bg-paper-raised/50">
                    <div className="mx-auto grid max-w-[1240px] gap-12 px-6 py-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20 lg:px-8 lg:py-28">
                        <div>
                            <SectionHeading eyebrow="FAQ" title="Questions people ask first" />
                            <p className="mt-6 text-[15px] text-paper-ink-2">
                                Something else? <Link href="/contact" className="font-medium text-mark hover:underline">Get in touch</Link>
                            </p>
                        </div>
                        <div className="divide-y divide-paper-ink/10 border-y border-paper-ink/10">
                            {FAQ.map(({ q, a }) => (
                                <details key={q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-medium">
                                        {q}
                                        <span aria-hidden className="relative size-4 shrink-0 text-paper-ink-3">
                                            <span className="absolute top-1/2 left-0 h-px w-4 bg-current" />
                                            <span className="absolute top-0 left-1/2 h-4 w-px bg-current transition-transform group-open:rotate-90" />
                                        </span>
                                    </summary>
                                    <p className="mt-3 max-w-2xl text-[15px] leading-[1.65] text-paper-ink-2">{a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Closing call to action */}
                <section className="border-t border-paper-ink/10">
                    <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-8 px-6 py-24 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-28">
                        <div className="max-w-2xl">
                            <FileText className="size-6 text-paper-ink-3" strokeWidth={1.5} />
                            <h2 className="mt-5 font-serif text-[40px] font-normal leading-[1.08] tracking-[-0.02em] sm:text-[48px]">
                                Start with the resume you already have
                            </h2>
                            <p className="mt-4 text-[17px] leading-[1.6] text-paper-ink-2">
                                Paste it in, add the job post, and see what changes. It takes a few minutes and no account.
                            </p>
                        </div>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <Link
                                href="/dashboard"
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-[#1f6f4a] px-5 text-[15px] font-medium text-white transition-[background-color,transform] hover:bg-[#195c3d] active:scale-[0.98]"
                            >
                                Optimize my resume
                                <ArrowRight className="size-4" strokeWidth={1.75} />
                            </Link>
                            <Link
                                href="/login?mode=sign-up"
                                className="inline-flex h-12 items-center justify-center rounded-[10px] border border-paper-ink/10 bg-paper-raised px-5 text-[15px] font-medium transition-opacity hover:opacity-80"
                            >
                                Create an account
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <SiteFooter />
        </div>
    );
}
