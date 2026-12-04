import { ImageResponse } from "next/og";
import { getBrandMarkDataUri } from "@/lib/brand-icon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const logoSrc = getBrandMarkDataUri();
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          borderRadius: "40px",
          background: "#081126",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt="Dense AI"
          width={128}
          height={113}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size }
  );
}
