import type { MetadataRoute } from "next";

const SITE_URL = process.env.SITE_URL || "https://ai-resume-builder.amplify.app";

export default function sitemap(): MetadataRoute.Sitemap {
    const pages: { path: string; priority: number }[] = [
        { path: "/", priority: 1 },
        { path: "/pricing", priority: 0.7 },
        { path: "/contact", priority: 0.5 },
        { path: "/privacy", priority: 0.3 },
        { path: "/terms", priority: 0.3 },
    ];
    return pages.map(({ path, priority }) => ({
        url: `${SITE_URL}${path}`,
        lastModified: new Date("2026-12-11"),
        changeFrequency: "monthly",
        priority,
    }));
}
