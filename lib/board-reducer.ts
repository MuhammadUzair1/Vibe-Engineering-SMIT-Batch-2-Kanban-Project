import { INITIAL_BOARD_STATE } from "./seed-data";
import { BoardState, Card, ColumnId, Priority } from "./types";

export type BoardAction =
  | { type: "RENAME_COLUMN"; columnId: ColumnId; title: string }
  | {
      type: "ADD_CARD";
      columnId: ColumnId;
      title: string;
      details: string;
      assignee: string;
      priority: Priority;
      dueDate?: string;
      id?: string;
    }
  | { type: "DELETE_CARD"; columnId: ColumnId; cardId: string }
  | {
      type: "MOVE_CARD";
      cardId: string;
      sourceColumnId: ColumnId;
      targetColumnId: ColumnId;
      targetIndex?: number;
    }
  | { type: "RESET" };

/**
 * Pure reducer handling all board mutations: column renaming, card creation,
 * card deletion, drag-and-drop card movement, and resetting to the demo data.
 */
export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case "RENAME_COLUMN": {
      const trimmedTitle = action.title.trim();
      if (!trimmedTitle) {
        return state;
      }
      return {
        ...state,
        columns: state.columns.map((column) =>
          column.id === action.columnId ? { ...column, title: trimmedTitle } : column
        ),
      };
    }

    case "ADD_CARD": {
      const trimmedTitle = action.title.trim();
      const trimmedAssignee = action.assignee.trim();
      if (!trimmedTitle || !trimmedAssignee) {
        return state;
      }
      const newCard: Card = {
        id: action.id ?? crypto.randomUUID(),
        title: trimmedTitle,
        details: action.details.trim(),
        assignee: trimmedAssignee,
        priority: action.priority,
        dueDate: action.dueDate || undefined,
      };
      return {
        ...state,
        columns: state.columns.map((column) =>
          column.id === action.columnId
            ? { ...column, cards: [...column.cards, newCard] }
            : column
        ),
      };
    }

    case "DELETE_CARD": {
      return {
        ...state,
        columns: state.columns.map((column) =>
          column.id === action.columnId
            ? {
                ...column,
                cards: column.cards.filter((card) => card.id !== action.cardId),
              }
            : column
        ),
      };
    }

    case "MOVE_CARD": {
      const sourceColumn = state.columns.find((col) => col.id === action.sourceColumnId);
      const targetColumn = state.columns.find((col) => col.id === action.targetColumnId);
      if (!sourceColumn || !targetColumn) {
        return state;
      }

      const sourceIndex = sourceColumn.cards.findIndex((card) => card.id === action.cardId);
      if (sourceIndex === -1) {
        return state;
      }

      const movingCard = sourceColumn.cards[sourceIndex];

      if (action.sourceColumnId === action.targetColumnId) {
        const reordered = [...sourceColumn.cards];
        reordered.splice(sourceIndex, 1);
        const boundedIndex =
          action.targetIndex === undefined
            ? reordered.length
            : Math.max(0, Math.min(action.targetIndex, reordered.length));
        reordered.splice(boundedIndex, 0, movingCard);

        return {
          ...state,
          columns: state.columns.map((column) =>
            column.id === action.sourceColumnId ? { ...column, cards: reordered } : column
          ),
        };
      }

      const updatedSourceCards = sourceColumn.cards.filter(
        (card) => card.id !== action.cardId
      );
      const updatedTargetCards = [...targetColumn.cards];
      const boundedIndex =
        action.targetIndex === undefined
          ? updatedTargetCards.length
          : Math.max(0, Math.min(action.targetIndex, updatedTargetCards.length));
      updatedTargetCards.splice(boundedIndex, 0, movingCard);

      return {
        ...state,
        columns: state.columns.map((column) => {
          if (column.id === action.sourceColumnId) {
            return { ...column, cards: updatedSourceCards };
          }
          if (column.id === action.targetColumnId) {
            return { ...column, cards: updatedTargetCards };
          }
          return column;
        }),
      };
    }

    case "RESET":
      return INITIAL_BOARD_STATE;
  }
}

/** Finds the column ID that currently contains a card, or null if not found. */
export function findColumnIdByCardId(
  state: BoardState,
  cardId: string
): ColumnId | null {
  for (const column of state.columns) {
    if (column.cards.some((card) => card.id === cardId)) {
      return column.id;
    }
  }
  return null;
}

/** Extracts initials (up to 2 uppercase characters) from a person's name. */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
