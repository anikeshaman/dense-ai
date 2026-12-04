import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dense AI — Human Data Infrastructure for AI",
    short_name: "Dense AI",
    description:
      "AI data annotation, RLHF, LLM evaluation, and verified remote AI rater opportunities.",
    start_url: "/",
    display: "standalone",
    background_color: "#081126",
    theme_color: "#081126",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/logo.png",
        sizes: "384x339",
        type: "image/png",
      },
    ],
  };
}
