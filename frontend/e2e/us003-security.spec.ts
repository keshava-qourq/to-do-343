import { randomBytes } from "node:crypto";

import { expect, test, type Browser, type Page } from "@playwright/test";

const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

// The API answers plain http with a redirect to https; a request that says it already came
// over https (as a proxy's does) is served.
const secure = { "X-Forwarded-Proto": "https" };

// The test environment's session lifetime is 60 seconds of inactivity; the idle time is 70.
const IDLE_MS = 70_000;

type Account = { email: string; pw: string; titles: string[]; stamp: string };

function runStamp() {
  return `${Date.now()}-${randomBytes(3).toString("hex")}`;
}

// Makes a user with tasks through the API, in a throwaway context, so the test itself
// starts with no session. Every email and title carries the run's stamp.
async function makeAccount(browser: Browser, name: string, titleBases: string[]): Promise<Account> {
  const stamp = runStamp();
  const email = `${name}-${stamp}@example.com`;
  const pw = `Pw1-${randomBytes(9).toString("hex")}`;
  const titles = titleBases.map((t) => `${t} ${stamp}`);
  const context = await browser.newContext();
  try {
    const signedUp = await context.request.post(`${apiBase}/auth/signup`, {
      data: { email, password: pw },
      headers: secure,
    });
    expect(signedUp.status(), await signedUp.text()).toBe(201);
    const tok = (await signedUp.json()).token;
    for (const title of titles) {
      const created = await context.request.post(`${apiBase}/tasks`, {
        data: { title },
        headers: { ...secure, Authorization: `Bearer ${tok}` },
      });
      expect(created.status(), await created.text()).toBe(201);
    }
  } finally {
    await context.close();
  }
  return { email, pw, titles, stamp };
}

// Makes the app's API calls look like they came through a secure proxy.
async function trustProxy(page: Page) {
  await page.route(`${apiBase}/**`, (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-proto": "https" } }),
  );
}

async function expectLoginScreen(page: Page) {
  await expect(page).toHaveURL(/log-in/);
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Email" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Password" })).toBeVisible();
}

async function submitLogin(page: Page, email: string, secret: string) {
  const emailBox = page.getByRole("textbox", { name: "Email" });
  const pwBox = page.getByRole("textbox", { name: "Password" });
  await emailBox.fill(email);
  await pwBox.fill(secret);
  await expect(emailBox).toHaveValue(email);
  await expect(pwBox).toHaveValue(secret);
  await page.getByRole("button", { name: /^log in$/i }).click();
}

async function logIn(page: Page, account: Account) {
  await page.goto("/log-in");
  await expectLoginScreen(page);
  await submitLogin(page, account.email, account.pw);
  await expect(page).not.toHaveURL(/log-in/);
  for (const title of account.titles) {
    await expect(page.getByText(title)).toBeVisible();
  }
}

async function expectNoTitles(page: Page, titles: string[]) {
  for (const title of titles) {
    await expect(page.getByText(title)).toHaveCount(0);
  }
}

test("TC-104 user is asked to log in again after being idle too long", async ({
  page,
  browser,
}) => {
  test.setTimeout(240_000);
  const alice = await makeAccount(browser, "alice", ["Buy milk", "Call dentist"]);
  await trustProxy(page);

  await logIn(page, alice);

  // Leave the app alone: no click, no typing, no request, for longer than the lifetime.
  await page.waitForTimeout(IDLE_MS);
  for (const title of alice.titles) {
    await expect(page.getByText(title)).toBeVisible();
  }

  await page.reload();
  await expectLoginScreen(page);
  await expectNoTitles(page, alice.titles);

  await submitLogin(page, alice.email, alice.pw);
  await expect(page).not.toHaveURL(/log-in/);
  for (const title of alice.titles) {
    await expect(page.getByText(title)).toBeVisible();
  }
});

