"use client";

import Link from "next/link";
import { Brand } from "@/components/Brand";
import { Suspense, useState } from "react";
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
    const [mode, setMode] = useState<"sign-in" | "sign-up">(params.get("mode") === "sign-up" ? "sign-up" : "sign-in");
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
                <Brand className="mb-6" />
                <h1 className="text-2xl font-medium">
                    {isSignUp ? "Create your account" : "Sign in"}
                </h1>
                <p className="text-sm text-muted-foreground">
                    {isSignUp ? "Build and save resumes from scratch." : "Sign in to continue to your resumes."}
                </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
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
                    <div className="flex items-baseline justify-between">
                        <Label htmlFor="password">Password</Label>
                        {!isSignUp && (
                            <Link href="/forgot-password" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                                Forgot password?
                            </Link>
                        )}
                    </div>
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
                {notice && <p role="status" className="text-sm text-primary">{notice}</p>}

                <Button type="submit" className="w-full" disabled={busy}>
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isSignUp ? "Create account" : "Sign in"}
                </Button>
                {isSignUp && (
                    <p className="text-center text-xs leading-[1.5] text-muted-foreground">
                        By creating an account you agree to the{" "}
                        <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">terms of use</Link> and{" "}
                        <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">privacy policy</Link>.
                    </p>
                )}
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
        <main className="min-h-screen flex items-center justify-center p-6 bg-background">
            <Suspense>
                <LoginForm />
            </Suspense>
        </main>
    );
}
