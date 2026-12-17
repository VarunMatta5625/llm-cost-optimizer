const X_ON = new Set([0, 6, 12, 18, 24, 4, 8, 16, 20]);

/** 5x5 dot-matrix error mark. Decorative: the message next to it carries the meaning. */
export function DotMark() {
  return (
    <div aria-hidden="true" className="grid flex-none grid-cols-[repeat(5,4px)] gap-[3px]">
      {Array.from({ length: 25 }, (_, i) => (
        <span
          key={i}
          className="size-1 rounded-full bg-bad"
          style={{ opacity: X_ON.has(i) ? 1 : 0.2 }}
        />
      ))}
    </div>
  );
}
