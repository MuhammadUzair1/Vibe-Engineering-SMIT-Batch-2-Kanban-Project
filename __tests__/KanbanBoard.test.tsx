import { describe, expect, it, beforeEach, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KanbanBoard, STORAGE_KEY } from "@/components/KanbanBoard";

describe("KanbanBoard", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
    localStorage.clear();
  });

  it("renders the single board with five columns and dummy cards", () => {
    render(<KanbanBoard />);

    expect(screen.getByRole("heading", { name: "Meridian" })).toBeInTheDocument();
    expect(screen.getByText("9 Cards")).toBeInTheDocument();

    const columnIds = ["backlog", "todo", "in-progress", "in-review", "done"];
    for (const id of columnIds) {
      expect(screen.getByTestId(`column-${id}`)).toBeInTheDocument();
    }

    expect(screen.getByText("Audit API rate-limiting thresholds")).toBeInTheDocument();
    expect(screen.getAllByText("Maya Lin").length).toBeGreaterThan(0);
  });

  it("allows renaming a column via inline edit and cancelling with Escape", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const backlogCol = screen.getByTestId("column-backlog");
    await user.click(within(backlogCol).getByRole("button", { name: "Rename Backlog column" }));

    const renameInput = within(backlogCol).getByLabelText("Column name");
    await user.clear(renameInput);
    await user.type(renameInput, "Ideas{Escape}");
    expect(within(backlogCol).getByRole("heading", { name: "Backlog" })).toBeInTheDocument();

    await user.click(within(backlogCol).getByRole("button", { name: "Rename Backlog column" }));
    const editAgain = within(backlogCol).getByLabelText("Column name");
    await user.clear(editAgain);
    await user.type(editAgain, "Triage{Enter}");
    expect(within(backlogCol).getByRole("heading", { name: "Triage" })).toBeInTheDocument();
  });

  it("adds a new card with title, details, and responsible person", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const inReviewCol = screen.getByTestId("column-in-review");
    await user.click(
      within(inReviewCol).getByRole("button", { name: "Add card to In Review" })
    );

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Column")).toHaveValue("in-review");

    await user.type(within(dialog).getByLabelText("Title"), "Verify webhook retries");
    await user.type(
      within(dialog).getByLabelText("Details"),
      "Test exponential backoff on 503 responses."
    );
    await user.type(within(dialog).getByLabelText("Responsible Person"), "Sora Takahashi");
    await user.click(within(dialog).getByRole("button", { name: "high" }));
    await user.type(within(dialog).getByLabelText("Due Date"), "2099-03-14");
    await user.click(within(dialog).getByRole("button", { name: "Create card" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(inReviewCol).getByText("Verify webhook retries")).toBeInTheDocument();
    expect(
      within(inReviewCol).getByText("Test exponential backoff on 503 responses.")
    ).toBeInTheDocument();
    expect(within(inReviewCol).getByText("Sora Takahashi")).toBeInTheDocument();
    const newCard = within(inReviewCol)
      .getByText("Verify webhook retries")
      .closest("[data-testid^='card-']") as HTMLElement;
    expect(within(newCard).getByText("high")).toBeInTheDocument();
    expect(within(newCard).getByText("Due Mar 14")).toBeInTheDocument();
    expect(screen.getByText("10 Cards")).toBeInTheDocument();
  });

  it("deletes a card from its column", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const doneCol = screen.getByTestId("column-done");
    expect(
      within(doneCol).getByText("Establish design system color tokens")
    ).toBeInTheDocument();

    await user.click(
      within(doneCol).getByRole("button", {
        name: "Delete Establish design system color tokens",
      })
    );

    expect(
      within(doneCol).queryByText("Establish design system color tokens")
    ).not.toBeInTheDocument();
    expect(screen.getByText("8 Cards")).toBeInTheDocument();
  });

  it("toggles between Day and Night mode", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    expect(document.documentElement).not.toHaveClass("dark");

    await user.click(screen.getByRole("button", { name: "Switch to night mode" }));
    expect(document.documentElement).toHaveClass("dark");

    await user.click(screen.getByRole("button", { name: "Switch to day mode" }));
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("shows priority badges and flags overdue cards outside Done", () => {
    render(<KanbanBoard />);

    const todo = screen.getByTestId("column-todo");
    expect(within(todo).getByText(/^Overdue /)).toBeInTheDocument();
    expect(within(screen.getByTestId("column-in-progress")).getByText(/^Due today /)).toBeInTheDocument();
    expect(within(screen.getByTestId("column-done")).queryByText(/^Overdue /)).toBeNull();
    expect(within(todo).getByText("high")).toBeInTheDocument();
  });

  it("searches and filters cards without changing the board", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.type(screen.getByLabelText("Search cards"), "telemetry");
    expect(screen.getByText("Define telemetry event taxonomy")).toBeInTheDocument();
    expect(screen.queryByText("Audit API rate-limiting thresholds")).toBeNull();
    expect(screen.getByText("Showing 1 of 9")).toBeInTheDocument();
    expect(within(screen.getByTestId("column-done")).getByText("No matching cards")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Audit API rate-limiting thresholds")).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filter by assignee"), "Maya Lin");
    await user.selectOptions(screen.getByLabelText("Filter by priority"), "medium");
    expect(screen.getByText("Showing 2 of 9")).toBeInTheDocument();
    expect(screen.getByText("9 Cards")).toBeInTheDocument();
  });

  it("saves the board in localStorage and restores it on the next visit", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<KanbanBoard />);

    await user.click(
      screen.getByRole("button", { name: "Delete Establish design system color tokens" })
    );
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain("card-8");
    unmount();

    render(<KanbanBoard />);
    expect(screen.getByText("8 Cards")).toBeInTheDocument();
    expect(screen.queryByText("Establish design system color tokens")).toBeNull();
  });

  it("resets the board to the demo data after confirmation", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm");
    render(<KanbanBoard />);

    await user.click(
      screen.getByRole("button", { name: "Delete Establish design system color tokens" })
    );

    confirm.mockReturnValueOnce(false);
    await user.click(screen.getByRole("button", { name: /reset board/i }));
    expect(screen.getByText("8 Cards")).toBeInTheDocument();

    confirm.mockReturnValueOnce(true);
    await user.click(screen.getByRole("button", { name: /reset board/i }));
    expect(screen.getByText("9 Cards")).toBeInTheDocument();
    confirm.mockRestore();
  });
});
