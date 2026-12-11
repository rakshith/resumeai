"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** A titled block of the editor form. */
export function EditorSection({
    title,
    description,
    action,
    children,
}: {
    title: string;
    description?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-xl border bg-card p-4 md:p-5 space-y-4 shadow-xs">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="font-semibold">{title}</h2>
                    {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

export function Field({
    id,
    label,
    className,
    ...props
}: { id: string; label: string } & React.ComponentProps<typeof Input>) {
    return (
        <div className={`space-y-1.5 ${className ?? ""}`}>
            <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
                {label}
            </Label>
            <Input id={id} {...props} />
        </div>
    );
}

export function AiButton({
    onClick,
    busy,
    children,
    disabled,
}: {
    onClick: () => void;
    busy: boolean;
    children: React.ReactNode;
    disabled?: boolean;
}) {
    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClick}
            disabled={busy || disabled}
            className="gap-1.5 border-violet-300/60 text-violet-700 hover:bg-violet-50 hover:text-violet-800 dark:text-violet-300 dark:hover:bg-violet-950"
        >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {children}
        </Button>
    );
}

export function IconButton({
    label,
    onClick,
    children,
    disabled,
}: {
    label: string;
    onClick: () => void;
    children: React.ReactNode;
    disabled?: boolean;
}) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            title={label}
            onClick={onClick}
            disabled={disabled}
            className="text-muted-foreground hover:text-foreground"
        >
            {children}
        </Button>
    );
}

/** Up / down / remove controls for an item in a list. */
export function ItemControls({
    index,
    count,
    onMove,
    onRemove,
    noun,
}: {
    index: number;
    count: number;
    onMove: (from: number, to: number) => void;
    onRemove: () => void;
    noun: string;
}) {
    return (
        <div className="flex items-center">
            <IconButton label={`Move ${noun} up`} onClick={() => onMove(index, index - 1)} disabled={index === 0}>
                <ArrowUp className="h-4 w-4" />
            </IconButton>
            <IconButton label={`Move ${noun} down`} onClick={() => onMove(index, index + 1)} disabled={index === count - 1}>
                <ArrowDown className="h-4 w-4" />
            </IconButton>
            <IconButton label={`Remove ${noun}`} onClick={onRemove}>
                <Trash2 className="h-4 w-4" />
            </IconButton>
        </div>
    );
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
    if (to < 0 || to >= list.length) return list;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
}

/** An editable list of single-line strings (bullets, links, projects, certifications). */
export function StringListEditor({
    idPrefix,
    items,
    onChange,
    placeholder,
    addLabel,
    noun,
}: {
    idPrefix: string;
    items: string[];
    onChange: (items: string[]) => void;
    placeholder: string;
    addLabel: string;
    noun: string;
}) {
    return (
        <div className="space-y-2">
            {items.map((item, i) => (
                <div key={i} className="flex items-center gap-1.5">
                    <Input
                        id={`${idPrefix}-${i}`}
                        aria-label={`${noun} ${i + 1}`}
                        value={item}
                        placeholder={placeholder}
                        onChange={(e) => onChange(items.map((v, j) => (j === i ? e.target.value : v)))}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                const next = [...items];
                                next.splice(i + 1, 0, "");
                                onChange(next);
                                requestAnimationFrame(() =>
                                    document.getElementById(`${idPrefix}-${i + 1}`)?.focus()
                                );
                            }
                        }}
                    />
                    <ItemControls
                        index={i}
                        count={items.length}
                        noun={noun}
                        onMove={(from, to) => onChange(moveItem(items, from, to))}
                        onRemove={() => onChange(items.filter((_, j) => j !== i))}
                    />
                </div>
            ))}
            <Button type="button" variant="ghost" size="sm" className="gap-1.5" onClick={() => onChange([...items, ""])}>
                <Plus className="h-4 w-4" /> {addLabel}
            </Button>
        </div>
    );
}

/** Skills as removable chips, added with Enter or a comma. */
export function SkillsEditor({
    skills,
    onChange,
    suggestions,
    onAcceptSuggestion,
    onDismissSuggestions,
}: {
    skills: string[];
    onChange: (skills: string[]) => void;
    suggestions: string[];
    onAcceptSuggestion: (skill: string) => void;
    onDismissSuggestions: () => void;
}) {
    const [draft, setDraft] = useState("");
    const add = (raw: string) => {
        const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
        const have = new Set(skills.map((s) => s.toLowerCase()));
        const fresh = parts.filter((p) => !have.has(p.toLowerCase()));
        if (fresh.length) onChange([...skills, ...fresh]);
        setDraft("");
    };
    return (
        <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
                {skills.map((s, i) => (
                    <span key={`${s}-${i}`} className="inline-flex items-center gap-1 rounded-full border bg-muted/60 px-2.5 py-1 text-xs font-medium">
                        {s}
                        <button
                            type="button"
                            aria-label={`Remove ${s}`}
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => onChange(skills.filter((_, j) => j !== i))}
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </span>
                ))}
                {!skills.length && <span className="text-xs text-muted-foreground">No skills yet.</span>}
            </div>
            <Input
                aria-label="Add a skill"
                value={draft}
                placeholder="Type a skill and press Enter (or paste a comma-separated list)"
                onChange={(e) => {
                    if (e.target.value.includes(",")) add(e.target.value);
                    else setDraft(e.target.value);
                }}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        add(draft);
                    }
                }}
                onBlur={() => draft.trim() && add(draft)}
            />
            {suggestions.length > 0 && (
                <div className="rounded-lg border border-violet-200 bg-violet-50/60 p-3 dark:border-violet-900 dark:bg-violet-950/30">
                    <div className="mb-2 flex items-center justify-between">
                        <p className="text-xs font-medium text-violet-800 dark:text-violet-300">Suggested skills — click to add</p>
                        <button type="button" className="text-xs text-muted-foreground hover:text-foreground" onClick={onDismissSuggestions}>
                            Dismiss
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {suggestions.map((s) => (
                            <button
                                key={s}
                                type="button"
                                onClick={() => onAcceptSuggestion(s)}
                                className="inline-flex items-center gap-1 rounded-full border border-violet-300 bg-white px-2.5 py-1 text-xs font-medium text-violet-800 hover:bg-violet-100 dark:bg-transparent dark:text-violet-200"
                            >
                                <Plus className="h-3 w-3" /> {s}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
