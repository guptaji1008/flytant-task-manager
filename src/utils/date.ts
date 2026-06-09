/** Format an ISO date string as e.g. "Mar 14, 2026". Returns "" for null. */
export function formatDate(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Convert an ISO string to a value usable by <input type="date">. */
export function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return new Date(iso).toISOString().split("T")[0];
}

/** Convert a yyyy-mm-dd input value to an ISO string, or null when empty. */
export function fromDateInputValue(value: string): string | null {
  if (!value) return null;
  return new Date(`${value}T00:00:00.000Z`).toISOString();
}

/** True when a pending task's due date is in the past. */
export function isOverdue(iso: string | null): boolean {
  if (!iso) return false;
  const due = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}
