"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { backend, friendlyError } from "@/lib/backend/client";

function safeNext(next: string | null): string {
    // Only same-site paths, so the link can't send users to another site after sign-in.
    return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard/resumes";
}

function LoginForm() {
    const router = useRouter();
    const params = useSearchParams();
    const next = safeNext(params.get("next"));
    const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setNotice(null);
        try {
            const auth = backend().auth;
            if (mode === "sign-up") {
                const { data, error } = await auth.signUp.email({ email, password, name: name || email.split("@")[0] });
                if (error) return setError(friendlyError(error));
                if (!data?.session) {
                    setNotice("Check your email to verify your account, then sign in.");
                    setMode("sign-in");
                    return;
                }
            } else {
                const { error } = await auth.signIn.email({ email, password });
                if (error) return setError(friendlyError(error));
            }
            router.replace(next);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setBusy(false);
        }
    }

    const isSignUp = mode === "sign-up";

    return (
        <div className="w-full max-w-sm space-y-6">
            <div className="space-y-2 text-center">
                <Link href="/" className="inline-flex items-center gap-2 font-bold text-lg">
                    <svg className="w-7 h-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    ResumeAI
                </Link>
                <h1 className="text-2xl font-extrabold tracking-tight">
                    {isSignUp ? "Create your account" : "Welcome back"}
                </h1>
                <p className="text-sm text-muted-foreground">
                    {isSignUp ? "Build and save resumes from scratch." : "Sign in to continue to your resumes."}
                </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4 rounded-xl border bg-card p-6 shadow-sm">
                {isSignUp && (
                    <div className="space-y-2">
                        <Label htmlFor="name">Full name</Label>
                        <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                )}
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        required
                        minLength={8}
                        autoComplete={isSignUp ? "new-password" : "current-password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                {notice && <p role="status" className="text-sm text-emerald-600">{notice}</p>}

                <Button type="submit" className="w-full" disabled={busy}>
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isSignUp ? "Create account" : "Sign in"}
                </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
                {isSignUp ? "Already have an account?" : "New here?"}{" "}
                <button
                    type="button"
                    className="font-medium text-foreground underline underline-offset-4"
                    onClick={() => {
                        setMode(isSignUp ? "sign-in" : "sign-up");
                        setError(null);
                    }}
                >
                    {isSignUp ? "Sign in" : "Create an account"}
                </button>
            </p>
        </div>
    );
}

export default function LoginPage() {
    return (
        <main className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-b from-background to-muted/40">
            <Suspense>
                <LoginForm />
            </Suspense>
        </main>
    );
}
