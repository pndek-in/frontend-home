import * as React from "react";

export type TabItem =
  | string
  | {
      value: string;
      label: React.ReactNode;
      icon?: React.ReactNode;
      count?: number;
      disabled?: boolean;
    };

export interface TabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: TabItem[];
  value: string;
  onChange?: (value: string) => void;
  variant?: "line" | "pill";
  orientation?: "horizontal" | "vertical";
}

export function Tabs({
  items = [],
  value,
  onChange,
  variant = "line",
  orientation = "horizontal",
  className = "",
  ...rest
}: TabsProps) {
  const vertical = orientation === "vertical";
  const tabs = items.map((it) => (typeof it === "string" ? { value: it, label: it, disabled: false } : it));
  const enabled = tabs.filter((t) => !t.disabled);
  // One Tab stop for the strip: the selected tab, or the first enabled one.
  const stop = enabled.find((t) => t.value === value) ?? enabled[0];

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, tab: (typeof tabs)[number]) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const i = enabled.indexOf(tab);
    const n = enabled.length;
    let next;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = enabled[(i + 1) % n];
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = enabled[(i - 1 + n) % n];
    else if (e.key === "Home") next = enabled[0];
    else if (e.key === "End") next = enabled[n - 1];
    if (!next) return;
    e.preventDefault();
    (e.currentTarget.parentElement?.children[tabs.indexOf(next)] as HTMLElement).focus();
    onChange?.(next.value);
  };

  return (
    <div
      className={[
        "jl-tabs",
        `jl-tabs--${variant}`,
        vertical ? "jl-tabs--vertical" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role="tablist"
      aria-orientation={vertical ? "vertical" : undefined}
      {...rest}
    >
      {tabs.map((tab) => {
        const selected = value === tab.value;
        const disabled = tab.disabled;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            className="jl-tab"
            aria-selected={selected}
            aria-disabled={disabled || undefined}
            disabled={disabled || undefined}
            tabIndex={tab === stop ? 0 : -1}
            onClick={() => !disabled && onChange?.(tab.value)}
            onKeyDown={(e) => onKeyDown(e, tab)}
          >
            {"icon" in tab && tab.icon}
            {tab.label}
            {"count" in tab && tab.count != null && (
              <span className="jl-tab__count">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
