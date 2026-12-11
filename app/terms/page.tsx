import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/marketing/LegalPage";

export const metadata: Metadata = {
    title: "Terms of use",
    description: "The terms for using ResumeAI.",
    alternates: { canonical: "/terms" },
};

export default function TermsPage() {
    return (
        <LegalPage
            title="Terms of use"
            updated="December 11, 2026"
            intro={<p>These terms apply when you use ResumeAI. By using it, or by creating an account, you agree to them.</p>}
        >
            <LegalSection title="The service">
                <p>
                    ResumeAI helps you rewrite a resume for a job post, build a resume from templates, and export it as a PDF or Word file.
                    It uses AI models to suggest and rewrite text.
                </p>
            </LegalSection>

            <LegalSection title="Your content">
                <p>
                    You own the resumes and text you add. You give us permission to store and process them only as needed to provide the
                    service to you, as described in the <Link href="/privacy">privacy policy</Link>.
                </p>
                <p>Only add content you have the right to use, and don&apos;t add other people&apos;s personal data without their permission.</p>
            </LegalSection>

            <LegalSection title="Check what the AI writes">
                <p>
                    Suggestions and rewrites are produced by AI models and can be wrong or incomplete. Read every line before you use it.
                    You are responsible for what your resume says, and it should describe your real experience accurately.
                </p>
                <p>ResumeAI doesn&apos;t guarantee that a resume will pass a particular screening system, or lead to an interview or a job.</p>
            </LegalSection>

            <LegalSection title="Your account">
                <ul>
                    <li>Keep your password to yourself, and tell us if you think someone else has used your account.</li>
                    <li>You can delete your account at any time from Profile.</li>
                </ul>
            </LegalSection>

            <LegalSection title="Acceptable use">
                <p>Don&apos;t use ResumeAI to:</p>
                <ul>
                    <li>break the law, or create misleading or fraudulent documents;</li>
                    <li>upload malware or content you don&apos;t have the right to share;</li>
                    <li>try to get around its security, limits or access controls;</li>
                    <li>send automated or bulk requests, or resell access without our permission.</li>
                </ul>
                <p>We may suspend or close accounts that break these rules.</p>
            </LegalSection>

            <LegalSection title="Availability and changes">
                <p>
                    We work to keep ResumeAI available, but it&apos;s provided as is, and features may change. ResumeAI is free to use at the
                    moment; if paid plans are introduced, their prices and terms will be shown before you&apos;re charged anything.
                </p>
            </LegalSection>

            <LegalSection title="Liability">
                <p>
                    To the extent the law allows, ResumeAI isn&apos;t liable for indirect or consequential losses, or for decisions made by
                    employers or their screening systems. Nothing in these terms limits rights you have that can&apos;t be limited by law.
                </p>
            </LegalSection>

            <LegalSection title="Changes to these terms">
                <p>
                    We may update these terms. We&apos;ll change the date at the top of this page, and tell you about significant changes
                    before they take effect. Questions? <Link href="/contact">Contact us</Link>.
                </p>
            </LegalSection>
        </LegalPage>
    );
}
