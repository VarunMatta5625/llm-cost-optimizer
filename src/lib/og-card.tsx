/** The layout shared by the preview images. Satori needs explicit flex on every container. */
export const OG_SIZE = { width: 1200, height: 630 };

export function OgCard({ kicker, figure, detail, footnote }: { kicker: string; figure: string; detail: string; footnote: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: 72, background: "#121214", color: "#d9d9dc" }}>
      <div style={{ display: "flex", fontSize: 30, color: "#9d9da4" }}>Meterline · LLM Cost Optimizer</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 40 }}>{kicker}</div>
        <div style={{ display: "flex", fontSize: figure.length > 14 ? 84 : 132, color: "#6fbf8c", letterSpacing: -3 }}>{figure}</div>
        <div style={{ display: "flex", fontSize: 36, color: "#9d9da4" }}>{detail}</div>
      </div>
      <div style={{ display: "flex", fontSize: 28, color: "#8c8c93" }}>{footnote}</div>
    </div>
  );
}
