import { DEFAULT_SECTION_LABELS, type SectionKey } from "./document";

/**
 * A template is plain JSON: the HTML preview and the PDF export both read it, so a new
 * template for any industry is a new entry in TEMPLATES, not new rendering code.
 * Every template is single-column with real text, which applicant tracking systems parse reliably.
 */
export interface ResumeTemplate {
    id: string;
    name: string;
    description: string;
    industries: string[];
    font: "sans" | "serif";
    accent: string;
    headerAlign: "left" | "center";
    nameUppercase: boolean;
    headingStyle: "rule" | "accent-bar" | "filled" | "plain";
    density: "compact" | "regular" | "airy";
    sectionOrder: SectionKey[];
    labels?: Partial<Record<SectionKey, string>>;
}

export const TEMPLATES: ResumeTemplate[] = [
    {
        id: "classic",
        name: "Classic ATS",
        description: "Clean, centred and universally accepted. The safest choice for any application.",
        industries: ["All industries", "Government", "Operations"],
        font: "sans",
        accent: "#111827",
        headerAlign: "center",
        nameUppercase: true,
        headingStyle: "rule",
        density: "regular",
        sectionOrder: ["summary", "skills", "experience", "projects", "education", "certifications"],
        labels: { skills: "Technical Skills", projects: "Key Projects" },
    },
    {
        id: "modern",
        name: "Modern Tech",
        description: "Left-aligned with a crisp accent. Puts skills up front for technical roles.",
        industries: ["Software", "Data & AI", "Product", "IT"],
        font: "sans",
        accent: "#2563eb",
        headerAlign: "left",
        nameUppercase: false,
        headingStyle: "accent-bar",
        density: "regular",
        sectionOrder: ["summary", "skills", "experience", "projects", "certifications", "education"],
        labels: { skills: "Core Skills" },
    },
    {
        id: "executive",
        name: "Executive",
        description: "Serif type and generous spacing for senior and client-facing roles.",
        industries: ["Finance", "Consulting", "Leadership", "Legal"],
        font: "serif",
        accent: "#1f2937",
        headerAlign: "center",
        nameUppercase: false,
        headingStyle: "rule",
        density: "airy",
        sectionOrder: ["summary", "experience", "skills", "education", "certifications", "projects"],
        labels: { summary: "Executive Profile", skills: "Areas of Expertise" },
    },
    {
        id: "clinical",
        name: "Healthcare & Academic",
        description: "Credentials first: education and licences lead, as clinical and academic reviewers expect.",
        industries: ["Healthcare", "Research", "Education", "Science"],
        font: "serif",
        accent: "#0f766e",
        headerAlign: "left",
        nameUppercase: false,
        headingStyle: "plain",
        density: "regular",
        sectionOrder: ["summary", "education", "certifications", "experience", "skills", "projects"],
        labels: { certifications: "Licenses & Certifications", projects: "Research & Publications" },
    },
    {
        id: "creative",
        name: "Creative",
        description: "A confident accent and a portfolio-forward order for creative work.",
        industries: ["Design", "Marketing", "Media", "Content"],
        font: "sans",
        accent: "#be185d",
        headerAlign: "left",
        nameUppercase: false,
        headingStyle: "filled",
        density: "regular",
        sectionOrder: ["summary", "projects", "experience", "skills", "education", "certifications"],
        labels: { projects: "Selected Work" },
    },
    {
        id: "compact",
        name: "Compact Starter",
        description: "Fits more on one page. Education leads for students and early-career applicants.",
        industries: ["Students", "Entry level", "Retail", "Hospitality"],
        font: "sans",
        accent: "#374151",
        headerAlign: "left",
        nameUppercase: true,
        headingStyle: "rule",
        density: "compact",
        sectionOrder: ["summary", "education", "skills", "experience", "projects", "certifications"],
    },
];

export const DEFAULT_TEMPLATE_ID = "classic";

export function getTemplate(id: string | null | undefined): ResumeTemplate {
    return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}

export function sectionLabel(template: ResumeTemplate, key: SectionKey): string {
    return template.labels?.[key] ?? DEFAULT_SECTION_LABELS[key];
}

export const ALL_INDUSTRIES = Array.from(new Set(TEMPLATES.flatMap((t) => t.industries))).sort();

/** Sizes in points, shared by the HTML preview and the PDF so both look the same. */
export function templateMetrics(t: ResumeTemplate) {
    const d = { compact: 0, regular: 1, airy: 2 }[t.density];
    return {
        pagePadding: [34, 42, 50][d],
        body: [9.5, 10, 10.5][d],
        name: [20, 22, 24][d],
        role: [11, 12, 12.5][d],
        heading: [9.5, 10, 10.5][d],
        sectionGap: [9, 12, 15][d],
        itemGap: [5, 7, 9][d],
        lineHeight: [1.3, 1.4, 1.45][d],
        fontFamilyCss:
            t.font === "serif"
                ? "'Times New Roman', Times, Georgia, serif"
                : "Helvetica, Arial, sans-serif",
        pdfFont: t.font === "serif" ? "Times-Roman" : "Helvetica",
        pdfFontBold: t.font === "serif" ? "Times-Bold" : "Helvetica-Bold",
        pdfFontItalic: t.font === "serif" ? "Times-Italic" : "Helvetica-Oblique",
    };
}
