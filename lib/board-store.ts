import { BoardState, ColumnId, Priority } from "./types";
import { createClient } from "./supabase/client";

type ColumnRow = { id: ColumnId; title: string; position: number };
type CardRow = {
  id: string; column_id: ColumnId; title: string; details: string; assignee: string;
  priority: Priority; due_date: string | null; position: number;
};

export async function loadBoard(): Promise<BoardState> {
  const supabase = createClient();
  await supabase.rpc("initialize_board");
  const [{ data: columns, error: columnsError }, { data: cards, error: cardsError }] = await Promise.all([
    supabase.from("board_columns").select("id,title,position").order("position"),
    supabase.from("cards").select("id,column_id,title,details,assignee,priority,due_date,position").order("position"),
  ]);
  if (columnsError || cardsError) throw columnsError ?? cardsError;
  return {
    columns: (columns as ColumnRow[]).map((column) => ({
      ...column,
      cards: (cards as CardRow[])
        .filter((card) => card.column_id === column.id)
        .map((card) => ({
          id: card.id,
          title: card.title,
          details: card.details,
          assignee: card.assignee,
          priority: card.priority,
          dueDate: card.due_date ?? undefined,
        })),
    })),
  };
}

export async function saveBoard(board: BoardState) {
  const supabase = createClient();
  const columnRows = board.columns.map((column, position) => ({ id: column.id, title: column.title, position }));
  const cardRows = board.columns.flatMap((column) =>
    column.cards.map(({ dueDate, ...card }, position) => ({
      ...card, column_id: column.id, due_date: dueDate ?? null, position,
    }))
  );
  const { error: columnsError } = await supabase.from("board_columns").upsert(columnRows);
  if (columnsError) throw columnsError;
  const { data: current, error: currentError } = await supabase.from("cards").select("id");
  if (currentError) throw currentError;
  const ids = cardRows.map((card) => card.id);
  const deleted = current.filter((card) => !ids.includes(card.id)).map((card) => card.id);
  if (deleted.length) {
    const { error } = await supabase.from("cards").delete().in("id", deleted);
    if (error) throw error;
  }
  if (cardRows.length) {
    const { error } = await supabase.from("cards").upsert(cardRows);
    if (error) throw error;
  }
}
