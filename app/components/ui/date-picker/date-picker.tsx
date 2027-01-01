import * as React from "react";
import { useAnchoredPopup, AnchoredPortal } from "../anchored-popup";
import { Wheel } from "../wheel";

export type DatePickerSize = "sm" | "md";

type DateInput = Date | string | number | null | undefined;

export interface DateRange {
  start: Date;
  end: Date;
}
/** What `value` takes, and what `onChange` gives, with and without `range`. */
type PickerInput<R extends boolean> = R extends true ? { start: DateInput; end: DateInput } | null | undefined : DateInput;
type PickerValue<R extends boolean> = R extends true ? DateRange : Date;

const ChevL = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 6-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ChevR = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const CalIcon = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.2" stroke="currentColor" strokeWidth="1.75" /><path d="M3 9.5h18M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" /></svg>
);

/** Every word the picker shows or reads out. Pass `labels` to translate them. */
const DATE_LABELS = {
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], // from Sunday, whatever `weekStartsOn` is
  previousMonth: "Previous month",
  nextMonth: "Next month",
  /** The wheels, on phones. */
  dateToChange: "Date to change",
  start: "Start",
  end: "End",
  day: "Day",
  month: "Month",
  year: "Year",
  done: "Done",
  /** Takes the place of `done` when the date can't be picked. */
  unavailable: "Not available",
};
export type DateLabels = typeof DATE_LABELS;

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date | null, b: Date | null) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
/* `new Date("2024-01-15")` is midnight UTC, the 14th in the Americas; with a time it is local. */
const toDate = (v: DateInput): Date | null =>
  v == null ? null : v instanceof Date ? v : new Date(typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) ? `${v}T00:00` : v);
/* A single date is a span with only a start. */
const toSpan = (v: unknown): { start: Date | null; end: Date | null } =>
  v && typeof v === "object" && "start" in v && "end" in v
    ? { start: toDate(v.start as DateInput), end: toDate(v.end as DateInput) }
    : { start: toDate(v as DateInput), end: null };

function defaultFormat(d: Date) {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function buildWeeks(viewMonth: Date, weekStartsOn: number) {
  const first = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1);
  const lead = (first.getDay() - weekStartsOn + 7) % 7;
  const start = new Date(first);
  start.setDate(1 - lead);
  const weeks: Date[][] = [];
  const cur = new Date(start);
  for (let w = 0; w < 6; w++) {
    const row: Date[] = [];
    for (let i = 0; i < 7; i++) {
      row.push(new Date(cur));
      cur.setDate(cur.getDate() + 1);
    }
    weeks.push(row);
  }
  return weeks;
}

/* Where a key moves from `day`, and which way to look on if that day is disabled. */
function keyTarget(key: string, day: Date, weekStartsOn: number): [Date, number] | null {
  const [y, m, d] = [day.getFullYear(), day.getMonth(), day.getDate()];
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[key];
  if (step) return [new Date(y, m, d + step), step];
  const column = (day.getDay() - weekStartsOn + 7) % 7;
  if (key === "Home") return [new Date(y, m, d - column), 1];
  if (key === "End") return [new Date(y, m, d + 6 - column), -1];
  const months = { PageUp: -1, PageDown: 1 }[key];
  // Jan 31 goes to the last day of February.
  return months ? [new Date(y, m + months, Math.min(d, new Date(y, m + months + 1, 0).getDate())), -months] : null;
}

export interface CalendarProps<R extends boolean = false> extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  /** Pick a start and an end day. `value` and `onChange` then use `{ start, end }`. */
  range?: R;
  value?: PickerInput<R>;
  defaultValue?: PickerInput<R>;
  onChange?: (value: PickerValue<R>) => void;
  month?: DateInput;
  defaultMonth?: DateInput;
  onMonthChange?: (month: Date) => void;
  min?: DateInput;
  max?: DateInput;
  disabledDate?: (date: Date) => boolean;
  /** Your own words, for translation. */
  labels?: Partial<DateLabels>;
  weekStartsOn?: number;
  size?: DatePickerSize;
}

/**
 * Calendar — a static month grid for picking a date, or a range of dates. The visual core of DatePicker,
 * usable standalone for inline date selection.
 */
