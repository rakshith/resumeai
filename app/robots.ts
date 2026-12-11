import type { MetadataRoute } from "next";

const SITE_URL = process.env.SITE_URL || "https://ai-resume-builder.amplify.app";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/reset-password"] },
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}
