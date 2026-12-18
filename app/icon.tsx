import { ImageResponse } from "next/og";
import { getBrandMarkDataUri } from "@/lib/brand-icon";

export const size = { width: 144, height: 144 };
export const contentType = "image/png";

export default function Icon() {
  const logoSrc = getBrandMarkDataUri();
  return new ImageResponse(
    (
      <div
        style={{
          width: "144px",
          height: "144px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt="Dense AI"
          width={120}
          height={106}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size }
  );
}
