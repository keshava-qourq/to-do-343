import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

import { expect, test, type Page } from "@playwright/test";

// The guide the reader sees: the repository's README or setup file. Playwright runs from
// frontend/, so the repository root is one folder up.
const apiBase = (process.env.E2E_API_URL ?? "http://127.0.0.1:8000").replace(/\/+$/, "");
const repoRoot = resolve(process.cwd(), "..");

function guideFiles(): string[] {
  const found: string[] = [];
  const looksLikeGuide = /^(readme|setup|install|getting[-_ ]?started)[\w.-]*\.(md|markdown|txt)$/i;
  for (const dir of [repoRoot, join(repoRoot, "docs")]) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      if (looksLikeGuide.test(name)) found.push(join(dir, name));
    }
  }
  return found;
}

const isPlaceholder = (value: string) => /^<[^<>\s][^<>]*>[.,;:)\]'"`]*$/.test(value);

const proseWords = new Set([
  "a",
  "an",
  "the",
  "your",
  "any",
  "one",
  "must",
  "is",
  "are",
  "at",
  "to",
  "in",
  "for",
  "and",
  "of",
  "with",
  "not",
  "never",
  "no",
  "it",
  "be",
  "or",
  "you",
  "that",
  "this",
  "on",
  "as",
  "by",
  "required",
  "optional",
  "none",
  "used",
  "set",
  "see",
  "do",
  "can",
  "will",
  "should",
  "needs",
]);

type Finding = { file: string; line: number; text: string; value: string };

function scanGuide(file: string): Finding[] {
  const findings: Finding[] = [];
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  const assignment =
    /([\w.-]*(?:password|passwd|secret|api[_-]?key|token|database[_-]?url|connection[_-]?string|dsn)[\w.-]*)["'`]?\s*[=:]\s*["'`]?(<[^>\n]+>|[^\s,"'`}]+)/gi;
  const url = /\b[a-z][a-z0-9+.-]*:\/\/([^\s'"`<>/@]*(?::[^\s'"`/@]*)?)@[^\s'"`]*/gi;
  const bareUrl =
    /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|amqp)(?:\+\w+)?:\/\/[^\s'"`]+/gi;
  lines.forEach((text, index) => {
    for (const m of text.matchAll(assignment)) {
      const value = m[2];
      if (isPlaceholder(value)) continue;
      if (/^[$%{]/.test(value)) continue;
      if (proseWords.has(value.toLowerCase().replace(/[.,;:]+$/, ""))) continue;
      findings.push({ file, line: index + 1, text: text.trim(), value });
    }
    for (const m of text.matchAll(url)) {
      const userinfo = m[1];
      const colon = userinfo.indexOf(":");
      const pass = colon >= 0 ? userinfo.slice(colon + 1) : "";
      if (pass === "" || isPlaceholder(pass)) continue;
      findings.push({ file, line: index + 1, text: text.trim(), value: m[0] });
    }
    // A database address must not carry a made-up host-side secret either: a database URL
    // with a user but no angle-bracket password is not a placeholder.
    for (const m of text.matchAll(bareUrl)) {
      const rest = m[0].replace(/^[^:]+:\/\//, "");
      if (!rest.includes("@")) continue;
      const userinfo = rest.slice(0, rest.indexOf("@"));
      const colon = userinfo.indexOf(":");
      if (colon < 0) continue;
      if (isPlaceholder(userinfo.slice(colon + 1))) continue;
      findings.push({ file, line: index + 1, text: text.trim(), value: m[0] });
    }
  });
  const seen = new Set<string>();
  return findings.filter((f) => {
    const key = `${f.line}:${f.value}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function fillCredentials(page: Page, email: string, secret: string) {
  const emailBox = page.getByRole("textbox", { name: "Email" });
  const pwBox = page.getByRole("textbox", { name: "Password" });
  await emailBox.fill(email);
  await pwBox.fill(secret);
  await expect(emailBox).toHaveValue(email);
  await expect(pwBox).toHaveValue(secret);
}

test("TC-073 follow the guide, then sign up and log in through the browser", async ({ page }) => {
  // The guide's install, configure and run steps have been done: the app is running at the
  // address this test opens. What the person does in the browser is checked here.
  const stamp = `${Date.now()}-${randomBytes(3).toString("hex")}`;
  const email = `setup.admin-${stamp}@example.com`;
  const pw = `Gs7-${randomBytes(9).toString("hex")}`;

  // The API answers plain http with a redirect to https; a proxy tells it the request came
  // over https. Do what a proxy does for the browser's calls to the API.
  await page.route(`${apiBase}/**`, (route) =>
    route.continue({ headers: { ...route.request().headers(), "x-forwarded-proto": "https" } }),
  );

  // Open the app address: the pages load and the sign-up page can be reached.
  await page.goto("/sign-up");
  await expect(page.getByRole("heading", { name: "Sign up.", level: 1 })).toBeVisible();

  // Sign up: the account is created and the person is on their task list.
  await fillCredentials(page, email, pw);
  await page.getByRole("button", { name: /Enter/ }).click();
  await expect(page).not.toHaveURL(/sign-up|log-in/);
  await expect(page.getByRole("heading", { name: "Sign up." })).toHaveCount(0);
  const logOut = page.getByRole("button", { name: /log out/i });
  await expect(logOut).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);

  // Log out: the session ends and the login page shows.
  await logOut.click();
  await expect(page).toHaveURL(/log-in/);
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toBeVisible();

  // Log in with the same account: the person is back on their task list.
  await fillCredentials(page, email, pw);
  await page.getByRole("button", { name: /^log in$/i }).click();
  await expect(page).not.toHaveURL(/sign-up|log-in/);
  await expect(page.getByRole("heading", { name: "Log in", level: 1 })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /log out/i })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("TC-076 every password, secret and connection string in the guide is a placeholder", async () => {
  const files = guideFiles();
  expect(
    files.length,
    `No setup guide (README or setup file) found in ${repoRoot} or its docs folder.`,
  ).toBeGreaterThan(0);

  const findings = files.flatMap((file) => scanGuide(file));
  const report = findings.map((f) => `${f.file}:${f.line}: ${f.value}  (${f.text})`).join("\n");
  expect(
    findings,
    `These values are not angle-bracket placeholders such as <database-password>:\n${report}`,
  ).toEqual([]);
});
