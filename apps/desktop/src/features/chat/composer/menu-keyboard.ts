import type { KeyboardEvent } from "react";

/** Native buttons keep Enter/Space; only roving navigation is added here. */
export function navigatePickerRows(event: KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) || event.defaultPrevented) return;
  const rows = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="menuitemradio"]:not(:disabled):not([aria-disabled="true"])')];
  if (!rows.length) return;
  event.preventDefault();
  event.stopPropagation();
  const current = rows.indexOf(document.activeElement as HTMLButtonElement);
  const next = event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1 :
    (current + (event.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length;
  rows[next]?.focus();
}
