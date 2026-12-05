import { describe, expect, it } from "vitest";
import {
  EMPTY_FILTERS,
  formatDueDate,
  getDueStatus,
  hasActiveFilters,
  matchesFilters,
  toISODate,
} from "@/lib/card-utils";
import { Card } from "@/lib/types";

const card: Card = {
  id: "c1",
  title: "Upgrade CI image",
  details: "Move runners to Node 24",
  assignee: "Liam Vance",
  priority: "high",
};

describe("card filters", () => {
  it("matches every card when no filter is active", () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(matchesFilters(card, EMPTY_FILTERS)).toBe(true);
  });

  it("searches title, details, and assignee case-insensitively", () => {
    for (const query of ["ci image", "NODE 24", "liam", "  vance "]) {
      expect(matchesFilters(card, { ...EMPTY_FILTERS, query })).toBe(true);
    }
    expect(matchesFilters(card, { ...EMPTY_FILTERS, query: "billing" })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, query: "   " })).toBe(false);
  });

  it("filters by assignee and priority together", () => {
    expect(matchesFilters(card, { query: "", assignee: "Liam Vance", priority: "high" })).toBe(
      true
    );
    expect(matchesFilters(card, { ...EMPTY_FILTERS, assignee: "Maya Lin" })).toBe(false);
    expect(matchesFilters(card, { ...EMPTY_FILTERS, priority: "low" })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, priority: "low" })).toBe(true);
  });
});

describe("due dates", () => {
  it("formats local dates as YYYY-MM-DD", () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("classifies due dates relative to today", () => {
    expect(getDueStatus("2026-12-04", "2026-12-05")).toBe("overdue");
    expect(getDueStatus("2026-12-05", "2026-12-05")).toBe("today");
    expect(getDueStatus("2027-01-01", "2026-12-05")).toBe("upcoming");
  });

  it("formats a short label", () => {
    expect(formatDueDate("2026-12-24")).toBe("Dec 24");
  });
});
