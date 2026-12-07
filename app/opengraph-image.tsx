import { ImageResponse } from "next/og";

export const alt =
  "Noa Ligpitan — Full-Stack Developer & Business Automation Architect";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #090d16 0%, #0d1629 55%, #091120 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Top accent rule */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            background:
              "linear-gradient(90deg, #38bdf8 0%, #22d3ee 55%, #f59e0b 100%)",
          }}
        />

        {/* Top Row: Eyebrow + Domain */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 18px",
              borderRadius: 999,
              background: "rgba(56, 189, 248, 0.12)",
              border: "1px solid rgba(56, 189, 248, 0.35)",
              color: "#7dd3fc",
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            Full-Stack &amp; Automation Engineering
          </div>
          <div
            style={{
              fontSize: 20,
              color: "#94a3b8",
              fontWeight: 500,
            }}
          >
            noaligpitan-26.vercel.app
          </div>
        </div>

        {/* Center Hero */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div
            style={{
              fontSize: 74,
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
              color: "#f8fafc",
            }}
          >
            Noa Ligpitan
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 600,
              color: "#38bdf8",
              lineHeight: 1.25,
            }}
          >
            Full-Stack Developer &amp; Business Automation Architect
          </div>
          <div
            style={{
              fontSize: 24,
              color: "#cbd5e1",
              maxWidth: 960,
              lineHeight: 1.45,
            }}
          >
            Transforming manual workflows into scalable operational software,
            multi-branch SaaS systems, and AI-powered automations.
          </div>
        </div>

        {/* Bottom Stack Pills */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(51, 65, 85, 0.7)",
            paddingTop: 28,
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            {[
              "Next.js & TypeScript",
              "n8n & AI Agents",
              "Convex / Appwrite",
              "FastAPI & Node.js",
            ].map((item) => (
              <div
                key={item}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  background: "rgba(30, 41, 59, 0.85)",
                  border: "1px solid rgba(71, 85, 105, 0.75)",
                  color: "#e2e8f0",
                  fontSize: 19,
                  fontWeight: 600,
                }}
              >
                {item}
              </div>
            ))}
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: 10,
              background: "rgba(245, 158, 11, 0.16)",
              border: "1px solid rgba(245, 158, 11, 0.5)",
              color: "#fcd34d",
              fontSize: 19,
              fontWeight: 700,
            }}
          >
            ARKI_AI Interactive Portfolio
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
