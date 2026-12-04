import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = (
    searchParams.get("title") || "Dense AI — Human Data Infrastructure for AI"
  ).slice(0, 100);
  const eyebrow = (
    searchParams.get("eyebrow") || "Human Data Infrastructure"
  ).slice(0, 45);

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "linear-gradient(135deg, #081126 0%, #10182D 55%, #0D1B3E 100%)",
          color: "#FFFFFF",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              background: "linear-gradient(135deg, #1264FF, #713CFF, #12D7E8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            D
          </div>
          <span style={{ fontSize: "28px", fontWeight: 700 }}>Dense AI</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "20px",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#12D7E8",
              fontWeight: 600,
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              fontSize: "54px",
              lineHeight: 1.12,
              fontWeight: 700,
              maxWidth: "1020px",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          <span>AI Data Annotation · RLHF · Freelancer Rater Network</span>
          <span style={{ color: "#12D7E8" }}>dense-ai.vercel.app</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
