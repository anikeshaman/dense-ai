import { ImageResponse } from "next/og";
import { getBrandMarkDataUri } from "@/lib/brand-icon";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  const logoSrc = getBrandMarkDataUri();
  return new ImageResponse(
    (
      <div
        style={{
          width: "32px",
          height: "32px",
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
          width={30}
          height={27}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size }
  );
}
