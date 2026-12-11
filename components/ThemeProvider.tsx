"use client";

import { ThemeProvider as NextThemes, useTheme } from "next-themes";
import { Toaster } from "sonner";
import type { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
    return (
        <NextThemes attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            {children}
            <ThemedToaster />
        </NextThemes>
    );
}

function ThemedToaster() {
    const { resolvedTheme } = useTheme();
    return <Toaster position="bottom-right" theme={resolvedTheme === "dark" ? "dark" : "light"} />;
}
