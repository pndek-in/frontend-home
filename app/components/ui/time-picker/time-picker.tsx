import * as React from "react";
import { useAnchoredPopup, AnchoredPortal } from "../anchored-popup";
import { Wheel } from "../wheel";

export type TimePickerSize = "sm" | "md";

const ClockIcon = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" /><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Every word the wheels show or read out. Pass `labels` to translate them. */
const TIME_LABELS = {
  hour: "Hour",
  minute: "Minute",
  half: "AM or PM",
  am: "AM",
  pm: "PM",
  done: "Done",
  /** Takes the place of `done` outside `min` and `max`. */
  unavailable: "Not available",
};
export type TimeLabels = typeof TIME_LABELS;

/** Whether the reader's locale writes 1:30 PM rather than 13:30. */
const localeHour12 = () => !!new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12;
const pad = (n: number) => String(n).padStart(2, "0");
const formatTime = (time: string, hour12: boolean) => {
  const [h, m] = time.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hourCycle: hour12 ? "h12" : "h23" });
};

export interface TimePickerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "onChange" | "defaultValue"> {
  /** 24-hour "HH:MM", as in `<input type="time">`. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (time: string) => void;
  placeholder?: string;
  /** AM/PM or 24-hour. Follows the reader's locale by default; the value is always 24-hour. */
  hour12?: boolean;
  minuteStep?: number;
  /** Earliest and latest time allowed, "HH:MM". */
  min?: string;
  max?: string;
  /** Your own words, for translation. */
  labels?: Partial<TimeLabels>;
  disabled?: boolean;
  size?: TimePickerSize;
  align?: "start" | "end";
}

type WheelsProps = Required<Pick<TimePickerProps, "hour12" | "minuteStep">> &
  Pick<TimePickerProps, "min" | "max" | "labels"> & { value?: string | null; onDone: (time: string) => void };

function TimeWheels({ value, hour12, minuteStep, min = "00:00", max = "23:59", labels, onDone }: WheelsProps) {
  const [time, setTime] = React.useState(() => {
    const now = new Date();
    let start = value || `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    if (!value && start < min) start = min;
    if (!value && start > max) start = max;
    const [h, m] = start.split(":").map(Number);
    return { h, m: m - (m % minuteStep) };
  });
  const words = { ...TIME_LABELS, ...labels };
  const { h, m } = time;
  const pm = h >= 12 ? 12 : 0;
  const at = (hour: number, minute: number) => `${pad(hour)}:${pad(minute)}`;
  const outside = (t: string) => t < min || t > max;
  const blocked = outside(at(h, m));

  return (
    <div className="jl-wheels">
      <div className="jl-wheels__cols">
        <Wheel
          label={words.hour}
          items={Array.from({ length: hour12 ? 12 : 24 }, (_, i) => {
            const hour = hour12 ? i + pm : i;
            return { text: hour12 ? i || 12 : pad(i), disabled: at(hour, 59) < min || at(hour, 0) > max };
          })}
          index={hour12 ? h - pm : h}
          onIndex={(i) => setTime((t) => ({ ...t, h: hour12 ? i + (t.h >= 12 ? 12 : 0) : i }))}
        />
        <Wheel
          label={words.minute}
          items={Array.from({ length: Math.ceil(60 / minuteStep) }, (_, i) => ({ text: pad(i * minuteStep), disabled: outside(at(h, i * minuteStep)) }))}
          index={m / minuteStep}
          onIndex={(i) => setTime((t) => ({ ...t, m: i * minuteStep }))}
        />
        {hour12 && (
          <Wheel
            label={words.half}
            items={[{ text: words.am }, { text: words.pm }]}
            index={pm / 12}
            onIndex={(i) => setTime((t) => ({ ...t, h: (t.h % 12) + i * 12 }))}
          />
        )}
      </div>
      <button type="button" className="jl-wheels__done" disabled={blocked} onClick={() => onDone(at(h, m))}>
        {blocked ? words.unavailable : words.done}
      </button>
    </div>
  );
}

/**
 * TimePicker — a trigger button that opens hour and minute wheels and shows the chosen time.
 */
export function TimePicker({
  value,
  defaultValue = null,
  onChange,
  placeholder = "Pick a time",
  hour12 = localeHour12(),
  minuteStep = 1,
  min,
  max,
  labels,
  disabled = false,
  size = "md",
  align = "start",
  className = "",
  ...rest
}: TimePickerProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const current = value !== undefined ? value : inner;
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const close = () => {
    if (popupRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
    setOpen(false);
  };
  const { anchorRef, popupRef } = useAnchoredPopup<HTMLSpanElement, HTMLDivElement>({ open, align, gap: 8, onDismiss: close });

  // The popup is rendered at the end of <body>, out of reach of Tab, so focus moves into it.
  React.useEffect(() => {
    if (open) popupRef.current?.querySelector<HTMLElement>(".jl-wheels__col")?.focus({ preventScroll: true });
  }, [open, popupRef]);

  return (
    <span className={["jl-timepicker", size === "sm" ? "jl-timepicker--sm" : "", className].filter(Boolean).join(" ")} ref={anchorRef} {...rest}>
      <button
        ref={triggerRef}
        type="button"
        className="jl-timepicker__trigger"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className="jl-timepicker__icon">{ClockIcon}</span>
        <span className="jl-timepicker__value" data-placeholder={!current || undefined}>
          {current ? formatTime(current, hour12) : placeholder}
        </span>
      </button>
      {open && (
        <AnchoredPortal>
          <div ref={popupRef} className="jl-timepicker__pop" role="dialog" aria-label={placeholder} data-align={align}>
            <TimeWheels
              value={current}
              hour12={hour12}
              minuteStep={minuteStep}
              min={min}
              max={max}
              labels={labels}
              onDone={(time) => {
                if (value === undefined) setInner(time);
                onChange?.(time);
                close();
              }}
            />
          </div>
        </AnchoredPortal>
      )}
    </span>
  );
}
