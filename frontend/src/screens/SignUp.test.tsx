import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const post = vi.hoisted(() => vi.fn());
vi.mock("@/api/client", () => ({ api: { POST: post } }));

import SignUp from "./SignUp";

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/sign-up"]}>
      <Routes>
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/tasks" element={<p>task list page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function fill(email: string, password: string) {
  const user = userEvent.setup();
  if (email) await user.type(screen.getByLabelText(/email/i), email);
  if (password) await user.type(screen.getByLabelText(/password/i), password);
  await user.click(screen.getByRole("button", { name: /enter/i }));
}

describe("SignUp", () => {
  beforeEach(() => post.mockReset());

  it("[AC-001] creates the account and opens the task list", async () => {
    post.mockResolvedValue({ data: { token: "t", user: {} }, response: { status: 201 } });
    renderScreen();
    await fill("a@b.co", crypto.randomUUID());
    expect(await screen.findByText("task list page")).toBeTruthy();
    expect(post).toHaveBeenCalledTimes(1);
  });

  it("[AC-002] shows the already-registered message", async () => {
    post.mockResolvedValue({
      error: { code: "conflict", message: "x" },
      response: { status: 409 },
    });
    renderScreen();
    await fill("a@b.co", crypto.randomUUID());
    expect(await screen.findByText(/already exists/i)).toBeTruthy();
    expect(screen.queryByText("task list page")).toBeNull();
  });

  it("[AC-035] stacks the layout to one column on narrow screens", () => {
    const { container } = renderScreen();
    expect(container.querySelector(".grid-cols-1")).not.toBeNull();
  });

  it("[AC-003] shows a message for an invalid email and sends nothing", async () => {
    renderScreen();
    await fill("not-an-email", crypto.randomUUID());
    expect(await screen.findByText("Enter a valid email address.")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("[AC-003] shows a message for an empty password and sends nothing", async () => {
    renderScreen();
    await fill("a@b.co", "");
    await waitFor(() => expect(screen.getByText("Enter a password.")).toBeTruthy());
    expect(post).not.toHaveBeenCalled();
  });
});
