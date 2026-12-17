"use client";

import { catalog } from "@/lib/engine/catalog";
import { TASKS } from "@/lib/engine/catalog";
import {

  modelLabel,
  QUALITY_OPTIONS,
  suggestModels,
  TASK_LABEL,
  type Draft,
  type FieldErrors,
  type FieldKey,
  type InferrableKey,
} from "@/lib/workload";

const FIELDS: ReadonlyArray<{
  key: FieldKey;
  label: string;
  placeholder: string;
  suffix?: string;
  wide?: boolean;
  numeric?: boolean;
}> = [
  { key: "model", label: "Model today", placeholder: "Search models…", wide: true },
  { key: "requests", label: "Requests / month", placeholder: "e.g. 250,000", numeric: true },
  { key: "inputTokens", label: "Avg input tokens", placeholder: "e.g. 1,500", numeric: true },
  { key: "outputTokens", label: "Avg output tokens", placeholder: "e.g. 300", numeric: true },
  { key: "repeatPct", label: "Repeated prefix", placeholder: "0", suffix: "%", numeric: true },
  { key: "waitPct", label: "Can wait up to 24 h", placeholder: "0", suffix: "%", numeric: true },
];

const HINTS: Partial<Record<FieldKey, string>> = {
  repeatPct: "Share of the input that is the same every time, such as a system prompt.",
  waitPct: "Share of requests that could run overnight. They qualify for the batch discount.",
};

export function InferredBadge() {
  return (
    <span className="rounded-[5px] bg-warn/10 px-1.5 text-[11px] font-semibold tracking-wide text-warn">
      INFERRED
    </span>
  );
}

interface Props {
  draft: Draft;
  /** Prefix for element ids, so two editors on one page never collide. */
  idPrefix: string;
  errors?: FieldErrors;
  onChange: (patch: Partial<Draft>) => void;
  showTicks?: boolean;
  showName?: boolean;
}

export function LineEditor({ draft, idPrefix, errors = {}, onChange, showTicks, showName }: Props) {
  const isInferred = (k: InferrableKey) => draft.inferred.includes(k);
  /** Editing a field means the visitor has looked at it, so it is no longer a guess. */
  const edit = (key: FieldKey, value: string) =>
    onChange({ [key]: value, inferred: draft.inferred.filter((k) => k !== key) });
  const modelHint = errors.model ? suggestModels(draft.model, catalog) : [];

  return (
    <div className="flex flex-col gap-[18px]">
      {showName && (
        <input
          aria-label="Job name (optional)"
          maxLength={80}
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Name this job (optional), e.g. Support chat"
          className="min-h-11 rounded-[10px] border border-line bg-bg px-3 text-base"
        />
      )}

      <datalist id={`${idPrefix}-models`}>
        {Object.keys(catalog.models).map((id) => (
          <option key={id} value={modelLabel(catalog, id)} />
        ))}
      </datalist>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FIELDS.map((f) => {
          const id = `${idPrefix}-${f.key}`;
          const error = errors[f.key];
          const inferred = isInferred(f.key) && !error;
          const hint = error ?? HINTS[f.key];
          return (
            <div key={f.key} className={`flex flex-col gap-1.5 ${f.wide ? "sm:col-span-2" : ""}`}>
              <label htmlFor={id} className="flex items-center gap-1.5 text-[13px] text-muted">
                {f.label}
                {inferred && <InferredBadge />}
              </label>
              <div
                className={`flex min-h-11 items-center gap-2 rounded-[10px] border bg-bg px-3 ${
                  error ? "border-bad" : inferred ? "border-dashed border-warn" : "border-line"
                }`}
              >
                <input
                  id={id}
                  value={draft[f.key]}
                  onChange={(e) => edit(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  list={f.key === "model" ? `${idPrefix}-models` : undefined}
                  inputMode={f.numeric ? "decimal" : undefined}
                  autoComplete="off"
                  maxLength={f.key === "model" ? 120 : 20}
                  aria-invalid={!!error}
                  aria-describedby={hint ? `${id}-hint` : undefined}
                  className={`min-w-0 flex-1 border-0 bg-transparent text-base ${
                    f.key === "model" ? "" : "font-mono"
                  }`}
                />
                {f.suffix && <span className="text-[13px] text-faint">{f.suffix}</span>}
              </div>
              {hint && (
                <span id={`${id}-hint`} className={`text-xs ${error ? "text-bad" : "text-faint"}`}>
                  {hint}
                </span>
              )}
              {f.key === "model" && modelHint.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {modelHint.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => edit("model", name)}
                      className="min-h-8 rounded-lg border border-line bg-panel-2 px-2.5 text-[13px]"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <fieldset>
        <legend className="mb-2 p-0 text-[13px] text-muted">Task type</legend>
        <div className="flex flex-wrap gap-1.5">
          {TASKS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={draft.task === t}
              onClick={() => onChange({ task: t })}
              className={`min-h-9 rounded-[9px] border px-3 text-[13px] ${
                draft.task === t ? "border-pri bg-pri text-pri-fg" : "border-line"
              }`}
            >
              {TASK_LABEL[t]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 flex items-center gap-1.5 p-0 text-[13px] text-muted">
          Quality you need
          {isInferred("quality") && <InferredBadge />}
        </legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {QUALITY_OPTIONS.map((q) => {
            const on = draft.quality === q.id;
            return (
              <button
                key={q.id}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  onChange({
                    quality: q.id,
                    inferred: draft.inferred.filter((k) => k !== "quality"),
                  })
                }
                className={`flex flex-col items-start gap-0.5 rounded-[10px] border px-3 py-2.5 text-left ${
                  on
                    ? `bg-panel-2 ${isInferred("quality") ? "border-dashed border-warn" : "border-fg"}`
                    : "border-line"
                }`}
              >
                <span className="font-medium">{q.label}</span>
                <span className="text-xs text-muted">{q.sub}</span>
              </button>
            );
          })}
        </div>
        {isInferred("quality") && (
          <span className="mt-2 block text-xs text-faint">
            You didn&apos;t say, so we used good enough. Choose frontier if this job must stay
            top-tier.
          </span>
        )}
      </fieldset>

      {showTicks && (
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <label className="flex min-h-8 items-center gap-2">
            <input
              type="checkbox"
              checked={draft.usesCaching}
              onChange={(e) => onChange({ usesCaching: e.target.checked })}
              className="size-4 accent-[var(--fg)]"
            />
            Already using prompt caching
          </label>
          <label className="flex min-h-8 items-center gap-2">
            <input
              type="checkbox"
              checked={draft.usesBatch}
              onChange={(e) => onChange({ usesBatch: e.target.checked })}
              className="size-4 accent-[var(--fg)]"
            />
            Already using batch
          </label>
          <span className="self-center text-[13px] text-faint">
            Unticked, we price today&apos;s cost with neither.
          </span>
        </div>
      )}
    </div>
  );
}

