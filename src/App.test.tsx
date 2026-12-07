// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import App from "./App";

/** What the flaps currently show, row breaks and padding collapsed */
const boardText = () =>
  screen.getByTestId("flaps").textContent.replace(/\s+/g, " ").trim();

beforeEach(() => {
  // Reduced motion: flaps settle on the first frame, so tests needn't wait out the animation
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

it("shows the default claim on the board, conspirafied", async () => {
  render(<App />);
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe(
      "the moon landing was filmed in a parking garage",
    );
  });
});

it("puts what you type on the board", async () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText(/your claim/i), {
    target: { value: "Birds aren't real" },
  });
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe("birds aren't real");
  });
});

it("re-rolls the casing but not the letters", async () => {
  render(<App />);
  const input = screen.getByLabelText(/your claim/i);
  fireEvent.change(input, { target: { value: "wake up" } });
  fireEvent.click(screen.getByRole("button", { name: /re-roll/i }));
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe("wake up");
  });
  expect(input).toHaveProperty("value", "wake up");
});

it("starts from the text in a shared link", async () => {
  window.history.replaceState(null, "", "/?q=Fluoride%20is%20mind%20control");
  render(<App />);
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe("fluoride is mind control");
  });
});

it("copies a share link to the clipboard", async () => {
  const writeText = vi.fn(() => Promise.resolve());
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<App />);
  fireEvent.change(screen.getByLabelText(/your claim/i), {
    target: { value: "wake up" },
  });
  fireEvent.click(screen.getByRole("button", { name: /share link/i }));
  await screen.findByRole("button", { name: /link copied/i });
  expect(writeText).toHaveBeenCalledWith("http://localhost:3000/?q=wake+up");
});
