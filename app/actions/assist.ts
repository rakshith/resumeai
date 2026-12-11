"use server";

import { generateText, Output } from "ai";
import { AI_MODELS, aiConfigured, aiModel } from "@/lib/ai";
import { z } from "zod";
import { getServerUser } from "@/lib/backend/server";

/**
 * AI help for the from-scratch builder: one short call per button press, through the Vercel
 * AI Gateway on a low-cost model (AI_MODELS.assist), only for signed-in users, with capped input
 * and output.
 */

type AssistResult<T> = { ok: true; value: T } | { ok: false; error: string };

const clip = (s: string, n: number) => (s || "").slice(0, n);
const clipList = (list: string[], items: number, chars: number) =>
    (list || []).slice(0, items).map((s) => clip(s, chars));

const RULES = `Rules:
- Never invent employers, titles, dates, degrees, certifications or numbers the user did not give.
- Where the user gave no metric, write a strong outcome without a made-up number.
- Plain text only: no markdown, no emojis, no first person ("I", "my").`;

async function run<T>(schema: z.ZodType<T>, prompt: string, maxOutputTokens: number): Promise<AssistResult<T>> {
    const user = await getServerUser();
    if (!user) return { ok: false, error: "Please sign in to use AI assist." };
    if (!aiConfigured()) return { ok: false, error: "AI assist isn't configured on this server." };
    try {
        const result = await generateText({
            model: aiModel(AI_MODELS.assist),
            prompt,
            temperature: 0.4,
            maxOutputTokens,
            output: Output.object({ schema }),
        });
        return { ok: true, value: result.output as T };
    } catch (error) {
        console.error("AI assist failed:", error);
        return { ok: false, error: "AI assist is unavailable right now. Please try again." };
    }
}

export async function assistSummary(input: {
    title: string;
    skills: string[];
    experience: { role: string; company: string; duration: string; bullets: string[] }[];
    current: string;
}): Promise<AssistResult<string>> {
    const context = {
        targetTitle: clip(input.title, 120),
        skills: clipList(input.skills, 30, 60),
        experience: (input.experience || []).slice(0, 6).map((e) => ({
            role: clip(e.role, 100),
            company: clip(e.company, 100),
            duration: clip(e.duration, 50),
            bullets: clipList(e.bullets, 6, 300),
        })),
        currentDraft: clip(input.current, 1200),
    };
    const r = await run(
        z.object({ summary: z.string() }),
        `Write a professional resume summary of 2 to 3 sentences (at most 60 words) for this person.
Lead with their target title, then their strongest skills and impact.
Do not state a number of years of experience unless the current draft states it; describe seniority in words instead.
If a current draft is given, improve it and keep its facts.
${RULES}

Person (JSON):
${JSON.stringify(context)}`,
        300
    );
    return r.ok ? { ok: true, value: r.value.summary.trim() } : r;
}

export async function assistBullets(input: {
    targetTitle: string;
    role: string;
    company: string;
    notes: string[];
}): Promise<AssistResult<string[]>> {
    const notes = clipList(input.notes.filter((n) => n.trim()), 10, 400);
    if (!notes.length && !input.role.trim()) {
        return { ok: false, error: "Add the role or a few rough notes first, then try again." };
    }
    const r = await run(
        z.object({ bullets: z.array(z.string()) }),
        `Turn these rough notes into 3 to 5 strong resume bullet points for the role below.
Start each with a varied action verb, show scope and outcome, keep each under 25 words, and use the past tense
unless the role is current. Keep every fact from the notes; add no new ones.
${RULES}

Target title: ${clip(input.targetTitle, 120)}
Role: ${clip(input.role, 100)} at ${clip(input.company, 100)}
Notes:
${notes.map((n) => `- ${n}`).join("\n") || "- (no notes: write generic but credible responsibilities for this role)"}`,
        500
    );
    return r.ok ? { ok: true, value: r.value.bullets.map((b) => b.trim()).filter(Boolean).slice(0, 6) } : r;
}

export async function assistSkills(input: {
    title: string;
    existing: string[];
    experience: { role: string; bullets: string[] }[];
}): Promise<AssistResult<string[]>> {
    if (!input.title.trim() && !input.experience.some((e) => e.role.trim())) {
        return { ok: false, error: "Add your target title or a role first, then try again." };
    }
    const r = await run(
        z.object({ skills: z.array(z.string()) }),
        `Suggest 8 to 12 skills an applicant tracking system would look for in this person's resume,
using standard industry names (for example "Project Management", "React", "Financial Modeling").
Exclude skills they already list. Prefer skills their experience supports.
${RULES}

Target title: ${clip(input.title, 120)}
Already listed: ${clipList(input.existing, 40, 60).join(", ") || "(none)"}
Experience: ${JSON.stringify(
            (input.experience || []).slice(0, 6).map((e) => ({ role: clip(e.role, 100), bullets: clipList(e.bullets, 4, 200) }))
        )}`,
        250
    );
    if (!r.ok) return r;
    const have = new Set(input.existing.map((s) => s.toLowerCase().trim()));
    return {
        ok: true,
        value: r.value.skills.map((s) => s.trim()).filter((s) => s && !have.has(s.toLowerCase())).slice(0, 12),
    };
}
