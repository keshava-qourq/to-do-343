import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const post = vi.hoisted(() => vi.fn());
vi.mock("@/api/client", () => ({ api: { POST: post } }));

import LogIn from "./LogIn";

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/log-in"]}>
      <Routes>
        <Route path="/log-in" element={<LogIn />} />
        <Route path="/tasks" element={<p>task list page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fill() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/email/i), "a@b.co");
  await user.type(screen.getByLabelText(/^password/i), crypto.randomUUID());
  await user.click(screen.getByRole("button", { name: /^log in/i }));
}

describe("LogIn", () => {
  beforeEach(() => {
    post.mockReset();
    window.localStorage.clear();
  });

  it("[AC-004] stores the token and opens the task list", async () => {
    post.mockResolvedValue({ data: { token: "tok", user: {} }, response: { status: 200 } });
    renderScreen();
    await fill();
    expect(await screen.findByText("task list page")).toBeTruthy();
    expect(window.localStorage.getItem("session_token")).toBe("tok");
  });

  it("[AC-005] shows a generic error on failure", async () => {
    post.mockResolvedValue({ error: { message: "x" }, response: { status: 401 } });
    renderScreen();
    await fill();
    expect(await screen.findByText(/email or password is not right/i)).toBeTruthy();
    expect(screen.queryByText("task list page")).toBeNull();
    expect(window.localStorage.getItem("session_token")).toBeNull();
  });
});
