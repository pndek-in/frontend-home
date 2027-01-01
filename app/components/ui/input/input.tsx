import * as React from "react";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  size?: InputSize;
  /** Leading icon node. */
  icon?: React.ReactNode;
  /** Trailing node (icon, button, hint). */
  trailing?: React.ReactNode;
  /** Inline text/node before the field (e.g. "https://"). */
  prefix?: React.ReactNode;
  /** Inline text/node after the field (e.g. ".dev", a unit). */
  suffix?: React.ReactNode;
  /** Show a clear (×) button when the controlled value is non-empty. @default false */
  clearable?: boolean;
  /** Called when the clear button is pressed; defaults to emitting an empty-value change. */
  onClear?: (e: React.MouseEvent) => void;
  /** Show a show/hide button on a `type="password"` field. @default false */
  revealable?: boolean;
  /** Name of the show/hide button for screen readers. */
  revealLabel?: string;
  invalid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      size = "md",
      icon,
      trailing,
      prefix,
      suffix,
      clearable = false,
      onClear,
      revealable = false,
      revealLabel = "Show password",
      type,
      invalid = false,
      disabled = false,
      value,
      onChange,
      className = "",
      ...props
    },
    ref
  ) => {
    const canReveal = revealable && type === "password";
    const [shown, setShown] = React.useState(false);
    const revealRef = React.useRef<HTMLButtonElement>(null);
    // Hide it again on submit, so the browser doesn't remember the password as plain text.
    React.useEffect(() => {
      const form = revealRef.current?.form;
      if (!shown || !form) return;
      const hide = () => setShown(false);
      form.addEventListener("submit", hide);
      return () => form.removeEventListener("submit", hide);
    }, [shown]);
    const controlled = value !== undefined;
    const showClear =
      clearable && !disabled && controlled && value != null && value !== "";
    const clear = (e: React.MouseEvent) => {
      if (onClear) return onClear(e);
      onChange?.({
        ...e,
        target: { ...(e.target as HTMLInputElement), value: "" },
        currentTarget: { ...(e.currentTarget as HTMLInputElement), value: "" },
      } as unknown as React.ChangeEvent<HTMLInputElement>);
    };
    return (
      <div
        className={["jl-input-wrap", `jl-input-wrap--${size}`, className]
          .filter(Boolean)
          .join(" ")}
        data-invalid={invalid || undefined}
        data-disabled={disabled || undefined}
      >
        {icon && <span className="jl-input-adorn">{icon}</span>}
        {prefix && <span className="jl-input-affix">{prefix}</span>}
        <input
          ref={ref}
          className="jl-input"
          type={canReveal && shown ? "text" : type}
          // A spell checker may send what it reads to a server.
          spellCheck={canReveal ? false : undefined}
          autoCapitalize={canReveal ? "none" : undefined}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          value={value}
          onChange={onChange}
          {...props}
        />
        {showClear && (
          <button
            type="button"
            className="jl-input-clear"
            aria-label="Clear"
            onClick={clear}
            tabIndex={-1}
          >
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        )}
        {suffix && <span className="jl-input-affix">{suffix}</span>}
        {trailing && <span className="jl-input-adorn">{trailing}</span>}
        {canReveal && (
          <button
            ref={revealRef}
            type="button"
            className="jl-input-reveal"
            aria-label={revealLabel}
            aria-pressed={shown}
            disabled={disabled}
            onMouseDown={(e) => e.preventDefault()} // keep focus, and the phone keyboard, in the field
            onClick={() => setShown(!shown)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
              <path className="jl-input-reveal__slash" d="M4 4l16 16" />
            </svg>
          </button>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
