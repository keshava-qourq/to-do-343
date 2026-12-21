import { expect, test, type Page } from "@playwright/test";

import { adminCredentials } from "./support/admin";

const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

// The API answers plain http with a redirect to https; a request that says it already came
// over https (as a proxy's does) is served.
const secure = { "X-Forwarded-Proto": "https" };

type Seed = { title: string; notes: string; dueDate: string };

// Makes the task the case starts from, through the API, as the run's admin user.
// The database may hold other tests' tasks, so each test uses titles unique to the run.
async function makeTask(page: Page, seed: Seed) {
  const admin = adminCredentials();
  const login = await page.request.post(`${apiBase}/auth/login`, {
    data: { email: admin.email, password: admin.password },
    headers: secure,
  });
  expect(login.status(), await login.text()).toBe(200);
  const tok = (await login.json()).token;
  const created = await page.request.post(`${apiBase}/tasks`, {
    data: seed,
    headers: { ...secure, Authorization: `Bearer ${tok}` },
  });
  expect(created.status(), await created.text()).toBe(201);
}

// Signs in through the app's own sign-in screen.
async function signIn(page: Page) {
  const admin = adminCredentials();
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
}

function row(page: Page, title: string) {
  return page.getByRole("listitem").filter({ hasText: title });
}

async function openTask(page: Page, title: string) {
  await expect(row(page, title)).toBeVisible();
  await row(page, title)
    .getByRole("button", { name: `Edit ${title}` })
    .click();
  await expect(page.getByLabel(/title/i)).toHaveValue(title);
}

function saveButton(page: Page) {
  return page.locator("form").getByRole("button", { name: /^save/i });
}

test("TC-033 edit a task in the app and see the change after reload", async ({ page }) => {
  const stamp = Date.now();
  const oldTitle = `Buy milk ${stamp}`;
  const newTitle = `Buy oat milk ${stamp}`;
  const newNotes = `Oat, two cartons ${stamp}`;
  await makeTask(page, { title: oldTitle, notes: "Semi-skimmed", dueDate: "2025-03-03" });
  await signIn(page);

  await expect(row(page, oldTitle)).toBeVisible();
  await openTask(page, oldTitle);
  await expect(page.getByLabel(/notes/i)).toHaveValue("Semi-skimmed");
  await expect(page.getByLabel(/due date/i)).toHaveValue("2025-03-03");

  await page.getByLabel(/title/i).fill(newTitle);
  await page.getByLabel(/notes/i).fill(newNotes);
  await page.getByLabel(/due date/i).fill("2025-03-10");
  await expect(page.getByLabel(/title/i)).toHaveValue(newTitle);
  await expect(page.getByLabel(/notes/i)).toHaveValue(newNotes);
  await expect(page.getByLabel(/due date/i)).toHaveValue("2025-03-10");

  const saved = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "PATCH",
  );
  await saveButton(page).click();
  expect((await saved).ok()).toBeTruthy();

  await expect(row(page, newTitle)).toBeVisible();
  await expect(row(page, newTitle)).toContainText("10 Mar 2025");
  await expect(row(page, oldTitle)).toHaveCount(0);

  await page.reload();
  await expect(row(page, newTitle)).toBeVisible();
  await expect(row(page, newTitle)).toContainText("10 Mar 2025");
  await expect(row(page, oldTitle)).toHaveCount(0);

  await openTask(page, newTitle);
  await expect(page.getByLabel(/notes/i)).toHaveValue(newNotes);
});

test("TC-036 clear the due date in the app", async ({ page }) => {
  const title = `Renew passport ${Date.now()}`;
  await makeTask(page, { title, notes: "Bring photos", dueDate: "2025-04-20" });
  await signIn(page);

  await expect(row(page, title)).toBeVisible();
  await expect(row(page, title)).toContainText("20 Apr 2025");
  await openTask(page, title);
  const due = page.getByLabel(/due date/i);
  await expect(due).toHaveValue("2025-04-20");

  await due.fill("");
  await expect(due).toHaveValue("");

  const saved = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "PATCH",
  );
  await saveButton(page).click();
  expect((await saved).ok()).toBeTruthy();

  await expect(row(page, title)).toBeVisible();
  await expect(row(page, title)).toContainText("No due date");
  await expect(row(page, title)).not.toContainText("20 Apr 2025");

  await page.reload();
  await expect(row(page, title)).toBeVisible();
  await expect(row(page, title)).toContainText("No due date");
  await expect(row(page, title)).not.toContainText("20 Apr 2025");
});

test("TC-038 clear the title in the app and see a validation message", async ({ page }) => {
  const title = `Pay rent ${Date.now()}`;
  await makeTask(page, { title, notes: "Transfer by Friday", dueDate: "2025-05-01" });
  await signIn(page);

  await expect(row(page, title)).toBeVisible();
  await openTask(page, title);
  const titleBox = page.getByLabel(/title/i);

  await titleBox.fill("");
  await expect(titleBox).toHaveValue("");
  await saveButton(page).click();

  // A clear message next to the title says it cannot be empty; the form stays open.
  await expect(page.getByText(/title (cannot|can't|can not) be empty|add a title/i)).toBeVisible();
  await expect(titleBox).toBeVisible();

  // Leave the editor without saving.
  await page.getByRole("button", { name: /^cancel$/i }).click();
  await expect(row(page, title)).toBeVisible();

  await page.reload();
  await expect(row(page, title)).toBeVisible();
  await expect(row(page, title)).toContainText("1 May 2025");
  await openTask(page, title);
  await expect(page.getByLabel(/notes/i)).toHaveValue("Transfer by Friday");
  await expect(page.getByLabel(/due date/i)).toHaveValue("2025-05-01");
});
