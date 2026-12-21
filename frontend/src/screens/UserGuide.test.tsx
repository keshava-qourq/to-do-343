import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import UserGuide from "./UserGuide";

function renderScreen() {
  render(
    <MemoryRouter>
      <UserGuide />
    </MemoryRouter>,
  );
}

describe("UserGuide", () => {
  it("[AC-038] explains sign-up, login, tasks, filtering and sorting", () => {
    renderScreen();
    for (const title of [
      "Create your account",
      "Log in and log out",
      "Add a task",
      "Edit, finish or delete a task",
      "Filter and sort your list",
    ]) {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    }
  });

  it("[AC-038] says lists are private and not shared", () => {
    renderScreen();
    expect(screen.getAllByText("Your list is private").length).toBeGreaterThan(0);
    expect(screen.getAllByText(/no sharing at all/i).length).toBeGreaterThan(0);
  });

  it("[AC-013] offers no share or assign control", () => {
    renderScreen();
    expect(screen.queryAllByRole("button", { name: /share|assign|invite/i })).toHaveLength(0);
    expect(screen.queryAllByRole("link", { name: /share|assign|invite/i })).toHaveLength(0);
  });

  it("[AC-039] advises not to enter sensitive operational information", () => {
    renderScreen();
    expect(screen.getAllByText("What to keep out of tasks").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/not enter sensitive operational information/i).length,
    ).toBeGreaterThan(0);
  });
});
