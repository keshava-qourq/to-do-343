import { randomBytes } from "node:crypto";

import { expect, test, type Locator, type Page } from "@playwright/test";

const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");

function runStamp() {
  return `${Date.now()}-${randomBytes(3).toString("hex")}`;
}

// The API answers plain http with a redirect to https; do what a proxy does.
async function secureApi(page: Page) {
  await page.route(`${apiBase}/**`, (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-proto": "https" } }),
  );
}

// True when the page is wider than the window, so a sideways scroll bar would show.
async function overflows(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
}

async function expectNoSidewaysScroll(page: Page) {
  await expect.poll(() => overflows(page)).toBe(false);
}

async function expectTapSize(target: Locator) {
  await expect(target).toBeVisible();
  const box = await target.boundingBox();
  expect(box, "the control has a size on screen").not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
}

function row(page: Page, title: string) {
  return page.getByRole("listitem").filter({ hasText: title });
}

function saveButton(page: Page) {
  return page.locator("form").getByRole("button", { name: /^save/i });
}

function addButton(page: Page) {
  return page.locator("form").getByRole("button", { name: /^add task$/i });
}

function confirmButton(page: Page) {
  return page.getByRole("button", { name: /^(confirm|yes|delete)\b(?!.*\d{4}-)/i }).filter({
    hasNotText: /Delete .+ \d+-/,
  });
}

function cancelButton(page: Page) {
  return page.getByRole("button", { name: /^(cancel|no|keep)\b/i });
}

type Flow = {
  email: string;
  pw: string;
  title: string;
  notes: string;
  dueDate: string;
  shownDate: string;
  editedTitle: string;
  mobile: boolean;
};

// Walks the whole app once: sign up, log out, log in, add, edit, finish, read the guide, delete.
// On a mobile screen it also checks that the controls are big enough to tap.
async function walk(page: Page, flow: Flow) {
  const { title, editedTitle, mobile } = flow;
  const press = (target: Locator) => (mobile ? target.tap() : target.click());
  await secureApi(page);

  // Sign up.
  await page.goto("/sign-up");
  await expect(page.getByRole("heading", { name: "Sign up." })).toBeVisible();
  const emailBox = page.getByRole("textbox", { name: "Email" });
  const pwBox = page.getByRole("textbox", { name: "Password" });
  const signUp = page.getByRole("button", { name: /Enter/ });
  await expect(emailBox).toBeVisible();
  await expect(pwBox).toBeVisible();
  await expect(signUp).toBeVisible();
  await expectNoSidewaysScroll(page);
  if (mobile) {
    await expectTapSize(emailBox);
    await expectTapSize(pwBox);
    await expectTapSize(signUp);
  }
  await emailBox.fill(flow.email);
  await pwBox.fill(flow.pw);
  await expect(emailBox).toHaveValue(flow.email);
  await press(signUp);
  await expect(page).not.toHaveURL(/sign-up/);
  const logOut = page.getByRole("button", { name: /log out/i });
  await expect(logOut).toBeVisible();
  await expectNoSidewaysScroll(page);

  // Log out, then open the Log in page.
  await press(logOut);
  await page.goto("/log-in");
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toBeVisible();
  const loginEmail = page.getByRole("textbox", { name: "Email" });
  const loginPw = page.getByRole("textbox", { name: "Password" });
  const logIn = page.getByRole("button", { name: /^log in$/i });
  await expect(logIn).toBeVisible();
  await expectNoSidewaysScroll(page);
  if (mobile) {
    await expectTapSize(loginEmail);
    await expectTapSize(loginPw);
    await expectTapSize(logIn);
  }

  // Log in.
  await loginEmail.fill(flow.email);
  await loginPw.fill(flow.pw);
  await expect(loginEmail).toHaveValue(flow.email);
  await press(logIn);
  await expect(page).not.toHaveURL(/log-in/);
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /log out/i })).toBeVisible();
  await expectNoSidewaysScroll(page);

  // Add a task.
  await press(page.getByRole("button", { name: /create your first task|^add task$/i }).first());
  const titleBox = page.getByLabel(/title/i);
  const notesBox = page.getByLabel(/notes/i);
  const dueBox = page.getByLabel(/due date/i);
  await expect(titleBox).toBeVisible();
  await expectNoSidewaysScroll(page);
  if (mobile) {
    await expectTapSize(titleBox);
    await expectTapSize(notesBox);
    await expectTapSize(dueBox);
    await expectTapSize(addButton(page));
  }
  await titleBox.fill(title);
  await notesBox.fill(flow.notes);
  await dueBox.fill(flow.dueDate);
  await expect(titleBox).toHaveValue(title);
  await expect(dueBox).toHaveValue(flow.dueDate);
  const created = page.waitForResponse(
    (r) => r.url().includes("/tasks") && r.request().method() === "POST",
  );
  await press(addButton(page));
  const createdResponse = await created;
  expect(createdResponse.ok(), await createdResponse.text()).toBeTruthy();
  expect(createdResponse.request().postData() ?? "", "request body").toContain(flow.dueDate);
  expect((await createdResponse.json()).dueDate, await createdResponse.text()).toBe(flow.dueDate);
  // The editor stays open with a clear form; the task list is one link away.
  await expect(page.getByText(`Added “${title}” to your list`)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await press(page.getByRole("link", { name: "Task list" }));
  await expect(page).not.toHaveURL(/task-editor/);
  await expect(row(page, title)).toBeVisible();
  await expect(row(page, title)).toContainText(flow.shownDate);
  await expect(row(page, title).getByRole("checkbox")).not.toBeChecked();
  await expectNoSidewaysScroll(page);

  // Edit the title.
  await press(row(page, title).getByRole("button", { name: `Edit ${title}` }));
  await expect(page.getByLabel(/title/i)).toHaveValue(title);
  await page.getByLabel(/title/i).fill(editedTitle);
  await expect(page.getByLabel(/title/i)).toHaveValue(editedTitle);
  const saved = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "PATCH",
  );
  await press(saveButton(page));
  expect((await saved).ok()).toBeTruthy();
  await expect(row(page, editedTitle)).toBeVisible();
  await expect(row(page, title)).toHaveCount(0);
  await expectNoSidewaysScroll(page);

  // Mark it done.
  const check = row(page, editedTitle).getByRole("checkbox");
  // The tap target is the label around the checkbox, which is bigger than the box itself.
  if (mobile) await expectTapSize(row(page, editedTitle).locator("label").first());
  const marked = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "PATCH",
  );
  await press(check);
  expect((await marked).ok()).toBeTruthy();
  await expect(check).toBeChecked();
  await expect(row(page, editedTitle)).toContainText("Done");
  await expectNoSidewaysScroll(page);

  // Read the user guide.
  await press(page.getByRole("link", { name: "User guide" }));
  await expect(page).toHaveURL(/user-guide/);
  await expect(page.getByRole("heading", { name: "User guide", level: 1 })).toBeVisible();
  await expectNoSidewaysScroll(page);

  // Back to the list, then delete the task.
  await page.goBack();
  await expect(row(page, editedTitle)).toBeVisible();
  await press(row(page, editedTitle).getByRole("button", { name: `Delete ${editedTitle}` }));
  await expect(confirmButton(page)).toBeVisible();
  await expect(cancelButton(page)).toBeVisible();
  await expectNoSidewaysScroll(page);
  if (mobile) {
    await expectTapSize(confirmButton(page));
    await expectTapSize(cancelButton(page));
  }
  const deleted = page.waitForResponse(
    (r) => r.url().includes("/tasks/") && r.request().method() === "DELETE",
  );
  await press(confirmButton(page));
  expect((await deleted).ok()).toBeTruthy();
  await expect(row(page, editedTitle)).toHaveCount(0);
  await expect(row(page, title)).toHaveCount(0);
  await expectNoSidewaysScroll(page);
}

test.describe("desktop", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("TC-099 sign up, log in and manage tasks in a desktop browser without horizontal scrolling", async ({
    page,
  }) => {
    const pw = `Pw1-${randomBytes(9).toString("hex")}`;
    await walk(page, {
      email: `dana.desk.${runStamp()}@example.com`,
      pw,
      title: "Prepare quarterly review",
      notes: "Book the meeting room",
      dueDate: "2030-06-21",
      shownDate: "21 Jun 2030",
      editedTitle: "Prepare annual review",
      mobile: false,
    });
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true });

  test("TC-101 sign up, log in and manage tasks on a narrow mobile screen", async ({ page }) => {
    const pw = `Pw1-${randomBytes(9).toString("hex")}`;
    await walk(page, {
      email: `mia.mobile.${runStamp()}@example.com`,
      pw,
      title: "Renew bus pass",
      notes: "Bring photo ID",
      dueDate: "2030-06-25",
      shownDate: "25 Jun 2030",
      editedTitle: "Renew monthly bus pass",
      mobile: true,
    });
  });
});
