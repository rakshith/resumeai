"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Loader2, Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { deleteAccount } from "@/app/actions/account";
import { DashboardLayout } from "@/components/DashboardLayout";
import { PageHeader } from "@/components/PageHeader";
import { SettingsSection } from "@/components/SettingsSection";
import { PageLoading, PageMessage } from "@/components/builder/PageState";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { backend, friendlyError } from "@/lib/backend/client";
import { useSession } from "@/lib/backend/useSession";
import { exportResumes, listResumes } from "@/lib/resume/store";

interface Account {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    createdAt: string;
}

interface DeviceSession {
    id: string;
    userAgent?: string;
    ipAddress?: string;
    createdAt: string;
    updatedAt: string;
}

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function formatDate(value: string, f = dateFormat) {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : f.format(d);
}

/** "Chrome on macOS" from a user agent string; good enough to tell devices apart. */
function describeDevice(ua = "") {
    const browser = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
    const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Mac OS X/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : "";
    return { label: os ? `${browser} on ${os}` : browser, mobile: /iPhone|Android|Mobile/.test(ua) };
}

async function loadAccount(): Promise<Account | null> {
    const { data } = await backend().auth.getSession();
    const u = data?.session?.user;
    if (!u) return null;
    return {
        id: u.id,
        name: u.name ?? "",
        email: u.email ?? "",
        emailVerified: Boolean(u.emailVerified),
        createdAt: u.created_at,
    };
}

function ProfileForm({ account, onSaved }: { account: Account; onSaved: (name: string) => void }) {
    const [name, setName] = useState(account.name);
    const [busy, setBusy] = useState(false);
    const changed = name.trim() !== account.name && name.trim().length > 0;

    async function save(e: React.FormEvent) {
        e.preventDefault();
        if (!changed) return;
        setBusy(true);
        const { error } = await backend().auth.updateUser({ name: name.trim() });
        setBusy(false);
        if (error) return toast.error(friendlyError(error));
        onSaved(name.trim());
        toast.success("Name updated");
    }

    return (
        <form onSubmit={save} className="max-w-md space-y-5">
            <div className="space-y-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={account.email} readOnly disabled />
                <p className="text-xs text-muted-foreground">
                    {account.emailVerified ? "Verified" : "Not verified"}
                    {account.createdAt && <> · Member since {formatDate(account.createdAt)}</>}
                </p>
            </div>
            <Button type="submit" disabled={!changed || busy}>
                {busy && <Loader2 className="size-4 animate-spin" />}
                Save changes
            </Button>
        </form>
    );
}

function PasswordForm() {
    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [signOutOthers, setSignOutOthers] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        if (next.length < 8) return setError("Use a new password of at least 8 characters.");
        if (next !== confirm) return setError("The new passwords don't match.");
        if (next === current) return setError("Choose a password you haven't used here before.");
        setBusy(true);
        const res = await backend().auth.changePassword({
            currentPassword: current,
            newPassword: next,
            revokeOtherSessions: signOutOthers,
        });
        setBusy(false);
        if (res.error) return setError(friendlyError(res.error));
        setCurrent("");
        setNext("");
        setConfirm("");
        toast.success(signOutOthers ? "Password changed. Other devices were signed out." : "Password changed");
    }

    return (
        <form onSubmit={submit} className="max-w-md space-y-5">
            <div className="space-y-2">
                <Label htmlFor="current-password">Current password</Label>
                <Input id="current-password" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="new-password">New password</Label>
                <Input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} />
                <p className="text-xs text-muted-foreground">At least 8 characters</p>
            </div>
            <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <Input id="confirm-password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            <label className="flex items-center gap-2.5 text-sm">
                <input
                    type="checkbox"
                    className="size-4 rounded accent-[var(--primary)]"
                    checked={signOutOthers}
                    onChange={(e) => setSignOutOthers(e.target.checked)}
                />
                Sign out of all other devices
            </label>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy || !current || !next || !confirm}>
                {busy && <Loader2 className="size-4 animate-spin" />}
                Change password
            </Button>
        </form>
    );
}

