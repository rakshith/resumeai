"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Loader2 } from "lucide-react";
import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { backend, friendlyError } from "@/lib/backend/client";

function ResetForm() {
    const params = useSearchParams();
    const token = params.get("token");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!token || params.get("error")) {
        return (
            <AuthCard title="This link has expired" description="Reset links work once and expire after a while.">
                <Button asChild className="w-full">
                    <Link href="/forgot-password">Send a new link</Link>
                </Button>
            </AuthCard>
        );
    }

    if (done) {
        return (
            <AuthCard title="Password changed">
                <div role="status" className="space-y-4 text-center">
                    <CircleCheck className="mx-auto size-6 text-primary" strokeWidth={1.5} />
                    <p className="text-sm text-muted-foreground">Sign in with your new password.</p>
                    <Button asChild className="w-full">
                        <Link href="/login">Sign in</Link>
                    </Button>
                </div>
            </AuthCard>
        );
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        if (password.length < 8) return setError("Use a password of at least 8 characters.");
        if (password !== confirm) return setError("The passwords don't match.");
        setBusy(true);
        const { error } = await backend().auth.resetPassword({ token: token!, newPassword: password });
        setBusy(false);
        if (error) {
            return setError(
                error.code === "INVALID_TOKEN" || error.status === 400
                    ? "This link has expired or was already used. Request a new one."
                    : friendlyError(error),
            );
        }
        setDone(true);
    }

    return (
        <AuthCard
            title="Choose a new password"
            footer={<Link href="/login" className="font-medium text-foreground underline underline-offset-4">Back to sign in</Link>}
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="password">New password</Label>
                    <Input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <p className="text-xs text-muted-foreground">At least 8 characters</p>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="confirm">Confirm new password</Label>
                    <Input id="confirm" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
                </div>
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}{" "}
                        {error.startsWith("This link") && <Link href="/forgot-password" className="underline underline-offset-2">Send a new link</Link>}
                    </p>
                )}
                <Button type="submit" className="w-full" disabled={busy}>
                    {busy && <Loader2 className="size-4 animate-spin" />}
                    Set new password
                </Button>
            </form>
        </AuthCard>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense>
            <ResetForm />
        </Suspense>
    );
}
