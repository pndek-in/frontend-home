import * as React from "react";
import { useFocusTrap } from "../anchored-popup";

export interface DialogProps {
  open: boolean;
  onClose?: () => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  /** Below --bp-mobile, render as a bottom sheet ("sheet", default) or stay centered ("center"). */
  mobile?: "sheet" | "center";
  footer?: React.ReactNode;
  showClose?: boolean;
  /** Name of the close button for screen readers. */
  closeLabel?: string;
  className?: string;
  children?: React.ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  size = "md",
  mobile = "sheet",
  footer,
  showClose = true,
  closeLabel = "Close",
  className = "",
  children,
}: DialogProps) {
  const titleId = React.useId();
  const panelRef = useFocusTrap<HTMLDivElement>(open);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="jl-dialog__overlay"
      data-mobile={mobile}
      onMouseDown={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault(); // the press would take focus from where closing returns it
        onClose?.();
      }}
    >
      <div
        ref={panelRef}
        className={["jl-dialog", `jl-dialog--${size}`, className].filter(Boolean).join(" ")}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
      >
        {(title || showClose) && (
          <div className="jl-dialog__header">
            <div className="jl-dialog__header-text">
              {title && <div id={titleId} className="jl-dialog__title">{title}</div>}
              {description && <div className="jl-dialog__desc">{description}</div>}
            </div>
            {showClose && (
              <button type="button" className="jl-dialog__close" aria-label={closeLabel} onClick={onClose}>
                <svg viewBox="0 0 18 18" width="18" height="18" fill="none" aria-hidden="true">
                  <path d="M5 5l8 8M13 5l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            )}
          </div>
        )}
        {children && <div className="jl-dialog__body">{children}</div>}
        {footer && <div className="jl-dialog__footer">{footer}</div>}
      </div>
    </div>
  );
}
