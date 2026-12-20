/** The layout shared by the preview images. Satori needs explicit flex on every container. */
export const OG_SIZE = { width: 1200, height: 630 };

/** Two bars, today's bill against the optimised one, drawn to scale. */
function Compare({ current, optimised }: { current: number; optimised: number }) {
  const share = current > 0 ? Math.max(0.02, optimised / current) : 1;
  const row = (label: string, width: number, color: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ display: "flex", width: 150, fontSize: 26, color: "#9d9da4" }}>{label}</div>
      <div style={{ display: "flex", width: Math.round(780 * width), height: 28, borderRadius: 8, background: color }} />
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 28 }}>
      {row("Today", 1, "#5e5e66")}
      {row("Optimised", share, "#6fbf8c")}
    </div>
  );
}

export function OgCard({
  kicker,
  figure,
  detail,
  footnote,
  compare,
}: {
  kicker: string;
  figure: string;
  detail: string;
  footnote: string;
  compare?: { current: number; optimised: number };
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: "#121214", color: "#d9d9dc" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, color: "#9d9da4" }}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round">
          <path d="M4 18a8 8 0 1 1 16 0" stroke="#d9d9dc" />
          <path d="M12 18l4-6" stroke="#6fbf8c" />
        </svg>
        Meterline · LLM Cost Optimizer
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 40 }}>{kicker}</div>
        <div style={{ display: "flex", fontSize: figure.length > 14 ? 84 : 132, color: "#6fbf8c", letterSpacing: -3 }}>{figure}</div>
        <div style={{ display: "flex", fontSize: 36, color: "#9d9da4" }}>{detail}</div>
        {compare && <Compare {...compare} />}
      </div>
      <div style={{ display: "flex", fontSize: 28, color: "#8c8c93" }}>{footnote}</div>
    </div>
  );
}
