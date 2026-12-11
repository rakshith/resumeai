"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Copy, FilePlus2, LayoutTemplate, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { PageLoading, PageMessage } from "@/components/builder/PageState";
import { useSession } from "@/lib/backend/useSession";
import { deleteResume, duplicateResume, listResumes, type ResumeRow } from "@/lib/resume/store";
import { getTemplate } from "@/lib/resume/templates";

type Item = Omit<ResumeRow, "data">;

function timeAgo(iso: string): string {
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function ResumesPage() {
    const session = useSession({ required: true });
    const [items, setItems] = useState<Item[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        const res = await listResumes();
        setError(res.error);
        if (res.error === null) setItems(res.data);
    }, []);

    useEffect(() => {
        if (session.status !== "signed-in") return;
        let live = true;
        listResumes().then((res) => {
            if (!live) return;
            setError(res.error);
            if (res.error === null) setItems(res.data);
        });
        return () => {
            live = false;
        };
    }, [session.status]);

    async function onDelete(item: Item) {
        if (!window.confirm(`Delete “${item.title}”? This can't be undone.`)) return;
        const res = await deleteResume(item.id);
        if (res.error !== null) return toast.error(res.error);
        setItems((list) => list?.filter((x) => x.id !== item.id) ?? null);
        toast.success("Resume deleted");
    }

    async function onDuplicate(item: Item) {
        const res = await duplicateResume(item.id);
        if (res.error !== null) return toast.error(res.error);
        toast.success("Copy created");
        load();
    }

    let body: React.ReactNode;
    if (session.status === "unavailable") body = <PageMessage title="Can't reach the backend" body={session.message} />;
    else if (error) body = <PageMessage title="Couldn't load your resumes" body={error} retry={load} />;
    else if (!items) body = <PageLoading />;
    else if (!items.length)
        body = (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-10 text-center">
                <FilePlus2 className="h-10 w-10 text-muted-foreground" />
                <div>
                    <h2 className="font-semibold">Build your first resume</h2>
                    <p className="text-sm text-muted-foreground mt-1">Start from a blank page with AI help, or pick a template for your industry.</p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                    <Button asChild><Link href="/dashboard/builder/new">Start from scratch</Link></Button>
                    <Button asChild variant="outline"><Link href="/dashboard/templates">Browse templates</Link></Button>
                </div>
            </div>
        );
    else
        body = (
            <ul className="divide-y rounded-xl border bg-card">
                {items.map((item) => {
                    const t = getTemplate(item.template_id);
                    return (
                        <li key={item.id} className="flex items-center gap-3 p-3 md:p-4">
                            <Link href={`/dashboard/builder/${item.id}`} className="flex min-w-0 flex-1 items-center gap-3 group">
                                <span className="flex h-10 w-8 shrink-0 items-start justify-center rounded-sm border bg-white pt-1.5">
                                    <span className="h-1 w-4 rounded-full" style={{ background: t.accent }} />
                                </span>
                                <span className="min-w-0">
                                    <span className="block truncate font-medium group-hover:underline underline-offset-4">{item.title}</span>
                                    <span className="block text-xs text-muted-foreground">
                                        {t.name} · edited {timeAgo(item.updated_at)}
                                    </span>
                                </span>
                            </Link>
                            <Button variant="ghost" size="icon-sm" aria-label={`Duplicate ${item.title}`} title="Duplicate" onClick={() => onDuplicate(item)}>
                                <Copy className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon-sm" aria-label={`Delete ${item.title}`} title="Delete" onClick={() => onDelete(item)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </li>
                    );
                })}
            </ul>
        );

    return (
        <DashboardLayout>
            <div className="p-4 md:p-6 lg:p-8 space-y-6 max-w-4xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">My Resumes</h1>
                        <p className="text-muted-foreground mt-1 text-sm md:text-base">Saved to your account and synced across devices.</p>
                    </div>
                    {items && items.length > 0 && (
                        <div className="flex gap-2">
                            <Button asChild variant="outline" className="gap-2">
                                <Link href="/dashboard/templates"><LayoutTemplate className="h-4 w-4" /> Templates</Link>
                            </Button>
                            <Button asChild className="gap-2">
                                <Link href="/dashboard/builder/new"><FilePlus2 className="h-4 w-4" /> New resume</Link>
                            </Button>
                        </div>
                    )}
                </div>
                {body}
            </div>
        </DashboardLayout>
    );
}
