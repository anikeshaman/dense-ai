import fs from "node:fs";
import path from "node:path";

/** Loads public/logo-mark.png as a base64 data URI for ImageResponse icons. */
export function getBrandMarkDataUri(): string {
  const filePath = path.join(process.cwd(), "public", "logo-mark.png");
  const buffer = fs.readFileSync(filePath);
  return `data:image/png;base64,${buffer.toString("base64")}`;
}
