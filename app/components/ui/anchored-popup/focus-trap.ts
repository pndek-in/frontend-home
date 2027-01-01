import * as React from "react";
import { anchors, OPEN_POPUPS } from "./anchored-popup";

const TABBABLE = "a[href],button,input,select,textarea,summary,iframe,[tabindex],[contenteditable]";

/** The elements Tab stops at inside `root`, in DOM order. */
function tabbables(root: HTMLElement) {
  const all = Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (el) => el.tabIndex >= 0 && !el.matches(":disabled, [inert] *") && el.getClientRects().length > 0
  );
  // Tab stops once per radio group: at the checked radio, or the one that has focus.
  const isRadio = (el: HTMLElement): el is HTMLInputElement =>
    el instanceof HTMLInputElement && el.type === "radio" && !!el.name;
  return all.filter(
    (el) =>
      !isRadio(el) ||
      !all.some(
        (o) =>
          o !== el &&
          isRadio(o) &&
          o.name === el.name &&
          o.form === el.form &&
          (o.checked || o === document.activeElement)
      )
  );
}

/** Open popups whose trigger is in `panel`, or in another popup opened from it. */
function popupsOf(panel: HTMLElement) {
  return Array.from(document.querySelectorAll<HTMLElement>(OPEN_POPUPS)).filter((popup) => {
    let anchor = anchors.get(popup);
    while (anchor && !panel.contains(anchor)) {
      const outer = anchor.closest("[data-jl-anchored]");
      anchor = outer ? anchors.get(outer) : undefined;
    }
    return !!anchor;
  });
}

/* Move focus into `panel` and keep Tab inside it. Its popups live in <body>, so Tab goes
 * from the panel through them and back. Returns a function that gives focus back.
 * `before` is what had focus before the panel rendered, in case something in it autofocused. */
function trapFocus(panel: HTMLElement, before: Element | null) {
  const current = document.activeElement;
  const inside = panel.contains(current);
  const previous = inside ? before : current;
  // The panel may still be sliding in; scrolling to it would make the page jump.
  if (!inside) (tabbables(panel)[0] ?? panel).focus({ preventScroll: true });

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Tab" || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    // Another modal on top handles its own Tab.
    if (Array.from(document.querySelectorAll('[aria-modal="true"]')).pop() !== panel) return;

    const active = document.activeElement;
    const areas = [panel, ...popupsOf(panel)];
    const area = areas.find((a) => a.contains(active));
    const own = area ? tabbables(area) : [];
    const ahead = e.shiftKey ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
    // Not at the edge yet: the browser moves focus.
    if (active && own.some((el) => active.compareDocumentPosition(el) & ahead)) return;

    e.preventDefault();
    const all = areas.flatMap(tabbables);
    const edge = e.shiftKey ? own[0] : own[own.length - 1];
    const from = edge ? all.indexOf(edge) : e.shiftKey ? 0 : -1;
    (all[(from + (e.shiftKey ? -1 : 1) + all.length) % all.length] ?? panel).focus();
  };
  document.addEventListener("keydown", onKey);

  return () => {
    document.removeEventListener("keydown", onKey);
    const now = document.activeElement;
    // Leave focus alone if the app already moved it somewhere else.
    if (!now || now === document.body) (previous as HTMLElement | null)?.focus();
  };
}

/** Focus handling for a modal panel: focus moves in on open, Tab stays inside, and focus
 *  returns on close. Attach the ref to the panel, with `aria-modal="true"` and `tabIndex={-1}`. */
export function useFocusTrap<P extends HTMLElement = HTMLElement>(open: boolean): React.RefObject<P | null> {
  const panelRef = React.useRef<P | null>(null);
  const before = React.useRef<Element | null>(null);

  // Insertion effects run before React applies `autoFocus`.
  React.useInsertionEffect(() => {
    if (open) before.current = document.activeElement;
  }, [open]);

  React.useEffect(() => {
    if (open && panelRef.current) return trapFocus(panelRef.current, before.current);
  }, [open]);

  return panelRef;
}
