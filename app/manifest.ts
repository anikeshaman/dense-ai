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
        src: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/favicon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icon",
        sizes: "144x144",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
  };
}
