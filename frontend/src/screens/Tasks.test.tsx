import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const get = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());
vi.mock("@/api/client", () => ({ api: { GET: get, POST: post } }));

import Tasks from "./Tasks";

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/tasks"]}>
      <Routes>
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/log-in" element={<p>login page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Tasks", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
    window.localStorage.clear();
  });

  it("[AC-007] redirects a signed-out visitor with no task data", async () => {
    renderScreen();
    expect(await screen.findByText("login page")).toBeTruthy();
    expect(screen.queryByText("Your tasks")).toBeNull();
    expect(get).not.toHaveBeenCalled();
  });

  it("[AC-007] redirects when the stored token fails the check", async () => {
    window.localStorage.setItem("session_token", "stale");
    get.mockResolvedValue({ error: {}, response: { status: 401 } });
    renderScreen();
    expect(await screen.findByText("login page")).toBeTruthy();
    expect(screen.queryByText("Your tasks")).toBeNull();
    expect(window.localStorage.getItem("session_token")).toBeNull();
  });

  it("[AC-006] log out ends the session and returns to login", async () => {
    window.localStorage.setItem("session_token", "good");
    get.mockResolvedValue({ data: { email: "a@b.co" }, response: { status: 200 } });
    post.mockResolvedValue({ response: { status: 204 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: /log out/i }));
    expect(await screen.findByText("login page")).toBeTruthy();
    expect(post).toHaveBeenCalledWith("/auth/logout");
    expect(window.localStorage.getItem("session_token")).toBeNull();
  });
});
