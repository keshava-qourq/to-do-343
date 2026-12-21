import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import App from "./App";

describe("App", () => {
  it("opens on Log in, with no menu around it", () => {
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    expect(container.firstChild).not.toBeNull();
    // The menu belongs to the screens behind sign-in, so none of its links is here.
    expect(screen.queryByRole("link", { name: "Task list" })).toBeNull();
  });

  it("[AC-035] stacks the menu above the page on narrow screens", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/user-guide"]}>
        <App />
      </MemoryRouter>,
    );
    expect(container.querySelector("div.flex-col.md\\:flex-row")).not.toBeNull();
    expect(container.querySelector("main.min-w-0")).not.toBeNull();
  });
});
