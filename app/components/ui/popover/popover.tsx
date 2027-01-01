import * as React from "react";
import { useAnchoredPopup, AnchoredPortal } from "../anchored-popup";

export type PopoverSide = "bottom" | "top";
export type PopoverAlign = "start" | "center" | "end";

interface TriggerProps {
  onClick?: (e: React.MouseEvent) => void;
  "aria-haspopup"?: React.AriaAttributes["aria-haspopup"];
  "aria-expanded"?: boolean;
}

export interface PopoverProps {
  trigger: React.ReactElement;
  side?: PopoverSide;
  align?: PopoverAlign;
  arrow?: boolean;
  padded?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  children?: React.ReactNode | ((api: { close: () => void }) => React.ReactNode);
}

export function Popover({
  trigger,
  side = "bottom",
  align = "center",
  arrow = true,
  padded = true,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  className = "",
  children,
}: PopoverProps) {
  const isControlled = controlledOpen != null;
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen);
  const open = isControlled ? controlledOpen : uncontrolled;

  const setOpen = React.useCallback(
    (v: boolean) => {
      if (!isControlled) setUncontrolled(v);
      if (onOpenChange) onOpenChange(v);
    },
    [isControlled, onOpenChange]
  );

  // The panel is portaled to <body> so a clipping ancestor (a Card's overflow: hidden,
  // a scrolling table wrapper) can't crop it, and anchored to the trigger instead.
  const { anchorRef, popupRef } = useAnchoredPopup<HTMLSpanElement, HTMLDivElement>({
    open,
    side,
    align,
    gap: 8,
    onDismiss: () => setOpen(false),
  });

  const triggerEl = React.isValidElement(trigger)
    ? React.cloneElement(trigger as React.ReactElement<TriggerProps>, {
        onClick: (e: React.MouseEvent) => {
          (trigger.props as TriggerProps).onClick?.(e);
          setOpen(!open);
        },
        "aria-haspopup": "dialog",
        "aria-expanded": open,
      })
    : trigger;

  const origin = `${side === "top" ? "bottom" : "top"} ${align}`;

  return (
    <span className={["jl-popover", className].filter(Boolean).join(" ")} ref={anchorRef}>
      {triggerEl}
      {open && (
        <AnchoredPortal>
          <div
            ref={popupRef}
            className="jl-popover__pop"
            role="dialog"
            data-side={side}
            data-align={align}
            style={
              {
                "--_origin": origin,
                "--_pad": padded ? undefined : "0",
              } as React.CSSProperties
            }
          >
            {arrow && <span className="jl-popover__arrow" aria-hidden="true" />}
            {typeof children === "function"
              ? children({ close: () => setOpen(false) })
              : children}
          </div>
        </AnchoredPortal>
      )}
    </span>
  );
}
