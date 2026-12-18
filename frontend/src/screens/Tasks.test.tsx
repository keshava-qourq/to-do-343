import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const get = vi.hoisted(() => vi.fn());
const post = vi.hoisted(() => vi.fn());
const patch = vi.hoisted(() => vi.fn());
const del = vi.hoisted(() => vi.fn());
vi.mock("@/api/client", () => ({ api: { GET: get, POST: post, PATCH: patch, DELETE: del } }));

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
    patch.mockReset();
    del.mockReset();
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

  it("[AC-021] [AC-022] marking done then not done sends PATCH", async () => {
    window.localStorage.setItem("session_token", "good");
    get.mockResolvedValue({ data: { email: "a@b.co" }, response: { status: 200 } });
    patch.mockResolvedValue({ data: {}, response: { status: 200 } });
    renderScreen();
    const user = userEvent.setup();
    const box = await screen.findByRole(
      "checkbox",
      { name: "Mark done: Renew car insurance" },
      { timeout: 3000 },
    );
    await user.click(box);
    expect(patch).toHaveBeenCalledWith("/tasks/{task_id}", {
      params: { path: { task_id: "t-1042" } },
      body: { is_done: true },
    });
    const undo = await screen.findByRole("checkbox", {
      name: "Mark not done: Renew car insurance",
    });
    await user.click(undo);
    expect(patch).toHaveBeenLastCalledWith("/tasks/{task_id}", {
      params: { path: { task_id: "t-1042" } },
      body: { is_done: false },
    });
  });

  it("[AC-021] reverts the status when the update fails", async () => {
    window.localStorage.setItem("session_token", "good");
    get.mockResolvedValue({ data: { email: "a@b.co" }, response: { status: 200 } });
    patch.mockResolvedValue({ error: {}, response: { status: 404 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole(
        "checkbox",
        { name: "Mark done: Renew car insurance" },
        { timeout: 3000 },
      ),
    );
    expect(
      await screen.findByRole("checkbox", { name: "Mark done: Renew car insurance" }),
    ).toBeTruthy();
  });

  it("[AC-023] confirming delete calls DELETE and removes the task", async () => {
    window.localStorage.setItem("session_token", "good");
    get.mockResolvedValue({ data: { email: "a@b.co" }, response: { status: 200 } });
    del.mockResolvedValue({ response: { status: 200 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("button", { name: "Delete Renew car insurance" }, { timeout: 3000 }),
    );
    await user.click(screen.getByRole("button", { name: /Delete task/ }));
    expect(del).toHaveBeenCalledWith("/tasks/{task_id}", {
      params: { path: { task_id: "t-1042" } },
    });
    await waitFor(() => expect(screen.queryByText("Renew car insurance")).toBeNull());
  });

  it("[AC-023] keeps the task when the delete fails", async () => {
    window.localStorage.setItem("session_token", "good");
    get.mockResolvedValue({ data: { email: "a@b.co" }, response: { status: 200 } });
    del.mockResolvedValue({ error: {}, response: { status: 404 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("button", { name: "Delete Renew car insurance" }, { timeout: 3000 }),
    );
    await user.click(screen.getByRole("button", { name: /Delete task/ }));
    expect(await screen.findByText(/Could not delete/)).toBeTruthy();
    expect(screen.getByText("Renew car insurance")).toBeTruthy();
  });

  it("[AC-024] cancelling delete leaves the task and sends nothing", async () => {
    window.localStorage.setItem("session_token", "good");
    get.mockResolvedValue({ data: { email: "a@b.co" }, response: { status: 200 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("button", { name: "Delete Renew car insurance" }, { timeout: 3000 }),
    );
    await user.click(screen.getByRole("button", { name: /Keep task/ }));
    expect(del).not.toHaveBeenCalled();
    expect(screen.getByText("Renew car insurance")).toBeTruthy();
    expect(screen.queryByText("Delete this task?")).toBeNull();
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
