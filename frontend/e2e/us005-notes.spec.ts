import { randomBytes } from "node:crypto";

import { expect, test, type Browser, type Page } from "@playwright/test";

const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

// The API answers plain http with a redirect to https; a request that says it already came
// over https (as a proxy's does) is served.
const secure = { "X-Forwarded-Proto": "https" };

type Seed = { title: string; notes: string; dueDate: string };
type Account = { email: string; pw: string; stamp: string };

// Words of a sharing or assigning option, in any control a person can click or fill in.
const sharingWords = /share|sharing|invite|collaborat|assign|send to|another user|other user/i;

// Makes a user through the API in a throwaway context, so the test starts with no session.
// Tasks are made for that user with titles unique to the run.
async function makeAccount(browser: Browser, name: string, seeds: Seed[]): Promise<Account> {
  const stamp = `${Date.now()}-${randomBytes(3).toString("hex")}`;
  const email = `${name}-${stamp}@example.com`;
  const pw = `Pw1-${randomBytes(9).toString("hex")}`;
  const context = await browser.newContext();
  try {
    const signedUp = await context.request.post(`${apiBase}/auth/signup`, {
      data: { email, password: pw },
      headers: secure,
    });
    expect(signedUp.status(), await signedUp.text()).toBe(201);
    const tok = (await signedUp.json()).token;
    for (const seed of seeds) {
      const created = await context.request.post(`${apiBase}/tasks`, {
        data: seed,
        headers: { ...secure, Authorization: `Bearer ${tok}` },
      });
      expect(created.status(), await created.text()).toBe(201);
    }
  } finally {
    await context.close();
  }
  return { email, pw, stamp };
}

// Signs in through the app's own sign-in screen.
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

// No control on the screen offers to share, invite, assign or pick another user.
async function expectNoSharingControls(page: Page) {
  for (const role of [
    "button",
    "link",
    "menuitem",
    "tab",
    "checkbox",
    "combobox",
    "textbox",
  ] as const) {
    await expect(page.getByRole(role, { name: sharingWords })).toHaveCount(0);
  }
  await expect(page.getByLabel(sharingWords)).toHaveCount(0);
  await expect(page.getByPlaceholder(sharingWords)).toHaveCount(0);
  await expect(page.getByRole("menu")).toHaveCount(0);
}

test("TC-095 no share or assign option when viewing a task", async ({ page, browser }) => {
  const nora = await makeAccount(browser, "nora", []);
  // Nora's own task, made after her account so the title carries her stamp.
  const title = `Plan weekly review ${nora.stamp}`;
  const context = await browser.newContext();
  try {
    const login = await context.request.post(`${apiBase}/auth/login`, {
      data: { email: nora.email, password: nora.pw },
      headers: secure,
    });
    expect(login.status(), await login.text()).toBe(200);
    const tok = (await login.json()).token;
    const created = await context.request.post(`${apiBase}/tasks`, {
      data: { title, notes: "Prepare agenda", dueDate: "2030-06-14" },
      headers: { ...secure, Authorization: `Bearer ${tok}` },
    });
    expect(created.status(), await created.text()).toBe(201);
  } finally {
    await context.close();
  }

  await logIn(page, nora);

  await expect(row(page, title)).toBeVisible();
  await expectNoSharingControls(page);
  await expect(row(page, title).getByRole("button", { name: sharingWords })).toHaveCount(0);

  // Open the task to view it.
  await row(page, title)
    .getByRole("button", { name: `Edit ${title}` })
    .click();
  await expect(page.getByLabel(/title/i)).toHaveValue(title);
  await expect(page.getByLabel(/notes/i)).toHaveValue("Prepare agenda");
  await expect(page.getByLabel(/due date/i)).toHaveValue("2030-06-14");
  await expectNoSharingControls(page);

  // Leave without changing anything: the task is unchanged.
  await page.getByRole("button", { name: /^cancel$/i }).click();
  await expect(row(page, title)).toBeVisible();
});

test("TC-096 no share or assign option when editing a task", async ({ page, browser }) => {
  const nora = await makeAccount(browser, "nora", []);
  const title = `Plan weekly review ${nora.stamp}`;
  const newTitle = `${title} with notes`;
  const context = await browser.newContext();
  try {
    const login = await context.request.post(`${apiBase}/auth/login`, {
      data: { email: nora.email, password: nora.pw },
      headers: secure,
    });
    expect(login.status(), await login.text()).toBe(200);
    const tok = (await login.json()).token;
    const created = await context.request.post(`${apiBase}/tasks`, {
      data: { title, notes: "Prepare agenda", dueDate: "2030-06-14" },
      headers: { ...secure, Authorization: `Bearer ${tok}` },
    });
    expect(created.status(), await created.text()).toBe(201);
  } finally {
    await context.close();
  }

  await logIn(page, nora);

  await expect(row(page, title)).toBeVisible();
  await row(page, title)
    .getByRole("button", { name: `Edit ${title}` })
    .click();
  const titleBox = page.getByLabel(/title/i);
  await expect(titleBox).toHaveValue(title);
  await expect(page.getByLabel(/notes/i)).toHaveValue("Prepare agenda");
  await expect(page.getByLabel(/due date/i)).toHaveValue("2030-06-14");

  await expectNoSharingControls(page);
  await expect(page.locator("form").getByRole("button", { name: sharingWords })).toHaveCount(0);

  await titleBox.fill(newTitle);
  await expect(titleBox).toHaveValue(newTitle);
  const saved = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "PATCH",
  );
  await page.locator("form").getByRole("button", { name: /^save/i }).click();
  expect((await saved).ok()).toBeTruthy();

  await expect(row(page, newTitle)).toBeVisible();
  await expect(row(page, title).filter({ hasNotText: "with notes" })).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expectNoSharingControls(page);
});

test("TC-097 another user sees nothing of a personal list", async ({ page, browser }) => {
  const nora = await makeAccount(browser, "nora", []);
  const noraTitle = `Plan weekly review ${nora.stamp}`;
  const noraCtx = await browser.newContext();
  try {
    const login = await noraCtx.request.post(`${apiBase}/auth/login`, {
      data: { email: nora.email, password: nora.pw },
      headers: secure,
    });
    expect(login.status(), await login.text()).toBe(200);
    const tok = (await login.json()).token;
    const created = await noraCtx.request.post(`${apiBase}/tasks`, {
      data: { title: noraTitle, notes: "Prepare agenda", dueDate: "2030-06-14" },
      headers: { ...secure, Authorization: `Bearer ${tok}` },
    });
    expect(created.status(), await created.text()).toBe(201);
  } finally {
    await noraCtx.close();
  }
  const ravi = await makeAccount(browser, "ravi", []);

  await logIn(page, ravi);

  await expect(page.getByRole("main", { name: "Task list" })).toBeVisible();
  await expect(page.getByText(/first task/i).first()).toBeVisible();
  await expect(page.getByText(noraTitle)).toHaveCount(0);
  await expect(page.getByRole("main", { name: "Task list" }).getByRole("checkbox")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /^add task$|create your first task/i }).first(),
  ).toBeVisible();

  await expectNoSharingControls(page);
  await expect(page.getByRole("button", { name: /accept|received|shared with me/i })).toHaveCount(
    0,
  );
  await expect(page.getByRole("link", { name: /accept|received|shared with me/i })).toHaveCount(0);
});
