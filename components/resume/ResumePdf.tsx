import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { ResumeDocument, SectionKey } from "@/lib/resume/document";
import { sectionLabel, templateMetrics, type ResumeTemplate } from "@/lib/resume/templates";

interface ResumePdfProps {
    resume: ResumeDocument;
    template: ResumeTemplate;
}

/**
 * The PDF version of ResumeHtml. It reads the same template JSON and metrics, and writes
 * real, selectable text in built-in PDF fonts (no font downloads), so ATS parsers can read it.
 */
export function ResumePdf({ resume, template }: ResumePdfProps) {
    const m = templateMetrics(template);
    const muted = "#4b5563";
    const s = StyleSheet.create({
        page: {
            padding: m.pagePadding,
            fontFamily: m.pdfFont,
            fontSize: m.body,
            lineHeight: m.lineHeight,
            color: "#111827",
        },
        header: {
            textAlign: template.headerAlign,
            marginBottom: m.sectionGap,
            paddingBottom: m.sectionGap * 0.6,
            borderBottomWidth: 1.5,
            borderBottomColor: template.accent,
        },
        name: {
            fontFamily: m.pdfFontBold,
            fontSize: m.name,
            lineHeight: 1.15,
            letterSpacing: template.nameUppercase ? 1.5 : 0,
            textTransform: template.nameUppercase ? "uppercase" : "none",
            color: template.headingStyle === "filled" ? template.accent : "#111827",
        },
        role: { fontSize: m.role, color: muted, marginTop: 2 },
        contact: { fontSize: m.body - 0.5, color: "#6b7280", marginTop: 4 },
        section: { marginBottom: m.sectionGap },
        heading: {
            fontFamily: m.pdfFontBold,
            fontSize: m.heading,
            textTransform: "uppercase",
            letterSpacing: 1.2,
            marginBottom: m.itemGap * 0.8,
            color: template.headingStyle === "filled" ? "#ffffff" : template.accent,
            ...(template.headingStyle === "rule"
                ? { borderBottomWidth: 1.2, borderBottomColor: `${template.accent}33`, paddingBottom: 2 }
                : {}),
            ...(template.headingStyle === "accent-bar"
                ? { borderLeftWidth: 3, borderLeftColor: template.accent, paddingLeft: 6 }
                : {}),
            ...(template.headingStyle === "filled"
                ? { backgroundColor: template.accent, paddingVertical: 2, paddingHorizontal: 6 }
                : {}),
        },
        row: { flexDirection: "row", justifyContent: "space-between" },
        bold: { fontFamily: m.pdfFontBold },
        italic: { fontFamily: m.pdfFontItalic, color: muted },
        date: { fontFamily: m.pdfFontBold, color: muted, marginLeft: 8 },
        bulletRow: { flexDirection: "row", marginBottom: 1.5 },
        bulletDot: { width: 10 },
        bulletText: { flex: 1 },
    });

    const bullets = (items: string[]) =>
        items.map((b, i) => (
            <View key={i} style={s.bulletRow} wrap={false}>
                <Text style={s.bulletDot}>•</Text>
                <Text style={s.bulletText}>{b}</Text>
            </View>
        ));

    const contact = [resume.email, resume.phone, resume.location, ...resume.links].filter(Boolean);

    const sections: Record<SectionKey, React.ReactNode> = {
        summary: resume.summary.trim() ? <Text>{resume.summary}</Text> : null,
        skills: resume.skills.length ? <Text>{resume.skills.join("  •  ")}</Text> : null,
        experience: resume.experience.length
            ? resume.experience.map((e, i) => (
                  <View key={i} style={{ marginBottom: i < resume.experience.length - 1 ? m.itemGap : 0 }}>
                      <View style={s.row} wrap={false}>
                          <Text style={s.bold}>{e.role}</Text>
                          <Text style={s.date}>{e.duration}</Text>
                      </View>
                      {(e.company || e.location) && (
                          <Text style={s.italic}>{[e.company, e.location].filter(Boolean).join(" — ")}</Text>
                      )}
                      {e.bullets.length > 0 && <View style={{ marginTop: 2 }}>{bullets(e.bullets)}</View>}
                  </View>
              ))
            : null,
        projects: resume.projects.length ? <View>{bullets(resume.projects)}</View> : null,
        education: resume.education.length
            ? resume.education.map((e, i) => (
                  <View key={i} style={[s.row, { marginBottom: 2 }]} wrap={false}>
                      <Text style={{ flex: 1 }}>
                          <Text style={s.bold}>{e.degree}</Text>
                          {e.institution ? <Text style={{ color: muted }}> — {e.institution}</Text> : null}
                      </Text>
                      <Text style={s.date}>{e.year}</Text>
                  </View>
              ))
            : null,
        certifications: resume.certifications.length ? <View>{bullets(resume.certifications)}</View> : null,
    };

    return (
        <Document title={resume.name ? `${resume.name} – Resume` : "Resume"} author={resume.name || undefined}>
            <Page size="A4" style={s.page}>
                <View style={s.header}>
                    <Text style={s.name}>{resume.name || "Your Name"}</Text>
                    {resume.title ? <Text style={s.role}>{resume.title}</Text> : null}
                    {contact.length > 0 ? <Text style={s.contact}>{contact.join("  |  ")}</Text> : null}
                </View>
                {template.sectionOrder.map((key) =>
                    sections[key] ? (
                        <View key={key} style={s.section}>
                            <Text style={s.heading} minPresenceAhead={24}>
                                {sectionLabel(template, key)}
                            </Text>
                            {sections[key]}
                        </View>
                    ) : null
                )}
            </Page>
        </Document>
    );
}
