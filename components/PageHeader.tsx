import type { ReactNode } from "react"

/** Title row shared by every dashboard page. */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
    return (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h1 className="text-[28px] font-medium leading-[1.15] tracking-[-0.01em]">{title}</h1>
                {description && <p className="mt-2 text-[15px] text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
    )
}
