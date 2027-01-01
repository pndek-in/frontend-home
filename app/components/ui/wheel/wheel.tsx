import * as React from "react";

const ROW = 44; // height of .jl-wheels__opt

export interface WheelProps {
  label: string;
  items: { text: string | number; disabled?: boolean }[];
  index: number;
  onIndex: (index: number) => void;
}

/** Wheel — one column that scrolls and snaps; the row in the middle is the value. */
export function Wheel({ label, items, index, onIndex }: WheelProps) {
  const id = React.useId();
  const ref = React.useRef<HTMLDivElement>(null);
  // The row the scroll position stands for, so only outside changes move the wheel, never a flick.
  const seen = React.useRef(-1);
  React.useLayoutEffect(() => {
    if (index === seen.current) return;
    seen.current = index;
    ref.current!.scrollTop = index * ROW;
  }, [index]);

  const keys: Record<string, number> = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: items.length - 1 };
  return (
    <div
      ref={ref}
      className="jl-wheels__col"
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={`${id}-${index}`}
      onScroll={(e) => {
        const i = Math.max(0, Math.min(items.length - 1, Math.round(e.currentTarget.scrollTop / ROW)));
        if (i === seen.current) return;
        seen.current = i;
        onIndex(i);
      }}
      onKeyDown={(e) => {
        if (!(e.key in keys)) return;
        e.preventDefault();
        if (items[keys[e.key]]) onIndex(keys[e.key]);
      }}
    >
      {items.map((item, i) => (
        <div
          key={i}
          id={`${id}-${i}`}
          className="jl-wheels__opt"
          role="option"
          aria-selected={i === index}
          aria-disabled={item.disabled || undefined}
          onClick={() => ref.current!.scrollTo({ top: i * ROW, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
        >
          <span>{item.text}</span>
        </div>
      ))}
    </div>
  );
}
