import type { ResumeData } from "@/lib/resumeData";

/**
 * The single JSON shape every resume is stored, edited, previewed and exported in.
 * Templates only change how it looks, never its shape.
 */
export interface ResumeExperience {
    company: string;
    role: string;
    location: string;
    duration: string;
    bullets: string[];
}

export interface ResumeEducation {
    degree: string;
    institution: string;
    year: string;
}

export interface ResumeDocument {
    name: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    links: string[];
    summary: string;
    skills: string[];
    experience: ResumeExperience[];
    education: ResumeEducation[];
    projects: string[];
    certifications: string[];
}

export const SECTION_KEYS = [
    "summary",
    "skills",
    "experience",
    "projects",
    "education",
    "certifications",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const DEFAULT_SECTION_LABELS: Record<SectionKey, string> = {
    summary: "Professional Summary",
    skills: "Skills",
    experience: "Professional Experience",
    projects: "Projects",
    education: "Education",
    certifications: "Certifications",
};

export function emptyExperience(): ResumeExperience {
    return { company: "", role: "", location: "", duration: "", bullets: [""] };
}

export function emptyEducation(): ResumeEducation {
    return { degree: "", institution: "", year: "" };
}

export function emptyResume(): ResumeDocument {
    return {
        name: "",
        title: "",
        email: "",
        phone: "",
        location: "",
        links: [],
        summary: "",
        skills: [],
        experience: [emptyExperience()],
        education: [emptyEducation()],
        projects: [],
        certifications: [],
    };
}

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const strList = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

/** Turns any stored or AI-produced resume JSON into a complete ResumeDocument. */
export function normalizeResume(input: unknown): ResumeDocument {
    const r = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
    const experience = Array.isArray(r.experience) ? r.experience : [];
    const education = Array.isArray(r.education) ? r.education : [];
    return {
        name: str(r.name),
        title: str(r.title),
        email: str(r.email),
        phone: str(r.phone),
        location: str(r.location),
        links: strList(r.links),
        summary: str(r.summary),
        skills: strList(r.skills),
        experience: experience
            .filter((e): e is Record<string, unknown> => !!e && typeof e === "object")
            .map((e) => ({
                company: str(e.company),
                role: str(e.role),
                location: str(e.location),
                duration: str(e.duration),
                bullets: strList(e.bullets),
            })),
        education: education.map((e) =>
            typeof e === "string"
                ? { degree: e, institution: "", year: "" }
                : {
                      degree: str((e as Record<string, unknown>)?.degree),
                      institution: str((e as Record<string, unknown>)?.institution),
                      year: str((e as Record<string, unknown>)?.year),
                  }
        ),
        projects: strList(r.projects),
        certifications: strList(r.certifications),
    };
}

/** Drops empty rows and blank lines so renderers and exports only see real content. */
export function compactResume(doc: ResumeDocument): ResumeDocument {
    const clean = (list: string[]) => list.map((s) => s.trim()).filter(Boolean);
    return {
        ...doc,
        links: clean(doc.links),
        skills: clean(doc.skills),
        projects: clean(doc.projects),
        certifications: clean(doc.certifications),
        experience: doc.experience
            .map((e) => ({ ...e, bullets: clean(e.bullets) }))
            .filter((e) => e.company.trim() || e.role.trim() || e.bullets.length),
        education: doc.education.filter((e) => e.degree.trim() || e.institution.trim()),
    };
}

/** The legacy shape the DOCX exporter takes. */
export function toResumeData(doc: ResumeDocument): ResumeData & {
    links: string[];
    certifications: string[];
} {
    return {
        name: doc.name,
        title: doc.title,
        email: doc.email,
        phone: doc.phone,
        location: doc.location,
        summary: doc.summary,
        skills: doc.skills,
        experience: doc.experience.map(({ company, role, duration, bullets }) => ({
            company,
            role,
            duration,
            bullets,
        })),
        projects: doc.projects,
        education: doc.education,
        links: doc.links,
        certifications: doc.certifications,
    };
}

export const sampleResume: ResumeDocument = {
    name: "Alex Morgan",
    title: "Senior Product Engineer",
    email: "alex.morgan@email.com",
    phone: "+1 (555) 010-2030",
    location: "Austin, TX",
    links: ["linkedin.com/in/alexmorgan", "alexmorgan.dev"],
    summary:
        "Product-minded engineer with 7 years of experience shipping customer-facing web platforms. Known for turning ambiguous problems into measurable outcomes and mentoring growing teams.",
    skills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "AWS", "System Design", "Mentoring"],
    experience: [
        {
            company: "Northwind Labs",
            role: "Senior Product Engineer",
            location: "Remote",
            duration: "2022 – Present",
            bullets: [
                "Led a 5-person squad rebuilding checkout, lifting conversion 18% in two quarters",
                "Cut page load time 42% by moving rendering to the edge and trimming bundle size",
                "Introduced design reviews that reduced post-release defects by 30%",
            ],
        },
        {
            company: "Brightpath",
            role: "Software Engineer",
            location: "Austin, TX",
            duration: "2018 – 2022",
            bullets: [
                "Built a reporting dashboard used daily by 12K customers",
                "Automated onboarding flows, saving support 20 hours per week",
            ],
        },
    ],
    education: [{ degree: "B.S. Computer Science", institution: "University of Texas", year: "2018" }],
    projects: ["Open-source accessibility linter with 2K GitHub stars"],
    certifications: ["AWS Certified Developer – Associate"],
};
