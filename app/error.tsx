"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/Brand";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
            <BrandMark className="size-8 text-muted-foreground" />
            <h1 className="mt-6 text-2xl font-medium">Something went wrong</h1>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                The page couldn&apos;t load. Your saved resumes aren&apos;t affected. Try again, or go back to the dashboard.
            </p>
            {error.digest && <p className="mt-3 font-mono text-xs text-muted-foreground">Reference {error.digest}</p>}
            <div className="mt-6 flex gap-2">
                <Button onClick={reset}>Try again</Button>
                <Button asChild variant="outline">
                    <Link href="/dashboard">Dashboard</Link>
                </Button>
            </div>
        </main>
    );
}
