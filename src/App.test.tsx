// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import App from "./App";

afterEach(cleanup);

it("conspirafies the title", () => {
  render(<App />);
  expect(screen.getByRole("heading").textContent.toLowerCase()).toBe(
    "conspirafy",
  );
});
