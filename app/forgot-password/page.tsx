"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import { AuthCard } from "@/components/AuthCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { backend, friendlyError } from "@/lib/backend/client";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [busy, setBusy] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const { error } = await backend().auth.requestPasswordReset({
            email: email.trim(),
            redirectTo: `${window.location.origin}/reset-password`,
        });
        setBusy(false);
        // The backend answers the same for known and unknown addresses; only real failures are shown.
        if (error && (error.status === 0 || error.status === 429 || (error.status ?? 0) >= 500)) {
            return setError(friendlyError(error));
        }
        setSent(true);
    }

    return (
        <AuthCard
            title="Reset your password"
            description="Enter the email you signed up with and we'll send you a link to choose a new password."
            footer={<>Remembered it? <Link href="/login" className="font-medium text-foreground underline underline-offset-4">Sign in</Link></>}
        >
            {sent ? (
                <div role="status" className="space-y-3 text-center">
                    <MailCheck className="mx-auto size-6 text-primary" strokeWidth={1.5} />
                    <p className="text-sm font-medium">Check your inbox</p>
                    <p className="text-sm leading-[1.55] text-muted-foreground">
                        If an account exists for {email.trim()}, a reset link is on its way. It can take a minute; check spam too.
                    </p>
                    <Button variant="outline" className="w-full" onClick={() => setSent(false)}>
                        Use a different email
                    </Button>
                </div>
            ) : (
                <form onSubmit={submit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                    <Button type="submit" className="w-full" disabled={busy}>
                        {busy && <Loader2 className="size-4 animate-spin" />}
                        Send reset link
                    </Button>
                </form>
            )}
        </AuthCard>
    );
}
