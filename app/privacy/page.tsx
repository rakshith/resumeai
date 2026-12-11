import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/marketing/LegalPage";
import { MAX_PAGES } from "@/lib/documents/formats";

export const metadata: Metadata = {
    title: "Privacy policy",
    description: "What ResumeAI collects, why, who processes it, and how to download or delete your data.",
    alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
    return (
        <LegalPage
            title="Privacy policy"
            updated="December 11, 2026"
            intro={<p>This policy explains what ResumeAI collects when you use it, why, who helps process it, and how you can download or delete it.</p>}
        >
            <LegalSection title="What we collect">
                <ul>
                    <li>
                        <strong>Account details.</strong> Your name, email address and password when you create an account. Passwords are
                        stored hashed by our sign-in service and are never visible to us.
                    </li>
                    <li>
                        <strong>Resumes you build.</strong> Everything you type into the builder, saved to your account so you can come back to it.
                    </li>
                    <li>
                        <strong>Text you optimize.</strong> The resume text you paste or upload, the job description and the job details you
                        choose. These are used to produce your result and are not saved to your account.
                    </li>
                    <li>
                        <strong>Files you upload.</strong> A file uploaded to the optimizer is read for its text (the first {MAX_PAGES} pages)
                        and then discarded. We don&apos;t store the file.
                    </li>
                    <li>
                        <strong>Technical data.</strong> To keep you signed in we store a session in your browser. Our sign-in service records
                        each session&apos;s IP address and browser, which you can see under Profile. Our hosting provider keeps request logs
                        for security and troubleshooting.
                    </li>
                    <li>
                        <strong>Preferences.</strong> Your default template, optimizer defaults and theme are kept in your browser&apos;s
                        storage, not on our servers.
                    </li>
                </ul>
                <p>We don&apos;t use advertising or analytics trackers, and we don&apos;t sell your data.</p>
            </LegalSection>

            <LegalSection title="How we use it">
                <ul>
                    <li>To provide the service: rewriting, building, previewing and exporting your resumes.</li>
                    <li>To keep your account signed in and secure, and to detect abuse.</li>
                    <li>To answer you when you contact us.</li>
                </ul>
            </LegalSection>

            <LegalSection title="Who processes it">
                <p>We use these providers to run ResumeAI. They process data on our behalf, under their own terms and data policies:</p>
                <ul>
                    <li><strong>Amazon Web Services</strong> hosts the app and stores your account and saved resumes.</li>
                    <li>
                        <strong>Vercel AI Gateway</strong> routes requests to the AI model providers that rewrite text and suggest content,
                        such as OpenAI. The text needed for each request is sent to them.
                    </li>
                    <li><strong>Mistral AI</strong> extracts the text from files you upload.</li>
                </ul>
            </LegalSection>

            <LegalSection title="How long we keep it">
                <ul>
                    <li>Your account and saved resumes are kept until you delete them or your account.</li>
                    <li>Deleting your account removes it and every resume saved in it straight away.</li>
                    <li>Uploaded files aren&apos;t kept. Request logs are kept by our hosting provider for a limited time.</li>
                </ul>
            </LegalSection>

            <LegalSection title="Your choices">
                <ul>
                    <li>Edit your name and password, and sign out other devices, under Profile.</li>
                    <li>Download all your saved resumes as one file under Profile, Your data.</li>
                    <li>Delete your account and everything in it under Profile, Delete account.</li>
                    <li>Clear your preferences by resetting them on the Settings page, or by clearing your browser&apos;s storage.</li>
                </ul>
                <p>
                    For anything else, including a copy of the data we hold about you, <Link href="/contact">contact us</Link>.
                </p>
            </LegalSection>

            <LegalSection title="Children">
                <p>ResumeAI is not meant for children under 16, and we don&apos;t knowingly collect their data.</p>
            </LegalSection>

            <LegalSection title="Changes to this policy">
                <p>
                    If we change this policy we&apos;ll update the date at the top of this page. If a change affects how we use data you&apos;ve
                    already given us, we&apos;ll tell you before it takes effect.
                </p>
            </LegalSection>
        </LegalPage>
    );
}
