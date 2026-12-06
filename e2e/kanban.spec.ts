import { expect, test } from "@playwright/test";

test.describe("Meridian authentication", () => {
  test("shows the protected workspace sign-in screen", async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Meridian" })).toBeVisible();
    await expect(page.getByText("Sign in to your workspace.")).toBeVisible();
    await expect(page.getByLabel("Email")).toHaveAttribute("type", "email");
    await expect(page.getByLabel("Password")).toHaveAttribute("type", "password");
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("switches from sign-in to account creation", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Need an account? Sign up" }).click();
    await expect(page.getByText("Create your private workspace.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
    await page.getByRole("button", { name: "Already have an account? Sign in" }).click();
    await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
  });
});
