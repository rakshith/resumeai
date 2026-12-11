import { cookies } from "next/headers";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";

const SESSION_STORAGE_KEY = "resumeai"; // same as lib/backend/client.ts

/** The signed-in user of the current request, or null. For server actions and route handlers. */
export async function getServerUser() {
    const url = process.env.AMPLIFY_BACKEND_URL;
    const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
    if (!url || !key) return null;
    const auth = createServerAuth({
        baseUrl: `${url}/auth`,
        publishableKey: key,
        cookies: await cookies(),
        storageKey: SESSION_STORAGE_KEY,
        secureCookies: !url.startsWith("http://"),
    });
    const { data } = await auth.getUser();
    return data?.user ?? null;
}
