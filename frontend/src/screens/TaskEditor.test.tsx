import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const post = vi.hoisted(() => vi.fn());
const patch = vi.hoisted(() => vi.fn());
vi.mock("@/api/client", () => ({ api: { POST: post, PATCH: patch } }));

import TaskEditor from "./TaskEditor";

function renderScreen() {
  return render(
    <MemoryRouter>
      <TaskEditor />
    </MemoryRouter>,
  );
}

describe("TaskEditor", () => {
  beforeEach(() => {
    post.mockReset();
    patch.mockReset();
  });

  it("[AC-013] offers no share or assign action while adding or editing", async () => {
    renderScreen();
    const none = () => {
      expect(screen.queryAllByRole("button", { name: /share|assign|invite/i })).toHaveLength(0);
      expect(screen.queryAllByRole("link", { name: /share|assign|invite/i })).toHaveLength(0);
      expect(screen.queryAllByLabelText(/share|assign|invite/i)).toHaveLength(0);
    };
    none();
    await userEvent.setup().click(screen.getByRole("button", { name: /Renew car registration/ }));
    none();
  });

  it("[AC-014] shows the sensitive information notice", () => {
    renderScreen();
    expect(
      screen.getAllByText(
        /not enter sensitive operational, grid or customer consumption information/i,
      ).length,
    ).toBeGreaterThan(0);
  });

  it("[AC-018] saves a changed title and shows it in the list", async () => {
    patch.mockResolvedValue({
      data: {
        id: "tsk_0001",
        title: "Renew licence",
        notes: "x",
        dueDate: "2026-12-22",
        done: false,
      },
      response: { status: 200 },
    });
    renderScreen();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Renew car registration/ }));
    const title = screen.getByLabelText(/title/i);
    await user.clear(title);
    await user.type(title, "Renew licence");
    await user.click(screen.getByRole("button", { name: /save changes/i }));
    expect(await screen.findByRole("button", { name: /Renew licence/ })).toBeTruthy();
    expect(patch.mock.calls[0][1].params.path.task_id).toBe("tsk_0001");
    expect(patch.mock.calls[0][1].body.title).toBe("Renew licence");
  });

  it("[AC-019] clearing the due date saves null", async () => {
    patch.mockResolvedValue({
      data: {
        id: "tsk_0001",
        title: "Renew car registration",
        notes: "n",
        dueDate: null,
        done: false,
      },
      response: { status: 200 },
    });
    renderScreen();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Renew car registration/ }));
    await user.click(screen.getByRole("button", { name: /clear date/i }));
    await user.click(screen.getByRole("button", { name: /save changes/i }));
    expect(await screen.findByText(/It now has no due date/)).toBeTruthy();
    expect(patch.mock.calls[0][1].body.dueDate).toBeNull();
  });

  it("[AC-020] an empty title is rejected and the previous title is kept", async () => {
    renderScreen();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Renew car registration/ }));
    await user.clear(screen.getByLabelText(/title/i));
    await user.click(screen.getByRole("button", { name: /save changes/i }));
    expect(await screen.findByText(/A task needs a title/)).toBeTruthy();
    expect(patch).not.toHaveBeenCalled();
    expect(screen.getAllByText("Renew car registration").length).toBeGreaterThan(0);
  });

  it("[AC-015] saves a task with only a title and lists it", async () => {
    post.mockResolvedValue({
      data: { id: "n1", title: "Water plants", notes: null, due_date: null, done: false },
      response: { status: 201 },
    });
    renderScreen();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), "Water plants");
    await user.click(screen.getByRole("button", { name: /add task/i }));
    expect(await screen.findByRole("button", { name: /Water plants/ })).toBeTruthy();
    expect(post).toHaveBeenCalledWith("/tasks", {
      body: { title: "Water plants", notes: null, due_date: null },
    });
  });

  it("[AC-016] sends title, notes and due date", async () => {
    post.mockResolvedValue({
      data: { id: "n2", title: "Pay rent", notes: "online", due_date: "2027-01-05", done: false },
      response: { status: 201 },
    });
    renderScreen();
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/title/i), "Pay rent");
    await user.type(screen.getByLabelText(/notes/i), "online");
    await user.type(screen.getByLabelText(/due date/i), "2027-01-05");
    await user.click(screen.getByRole("button", { name: /add task/i }));
    expect(await screen.findByRole("button", { name: /Pay rent/ })).toBeTruthy();
    expect(post).toHaveBeenCalledWith("/tasks", {
      body: { title: "Pay rent", notes: "online", due_date: "2027-01-05" },
    });
  });

  it("[AC-017] shows a validation message for an empty title and sends nothing", async () => {
    renderScreen();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /add task/i }));
    expect(await screen.findByText(/Add a title to save this task/)).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });
});
