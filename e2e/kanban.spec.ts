import { expect, Page, test } from "@playwright/test";

async function dragCardToTarget(
  page: Page,
  cardTestId: string,
  targetTestId: string
) {
  const source = page.getByTestId(cardTestId);
  const target = page.getByTestId(targetTestId);

  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) {
    throw new Error(`Missing bounding box for ${cardTestId} or ${targetTestId}`);
  }

  const startX = sourceBox.x + sourceBox.width / 2;
  const startY = sourceBox.y + sourceBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + Math.min(targetBox.height - 40, 180);

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 12, startY + 12, { steps: 5 });
  await page.mouse.move(endX, endY, { steps: 15 });
  await page.mouse.up();
  // dnd-kit swallows clicks for 50ms after a drop; let that window pass.
  await page.waitForTimeout(100);
}

test.describe("Meridian Kanban Board", () => {
  let pageErrors: Error[];

  test.beforeEach(async ({ page }) => {
    pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error));
    await page.goto("/");
  });

  test.afterEach(() => {
    expect(pageErrors).toEqual([]);
  });

  async function cardIds(page: Page, columnId: string) {
    return page
      .getByTestId(`column-${columnId}`)
      .locator("[data-testid^='card-']")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("data-testid")));
  }

  test("loads with five fixed columns, dummy cards, and no archive or login", async ({
    page,
  }) => {
    await expect(page.getByRole("heading", { name: "Meridian" })).toBeVisible();
    await expect(page.getByText("9 Cards")).toBeVisible();

    const expectedColumns = [
      { id: "backlog", title: "Backlog" },
      { id: "todo", title: "To Do" },
      { id: "in-progress", title: "In Progress" },
      { id: "in-review", title: "In Review" },
      { id: "done", title: "Done" },
    ];

    for (const col of expectedColumns) {
      const section = page.getByTestId(`column-${col.id}`);
      await expect(section).toBeVisible();
      await expect(section.getByRole("heading", { name: col.title })).toBeVisible();
    }

    await expect(page.getByText("Audit API rate-limiting thresholds")).toBeVisible();
    await expect(page.getByTestId("card-card-3")).toContainText("high");
    await expect(page.getByTestId("card-card-3")).toContainText("Overdue");
    await expect(page.getByRole("button", { name: /archive/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /login|sign in/i })).toHaveCount(0);
  });

  test("renames columns inline and handles Escape or blank input", async ({ page }) => {
    const backlogCol = page.getByTestId("column-backlog");
    await backlogCol.getByRole("button", { name: "Rename Backlog column" }).click();

    const renameInput = backlogCol.getByLabel("Column name");
    await renameInput.fill("Triage");
    await renameInput.press("Enter");
    await expect(backlogCol.getByRole("heading", { name: "Triage" })).toBeVisible();

    const todoCol = page.getByTestId("column-todo");
    await todoCol.getByRole("button", { name: "Rename To Do column" }).click();
    const todoInput = todoCol.getByLabel("Column name");
    await todoInput.fill("Temporary Name");
    await todoInput.press("Escape");
    await expect(todoCol.getByRole("heading", { name: "To Do" })).toBeVisible();

    await todoCol.getByRole("button", { name: "Rename To Do column" }).click();
    const blankInput = todoCol.getByLabel("Column name");
    await blankInput.fill("   ");
    await blankInput.press("Enter");
    await expect(todoCol.getByRole("heading", { name: "To Do" })).toBeVisible();
  });

  test("adds and deletes cards with title, details, and responsible person", async ({
    page,
  }) => {
    const inReviewCol = page.getByTestId("column-in-review");
    await inReviewCol.getByRole("button", { name: "Add card to In Review" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByLabel("Title").fill("Launch readiness review");
    await dialog
      .getByLabel("Details")
      .fill("Confirm error budgets and rollback triggers before release.");
    await dialog.getByRole("button", { name: "Priya Nair" }).click();
    await dialog.getByRole("button", { name: "Create card" }).click();

    await expect(dialog).toBeHidden();
    await expect(inReviewCol.getByText("Launch readiness review")).toBeVisible();
    await expect(
      inReviewCol.getByText(
        "Confirm error budgets and rollback triggers before release."
      )
    ).toBeVisible();
    await expect(inReviewCol.getByText("Priya Nair")).toBeVisible();
    await expect(page.getByText("10 Cards")).toBeVisible();

    await inReviewCol
      .getByRole("button", { name: "Delete Launch readiness review" })
      .click();
    await expect(inReviewCol.getByText("Launch readiness review")).toHaveCount(0);
    await expect(page.getByText("9 Cards")).toBeVisible();
  });

  test("drags cards across populated and empty columns", async ({ page }) => {
    const backlogCol = page.getByTestId("column-backlog");
    const doneCol = page.getByTestId("column-done");
    const inReviewCol = page.getByTestId("column-in-review");

    await expect(backlogCol.getByTestId("card-card-1")).toBeVisible();
    await dragCardToTarget(page, "card-card-1", "column-done");

    await expect(backlogCol.getByTestId("card-card-1")).toHaveCount(0);
    await expect(doneCol.getByTestId("card-card-1")).toBeVisible();

    await inReviewCol
      .getByRole("button", { name: "Delete Consolidate onboarding checklist copy" })
      .click();
    await expect(inReviewCol.getByText("Drop card here")).toBeVisible();

    await dragCardToTarget(page, "card-card-2", "column-in-review");
    await expect(backlogCol.getByTestId("card-card-2")).toHaveCount(0);
    await expect(inReviewCol.getByTestId("card-card-2")).toBeVisible();
  });

  test("toggles between Day and Night modes with visible styling changes", async ({
    page,
  }) => {
    const html = page.locator("html");
    await expect(html).not.toHaveClass(/dark/);

    const dayBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );

    await page.getByRole("button", { name: "Switch to night mode" }).click();
    await expect(html).toHaveClass(/dark/);

    const nightBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor
    );
    expect(nightBg).not.toBe(dayBg);

    await page.getByRole("button", { name: "Switch to day mode" }).click();
    await expect(html).not.toHaveClass(/dark/);
  });

  test("saves changes in the browser across page reloads", async ({ page }) => {
    const backlogCol = page.getByTestId("column-backlog");
    await backlogCol.getByRole("button", { name: "Rename Backlog column" }).click();
    await backlogCol.getByLabel("Column name").fill("Icebox");
    await backlogCol.getByLabel("Column name").press("Enter");
    await dragCardToTarget(page, "card-card-1", "column-done");

    await page.reload();
    await expect(
      page.getByTestId("column-backlog").getByRole("heading", { name: "Icebox" })
    ).toBeVisible();
    await expect(page.getByTestId("column-done").getByTestId("card-card-1")).toBeVisible();
  });

  test("resets the board to demo data after confirming", async ({ page }) => {
    await page
      .getByRole("button", { name: "Delete Establish design system color tokens" })
      .click();
    await expect(page.getByText("8 Cards")).toBeVisible();

    page.once("dialog", (dialog) => dialog.dismiss());
    await page.getByRole("button", { name: "Reset board" }).click();
    await expect(page.getByText("8 Cards")).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Reset board" }).click();
    await expect(page.getByText("9 Cards")).toBeVisible();

    await page.reload();
    await expect(page.getByText("9 Cards")).toBeVisible();
  });

  test("searches and filters cards, then clears filters", async ({ page }) => {
    await page.getByLabel("Search cards").fill("pipeline");
    await expect(page.locator("[data-testid^='card-card-']")).toHaveCount(1);
    await expect(page.getByTestId("card-card-4")).toBeVisible();
    await expect(page.getByText("Showing 1 of 9")).toBeVisible();

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.locator("[data-testid^='card-card-']")).toHaveCount(9);

    await page.getByLabel("Filter by priority").selectOption("high");
    await expect(page.getByText("Showing 3 of 9")).toBeVisible();
    await page.getByLabel("Filter by assignee").selectOption("Priya Nair");
    await expect(page.locator("[data-testid^='card-card-']")).toHaveCount(1);
    await expect(page.getByTestId("card-card-5")).toBeVisible();
    await expect(page.getByTestId("column-done").getByText("No matching cards")).toBeVisible();
  });

  test("drags a card while a filter is active", async ({ page }) => {
    await page.getByLabel("Filter by priority").selectOption("high");
    await dragCardToTarget(page, "card-card-3", "column-in-review");
    await expect(page.getByTestId("column-in-review").getByTestId("card-card-3")).toBeVisible();

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect
      .poll(() => cardIds(page, "in-review"))
      .toEqual(["card-card-7", "card-card-3"]);
  });

  test("creates a card with priority and due date", async ({ page }) => {
    await page.getByRole("button", { name: "New Card" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill("Rotate signing keys");
    await dialog.getByLabel("Responsible Person").fill("Sam Ortiz");
    await dialog.getByRole("button", { name: "low" }).click();
    await dialog.getByLabel("Due Date").fill("2020-01-15");
    await dialog.getByRole("button", { name: "Create card" }).click();

    const card = page.getByTestId("column-todo").locator("[data-testid^='card-']").last();
    await expect(card).toContainText("Rotate signing keys");
    await expect(card).toContainText("low");
    await expect(card).toContainText("Overdue Jan 15");
  });

  test("reorders cards within a column", async ({ page }) => {
    await dragCardToTarget(page, "card-card-8", "card-card-9");
    await expect.poll(() => cardIds(page, "done")).toEqual(["card-card-9", "card-card-8"]);
  });

  test("inserts a dropped card before the card it lands on", async ({ page }) => {
    await dragCardToTarget(page, "card-card-3", "card-card-6");
    await expect
      .poll(() => cardIds(page, "in-progress"))
      .toEqual(["card-card-5", "card-card-3", "card-card-6"]);
    await expect.poll(() => cardIds(page, "todo")).toEqual(["card-card-4"]);
  });

  test("moves a card with the keyboard", async ({ page }) => {
    const status = page.getByRole("status");
    await page.getByTestId("card-card-1").focus();
    await page.keyboard.press("Space");
    await expect(status).toContainText("card-1");
    await page.keyboard.press("ArrowRight");
    await expect(status).toContainText("over droppable area card-3");
    await page.keyboard.press("Space");
    await expect(page.getByTestId("column-todo").getByTestId("card-card-1")).toBeVisible();
    await expect(page.getByTestId("column-backlog").getByTestId("card-card-1")).toHaveCount(0);
  });

  test("new card dialog validates input and can be dismissed", async ({ page }) => {
    await page.getByRole("button", { name: "New Card" }).click();
    const dialog = page.getByRole("dialog");
    const create = dialog.getByRole("button", { name: "Create card" });

    await expect(create).toBeDisabled();
    await dialog.getByLabel("Title").fill("Draft only");
    await expect(create).toBeDisabled();
    await dialog.getByLabel("Responsible Person").fill("Sam Ortiz");
    await expect(create).toBeEnabled();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByText("Draft only")).toHaveCount(0);

    await page.getByRole("button", { name: "New Card" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Cancel" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByText("9 Cards")).toBeVisible();
  });
});
