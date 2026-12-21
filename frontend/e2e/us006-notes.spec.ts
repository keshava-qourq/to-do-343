import { expect, test, type Page } from "@playwright/test";

import { adminCredentials } from "./support/admin";

const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

const notice =
  "Do not enter sensitive operational, grid or customer consumption information in tasks.";

// Signs in through the app's own sign-in screen.
async function signIn(page: Page) {
  const admin = adminCredentials();
  // The API answers plain http with a redirect to https; do what a proxy does.
  await page.route(`${apiBase}/**`, (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-proto": "https" } }),
  );
  await page.goto("/log-in");
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toBeVisible();
  const emailBox = page.getByRole("textbox", { name: "Email" });
  const pwBox = page.getByRole("textbox", { name: "Password" });
  await emailBox.fill(admin.email);
  await pwBox.fill(admin.password);
  await expect(emailBox).toHaveValue(admin.email);
  await page.getByRole("button", { name: /^log in$/i }).click();
  await expect(page).not.toHaveURL(/log-in/);
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /log out/i })).toBeVisible();
}

test("TC-047 notice on the task creation form", async ({ page }) => {
  await signIn(page);

  // Open the task creation form from the task list.
  await page
    .getByRole("button", { name: /create your first task|^add task$/i })
    .first()
    .click();
  const details = page.getByRole("region", { name: "Task details" });
  await expect(details).toBeVisible();
  await expect(page.getByLabel(/title/i)).toBeVisible();
  await expect(page.getByLabel(/notes/i)).toBeVisible();
  await expect(page.getByLabel(/due date/i)).toBeVisible();

  // A short notice is visible on the form.
  const shown = details.getByText(notice, { exact: true });
  await expect(shown).toBeVisible();
  const text = (await shown.textContent()) ?? "";
  expect(text.length).toBeLessThan(300);

  // Nothing was created: the form is still the new-task form and the user is still signed in.
  await expect(page.getByRole("heading", { name: /new task/i, level: 1 })).toBeVisible();
  await expect(page).not.toHaveURL(/log-in/);
});

test("TC-048 notice in the user guide", async ({ page }) => {
  await signIn(page);

  // Open the user guide from the app.
  await page.getByRole("link", { name: "User guide" }).click();
  await expect(page).toHaveURL(/user-guide/);
  await expect(page.getByRole("heading", { name: "User guide", level: 1 })).toBeVisible();

  // A short notice is visible in the guide.
  const shown = page.getByText(notice, { exact: true });
  await expect(shown).toBeVisible();
  const text = (await shown.textContent()) ?? "";
  expect(text.length).toBeLessThan(300);

  await expect(page).not.toHaveURL(/log-in/);
});
