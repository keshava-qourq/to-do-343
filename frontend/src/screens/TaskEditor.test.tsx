import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const post = vi.hoisted(() => vi.fn());
vi.mock("@/api/client", () => ({ api: { POST: post } }));

import TaskEditor from "./TaskEditor";

function renderScreen() {
  return render(
    <MemoryRouter>
      <TaskEditor />
    </MemoryRouter>,
  );
}

describe("TaskEditor", () => {
  beforeEach(() => post.mockReset());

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
