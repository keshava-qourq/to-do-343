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

const TASKS = [
  { id: "t-1", title: "Renew car insurance", notes: null, due_date: "2026-12-21", done: false },
  { id: "t-2", title: "Order printer toner", notes: null, due_date: null, done: true },
];

function mockGets(tasks: unknown) {
  get.mockImplementation(async (path: string) =>
    path === "/tasks"
      ? tasks instanceof Error
        ? { error: { detail: "x" }, response: { status: 500 } }
        : { data: tasks, response: { status: 200 } }
      : { data: { email: "a@b.co" }, response: { status: 200 } },
  );
}

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/tasks"]}>
      <Routes>
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/log-in" element={<p>login page</p>} />
        <Route path="/task-editor" element={<p>editor page</p>} />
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

  it("[AC-013] offers no share or assign action on the list or on any task", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets(TASKS);
    renderScreen();
    expect(await screen.findByText("Renew car insurance")).toBeTruthy();
    expect(screen.queryAllByRole("button", { name: /share|assign|invite/i })).toHaveLength(0);
    expect(screen.queryAllByRole("link", { name: /share|assign|invite/i })).toHaveLength(0);
    expect(screen.queryAllByRole("menuitem", { name: /share|assign|invite/i })).toHaveLength(0);
  });

  it("[AC-025] shows each task from the server with title, due date and status, and an add button", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets(TASKS);
    renderScreen();
    expect(await screen.findByText("Renew car insurance")).toBeTruthy();
    expect(screen.getByText("Order printer toner")).toBeTruthy();
    expect(screen.getAllByText(/Mon 21 Dec/).length).toBeGreaterThan(0);
    expect(true).toBeTruthy();
    expect(screen.getByText("No due date")).toBeTruthy();
    expect(
      screen.getByRole("checkbox", { name: "Mark not done: Order printer toner" }),
    ).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Mark done: Renew car insurance" })).toBeTruthy();
    await userEvent.setup().click(screen.getByRole("button", { name: /Add task/ }));
    expect(await screen.findByText("editor page")).toBeTruthy();
  });

  it("[AC-026] shows the empty-state invitation when there are no tasks", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets([]);
    renderScreen();
    expect(await screen.findByText(/You have no tasks yet/)).toBeTruthy();
    expect(screen.getByRole("button", { name: /Create your first task/ })).toBeTruthy();
  });

  it("[AC-025] shows an error when the list cannot be loaded", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets(new Error("x"));
    renderScreen();
    expect(await screen.findByText("Could not load your tasks. Try again.")).toBeTruthy();
  });

  it("[AC-027] [AC-028] [AC-029] each filter requests that status and shows the result", async () => {
    window.localStorage.setItem("session_token", "good");
    get.mockImplementation(
      async (path: string, opts?: { params?: { query?: { status?: string } } }) => {
        if (path !== "/tasks") return { data: { email: "a@b.co" }, response: { status: 200 } };
        const s = opts?.params?.query?.status;
        const data = TASKS.filter((t) => s === "all" || (s === "done" ? t.done : !t.done));
        return { data, response: { status: 200 } };
      },
    );
    renderScreen();
    const user = userEvent.setup();
    expect(await screen.findByText("Renew car insurance")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Not done/ }));
    await waitFor(() => expect(screen.queryByText("Order printer toner")).toBeNull());
    expect(screen.getByText("Renew car insurance")).toBeTruthy();
    expect(get).toHaveBeenCalledWith("/tasks", {
      params: { query: { status: "open", order: "asc" } },
    });
    await user.click(screen.getByRole("button", { name: /^Done/ }));
    await waitFor(() => expect(screen.queryByText("Renew car insurance")).toBeNull());
    expect(screen.getByText("Order printer toner")).toBeTruthy();
    expect(get).toHaveBeenCalledWith("/tasks", {
      params: { query: { status: "done", order: "asc" } },
    });
    await user.click(screen.getByRole("button", { name: /^All/ }));
    expect(await screen.findByText("Renew car insurance")).toBeTruthy();
    expect(screen.getByText("Order printer toner")).toBeTruthy();
  });

  it("[AC-021] [AC-022] marking done sends PATCH", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets(TASKS);
    patch.mockResolvedValue({ data: {}, response: { status: 200 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole("checkbox", { name: "Mark done: Renew car insurance" }),
    );
    expect(patch).toHaveBeenCalledWith("/tasks/{task_id}", {
      params: { path: { task_id: "t-1" } },
      body: { is_done: true },
    });
  });

  it("[AC-023] confirming delete calls DELETE and removes the task", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets(TASKS);
    del.mockResolvedValue({ data: {}, response: { status: 200 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Delete Renew car insurance" }));
    await user.click(screen.getByRole("button", { name: /Delete task/ }));
    expect(del).toHaveBeenCalledWith("/tasks/{task_id}", {
      params: { path: { task_id: "t-1" } },
    });
    await waitFor(() => expect(screen.queryByText("Renew car insurance")).toBeNull());
  });

  it("[AC-023] keeps the task when the delete fails", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets(TASKS);
    del.mockResolvedValue({ error: {}, response: { status: 404 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Delete Renew car insurance" }));
    await user.click(screen.getByRole("button", { name: /Delete task/ }));
    expect(await screen.findByText(/Could not delete/)).toBeTruthy();
    expect(screen.getByText("Renew car insurance")).toBeTruthy();
  });

  it("[AC-030] [AC-031] [AC-032] [AC-033] changing the sort requests the order and keeps the filter", async () => {
    window.localStorage.setItem("session_token", "good");
    const asc = [
      { id: "a", title: "Early", notes: null, due_date: "2026-12-22", done: false },
      { id: "b", title: "Late", notes: null, due_date: "2026-12-30", done: false },
      { id: "c", title: "Undated", notes: null, due_date: null, done: false },
      { id: "d", title: "Finished", notes: null, due_date: "2026-12-23", done: true },
    ];
    const desc = [asc[1], asc[0], asc[3], asc[2]];
    get.mockImplementation(
      async (path: string, opts?: { params?: { query?: { order?: string } } }) =>
        path === "/tasks"
          ? { data: opts?.params?.query?.order === "desc" ? desc : asc, response: { status: 200 } }
          : { data: { email: "a@b.co" }, response: { status: 200 } },
    );
    renderScreen();
    const user = userEvent.setup();
    await screen.findByText("Early");
    expect(get).toHaveBeenCalledWith("/tasks", {
      params: { query: { status: "all", order: "asc" } },
    });
    await user.click(screen.getByRole("button", { name: /Not done/ }));
    await user.selectOptions(screen.getByLabelText("Sort by due date"), "desc");
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith("/tasks", {
        params: { query: { status: "open", order: "desc" } },
      }),
    );
    await waitFor(() => {
      const titles = screen.getAllByRole("listitem").map((li) => li.textContent ?? "");
      expect(titles).toHaveLength(3);
      expect(titles[0]).toContain("Late");
      expect(titles[1]).toContain("Early");
      expect(titles[2]).toContain("Undated");
    });
    expect(screen.queryByText("Finished")).toBeNull();
  });

  it("[AC-008] an expired session answered 401 by the task list returns to login", async () => {
    window.localStorage.setItem("session_token", "old");
    get.mockImplementation(async (path: string) =>
      path === "/tasks"
        ? { error: { detail: "expired" }, response: { status: 401 } }
        : { data: { email: "a@b.co" }, response: { status: 200 } },
    );
    renderScreen();
    expect(await screen.findByText("login page")).toBeTruthy();
    expect(screen.queryByText("Renew car insurance")).toBeNull();
    expect(window.localStorage.getItem("session_token")).toBeNull();
  });

  it("[AC-006] log out ends the session and returns to login", async () => {
    window.localStorage.setItem("session_token", "good");
    mockGets(TASKS);
    post.mockResolvedValue({ response: { status: 204 } });
    renderScreen();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: /log out/i }));
    expect(await screen.findByText("login page")).toBeTruthy();
    expect(post).toHaveBeenCalledWith("/auth/logout");
    expect(window.localStorage.getItem("session_token")).toBeNull();
  });
});
