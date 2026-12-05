export type ColumnId = "backlog" | "todo" | "in-progress" | "in-review" | "done";

export interface Card {
  id: string;
  title: string;
  details: string;
  assignee: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  cards: Card[];
}

export interface BoardState {
  columns: Column[];
}
