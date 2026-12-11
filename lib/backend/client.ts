"use client";

import { createClient } from "@aws-amplifygen3/backend-client-js";

/** Names the session cookie; the server reads the same name in lib/backend/server.ts. */
export const SESSION_STORAGE_KEY = "resumeai";

let client: ReturnType<typeof createClient> | undefined;

/**
 * The browser's one backend client (sign-in and data). Call it only from effects and event
 * handlers, never while a page renders on the server.
 */
export function backend() {
    if (!client) {
        const url = process.env.AMPLIFY_BACKEND_URL!;
        const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!;
        if (!url || !key) {
            throw new Error(
                "The backend isn't configured. Start the app with `aws amplifygen3 local run`, or deploy it."
            );
        }
        // sessionStore 'cookie' keeps a deployed session in a first-party cookie, so server
        // actions (the AI assist) can tell who is signed in.
        client = createClient(url, key, {
            auth: { sessionStore: "cookie", storageKey: SESSION_STORAGE_KEY },
        });
    }
    return client;
}

/** A plain sentence for a backend error, for showing to users. */
export function friendlyError(error: { code?: string; status?: number; message?: string } | null | undefined): string {
    if (!error) return "Something went wrong. Please try again.";
    switch (error.code) {
        case "INVALID_EMAIL_OR_PASSWORD":
            return "That email and password don't match.";
        case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
        case "USER_ALREADY_EXISTS":
            return "An account with this email already exists. Sign in instead.";
        case "PASSWORD_TOO_SHORT":
            return "Use a password of at least 8 characters.";
        case "INVALID_EMAIL":
            return "Enter a valid email address.";
        case "INVALID_PASSWORD":
            return "Your current password isn't right.";
        case "PASSWORD_TOO_LONG":
            return "Use a password of at most 128 characters.";
        case "EMAIL_NOT_VERIFIED":
            return "Please verify your email first. Check your inbox for the link.";
    }
    if (error.status === 0) return "Can't reach the server. Check your connection and try again.";
    if (error.status === 429) return "Too many attempts. Please wait a minute and try again.";
    return "Something went wrong. Please try again.";
}
