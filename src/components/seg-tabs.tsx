"use client";

/** A small segmented control. Buttons use aria-pressed, so it reads as a group of toggles. */
export function SegTabs<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-0.5 overflow-x-auto rounded-[10px] bg-panel-2 p-[3px]">
      {options.map((o) => (
        <button
          key={String(o.id)}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={`min-h-9 flex-none whitespace-nowrap rounded-lg px-3 text-[13px] ${
            o.id === value ? "bg-panel font-medium shadow-[0_0_0_1px_var(--line)]" : "text-muted"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
