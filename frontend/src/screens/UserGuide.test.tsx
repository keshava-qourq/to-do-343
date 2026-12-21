import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import UserGuide from "./UserGuide";

describe("UserGuide", () => {
  it("[AC-014] shows the sensitive information notice", () => {
    render(
      <MemoryRouter>
        <UserGuide />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(
        /not enter sensitive operational, grid or customer consumption information/i,
      ),
    ).toBeTruthy();
  });
});
