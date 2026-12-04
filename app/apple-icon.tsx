import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          borderRadius: "40px",
          background: "linear-gradient(135deg, #081126 0%, #1264FF 45%, #713CFF 75%, #12D7E8 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#ffffff",
          fontSize: "102px",
          fontWeight: 700,
          fontFamily: "system-ui, sans-serif",
        }}
      >
        D
      </div>
    ),
    { ...size }
  );
}
