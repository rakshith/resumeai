"use client";

import { backend } from "@/lib/backend/client";
import { emptyResume, normalizeResume, type ResumeDocument } from "./document";
import { DEFAULT_TEMPLATE_ID } from "./templates";

/** A row of public.resumes. Row level security limits every query to the signed-in user's rows. */
export interface ResumeRow {
    id: string;
    title: string;
    template_id: string;
    data: ResumeDocument;
    created_at: string;
    updated_at: string;
}

type Result<T> = { data: T; error: null } | { data: null; error: string };

function fail<T>(error: { message?: string } | null | undefined, fallback: string): Result<T> {
    console.error(fallback, error);
    return { data: null, error: fallback };
}

export async function listResumes(): Promise<Result<Omit<ResumeRow, "data">[]>> {
    const { data, error } = await backend()
        .from("resumes")
        .select("id, title, template_id, created_at, updated_at")
        .order("updated_at", { ascending: false });
    if (error) return fail(error, "Couldn't load your resumes.");
    return { data: (data ?? []) as Omit<ResumeRow, "data">[], error: null };
}

/** Every resume the user owns, with its content, for "Download my data". */
export async function exportResumes(): Promise<Result<ResumeRow[]>> {
    const { data, error } = await backend().from("resumes").select("*").order("updated_at", { ascending: false });
    if (error) return fail(error, "Couldn't load your resumes.");
    return { data: (data ?? []) as ResumeRow[], error: null };
}

export async function getResume(id: string): Promise<Result<ResumeRow>> {
    const { data, error } = await backend().from("resumes").select("*").eq("id", id).maybeSingle();
    if (error) return fail(error, "Couldn't load this resume.");
    if (!data) return { data: null, error: "This resume doesn't exist or isn't yours." };
    const row = data as ResumeRow;
    return { data: { ...row, data: normalizeResume(row.data) }, error: null };
}

export async function createResume(opts: {
    title?: string;
    templateId?: string;
    data?: ResumeDocument;
} = {}): Promise<Result<ResumeRow>> {
    const { data, error } = await backend()
        .from("resumes")
        .insert({
            title: opts.title || "Untitled resume",
            template_id: opts.templateId || DEFAULT_TEMPLATE_ID,
            data: opts.data ?? emptyResume(),
        })
        .select()
        .single();
    if (error) return fail(error, "Couldn't create a resume.");
    return { data: data as ResumeRow, error: null };
}

export async function updateResume(
    id: string,
    patch: Partial<Pick<ResumeRow, "title" | "template_id" | "data">>
): Promise<Result<{ updated_at: string }>> {
    const { data, error } = await backend()
        .from("resumes")
        .update(patch)
        .eq("id", id)
        .select("updated_at")
        .single();
    if (error) return fail(error, "Couldn't save your changes.");
    return { data: data as { updated_at: string }, error: null };
}

export async function deleteResume(id: string): Promise<Result<true>> {
    const { error } = await backend().from("resumes").delete().eq("id", id);
    if (error) return fail(error, "Couldn't delete this resume.");
    return { data: true, error: null };
}

export async function duplicateResume(id: string): Promise<Result<ResumeRow>> {
    const original = await getResume(id);
    if (original.error !== null) return original;
    return createResume({
        title: `${original.data.title} (copy)`.slice(0, 120),
        templateId: original.data.template_id,
        data: original.data.data,
    });
}