export function Calendar<R extends boolean = false>({
  range,
  value,
  defaultValue,
  onChange,
  month: monthProp,
  defaultMonth,
  onMonthChange,
  min,
  max,
  disabledDate,
  labels,
  weekStartsOn = 0,
  size = "md",
  className = "",
  ...rest
}: CalendarProps<R>) {
  const words = { ...DATE_LABELS, ...labels };
  const [innerSel, setInnerSel] = React.useState<unknown>(defaultValue);
  // The first day of a range, until the second is picked.
  const [draft, setDraft] = React.useState<Date | null>(null);
  const sel = draft ? { start: draft, end: null } : toSpan(value !== undefined ? value : innerSel);
  const start = sel.start && startOfDay(sel.start);
  const end = sel.end && startOfDay(sel.end);

  const initialView = toDate(monthProp) || toDate(defaultMonth) || start || new Date();
  const [innerView, setInnerView] = React.useState(new Date(initialView.getFullYear(), initialView.getMonth(), 1));
  const view =
    monthProp !== undefined
      ? new Date(toDate(monthProp)!.getFullYear(), toDate(monthProp)!.getMonth(), 1)
      : innerView;

  // The day the arrow keys moved to.
  const [cursor, setCursor] = React.useState<Date | null>(null);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const moved = React.useRef(false);

  const setView = (next: Date) => {
    setCursor(null);
    if (monthProp === undefined) setInnerView(next);
    if (onMonthChange) onMonthChange(next);
  };

  const minD = min ? startOfDay(toDate(min)!) : null;
  const maxD = max ? startOfDay(toDate(max)!) : null;
  const today = startOfDay(new Date());

  const isDisabled = (d: Date) => {
    const day = startOfDay(d);
    if (minD && day < minD) return true;
    if (maxD && day > maxD) return true;
    if (disabledDate && disabledDate(day)) return true;
    return false;
  };

  const pick = (d: Date) => {
    if (isDisabled(d)) return;
    setCursor(d);
    if (range && !draft) return setDraft(d);
    const next = draft ? (d < draft ? { start: d, end: draft } : { start: draft, end: d }) : d;
    setDraft(null);
    if (value === undefined) setInnerSel(next);
    if (onChange) onChange(next as PickerValue<R>);
  };

  const days = buildWeeks(view, weekStartsOn).flat();
  const inView = (d: Date | null) => !!d && d.getMonth() === view.getMonth() && d.getFullYear() === view.getFullYear();
  // Tab stops at one day; the arrow keys move from there.
  const stop =
    days.find((d) => sameDay(d, cursor)) ??
    [start, today].find((d) => inView(d) && !isDisabled(d!)) ??
    days.find((d) => inView(d) && !isDisabled(d)) ??
    null;

  const onDayKey = (e: React.KeyboardEvent, from: Date) => {
    const target = !e.ctrlKey && !e.metaKey && !e.altKey && keyTarget(e.key, from, weekStartsOn);
    if (!target) return;
    e.preventDefault();
    let [day] = target;
    for (let i = 0; i < 366 && isDisabled(day); i++) day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + target[1]);
    if (isDisabled(day)) return;
    if (!inView(day)) setView(new Date(day.getFullYear(), day.getMonth(), 1));
    setCursor(day);
    moved.current = true;
  };
  React.useEffect(() => {
    if (moved.current) gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    moved.current = false;
  }, [cursor]);

  const orderedDays = words.weekdays.slice(weekStartsOn).concat(words.weekdays.slice(0, weekStartsOn));

  const title = `${words.months[view.getMonth()]} ${view.getFullYear()}`;

  return (
    <div className={["jl-cal", size === "sm" ? "jl-cal--sm" : "", className].filter(Boolean).join(" ")} data-range={range || undefined} {...rest}>
      <div className="jl-cal__header">
        <button type="button" className="jl-cal__nav" onClick={() => setView(addMonths(view, -1))} aria-label={words.previousMonth}>{ChevL}</button>
        <div className="jl-cal__title" aria-live="polite">{title}</div>
        <button type="button" className="jl-cal__nav" onClick={() => setView(addMonths(view, 1))} aria-label={words.nextMonth}>{ChevR}</button>
      </div>
      <div ref={gridRef} className="jl-cal__grid" role="grid" aria-label={title}>
        {orderedDays.map((w, i) => <div className="jl-cal__weekday" key={i} role="columnheader">{w}</div>)}
        {days.map((d, i) => {
          const outside = d.getMonth() !== view.getMonth();
          const isSel = sameDay(d, start) || sameDay(d, end);
          const inRange = !!start && !!end && d > start && d < end;
          const spans = !!start && !!end && start < end;
          const isToday = sameDay(d, today);
          const disabled = isDisabled(d);
          return (
            <button
              type="button"
              key={i}
              className="jl-cal__day"
              role="gridcell"
              tabIndex={sameDay(d, stop) ? 0 : -1}
              disabled={disabled}
              data-outside={outside || undefined}
              data-today={isToday || undefined}
              data-selected={isSel || undefined}
              data-in-range={inRange || undefined}
              data-range-start={(spans && sameDay(d, start)) || undefined}
              data-range-end={(spans && sameDay(d, end)) || undefined}
              aria-selected={isSel || inRange || undefined}
              aria-label={d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              onClick={() => pick(d)}
              onKeyDown={(e) => onDayKey(e, d)}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface DateWheelsProps {
  range?: boolean;
  start: Date | null;
  end: Date | null;
  min: Date | null;
  max: Date | null;
  disabledDate?: (date: Date) => boolean;
  words: DateLabels;
  format: (date: Date) => string;
  onDone: (value: Date | DateRange) => void;
}

/** What DatePicker shows on phones in place of the Calendar. */
function DateWheels({ range, start, end, min, max, disabledDate, words, format, onDone }: DateWheelsProps) {
  const [picks, setPicks] = React.useState(() => {
    let first = start || new Date();
    if (!start && min && first < min) first = min;
    if (!start && max && first > max) first = max;
    return [first, end || first].map((d) => ({ y: d.getFullYear(), m: d.getMonth(), d: d.getDate() }));
  });
  const [active, setActive] = React.useState(0);
  const pick = picks[active];
  const set = (part: Partial<typeof pick>) => setPicks((all) => all.map((p, i) => (i === active ? { ...p, ...part } : p)));

  const daysIn = (p: typeof pick) => new Date(p.y, p.m + 1, 0).getDate();
  // `d` keeps the 31 while the month wheel rolls past shorter months.
  const dates = picks.map((p) => new Date(p.y, p.m, Math.min(p.d, daysIn(p))));
  const isDisabled = (d: Date) =>
    (!!min && d < startOfDay(min)) || (!!max && d > startOfDay(max)) || !!(disabledDate && disabledDate(d));

  const thisYear = new Date().getFullYear();
  const [firstYear] = React.useState(() => Math.min(min ? min.getFullYear() : thisYear - 100, ...picks.map((p) => p.y)));
  const [lastYear] = React.useState(() => Math.max(max ? max.getFullYear() : thisYear + 50, ...picks.map((p) => p.y)));

  const blocked = dates.slice(0, range ? 2 : 1).some(isDisabled);

  return (
    <div className="jl-wheels">
      {range ? (
        <div className="jl-wheels__ends" role="group" aria-label={words.dateToChange}>
          {[words.start, words.end].map((name, i) => (
            <button type="button" key={i} className="jl-wheels__end" aria-pressed={active === i} onClick={() => setActive(i)}>
              <span>{name}</span> {format(dates[i])}
            </button>
          ))}
        </div>
      ) : (
        <div className="jl-wheels__title">{format(dates[0])}</div>
      )}
      <div className="jl-wheels__cols">
        <Wheel
          label={words.day}
          items={Array.from({ length: daysIn(pick) }, (_, i) => ({ text: i + 1, disabled: isDisabled(new Date(pick.y, pick.m, i + 1)) }))}
          index={dates[active].getDate() - 1}
          onIndex={(i) => set({ d: i + 1 })}
        />
        <Wheel label={words.month} items={words.months.map((text) => ({ text }))} index={pick.m} onIndex={(m) => set({ m })} />
        <Wheel
          label={words.year}
          items={Array.from({ length: lastYear - firstYear + 1 }, (_, i) => ({ text: firstYear + i }))}
          index={pick.y - firstYear}
          onIndex={(i) => set({ y: firstYear + i })}
        />
      </div>
      <button
        type="button"
        className="jl-wheels__done"
        disabled={blocked}
        onClick={() => {
          const [a, b] = dates;
          onDone(range ? (a <= b ? { start: a, end: b } : { start: b, end: a }) : a);
        }}
      >
        {blocked ? words.unavailable : words.done}
      </button>
    </div>
  );
}

export interface DatePickerProps<R extends boolean = false> extends Omit<React.HTMLAttributes<HTMLSpanElement>, "onChange" | "defaultValue"> {
  /** Pick a start and an end day. `value` and `onChange` then use `{ start, end }`. */
  range?: R;
  value?: PickerInput<R>;
  defaultValue?: PickerInput<R>;
  onChange?: (value: PickerValue<R>) => void;
  placeholder?: string;
  /** Formats one date; a range uses it for both ends. */
  format?: (date: Date) => string;
  min?: DateInput;
  max?: DateInput;
  disabledDate?: (date: Date) => boolean;
  /** Your own words, for translation. */
  labels?: Partial<DateLabels>;
  weekStartsOn?: number;
  disabled?: boolean;
  size?: DatePickerSize;
  align?: "start" | "end";
}

/**
 * DatePicker — a trigger button that opens a Calendar in a popover (wheels on phones) and shows the chosen date or range.
 */
export function DatePicker<R extends boolean = false>({
  range,
  value,
  defaultValue,
  onChange,
  placeholder = range ? "Pick dates" : "Pick a date",
  format = defaultFormat,
  min,
  max,
  disabledDate,
  labels,
  weekStartsOn = 0,
  disabled = false,
  size = "md",
  align = "start",
  className = "",
  ...rest
}: DatePickerProps<R>) {
  const [innerVal, setInnerVal] = React.useState<PickerInput<R>>(defaultValue);
  const current = value !== undefined ? value : innerVal;
  const { start, end } = toSpan(current);
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const close = () => {
    if (popupRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
    setOpen(false);
  };

  // The calendar is portaled to <body> so a clipping ancestor (a Card's overflow: hidden,
  // a scrolling table wrapper) can't crop it, and anchored to the trigger instead.
  const { anchorRef, popupRef } = useAnchoredPopup<HTMLSpanElement, HTMLDivElement>({
    open,
    align: align === "end" ? "end" : "start",
    gap: 8,
    onDismiss: close,
  });

  // The popup is rendered at the end of <body>, out of reach of Tab, so focus moves into it.
  React.useEffect(() => {
    if (!open) return;
    [".jl-wheels__col", '.jl-cal__day[tabindex="0"]', "button"]
      .map((selector) => popupRef.current?.querySelector<HTMLElement>(`${selector}:not(:disabled)`))
      .find(Boolean)
      ?.focus({ preventScroll: true });
  }, [open, popupRef]);

  const handle = (next: PickerValue<R>) => {
    if (value === undefined) setInnerVal(next as PickerInput<R>);
    if (onChange) onChange(next);
    close();
  };

  return (
    <span className={["jl-datepicker", size === "sm" ? "jl-datepicker--sm" : "", className].filter(Boolean).join(" ")} ref={anchorRef} {...rest}>
      <button
        ref={triggerRef}
        type="button"
        className="jl-datepicker__trigger"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <span className="jl-datepicker__icon">{CalIcon}</span>
        <span className="jl-datepicker__value" data-placeholder={!start || undefined}>
          {start ? [start, end].filter((d) => d !== null).map((d) => format(d)).join(" – ") : placeholder}
        </span>
      </button>
      {open && (
        <AnchoredPortal>
          <div ref={popupRef} className="jl-datepicker__pop" role="dialog" aria-label={placeholder} data-align={align}>
            {window.matchMedia("(max-width: 600px)").matches ? (
              <DateWheels
                range={range}
                start={start}
                end={end}
                min={toDate(min)}
                max={toDate(max)}
                disabledDate={disabledDate}
                words={{ ...DATE_LABELS, ...labels }}
                format={format}
                onDone={(next) => handle(next as PickerValue<R>)}
              />
            ) : (
              <Calendar<R>
                range={range}
                value={current}
                onChange={handle}
                min={min}
                max={max}
                disabledDate={disabledDate}
                labels={labels}
                weekStartsOn={weekStartsOn}
              />
            )}
          </div>
        </AnchoredPortal>
      )}
    </span>
  );
}
