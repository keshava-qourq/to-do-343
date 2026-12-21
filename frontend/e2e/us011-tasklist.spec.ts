import { randomBytes } from "node:crypto";

import { expect, test, type Browser, type Page } from "@playwright/test";

const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

// The API answers plain http with a redirect to https; a request that says it already came
// over https (as a proxy's does) is served.
const secure = { "X-Forwarded-Proto": "https" };

type Seed = { title: string; dueDate?: string; done?: boolean };
type Account = { email: string; pw: string; titles: string[]; stamp: string };

function runStamp() {
  return `${Date.now()}-${randomBytes(3).toString("hex")}`;
}

// Makes a user with the given tasks through the API, in a throwaway context, so the test
// itself starts with no session. Every title gets the run's stamp.
async function makeAccount(browser: Browser, name: string, seeds: Seed[]): Promise<Account> {
  const stamp = runStamp();
  const email = `${name}-${stamp}@example.com`;
  const pw = `Pw1-${randomBytes(9).toString("hex")}`;
  const titles: string[] = [];
  const context = await browser.newContext();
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
      const data: { title: string; dueDate?: string } = { title };
      if (seed.dueDate) data.dueDate = seed.dueDate;
      const created = await context.request.post(`${apiBase}/tasks`, { data, headers: auth });
      expect(created.status(), await created.text()).toBe(201);
      if (seed.dueDate) {
        expect((await created.json()).dueDate, await created.text()).toBe(seed.dueDate);
      }
      if (seed.done) {
        const id = (await created.json()).id;
        const updated = await context.request.patch(`${apiBase}/tasks/${id}`, {
          data: { isDone: true },
          headers: auth,
        });
        expect(updated.status(), await updated.text()).toBe(200);
      }
      titles.push(title);
    }
    // The API's own list must carry each due date, so a wrong screen is told from wrong data.
    const listed = await context.request.get(`${apiBase}/tasks`, { headers: auth });
    expect(listed.status(), await listed.text()).toBe(200);
    const listedTasks: { title: string; dueDate?: string | null }[] = await listed.json();
    for (const seed of seeds) {
      if (!seed.dueDate) continue;
      const mine = listedTasks.find((t) => t.title === `${seed.title} ${stamp}`);
      expect(mine?.dueDate, JSON.stringify(listedTasks)).toBe(seed.dueDate);
    }
  } finally {
    await context.close();
  }
  return { email, pw, titles, stamp };
}

// Logs in through the app's own login page; nothing is checked about the list here.
async function logIn(page: Page, account: Account) {
  await page.route(`${apiBase}/**`, (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-proto": "https" } }),
  );
  await page.goto("/log-in");
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toBeVisible();
  const emailBox = page.getByRole("textbox", { name: "Email" });
  const pwBox = page.getByRole("textbox", { name: "Password" });
  await emailBox.fill(account.email);
  await pwBox.fill(account.pw);
  await expect(emailBox).toHaveValue(account.email);
  await page.getByRole("button", { name: /^log in$/i }).click();
  await expect(page).not.toHaveURL(/log-in/);
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toHaveCount(0);
}

function row(page: Page, title: string) {
  return page.getByRole("listitem").filter({ hasText: title });
}

function addTaskControl(page: Page) {
  return page.getByRole("button", { name: /^add task$|create your first task/i }).first();
}

const emptyInvitation = /first task/i;

test("TC-066 logging in lands on the task list showing each task", async ({ page, browser }) => {
  const carla = await makeAccount(browser, "carla", [
    { title: "Renew passport", dueDate: "2030-04-20" },
    { title: "Submit tax form", dueDate: "2030-05-01" },
    { title: "Order flowers", done: true },
  ]);
  const [passport, tax, flowers] = carla.titles;

  await logIn(page, carla);

  const passportRow = row(page, passport);
  await expect(passportRow).toBeVisible();
  await expect(passportRow).toContainText("20 Apr 2030");
  await expect(passportRow).toContainText("Not done");
  await expect(passportRow.getByRole("checkbox")).not.toBeChecked();

  const taxRow = row(page, tax);
  await expect(taxRow).toBeVisible();
  await expect(taxRow).toContainText("1 May 2030");
  await expect(taxRow).toContainText("Not done");
  await expect(taxRow.getByRole("checkbox")).not.toBeChecked();

  const flowersRow = row(page, flowers);
  await expect(flowersRow).toBeVisible();
  await expect(flowersRow).toContainText("No due date");
  await expect(flowersRow).toContainText("Done");
  await expect(flowersRow).not.toContainText("Not done");
  await expect(flowersRow.getByRole("checkbox")).toBeChecked();

  await expect(page.getByText(emptyInvitation)).toHaveCount(0);
  await expect(addTaskControl(page)).toBeVisible();
});

test("TC-067 add-task control on the task list opens the new task form", async ({
  page,
  browser,
}) => {
  const carla = await makeAccount(browser, "carla", [
    { title: "Renew passport", dueDate: "2030-04-20" },
    { title: "Submit tax form", dueDate: "2030-05-01" },
    { title: "Order flowers", done: true },
  ]);

  await logIn(page, carla);
  await expect(page.getByRole("listitem").filter({ hasText: carla.stamp })).toHaveCount(3);

  await addTaskControl(page).click();
  const title = page.getByLabel(/title/i);
  await expect(title).toBeVisible();
  await expect(title).toHaveValue("");

  // Leave without saving.
  await page.getByRole("button", { name: /^cancel$/i }).click();
  await expect(page.getByRole("main", { name: "Task list" })).toBeVisible();
  await expect(page.getByLabel(/title/i)).toHaveCount(0);
  for (const t of carla.titles) {
    await expect(row(page, t)).toBeVisible();
  }
  await expect(page.getByRole("listitem").filter({ hasText: carla.stamp })).toHaveCount(3);
});

test("TC-070 empty task list shows an invitation to create the first task", async ({
  page,
  browser,
}) => {
  const ethan = await makeAccount(browser, "ethan", []);

  await logIn(page, ethan);

  await expect(page.getByRole("main", { name: "Task list" })).toBeVisible();
  await expect(page.getByText(emptyInvitation).first()).toBeVisible();
  await expect(page.getByRole("main", { name: "Task list" }).getByRole("checkbox")).toHaveCount(0);
  await expect(addTaskControl(page)).toBeVisible();
});

test("TC-071 empty-state message goes away after the first task is created", async ({
  page,
  browser,
}) => {
  const hana = await makeAccount(browser, "hana", []);
  const title = `Plan first week ${hana.stamp}`;

  await logIn(page, hana);
  await expect(page.getByText(emptyInvitation).first()).toBeVisible();

  await addTaskControl(page).click();
  const titleBox = page.getByLabel(/title/i);
  await expect(titleBox).toBeVisible();
  await titleBox.fill(title);
  await expect(titleBox).toHaveValue(title);

  const saved = page.waitForResponse(
    (r) => r.url().includes("/tasks") && r.request().method() === "POST",
  );
  await page
    .locator("form")
    .getByRole("button", { name: /^add task$/i })
    .click();
  expect((await saved).ok()).toBeTruthy();

  const item = row(page, title);
  await expect(item).toBeVisible();
  await expect(item).toContainText("Not done");
  await expect(item).toContainText("No due date");
  await expect(page.getByText(emptyInvitation)).toHaveCount(0);
});
