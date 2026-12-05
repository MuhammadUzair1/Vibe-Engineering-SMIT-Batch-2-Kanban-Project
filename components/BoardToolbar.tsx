"use client";

import { Search, X } from "lucide-react";
import { CardFilters, EMPTY_FILTERS, PRIORITIES, hasActiveFilters } from "@/lib/card-utils";
import { Priority } from "@/lib/types";

interface BoardToolbarProps {
  filters: CardFilters;
  assignees: string[];
  visibleCount: number;
  totalCount: number;
  onChange: (filters: CardFilters) => void;
}

const SELECT_CLASS =
  "rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-2xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";

export function BoardToolbar({
  filters,
  assignees,
  visibleCount,
  totalCount,
  onChange,
}: BoardToolbarProps) {
  const isFiltered = hasActiveFilters(filters);

  return (
    <div className="mb-5 flex flex-wrap items-center gap-2.5">
      <div className="relative w-full sm:w-72">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          placeholder="Search cards"
          aria-label="Search cards"
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 shadow-2xs outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      <select
        value={filters.assignee}
        onChange={(e) => onChange({ ...filters, assignee: e.target.value })}
        aria-label="Filter by assignee"
        className={SELECT_CLASS}
      >
        <option value="">All assignees</option>
        {assignees.map((person) => (
          <option key={person} value={person}>
            {person}
          </option>
        ))}
      </select>

      <select
        value={filters.priority}
        onChange={(e) => onChange({ ...filters, priority: e.target.value as Priority | "" })}
        aria-label="Filter by priority"
        className={SELECT_CLASS}
      >
        <option value="">All priorities</option>
        {PRIORITIES.map((level) => (
          <option key={level} value={level}>
            {level.charAt(0).toUpperCase() + level.slice(1)}
          </option>
        ))}
      </select>

      {isFiltered && (
        <>
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing {visibleCount} of {totalCount}
          </span>
        </>
      )}
    </div>
  );
}
