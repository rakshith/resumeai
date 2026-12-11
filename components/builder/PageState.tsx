"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PageLoading({ label = "Loading…" }: { label?: string }) {
    return (
        <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> {label}
        </div>
    );
}

export function PageMessage({ title, body, retry }: { title: string; body: string; retry?: () => void }) {
    return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 p-6 text-center">
            <h1 className="text-lg font-semibold">{title}</h1>
            <p className="max-w-md text-sm text-muted-foreground">{body}</p>
            <div className="flex gap-2">
                {retry && <Button onClick={retry}>Try again</Button>}
                <Button asChild variant="outline">
                    <Link href="/dashboard/resumes">My resumes</Link>
                </Button>
            </div>
        </div>
    );
}
