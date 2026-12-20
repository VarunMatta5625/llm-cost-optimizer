import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LLM Cost Optimizer by Meterline",
    short_name: "LLM Cost Optimizer",
    description: "Describe your LLM usage and see what you could save, priced from official provider pricing.",
    start_url: "/",
    display: "browser",
    background_color: "#121214",
    theme_color: "#121214",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
