import { toISODate } from "./card-utils";
import { BoardState } from "./types";

function daysFromToday(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export const INITIAL_BOARD_STATE: BoardState = {
  columns: [
    {
      id: "backlog",
      title: "Backlog",
      cards: [
        {
          id: "card-1",
          title: "Audit API rate-limiting thresholds",
          details:
            "Review burst allowances on public webhook endpoints and align documentation with gateway limits.",
          assignee: "Maya Lin",
          priority: "medium",
        },
        {
          id: "card-2",
          title: "Define telemetry event taxonomy",
          details:
            "Standardize naming conventions for client-side interaction events before Q4 instrumentation.",
          assignee: "Devon Brooks",
          priority: "low",
          dueDate: daysFromToday(14),
        },
      ],
    },
    {
      id: "todo",
      title: "To Do",
      cards: [
        {
          id: "card-3",
          title: "Refine billing invoice PDF layout",
          details:
            "Adjust line-item column widths and tax summary alignment for multi-currency enterprise statements.",
          assignee: "Elena Rostova",
          priority: "high",
          dueDate: daysFromToday(-2),
        },
        {
          id: "card-4",
          title: "Upgrade CI container base image",
          details:
            "Move build pipeline runners to Node 24 LTS image and verify cache restoration times.",
          assignee: "Liam Vance",
          priority: "medium",
          dueDate: daysFromToday(5),
        },
      ],
    },
    {
      id: "in-progress",
      title: "In Progress",
      cards: [
        {
          id: "card-5",
          title: "Implement workspace theme switcher",
          details:
            "Support high-contrast day and night palettes across board surfaces, cards, and interactive controls.",
          assignee: "Priya Nair",
          priority: "high",
          dueDate: daysFromToday(0),
        },
        {
          id: "card-6",
          title: "Optimize drag-and-drop sensor latency",
          details:
            "Tune pointer activation distance so card actions stay responsive without accidental drag triggers.",
          assignee: "Maya Lin",
          priority: "medium",
          dueDate: daysFromToday(3),
        },
      ],
    },
    {
      id: "in-review",
      title: "In Review",
      cards: [
        {
          id: "card-7",
          title: "Consolidate onboarding checklist copy",
          details:
            "Shorten setup instructions to three actionable steps and verify responsive wrapping on tablet.",
          assignee: "Devon Brooks",
          priority: "low",
          dueDate: daysFromToday(-1),
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      cards: [
        {
          id: "card-8",
          title: "Establish design system color tokens",
          details:
            "Finalize Indigo, Teal, and Amber contrast ratios to pass WCAG AA across light and dark modes.",
          assignee: "Elena Rostova",
          priority: "high",
          dueDate: daysFromToday(-6),
        },
        {
          id: "card-9",
          title: "Configure Playwright end-to-end suite",
          details:
            "Add baseline browser verification for core board interactions and keyboard navigation.",
          assignee: "Liam Vance",
          priority: "low",
        },
      ],
    },
  ],
};
