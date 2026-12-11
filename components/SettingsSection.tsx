import type { ReactNode } from "react"

/** A settings group: title and description on the left, controls on the right. */
export function SettingsSection({ title, description, children, tone }: {
    title: string
    description?: ReactNode
    children: ReactNode
    tone?: "danger"
}) {
    return (
        <section className="grid gap-4 border-t py-8 first:border-t-0 first:pt-0 md:grid-cols-[240px_minmax(0,1fr)] md:gap-10">
            <div>
                <h2 className={`text-[15px] font-medium ${tone === "danger" ? "text-destructive" : ""}`}>{title}</h2>
                {description && <p className="mt-1 text-sm leading-[1.55] text-muted-foreground">{description}</p>}
            </div>
            <div className="min-w-0">{children}</div>
        </section>
    )
}
