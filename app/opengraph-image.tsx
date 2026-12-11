import { ImageResponse } from "next/og";

export const alt = "ResumeAI – Your resume, rewritten for the job you want";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card: the headline on paper, with a resume sheet carrying the keyword mark. */
export default function OpengraphImage() {
    const line = (w: number, color = "#d9d4cb") => (
        <div style={{ height: 10, width: w, borderRadius: 5, background: color, marginTop: 14 }} />
    );
    return new ImageResponse(
        (
            <div style={{ display: "flex", width: "100%", height: "100%", background: "#f7f4ee", padding: 72, color: "#1f1b16" }}>
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 620 }}>
                    <div style={{ fontSize: 30, fontWeight: 500 }}>ResumeAI</div>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                        <div style={{ fontSize: 68, lineHeight: 1.05, letterSpacing: -2 }}>Your resume, rewritten for the job you want</div>
                        <div style={{ marginTop: 24, fontSize: 28, color: "#5e554a" }}>Readable by applicant tracking systems</div>
                    </div>
                </div>
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        marginLeft: "auto",
                        marginBottom: -72,
                        width: 380,
                        background: "#ffffff",
                        borderRadius: 8,
                        padding: 40,
                        boxShadow: "0 24px 48px rgba(40,30,20,0.16)",
                    }}
                >
                    <div style={{ fontSize: 28, fontWeight: 500 }}>Maya Okafor</div>
                    <div style={{ fontSize: 18, color: "#6b6b6b", marginTop: 6 }}>Senior Frontend Engineer</div>
                    <div style={{ height: 1, background: "#e5e5e5", marginTop: 24, marginBottom: 8 }} />
                    {line(280)}
                    {line(240)}
                    <div style={{ display: "flex", marginTop: 14, gap: 10 }}>
                        <div style={{ height: 10, width: 90, borderRadius: 5, background: "#1f6f4a" }} />
                        <div style={{ height: 10, width: 120, borderRadius: 5, background: "#d9d4cb" }} />
                    </div>
                    {line(260)}
                    {line(200)}
                    <div style={{ display: "flex", marginTop: 14, gap: 10 }}>
                        <div style={{ height: 10, width: 140, borderRadius: 5, background: "#d9d4cb" }} />
                        <div style={{ height: 10, width: 70, borderRadius: 5, background: "#1f6f4a" }} />
                    </div>
                    {line(250)}
                    {line(180)}
                </div>
            </div>
        ),
        size,
    );
}
