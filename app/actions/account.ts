"use server";

import { createClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { getServerUser } from "@/lib/backend/server";

type Result = { ok: true } | { ok: false; error: string };

/**
 * Deletes the signed-in user's account and, through the foreign key's
 * `on delete cascade`, every resume they saved. The current password is
 * checked first, so a session left open on another computer isn't enough.
 */
export async function deleteAccount(password: string): Promise<Result> {
    const url = process.env.AMPLIFY_BACKEND_URL;
    const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
    if (!url || !key) return { ok: false, error: "Accounts aren't set up on this server." };

    const user = await getServerUser();
    if (!user?.email) return { ok: false, error: "Your session has ended. Sign in again, then try once more." };
    if (typeof password !== "string" || password.length === 0 || password.length > 200) {
        return { ok: false, error: "Enter your current password." };
    }

    // A separate, short-lived client: signing in here doesn't touch the browser's session.
    const check = createClient(url, key);
    const signIn = await check.auth.signIn.email({ email: user.email, password });
    if (signIn.error) {
        return {
            ok: false,
            error: signIn.error.status === 401 ? "That password isn't right." : "We couldn't check your password. Please try again.",
        };
    }
    await check.auth.signOut();

    const admin = createServerAdmin({ baseUrl: `${url}/auth` });
    const { error } = await admin.deleteUser({ userId: user.id });
    if (error) {
        console.error("deleteAccount failed", error.code ?? error.status, error.message);
        return { ok: false, error: "Your account couldn't be deleted. Please try again, or contact support." };
    }
    return { ok: true };
}
