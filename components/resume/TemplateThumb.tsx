"use client";

import { useEffect, useRef, useState } from "react";
import { A4_HEIGHT_PT, A4_WIDTH_PT, ResumeHtml, ScaledSheet } from "@/components/resume/ResumeHtml";
import type { ResumeDocument } from "@/lib/resume/document";
import type { ResumeTemplate } from "@/lib/resume/templates";

/** A miniature first page of a template, sized to its container's width. */
export function TemplateThumb({ template, resume }: { template: ResumeTemplate; resume: ResumeDocument }) {
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return (
        <div
            ref={box}
            aria-hidden
            className="pointer-events-none select-none overflow-hidden bg-white"
            style={{ aspectRatio: `${A4_WIDTH_PT} / ${A4_HEIGHT_PT}` }}
        >
            {width > 0 && (
                <ScaledSheet width={width}>
                    <ResumeHtml resume={resume} template={template} />
                </ScaledSheet>
            )}
        </div>
    );
}
