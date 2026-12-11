"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { backend } from "./client";

export interface SessionUser {
    id: string;
    email?: string | null;
    name?: string | null;
}

export type SessionState =
    | { status: "loading"; user: null }
    | { status: "signed-in"; user: SessionUser }
    | { status: "signed-out"; user: null }
    | { status: "unavailable"; user: null; message: string };

async function readSession(): Promise<SessionState> {
    try {
        const { data } = await backend().auth.getSession();
        const user = data?.session?.user;
        return user ? { status: "signed-in", user } : { status: "signed-out", user: null };
    } catch (e) {
        return { status: "unavailable", user: null, message: (e as Error).message };
    }
}

/** Reads the session once on mount. With `required`, a signed-out visitor goes to /login. */
export function useSession({ required = false }: { required?: boolean } = {}) {
    const [state, setState] = useState<SessionState>({ status: "loading", user: null });
    const router = useRouter();
    const pathname = usePathname();

    const refresh = useCallback(async () => {
        const next = await readSession();
        setState(next);
    }, []);

    useEffect(() => {
        let live = true;
        readSession().then((next) => live && setState(next));
        return () => {
            live = false;
        };
    }, []);

    useEffect(() => {
        if (required && state.status === "signed-out") {
            router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        }
    }, [required, state.status, router, pathname]);

    const signOut = useCallback(async () => {
        await backend().auth.signOut();
        setState({ status: "signed-out", user: null });
        router.push("/login");
    }, [router]);

    return { ...state, refresh, signOut };
}
