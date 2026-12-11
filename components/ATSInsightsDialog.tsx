"use client"

import * as React from "react"
import { ListChecks } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface ATSInsightsDialogProps {
    insights: {
        rejection_reasons: string[]
        fixes_applied: string[]
    }
    open?: boolean
    onOpenChange?: (open: boolean) => void
}

function Findings({ title, items, dot }: { title: string; items: string[]; dot: string }) {
    if (items.length === 0) return null
    return (
        <section>
            <h3 className="flex items-baseline justify-between text-sm font-medium">
                {title}
                <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums">{items.length}</span>
            </h3>
            <ul className="mt-3 divide-y rounded-lg border">
                {items.map((item, i) => (
                    <li key={i} className="flex gap-3 px-4 py-3 text-sm leading-[1.55] text-muted-foreground">
                        <span className={`mt-[7px] size-1.5 shrink-0 rounded-full ${dot}`} />
                        <span className="text-foreground/85">{item}</span>
                    </li>
                ))}
            </ul>
        </section>
    )
}

export function ATSInsightsDialog({ insights, open, onOpenChange }: ATSInsightsDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[80vh] max-w-lg overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-lg font-medium">What changed</DialogTitle>
                    <DialogDescription>Why the original was likely filtered out, and what was rewritten</DialogDescription>
                </DialogHeader>

                <div className="space-y-6 pt-2">
                    <Findings title="Likely filtered out because" items={insights.rejection_reasons} dot="bg-destructive/80" />
                    <Findings title="What was fixed" items={insights.fixes_applied} dot="bg-primary" />
                </div>
            </DialogContent>
        </Dialog>
    )
}

export function ATSInsightsButton({ onClick }: { onClick: () => void }) {
    return (
        <Button variant="outline" onClick={onClick} className="gap-2">
            <ListChecks className="size-4" strokeWidth={1.5} />
            What changed
        </Button>
    )
}
