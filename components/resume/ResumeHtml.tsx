import React from "react";
import type { ResumeDocument, SectionKey } from "@/lib/resume/document";
import { sectionLabel, templateMetrics, type ResumeTemplate } from "@/lib/resume/templates";

/** A4 in points: the PDF renders at the same size, so the preview matches the download. */
export const A4_WIDTH_PT = 595.28;
export const A4_HEIGHT_PT = 841.89;

interface ResumeHtmlProps {
    resume: ResumeDocument;
    template: ResumeTemplate;
}

/** The live HTML preview of a resume, driven entirely by the template JSON. */
export function ResumeHtml({ resume, template }: ResumeHtmlProps) {
    const m = templateMetrics(template);
    const pt = (n: number) => `${n}pt`;
    const contact = [resume.email, resume.phone, resume.location, ...resume.links].filter(Boolean);

    const heading = (key: SectionKey) => {
        const label = sectionLabel(template, key);
        const base: React.CSSProperties = {
            fontSize: pt(m.heading),
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.12em",
            margin: `0 0 ${pt(m.itemGap * 0.8)} 0`,
            color: template.headingStyle === "filled" ? "#fff" : template.accent,
        };
        if (template.headingStyle === "rule")
            Object.assign(base, { borderBottom: `1.2pt solid ${template.accent}33`, paddingBottom: pt(2) });
        if (template.headingStyle === "accent-bar")
            Object.assign(base, { borderLeft: `3pt solid ${template.accent}`, paddingLeft: pt(6) });
        if (template.headingStyle === "filled")
            Object.assign(base, { background: template.accent, padding: `${pt(2)} ${pt(6)}` });
        return <h2 style={base}>{label}</h2>;
    };

    const sections: Record<SectionKey, React.ReactNode> = {
        summary: resume.summary.trim() ? <p style={{ margin: 0 }}>{resume.summary}</p> : null,
        skills: resume.skills.length ? <p style={{ margin: 0 }}>{resume.skills.join("  •  ")}</p> : null,
        experience: resume.experience.length
            ? resume.experience.map((e, i) => (
                  <div key={i} style={{ marginBottom: i < resume.experience.length - 1 ? pt(m.itemGap) : 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: pt(8) }}>
                          <span style={{ fontWeight: 700 }}>{e.role}</span>
                          <span style={{ fontWeight: 700, color: "#4b5563", whiteSpace: "nowrap" }}>{e.duration}</span>
                      </div>
                      {(e.company || e.location) && (
                          <div style={{ fontStyle: "italic", color: "#4b5563" }}>
                              {[e.company, e.location].filter(Boolean).join(" — ")}
                          </div>
                      )}
                      {e.bullets.length > 0 && (
                          <ul style={{ margin: `${pt(2)} 0 0 0`, paddingLeft: pt(12) }}>
                              {e.bullets.map((b, j) => (
                                  <li key={j} style={{ marginBottom: pt(1.5) }}>{b}</li>
                              ))}
                          </ul>
                      )}
                  </div>
              ))
            : null,
        projects: resume.projects.length ? (
            <ul style={{ margin: 0, paddingLeft: pt(12) }}>
                {resume.projects.map((p, i) => (
                    <li key={i} style={{ marginBottom: pt(1.5) }}>{p}</li>
                ))}
            </ul>
        ) : null,
        education: resume.education.length
            ? resume.education.map((e, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: pt(8), marginBottom: pt(2) }}>
                      <span>
                          <span style={{ fontWeight: 700 }}>{e.degree}</span>
                          {e.institution && <span style={{ color: "#4b5563" }}> — {e.institution}</span>}
                      </span>
                      <span style={{ fontWeight: 700, color: "#4b5563", whiteSpace: "nowrap" }}>{e.year}</span>
                  </div>
              ))
            : null,
        certifications: resume.certifications.length ? (
            <ul style={{ margin: 0, paddingLeft: pt(12) }}>
                {resume.certifications.map((c, i) => (
                    <li key={i} style={{ marginBottom: pt(1.5) }}>{c}</li>
                ))}
            </ul>
        ) : null,
    };

    return (
        <div
            style={{
                width: pt(A4_WIDTH_PT),
                minHeight: pt(A4_HEIGHT_PT),
                padding: pt(m.pagePadding),
                boxSizing: "border-box",
                background: "#fff",
                color: "#111827",
                fontFamily: m.fontFamilyCss,
                fontSize: pt(m.body),
                lineHeight: m.lineHeight,
                textAlign: "left",
            }}
        >
            <header
                style={{
                    textAlign: template.headerAlign,
                    marginBottom: pt(m.sectionGap),
                    paddingBottom: pt(m.sectionGap * 0.6),
                    borderBottom: `1.5pt solid ${template.accent}`,
                }}
            >
                <h1
                    style={{
                        margin: 0,
                        fontSize: pt(m.name),
                        fontWeight: 700,
                        lineHeight: 1.15,
                        letterSpacing: template.nameUppercase ? "0.08em" : "0",
                        textTransform: template.nameUppercase ? "uppercase" : "none",
                        color: template.headingStyle === "filled" ? template.accent : "#111827",
                    }}
                >
                    {resume.name || "Your Name"}
                </h1>
                {resume.title && (
                    <div style={{ fontSize: pt(m.role), color: "#4b5563", marginTop: pt(2) }}>{resume.title}</div>
                )}
                {contact.length > 0 && (
                    <div style={{ fontSize: pt(m.body - 0.5), color: "#6b7280", marginTop: pt(4) }}>
                        {contact.join("  |  ")}
                    </div>
                )}
            </header>

            {template.sectionOrder.map((key) =>
                sections[key] ? (
                    <section key={key} style={{ marginBottom: pt(m.sectionGap) }}>
                        {heading(key)}
                        {sections[key]}
                    </section>
                ) : null
            )}
        </div>
    );
}

/** Scales an A4 sheet to fit its container's width. */
export function ScaledSheet({ width, children }: { width: number; children: React.ReactNode }) {
    const pxPerPt = 96 / 72;
    const scale = width / (A4_WIDTH_PT * pxPerPt);
    return (
        <div style={{ width, overflow: "hidden" }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: A4_WIDTH_PT * pxPerPt }}>
                {children}
            </div>
        </div>
    );
}
