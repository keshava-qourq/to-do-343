import { expect, test, type Browser, type Page } from "@playwright/test";

const pw = "Summer#2024Aa";

// The API answers plain http with a redirect to https; a request that says it already came
// over https (as a proxy's does) is served.
const secure = { "X-Forwarded-Proto": "https" };

const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

type Seed = { title: string; notes?: string; dueDate?: string };
type Account = { email: string; titles: string[] };

// Makes a user with the given tasks through the API, in a throwaway browser context, so the
// test itself starts with no session. Titles get a suffix unique to the run.
async function makeAccount(browser: Browser, seeds: Seed[], stamp: string): Promise<Account> {
  const email = `alice-${stamp}@example.com`;
  const context = await browser.newContext();
  const titles: string[] = [];
  try {
    const signedUp = await context.request.post(`${apiBase}/auth/signup`, {
      data: { email, password: pw },
      headers: secure,
    });
    expect(signedUp.status(), await signedUp.text()).toBe(201);
    const tok = (await signedUp.json()).token;
    const auth = { ...secure, Authorization: `Bearer ${tok}` };
    for (const seed of seeds) {
      const title = `${seed.title} ${stamp}`;
      const created = await context.request.post(`${apiBase}/tasks`, {
        data: { ...seed, title },
        headers: auth,
      });
      expect(created.status(), await created.text()).toBe(201);
      if (seed.dueDate) {
        expect((await created.json()).dueDate, await created.text()).toBe(seed.dueDate);
      }
      titles.push(title);
    }
    const listed = await context.request.get(`${apiBase}/tasks`, { headers: auth });
    expect(listed.status(), await listed.text()).toBe(200);
    for (const seed of seeds) {
      if (!seed.dueDate) continue;
      const mine = (await listed.json()).find((t: { title: string }) =>
        t.title.startsWith(seed.title),
      );
      expect(mine?.dueDate, await listed.text()).toBe(seed.dueDate);
    }
  } finally {
    await context.close();
  }
  return { email, titles };
}

function newStamp() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

async function signIn(page: Page, account: Account) {
  await page.route(`${apiBase}/**`, (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-proto": "https" } }),
  );
  await page.goto("/log-in");
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toBeVisible();
  const emailBox = page.getByRole("textbox", { name: "Email" });
  const pwBox = page.getByRole("textbox", { name: "Password" });
  await emailBox.fill(account.email);
  await pwBox.fill(pw);
  await expect(emailBox).toHaveValue(account.email);
  await page.getByRole("button", { name: /^log in$/i }).click();
  await expect(page).not.toHaveURL(/log-in/);
  await expect(page.getByText(account.titles[0])).toBeVisible();
}

function row(page: Page, title: string) {
  return page.getByRole("listitem").filter({ hasText: title });
}

// Chooses the delete option on a task; a confirmation then asks to confirm or cancel.
async function chooseDelete(page: Page, title: string) {
  await expect(row(page, title)).toBeVisible();
  await row(page, title)
    .getByRole("button", { name: `Delete ${title}` })
    .click();
  await expect(confirmButton(page)).toBeVisible();
  await expect(cancelButton(page)).toBeVisible();
}

function confirmButton(page: Page) {
  return page.getByRole("button", { name: /^(confirm|yes|delete)\b(?!.*\d{4}-)/i }).filter({
    hasNotText: /Delete .+ \d+-/,
  });
}

function cancelButton(page: Page) {
  return page.getByRole("button", { name: /^(cancel|no|keep)\b/i });
}

test("TC-040 delete and confirm removes the task, even after reload", async ({ page, browser }) => {
  const stamp = newStamp();
  const alice = await makeAccount(
    browser,
    [{ title: "Buy printer paper" }, { title: "Call dentist" }],
    stamp,
  );
  const [gone, kept] = alice.titles;
  await signIn(page, alice);
  await expect(row(page, gone)).toBeVisible();
  await expect(row(page, kept)).toBeVisible();

  await chooseDelete(page, gone);

  const deleted = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "DELETE",
  );
  await confirmButton(page).click();
  expect((await deleted).ok()).toBeTruthy();

  await expect(row(page, gone)).toHaveCount(0);
  await expect(row(page, kept)).toBeVisible();

  await page.reload();
  await expect(row(page, kept)).toBeVisible();
  await expect(row(page, gone)).toHaveCount(0);
});

test("TC-044 cancel at the confirmation keeps the task", async ({ page, browser }) => {
  const stamp = newStamp();
  const alice = await makeAccount(
    browser,
    [{ title: "Book flights", notes: "Window seat", dueDate: "2025-03-12" }],
    stamp,
  );
  const [title] = alice.titles;
  await signIn(page, alice);
  await expect(row(page, title)).toContainText("12 Mar 2025");

  await chooseDelete(page, title);
  await cancelButton(page).click();

  await expect(confirmButton(page)).toHaveCount(0);
  await expect(row(page, title)).toBeVisible();
  await expect(row(page, title)).toContainText("12 Mar 2025");

  await page.reload();
  await expect(row(page, title)).toBeVisible();
  await expect(row(page, title)).toContainText("12 Mar 2025");
  await expect(row(page, title).getByRole("checkbox")).not.toBeChecked();
});

test("TC-045 delete after an earlier cancel still works", async ({ page, browser }) => {
  const stamp = newStamp();
  const alice = await makeAccount(browser, [{ title: "Water plants" }], stamp);
  const [title] = alice.titles;
  await signIn(page, alice);
  await expect(row(page, title)).toBeVisible();

  await chooseDelete(page, title);
  await cancelButton(page).click();
  await expect(row(page, title)).toBeVisible();

  await chooseDelete(page, title);
  const deleted = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "DELETE",
  );
  await confirmButton(page).click();
  expect((await deleted).ok()).toBeTruthy();

  await expect(row(page, title)).toHaveCount(0);
});
