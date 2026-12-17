"use client";

import { useRef, useState } from "react";

export type SlideState = "idle" | "pending" | "success" | "error" | "disabled";

const PAD = 4;

const LABEL: Record<SlideState, string> = {
  idle: "Slide to calculate savings",
  pending: "Calculating",
  success: "Done, opening results",
  error: "Slide to calculate savings",
  disabled: "Add a line to calculate",
};

/**
 * Drag the handle to the end to confirm. A pointer drag is only one way in: Enter or Space
 * on the focused handle does the same, and the Calculate button next to it is the plain fallback.
 */
export function SlideToCalculate({
  state,
  onComplete,
}: {
  state: SlideState;
  onComplete: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; id: number } | null>(null);
  const [offset, setOffset] = useState(0);
  // Mirrors `offset` for the release handler, which can run before the next render.
  const latest = useRef(0);
  const move = (x: number) => {
    latest.current = x;
    setOffset(x);
  };
  const [dragging, setDragging] = useState(false);

  const disabled = state === "disabled" || state === "pending" || state === "success";
  // The handle is bigger on phones, so measure it rather than assume a size.
  const max = () => (track.current?.clientWidth ?? 0) - (thumb.current?.offsetWidth ?? 0) - PAD * 2;
  const done = state === "pending" || state === "success";

  const release = (reached: boolean) => {
    start.current = null;
    setDragging(false);
    move(0);
    if (reached) onComplete();
  };

  return (
    <div
      ref={track}
      className={`relative h-16 w-full touch-none select-none overflow-hidden rounded-full border border-line bg-panel-2 md:h-[60px] md:flex-1 ${
        state === "disabled" ? "opacity-60" : ""
      }`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 rounded-full ${state === "success" ? "bg-good" : "bg-line"}`}
        style={{ width: done ? "100%" : `calc(${offset}px + 3.5rem + ${PAD * 2}px)` }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center gap-2 pl-10 text-[15px] font-medium text-muted md:pl-0"
      >
        {state === "pending" && (
          <span className="inline-flex gap-1">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="wave size-[5px] rounded-full bg-fg"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </span>
        )}
        {LABEL[state]}
      </span>
      <button
        ref={thumb}
        type="button"
        aria-label={
          state === "disabled"
            ? "Calculate savings, unavailable: no workload lines"
            : "Slide to calculate savings. Press Enter to calculate."
        }
        aria-disabled={disabled}
        onPointerDown={(e) => {
          if (disabled) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { x: e.clientX - latest.current, id: e.pointerId };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (!start.current) return;
          move(Math.min(Math.max(0, e.clientX - start.current.x), max()));
        }}
        onPointerUp={() => start.current && release(latest.current >= max() * 0.9)}
        onPointerCancel={() => start.current && release(false)}
        onKeyDown={(e) => {
          if (disabled || (e.key !== "Enter" && e.key !== " ")) return;
          e.preventDefault();
          onComplete();
        }}
        className={`absolute top-[3px] flex size-14 cursor-grab md:top-1 md:size-[52px] items-center justify-center rounded-full border-0 shadow-[0_1px_3px_rgba(0,0,0,.25)] ${
          state === "disabled"
            ? "bg-line text-faint"
            : state === "success"
              ? "bg-good text-pri-fg"
              : "bg-pri text-pri-fg"
        } ${dragging ? "" : "transition-[left] duration-200"}`}
        style={done ? { left: `calc(100% - ${PAD}px)`, transform: "translateX(-100%)" } : { left: PAD + offset }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={state === "success" ? "M5 12l5 5 9-10" : "M9 6l6 6-6 6"} />
        </svg>
      </button>
    </div>
  );
}