function Sessions() {
    const [sessions, setSessions] = useState<DeviceSession[] | null>(null);
    const [failed, setFailed] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let live = true;
        backend().auth.listSessions().then(({ data, error }) => {
            if (!live) return;
            if (error || !data) setFailed(true);
            else setSessions([...data.sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
        });
        return () => {
            live = false;
        };
    }, []);

    async function signOutOthers() {
        setBusy(true);
        const { error } = await backend().auth.revokeOtherSessions();
        if (error) {
            setBusy(false);
            return toast.error(friendlyError(error));
        }
        const { data } = await backend().auth.listSessions();
        setSessions(data?.sessions ?? []);
        setBusy(false);
        toast.success("Signed out of other devices");
    }

    if (failed) return <p className="text-sm text-muted-foreground">Your devices couldn&apos;t be loaded. Reload the page to try again.</p>;
    if (!sessions) return <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Loading devices</p>;

    return (
        <div className="max-w-xl space-y-4">
            <ul className="divide-y rounded-xl border bg-card">
                {sessions.map((s) => {
                    const device = describeDevice(s.userAgent);
                    const Icon = device.mobile ? Smartphone : Monitor;
                    return (
                        <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                            <Icon className="size-[18px] shrink-0 text-muted-foreground" strokeWidth={1.5} />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm">{device.label}</p>
                                <p className="truncate text-xs text-muted-foreground tabular-nums">
                                    {s.ipAddress ? `${s.ipAddress} · ` : ""}Last active {formatDate(s.updatedAt, dateTimeFormat)}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <Button variant="outline" onClick={signOutOthers} disabled={busy || sessions.length < 2}>
                {busy && <Loader2 className="size-4 animate-spin" />}
                Sign out of other devices
            </Button>
        </div>
    );
}

function YourData({ count }: { count: number | null }) {
    const [busy, setBusy] = useState(false);

    async function download() {
        setBusy(true);
        const res = await exportResumes();
        setBusy(false);
        if (res.error !== null) return toast.error(res.error);
        const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), resumes: res.data }, null, 2)], {
            type: "application/json",
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `resumeai-export-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
    }

    return (
        <div className="flex max-w-xl flex-col gap-4 rounded-xl border bg-card px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p className="text-sm font-medium tabular-nums">
                    {count === null ? "Counting resumes" : `${count} ${count === 1 ? "resume" : "resumes"} saved`}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Download everything as one JSON file</p>
            </div>
            <Button variant="outline" onClick={download} disabled={busy || !count} className="gap-2">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" strokeWidth={1.5} />}
                Download my data
            </Button>
        </div>
    );
}

function DeleteAccount({ count }: { count: number | null }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function confirmDelete(e: React.FormEvent) {
        e.preventDefault();
        setBusy(true);
        setError(null);
        const res = await deleteAccount(password).catch(() => ({ ok: false as const, error: "Your account couldn't be deleted. Please try again." }));
        if (!res.ok) {
            setBusy(false);
            return setError(res.error);
        }
        await backend().auth.signOut().catch(() => undefined);
        toast.success("Your account was deleted"); router.replace("/");
    }

    const resumes = count === null ? "your resumes" : `${count === 1 ? "your 1 saved resume" : `all ${count} saved resumes`}`;

    return (
        <>
            <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive" onClick={() => setOpen(true)}>
                Delete account
            </Button>
            <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setPassword(""); setError(null); } }}>
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={confirmDelete} className="space-y-5">
                        <DialogHeader>
                            <DialogTitle className="text-lg font-medium">Delete your account</DialogTitle>
                            <DialogDescription>
                                This deletes your account and {resumes}. It can&apos;t be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-2">
                            <Label htmlFor="delete-password">Enter your password to confirm</Label>
                            <Input
                                id="delete-password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                            <Button type="submit" variant="destructive" disabled={busy || !password}>
                                {busy && <Loader2 className="size-4 animate-spin" />}
                                Delete account
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

function Profile() {
    const session = useSession({ required: true });
    const [account, setAccount] = useState<Account | null>(null);
    const [count, setCount] = useState<number | null>(null);

    useEffect(() => {
        if (session.status !== "signed-in") return;
        let live = true;
        loadAccount().then((a) => live && setAccount(a));
        listResumes().then((r) => live && setCount(r.error === null ? r.data.length : null));
        return () => {
            live = false;
        };
    }, [session.status]);

    if (session.status === "unavailable") return <PageMessage title="Can't reach the server" body={session.message} />;
    if (session.status !== "signed-in" || !account) return <PageLoading />;

    return (
        <div className="max-w-5xl px-6 py-8 lg:px-8 lg:py-10">
            <PageHeader title="Profile" description="Your account, sign-in and saved data" />

            <SettingsSection title="Personal details" description="Your name is shown in the app. It isn't added to your resumes.">
                <ProfileForm account={account} onSaved={(name) => setAccount({ ...account, name })} />
            </SettingsSection>

            <SettingsSection title="Password" description="Changing it can sign you out everywhere else, which is useful if you think someone else has it.">
                <PasswordForm />
            </SettingsSection>

            <SettingsSection title="Signed-in devices" description="Browsers where you're signed in to ResumeAI right now.">
                <Sessions />
            </SettingsSection>

            <SettingsSection title="Your data" description="Your resumes are stored in your account and only you can see them.">
                <YourData count={count} />
            </SettingsSection>

            <SettingsSection title="Delete account" tone="danger" description="Permanently remove your account and everything saved in it.">
                <DeleteAccount count={count} />
            </SettingsSection>
        </div>
    );
}

export default function ProfilePage() {
    return (
        <DashboardLayout>
            <Profile />
        </DashboardLayout>
    );
}
