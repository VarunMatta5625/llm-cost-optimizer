"use client";

import { catalog, TASKS } from "@/lib/engine/catalog";
import {
  modelLabel,
  QUALITY_OPTIONS,
  resolveModel,
  TASK_LABEL,
  type Draft,
  type FieldErrors,
  type FieldKey,
  type InferrableKey,
} from "@/lib/workload";

/** Every priced model, grouped by provider, as [provider, "Name · Provider" values]. */
const modelOptions: Array<[string, string[]]> = Object.entries(
  Object.keys(catalog.models).reduce<Record<string, string[]>>((groups, id) => {
    (groups[catalog.models[id].provider] ??= []).push(modelLabel(catalog, id));
    return groups;
  }, {}),
);

const FIELDS: ReadonlyArray<{
  key: FieldKey;
  label: string;
  placeholder: string;
  suffix?: string;
  wide?: boolean;
  numeric?: boolean;
}> = [
  { key: "model", label: "Model today", placeholder: "", wide: true },
  { key: "requests", label: "Requests / month", placeholder: "e.g. 250,000", numeric: true },
  { key: "inputTokens", label: "Avg input tokens", placeholder: "e.g. 1,500", numeric: true },
  { key: "outputTokens", label: "Avg output tokens", placeholder: "e.g. 300", numeric: true },
  { key: "repeatPct", label: "Repeated prefix", placeholder: "0", suffix: "%", numeric: true },
  { key: "waitPct", label: "Can wait 24 h", placeholder: "0", suffix: "%", numeric: true },
];

const HINTS: Partial<Record<FieldKey, string>> = {
  repeatPct: "Share of the input that is the same every time, such as a system prompt.",
  waitPct: "Share of requests that could run overnight. They qualify for the batch discount.",
};

export function InferredBadge() {
  return (
    <span className="pop rounded-[5px] bg-warn/10 px-1.5 text-[11px] font-semibold tracking-wide text-warn">
      INFERRED
    </span>
  );
}

/**
 * While AI intake fills a line in, the editor shows only what has been "typed" so far.
 * The real values are already saved; this only controls what is displayed.
 */
export interface Fill {
  values: Partial<Record<FieldKey, string>>;
  /** Fields (and task / quality) whose last word has appeared. */
  done: ReadonlySet<InferrableKey>;
}

interface Props {
  draft: Draft;
  /** Prefix for element ids, so two editors on one page never collide. */
  idPrefix: string;
  errors?: FieldErrors;
  onChange: (patch: Partial<Draft>) => void;
  showTicks?: boolean;
  showName?: boolean;
  fill?: Fill;
}

export function LineEditor({ draft, idPrefix, errors = {}, onChange, showTicks, showName, fill }: Props) {
  const isInferred = (k: InferrableKey) => draft.inferred.includes(k) && (!fill || fill.done.has(k));
  const taskOn = (t: string) => draft.task === t && (!fill || fill.done.has("task"));
  /** Editing a field means the visitor has looked at it, so it is no longer a guess. */
  const edit = (key: FieldKey, value: string) =>
    onChange({ [key]: value, inferred: draft.inferred.filter((k) => k !== key) });
  const typedModel = fill ? (fill.values.model ?? "") : draft.model;
  const knownId = resolveModel(typedModel, catalog);
  const shownModel = knownId ? modelLabel(catalog, knownId) : typedModel;

  return (
    <div className="flex flex-col gap-[18px]">
      {showName && (
        <input
          aria-label="Job name (optional)"
          maxLength={80}
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Name this job (optional), e.g. Support chat"
          className="min-h-12 rounded-xl border border-line bg-bg px-3.5 text-base md:min-h-11 md:rounded-[10px] md:px-3"
        />
      )}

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
                className={`flex min-h-12 items-center gap-2 rounded-xl border bg-bg px-3.5 md:min-h-11 md:rounded-[10px] md:px-3 ${
                  error ? "border-bad" : inferred ? "border-dashed border-warn" : "border-line"
                }`}
              >
                {f.key === "model" ? (
                  <select
                    id={id}
                    value={shownModel}
                    disabled={!!fill}
                    onChange={(e) => edit("model", e.target.value)}
                    aria-invalid={!!error}
                    aria-describedby={hint ? `${id}-hint` : undefined}
                    className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent text-base"
                  >
                    <option value="">Choose a model…</option>
                    {/* A saved value that is not in the list stays visible instead of silently changing. */}
                    {!modelOptions.some(([, labels]) => labels.includes(shownModel)) && shownModel && <option value={shownModel}>{shownModel}</option>}
                    {modelOptions.map(([provider, labels]) => (
                      <optgroup key={provider} label={provider}>
                        {labels.map((label) => <option key={label} value={label}>{label.split(" · ")[0]}</option>)}
                      </optgroup>
                    ))}
                  </select>
                ) : (
                  <input
                    id={id}
                    value={fill ? (fill.values[f.key] ?? "") : draft[f.key]}
                    readOnly={!!fill}
                    onChange={(e) => edit(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    inputMode={f.numeric ? "decimal" : undefined}
                    autoComplete="off"
                    maxLength={20}
                    aria-invalid={!!error}
                    aria-describedby={hint ? `${id}-hint` : undefined}
                    className="min-w-0 flex-1 border-0 bg-transparent font-mono text-base"
                  />
                )}
                {f.suffix && <span className="text-[13px] text-faint">{f.suffix}</span>}
              </div>
              {hint && (
                <span id={`${id}-hint`} className={`text-xs ${error ? "text-bad" : "text-faint"}`}>
                  {hint}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <fieldset>
        <legend className="mb-2 flex items-center gap-1.5 p-0 text-[13px] text-muted">
          Task type
          {isInferred("task") && <InferredBadge />}
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {TASKS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={taskOn(t)}
              onClick={() => onChange({ task: t, inferred: draft.inferred.filter((k) => k !== "task") })}
              className={`min-h-11 rounded-[10px] border px-3.5 text-sm transition-colors md:min-h-9 md:rounded-[9px] md:px-3 md:text-[13px] ${
                taskOn(t) ? "border-pri bg-pri text-pri-fg" : "border-line"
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
            const on = draft.quality === q.id && (!fill || fill.done.has("quality"));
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
                className={`flex min-h-14 flex-col items-start justify-center gap-0.5 rounded-xl border px-3.5 py-3 text-left md:min-h-0 md:rounded-[10px] md:px-3 md:py-2.5 ${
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
        <div className="flex flex-col text-sm text-muted md:flex-row md:flex-wrap md:gap-x-6 md:gap-y-2">
          <div className="flex flex-col rounded-xl border border-line md:contents">
          <label className="flex min-h-[52px] items-center gap-3 border-b border-line px-3.5 md:min-h-8 md:gap-2 md:border-0 md:px-0">
            <input
              type="checkbox"
              checked={draft.usesCaching}
              onChange={(e) => onChange({ usesCaching: e.target.checked })}
              className="size-5 accent-[var(--fg)] md:size-4"
            />
            Already using prompt caching
          </label>
          <label className="flex min-h-[52px] items-center gap-3 px-3.5 md:min-h-8 md:gap-2 md:px-0">
            <input
              type="checkbox"
              checked={draft.usesBatch}
              onChange={(e) => onChange({ usesBatch: e.target.checked })}
              className="size-5 accent-[var(--fg)] md:size-4"
            />
            Already using batch
          </label>
          </div>
          <span className="mt-2 text-[13px] text-faint md:mt-0 md:self-center">
            Unticked, we price today&apos;s cost with neither.
          </span>
        </div>
      )}
    </div>
  );
}

