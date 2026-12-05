import { Card, Priority } from "./types";

export const PRIORITIES: Priority[] = ["high", "medium", "low"];

export interface CardFilters {
  query: string;
  assignee: string;
  priority: Priority | "";
}

export const EMPTY_FILTERS: CardFilters = { query: "", assignee: "", priority: "" };

export function hasActiveFilters(filters: CardFilters): boolean {
  return Boolean(filters.query.trim() || filters.assignee || filters.priority);
}

/** True when a card matches the text query (title, details, assignee) and both filters. */
export function matchesFilters(card: Card, filters: CardFilters): boolean {
  const query = filters.query.trim().toLowerCase();
  const matchesQuery =
    !query ||
    [card.title, card.details, card.assignee].some((text) =>
      text.toLowerCase().includes(query)
    );
  return (
    matchesQuery &&
    (!filters.assignee || card.assignee === filters.assignee) &&
    (!filters.priority || card.priority === filters.priority)
  );
}

/** Formats a date as a local YYYY-MM-DD string. */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export type DueStatus = "overdue" | "today" | "upcoming";

export function getDueStatus(dueDate: string, today: string): DueStatus {
  if (dueDate < today) return "overdue";
  return dueDate === today ? "today" : "upcoming";
}

/** Formats YYYY-MM-DD as a short label such as "Dec 12". */
export function formatDueDate(dueDate: string): string {
  const [year, month, day] = dueDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}
