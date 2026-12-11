"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";

const OPTIONS = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
] as const;

/** True after hydration; the stored theme is unknown on the server. */
function useMounted() {
    return useSyncExternalStore(() => () => {}, () => true, () => false);
}

/** Three-way switch: light, dark or follow the system. */
export function ThemeSwitch({ size = "md" }: { size?: "sm" | "md" }) {
    const { theme, setTheme } = useTheme();
    const mounted = useMounted();
    const current = mounted ? theme ?? "system" : null;
    const h = size === "sm" ? "h-7 w-7" : "h-8 px-3";

    return (
        <div role="radiogroup" aria-label="Theme" className="inline-flex items-center gap-0.5 rounded-lg bg-accent p-0.5 shadow-[inset_0_0_0_1px_var(--border)]">
            {OPTIONS.map(({ value, label, icon: Icon }) => {
                const active = current === value;
                return (
                    <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={label}
                        title={label}
                        onClick={() => setTheme(value)}
                        className={`inline-flex ${h} items-center justify-center gap-2 rounded-md text-[13px] transition-colors ${active
                            ? "bg-card text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgba(0,0,0,0.05)]"
                            : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        <Icon className="size-4" strokeWidth={1.5} />
                        {size === "md" && label}
                    </button>
                );
            })}
        </div>
    );
}
