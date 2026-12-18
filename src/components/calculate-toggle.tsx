"use client";

import { useRef, useState } from "react";

export type CalculateState = "idle" | "pending" | "success" | "error" | "disabled";

const LABEL: Record<CalculateState, string> = {
  idle: "Calculate savings",
  pending: "Calculating…",
  success: "Opening results",
  error: "Calculate savings",
  disabled: "Add a line to calculate",
};

const PAD = 4;
/** Less movement than this is a click, not a drag. */
const CLICK_SLOP = 6;

/**
 * A switch that starts the calculation. Click it, press Space or Enter, or drag the knob across:
 * all three do the same thing. A rejected calculation springs the knob back.
 */
export function CalculateToggle({ state, onComplete }: { state: CalculateState; onComplete: () => void }) {
  const track = useRef<HTMLButtonElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const [offset, setOffset] = useState(0);
  // Mirrors `offset` for the release handler, which can run before the next render.
  const latest = useRef(0);
  const [dragging, setDragging] = useState(false);

  const done = state === "pending" || state === "success";
  const locked = state === "disabled" || done;
  const room = () => (track.current?.clientWidth ?? 0) - (knob.current?.offsetWidth ?? 0) - PAD * 2;
  const move = (x: number) => {
    latest.current = x;
    setOffset(x);
  };

  const release = (complete: boolean) => {
    drag.current = null;
    setDragging(false);
    move(0);
    if (complete) onComplete();
  };

  return (
    <div className="flex w-full items-center justify-between gap-4 md:w-auto">
      <span id="calc-label" className={`text-[15px] font-medium ${state === "disabled" ? "text-faint" : ""}`}>
        {LABEL[state]}
      </span>
      <button
        ref={track}
        type="button"
        role="switch"
        aria-checked={done}
        aria-labelledby="calc-label"
        aria-disabled={locked}
        onPointerDown={(e) => {
          if (locked) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX - latest.current, id: e.pointerId };
          setDragging(true);
        }}
        onPointerMove={(e) => {
          if (drag.current) move(Math.min(Math.max(0, e.clientX - drag.current.x), room()));
        }}
        // A tap barely moves, so it counts as a click; a drag has to get most of the way across.
        onPointerUp={() => drag.current && release(latest.current < CLICK_SLOP || latest.current >= room() * 0.6)}
        onPointerCancel={() => drag.current && release(false)}
        // Enter, Space and screen readers arrive as a click with no pointer (detail 0).
        // Mouse and touch are already handled on pointer up.
        onClick={(e) => {
          if (!locked && e.detail === 0) onComplete();
        }}
        className={`relative h-12 w-[92px] flex-none touch-none select-none rounded-full border p-0 transition-colors duration-200 ${
          state === "disabled" ? "border-line bg-panel-2 opacity-60" : done ? "border-good bg-good" : "border-line bg-panel-2"
        }`}
      >
        <span
          ref={knob}
          aria-hidden="true"
          className={`absolute top-[3px] flex size-10 items-center justify-center rounded-full shadow-[0_1px_3px_rgba(0,0,0,.3)] ${
            done ? "bg-pri-fg text-good" : state === "disabled" ? "bg-line text-faint" : "bg-pri text-pri-fg"
          } ${dragging ? "" : "transition-[left] duration-200 ease-out"}`}
          style={done ? { left: `calc(100% - ${PAD}px)`, transform: "translateX(-100%)" } : { left: PAD + offset }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d={done ? "M5 12l5 5 9-10" : "M9 6l6 6-6 6"} />
          </svg>
        </span>
      </button>
    </div>
  );
}
