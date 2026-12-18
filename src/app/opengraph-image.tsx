import { ImageResponse } from "next/og";
import { OG_SIZE, OgCard } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Meterline LLM Cost Optimizer: see what you could save on LLM APIs";

export default function Image() {
  return new ImageResponse(
    <OgCard kicker="How much could your team save" figure="on LLM APIs?" detail="Models, caching and batch, priced from official pages" footnote="Free · no sign-up · about two minutes" />,
    size,
  );
}