test("TC-105 using an already open task list after being idle asks for login", async ({
  page,
  browser,
}) => {
  test.setTimeout(240_000);
  const alice = await makeAccount(browser, "alice", ["Buy milk", "Call dentist"]);
  const newTitle = `Water plants ${alice.stamp}`;
  await trustProxy(page);

  await logIn(page, alice);

  // Leave the page open and untouched, with no reload, for longer than the lifetime.
  await page.waitForTimeout(IDLE_MS);
  for (const title of alice.titles) {
    await expect(page.getByText(title)).toBeVisible();
  }

  await page
    .getByRole("button", { name: /^add task$|create your first task/i })
    .first()
    .click();
  const titleBox = page.getByLabel(/title/i);
  await expect(titleBox).toBeVisible();
  await titleBox.fill(newTitle);
  await expect(titleBox).toHaveValue(newTitle);
  await page
    .locator("form")
    .getByRole("button", { name: /^add task$/i })
    .click();

  await expectLoginScreen(page);
  await expectNoTitles(page, [...alice.titles, newTitle]);

  await submitLogin(page, alice.email, alice.pw);
  await expect(page).not.toHaveURL(/log-in/);
  for (const title of alice.titles) {
    await expect(page.getByText(title)).toBeVisible();
  }
  await expect(page.getByText(newTitle)).toHaveCount(0);
});

test("TC-107 password typed at sign-up works for sign-up and login", async ({ page }) => {
  const email = `hugo-${runStamp()}@example.com`;
  const pw = `Pw1-${randomBytes(9).toString("hex")}`;
  await trustProxy(page);

  await page.goto("/sign-up");
  await expect(page.getByRole("heading", { name: "Sign up." })).toBeVisible();
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill(pw);
  await expect(page.getByRole("textbox", { name: "Password" })).toHaveValue(pw);

  const signedUp = page.waitForResponse(
    (r) => r.url().includes("/auth/signup") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: /Enter/ }).click();
  const response = await signedUp;
  expect(response.status()).toBe(201);
  // The API never sends the password back.
  expect(await response.text()).not.toContain(pw);

  await expect(page).not.toHaveURL(/sign-up/);
  await expect(page.getByRole("heading", { name: "Sign up." })).toHaveCount(0);

  await page.getByRole("button", { name: /log out/i }).click();
  await expectLoginScreen(page);

  const loggedIn = page.waitForResponse(
    (r) => r.url().includes("/auth/login") && r.request().method() === "POST",
  );
  await submitLogin(page, email, pw);
  const loginResponse = await loggedIn;
  expect(loginResponse.status()).toBe(200);
  expect(await loginResponse.text()).not.toContain(pw);

  await expect(page).not.toHaveURL(/log-in/);
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toHaveCount(0);
});

test("TC-110 pages load over HTTPS in Chrome", async ({ page, browser, baseURL }) => {
  const alice = await makeAccount(browser, "alice", ["Buy milk", "Call dentist"]);
  await trustProxy(page);

  // A certificate warning would make this navigation fail.
  await page.goto("/log-in");
  await expectLoginScreen(page);
  expect(baseURL ?? "").toMatch(/^https:\/\//);
  expect(page.url()).toMatch(/^https:\/\//);

  await submitLogin(page, alice.email, alice.pw);
  await expect(page).not.toHaveURL(/log-in/);
  for (const title of alice.titles) {
    await expect(page.getByText(title)).toBeVisible();
  }
  expect(page.url()).toMatch(/^https:\/\//);
});

test("TC-111 typing a plain HTTP address redirects to HTTPS", async ({ page, baseURL }) => {
  const secureBase = baseURL ?? "";
  const plainBase = secureBase.replace(/^https:/, "http:");
  await trustProxy(page);

  const shown: string[] = [];
  page.on("response", (r) => {
    if (r.request().isNavigationRequest() && r.status() < 300) shown.push(r.url());
  });

  await page.goto(`${plainBase.replace(/\/+$/, "")}/log-in`);

  await expect(page).toHaveURL(/^https:\/\//);
  await expectLoginScreen(page);
  // No page was ever served over plain http.
  expect(shown.filter((u) => u.startsWith("http://"))).toEqual([]);
});
