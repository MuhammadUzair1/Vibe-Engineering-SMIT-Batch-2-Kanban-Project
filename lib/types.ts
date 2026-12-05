export type ColumnId = "backlog" | "todo" | "in-progress" | "in-review" | "done";

export type Priority = "low" | "medium" | "high";

export interface Card {
  id: string;
  title: string;
  details: string;
  assignee: string;
  priority: Priority;
  /** ISO date (YYYY-MM-DD). */
  dueDate?: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  cards: Card[];
}

export interface BoardState {
  columns: Column[];
}
