import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";

/** Centered card used by sign-in and password pages. */
export function AuthCard({ title, description, children, footer }: {
    title: string;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
}) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-background p-6">
            <div className="w-full max-w-sm space-y-6">
                <div className="space-y-2 text-center">
                    <Brand className="mb-6" />
                    <h1 className="text-2xl font-medium">{title}</h1>
                    {description && <p className="text-sm text-muted-foreground">{description}</p>}
                </div>
                <div className="rounded-2xl border bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">{children}</div>
                {footer && <p className="text-center text-sm text-muted-foreground">{footer}</p>}
            </div>
        </main>
    );
}
