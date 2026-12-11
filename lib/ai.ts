import { gateway } from "ai";

/**
 * Every AI call goes through the Vercel AI Gateway, authenticated with AI_GATEWAY_API_KEY
 * (server-side only). Model ids are "<provider>/<model>", so switching provider or model is
 * a variable change, not a code change.
 */
const isProd = process.env.NODE_ENV === "production";

export const AI_MODELS = {
    /** Builder buttons: summary, bullets, skills. Short calls, low-cost model. */
    assist: process.env.AI_ASSIST_MODEL || "openai/gpt-4o-mini",
    /** Full ATS optimization of an uploaded resume. */
    optimize: process.env.AI_OPTIMIZE_MODEL || (isProd ? "openai/gpt-5.2" : "openai/gpt-4o-mini"),
    /** Splitting an uploaded resume into structured facts. */
    chunk: process.env.AI_CHUNK_MODEL || "openai/gpt-4o-mini",
} as const;

export function aiModel(id: string) {
    return gateway(id);
}

export function aiConfigured(): boolean {
    return !!process.env.AI_GATEWAY_API_KEY;
}
