import { describe, expect, it } from "vitest";
import {
  boardReducer,
  findColumnIdByCardId,
  getInitials,
} from "@/lib/board-reducer";
import { INITIAL_BOARD_STATE } from "@/lib/seed-data";

describe("boardReducer", () => {
  it("opens with five fixed columns populated with dummy cards", () => {
    expect(INITIAL_BOARD_STATE.columns).toHaveLength(5);
    expect(INITIAL_BOARD_STATE.columns.map((c) => c.title)).toEqual([
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ]);
    for (const column of INITIAL_BOARD_STATE.columns) {
      expect(column.cards.length).toBeGreaterThan(0);
      for (const card of column.cards) {
        expect(card.title.trim().length).toBeGreaterThan(0);
        expect(card.assignee.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("renames a column and trims whitespace while ignoring blank names", () => {
    const renamed = boardReducer(INITIAL_BOARD_STATE, {
      type: "RENAME_COLUMN",
      columnId: "todo",
      title: "  Queued  ",
    });

    const todoColumn = renamed.columns.find((c) => c.id === "todo");
    expect(todoColumn?.title).toBe("Queued");

    const unchanged = boardReducer(renamed, {
      type: "RENAME_COLUMN",
      columnId: "todo",
      title: "   ",
    });
    expect(unchanged).toBe(renamed);
  });

  it("adds a card with title, details, and assignee to the target column", () => {
    const next = boardReducer(INITIAL_BOARD_STATE, {
      type: "ADD_CARD",
      columnId: "backlog",
      title: "  Write migration guide  ",
      details: "  Document upgrade steps for v2 clients.  ",
      assignee: "  Priya Nair  ",
      priority: "high",
      dueDate: "2026-12-24",
      id: "card-custom-1",
    });

    const backlog = next.columns.find((c) => c.id === "backlog");
    expect(backlog?.cards).toHaveLength(3);
    expect(backlog?.cards[2]).toEqual({
      id: "card-custom-1",
      title: "Write migration guide",
      details: "Document upgrade steps for v2 clients.",
      assignee: "Priya Nair",
      priority: "high",
      dueDate: "2026-12-24",
    });
  });

  it("stores no due date when it is left empty", () => {
    const next = boardReducer(INITIAL_BOARD_STATE, {
      type: "ADD_CARD",
      columnId: "todo",
      title: "No deadline",
      details: "",
      assignee: "Maya Lin",
      priority: "low",
      dueDate: "",
    });
    const added = next.columns.find((c) => c.id === "todo")!.cards.at(-1)!;
    expect(added.dueDate).toBeUndefined();
    expect(added.priority).toBe("low");
  });

  it("resets the board to the demo data", () => {
    const changed = boardReducer(INITIAL_BOARD_STATE, {
      type: "DELETE_CARD",
      columnId: "done",
      cardId: "card-8",
    });
    expect(boardReducer(changed, { type: "RESET" })).toBe(INITIAL_BOARD_STATE);
  });

  it("ignores adding a card when title or assignee is blank", () => {
    const missingTitle = boardReducer(INITIAL_BOARD_STATE, {
      type: "ADD_CARD",
      columnId: "todo",
      title: "   ",
      details: "Details",
      assignee: "Maya Lin",
      priority: "medium",
    });
    expect(missingTitle).toBe(INITIAL_BOARD_STATE);

    const missingAssignee = boardReducer(INITIAL_BOARD_STATE, {
      type: "ADD_CARD",
      columnId: "todo",
      title: "Valid task",
      details: "Details",
      assignee: "  ",
      priority: "medium",
    });
    expect(missingAssignee).toBe(INITIAL_BOARD_STATE);
  });

  it("deletes a card from its column", () => {
    const next = boardReducer(INITIAL_BOARD_STATE, {
      type: "DELETE_CARD",
      columnId: "in-progress",
      cardId: "card-5",
    });

    const inProgress = next.columns.find((c) => c.id === "in-progress");
    expect(inProgress?.cards.map((c) => c.id)).toEqual(["card-6"]);
  });

  it("moves a card across columns at a specific target index", () => {
    const next = boardReducer(INITIAL_BOARD_STATE, {
      type: "MOVE_CARD",
      cardId: "card-1",
      sourceColumnId: "backlog",
      targetColumnId: "done",
      targetIndex: 1,
    });

    const backlog = next.columns.find((c) => c.id === "backlog");
    const done = next.columns.find((c) => c.id === "done");

    expect(backlog?.cards.map((c) => c.id)).toEqual(["card-2"]);
    expect(done?.cards.map((c) => c.id)).toEqual(["card-8", "card-1", "card-9"]);
  });

  it("moves a card into an empty column and appends at the end", () => {
    const emptied = boardReducer(INITIAL_BOARD_STATE, {
      type: "DELETE_CARD",
      columnId: "in-review",
      cardId: "card-7",
    });
    const next = boardReducer(emptied, {
      type: "MOVE_CARD",
      cardId: "card-2",
      sourceColumnId: "backlog",
      targetColumnId: "in-review",
      targetIndex: 0,
    });
    expect(next.columns.find((c) => c.id === "in-review")?.cards.map((c) => c.id)).toEqual([
      "card-2",
    ]);

    const appended = boardReducer(next, {
      type: "MOVE_CARD",
      cardId: "card-1",
      sourceColumnId: "backlog",
      targetColumnId: "in-review",
    });
    expect(
      appended.columns.find((c) => c.id === "in-review")?.cards.map((c) => c.id)
    ).toEqual(["card-2", "card-1"]);
    expect(appended.columns.find((c) => c.id === "backlog")?.cards).toEqual([]);
  });

  it("reorders a card within the same column", () => {
    const next = boardReducer(INITIAL_BOARD_STATE, {
      type: "MOVE_CARD",
      cardId: "card-1",
      sourceColumnId: "backlog",
      targetColumnId: "backlog",
      targetIndex: 1,
    });

    const backlog = next.columns.find((c) => c.id === "backlog");
    expect(backlog?.cards.map((c) => c.id)).toEqual(["card-2", "card-1"]);
  });

  it("returns original state for unknown column or missing card in MOVE_CARD", () => {
    const missingCard = boardReducer(INITIAL_BOARD_STATE, {
      type: "MOVE_CARD",
      cardId: "does-not-exist",
      sourceColumnId: "backlog",
      targetColumnId: "todo",
    });
    expect(missingCard).toBe(INITIAL_BOARD_STATE);
  });
});

describe("board helpers", () => {
  it("finds column ID by card ID", () => {
    expect(findColumnIdByCardId(INITIAL_BOARD_STATE, "card-7")).toBe("in-review");
    expect(findColumnIdByCardId(INITIAL_BOARD_STATE, "unknown")).toBeNull();
  });

  it("computes initials cleanly", () => {
    expect(getInitials("Maya Lin")).toBe("ML");
    expect(getInitials("Elena")).toBe("EL");
    expect(getInitials("  Devon   Alan   Brooks ")).toBe("DB");
    expect(getInitials("   ")).toBe("?");
  });
});
