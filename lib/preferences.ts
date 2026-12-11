"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getTemplate } from "@/lib/resume/templates";

/** Per-browser defaults, set on the Settings page. */
export interface Preferences {
    /** Template a new resume starts with. */
    defaultTemplate: string;
    /** Optimizer defaults; "" experience level means auto-detect. */
    experienceLevel: "" | "fresher" | "mid" | "senior" | "staff";
    tone: "professional" | "impact" | "technical";
    resumeLength: "1" | "2";
}

export const DEFAULT_PREFERENCES: Preferences = {
    defaultTemplate: "classic",
    experienceLevel: "",
    tone: "professional",
    resumeLength: "1",
};

const KEY = "resumeai.preferences";
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: Preferences } | null = null;

function parse(raw: string | null): Preferences {
    if (!raw) return DEFAULT_PREFERENCES;
    try {
        const v = JSON.parse(raw) as Partial<Preferences>;
        return {
            defaultTemplate: getTemplate(v.defaultTemplate).id,
            experienceLevel: (["", "fresher", "mid", "senior", "staff"] as const).includes(v.experienceLevel as never)
                ? (v.experienceLevel as Preferences["experienceLevel"])
                : "",
            tone: (["professional", "impact", "technical"] as const).includes(v.tone as never)
                ? (v.tone as Preferences["tone"])
                : "professional",
            resumeLength: v.resumeLength === "2" ? "2" : "1",
        };
    } catch {
        return DEFAULT_PREFERENCES;
    }
}

export function readPreferences(): Preferences {
    if (typeof window === "undefined") return DEFAULT_PREFERENCES;
    const raw = window.localStorage.getItem(KEY);
    if (!cached || cached.raw !== raw) cached = { raw, value: parse(raw) };
    return cached.value;
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => e.key === KEY && listener();
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

export function writePreferences(next: Preferences) {
    window.localStorage.setItem(KEY, JSON.stringify(next));
    listeners.forEach((l) => l());
}

export function resetPreferences() {
    window.localStorage.removeItem(KEY);
    listeners.forEach((l) => l());
}

export function usePreferences() {
    const prefs = useSyncExternalStore(subscribe, readPreferences, () => DEFAULT_PREFERENCES);
    const update = useCallback((patch: Partial<Preferences>) => writePreferences({ ...readPreferences(), ...patch }), []);
    return [prefs, update] as const;
}
