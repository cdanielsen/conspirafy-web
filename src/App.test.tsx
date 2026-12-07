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
import { CLAIMS } from "./lib/claims";

/** What the flaps currently show, row breaks and padding collapsed */
const boardText = () =>
  screen.getByTestId("flaps").textContent.replace(/\s+/g, " ").trim();

const flapCount = () => screen.getByTestId("flaps").children.length;

const input = () => screen.getByLabelText<HTMLInputElement>(/your claim/i);

/** Stubs media queries: reduced motion always (flaps settle on the first frame), phone width optionally */
function stubMedia({ narrow = false } = {}) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches:
        query.includes("reduce") || (narrow && query.includes("max-width")),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

beforeEach(() => {
  stubMedia();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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
  fireEvent.change(input(), { target: { value: "Birds aren't real" } });
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe("birds aren't real");
  });
});

it("re-rolls the casing but not the letters, from the button or Enter", async () => {
  render(<App />);
  fireEvent.change(input(), { target: { value: "wake up" } });

  vi.spyOn(Math, "random").mockReturnValue(0.9); // every coin lands uppercase
  fireEvent.click(screen.getByRole("button", { name: /re-roll/i }));
  await waitFor(() => {
    expect(boardText()).toBe("WAKE UP");
  });

  vi.spyOn(Math, "random").mockReturnValue(0.1); // every coin lands lowercase
  fireEvent.keyDown(input(), { key: "Enter" });
  await waitFor(() => {
    expect(boardText()).toBe("wake up");
  });
  expect(input().value).toBe("wake up");
});

it("opens a shared link on exactly the board that was shared", async () => {
  window.history.replaceState(null, "", "/?q=fLuORidE%20iS%20mINd%20cOnTrOl");
  render(<App />);
  await waitFor(() => {
    expect(boardText()).toBe("fLuORidE iS mINd cOnTrOl");
  });
});

it("shares a link carrying the board's casing", async () => {
  const writeText = vi.fn<(text: string) => Promise<void>>(() =>
    Promise.resolve(),
  );
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<App />);
  fireEvent.change(input(), { target: { value: "wake up" } });
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe("wake up");
  });
  fireEvent.click(screen.getByRole("button", { name: /share link/i }));
  await screen.findByRole("button", { name: /link copied/i });

  const link = new URL(writeText.mock.calls[0]?.[0] ?? "");
  expect(link.searchParams.get("q")).toBe(boardText());
});

it("stops taking text when the board is full", async () => {
  render(<App />);
  // One 12-letter word per row, so the board fills before the 88 cap
  const long = "unbelievable ".repeat(8);
  fireEvent.change(input(), { target: { value: long } });

  // A long paste is cut to what fits: 4 rows of 22
  await screen.findByText("BOARD FULL");
  const kept = input().value;
  expect(kept.length).toBeLessThan(long.length);
  expect(long.startsWith(kept)).toBe(true);

  // More at the end is cut straight back off
  fireEvent.change(input(), { target: { value: `${kept}x` } });
  expect(input().value).toBe(kept);

  // An insertion on the full last row is refused rather than dropping the ending
  const lastSpace = kept.lastIndexOf(" ");
  fireEvent.change(input(), {
    target: {
      value: `${kept.slice(0, lastSpace)} x${kept.slice(lastSpace + 1)}`,
    },
  });
  expect(input().value).toBe(kept);
});

it("on a phone, shows 4 rows and grows to fit the text", async () => {
  stubMedia({ narrow: true });
  render(<App />);
  fireEvent.change(input(), { target: { value: "wake up" } });
  await waitFor(() => {
    expect(flapCount()).toBe(11 * 4);
  });
  fireEvent.change(input(), {
    target: { value: "the moon landing was filmed in a parking garage" },
  });
  await waitFor(() => {
    expect(flapCount()).toBe(11 * 5);
  });
});

it("suggests a claim when asked", async () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /need a claim/i }));
  expect(CLAIMS).toContain(input().value);
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe(input().value.toLowerCase());
  });
});

it("counts down the flaps left as you type", () => {
  render(<App />);
  fireEvent.change(input(), { target: { value: "wake up" } });
  // 88 flaps on the wide board, 7 used
  expect(screen.getByText("81 left")).toBeTruthy();
  fireEvent.change(input(), { target: { value: "wake up " } });
  expect(screen.getByText("80 left")).toBeTruthy();
  expect(input().getAttribute("aria-describedby")).toContain(
    screen.getByText("80 left").id,
  );
});

it("says the board is full in the counter", async () => {
  render(<App />);
  fireEvent.change(input(), { target: { value: "unbelievable ".repeat(8) } });
  expect(await screen.findByText("Board full")).toBeTruthy();
  expect(screen.getByText("BOARD FULL")).toBeTruthy();
});

it("links to the repo from the footer icon", () => {
  render(<App />);
  expect(
    screen
      .getByRole("link", { name: "conspirafy-web on GitHub" })
      .getAttribute("href"),
  ).toBe("https://github.com/cdanielsen/conspirafy-web");
});

it("shares just the link through the share sheet", async () => {
  const share = vi.fn<(data: ShareData) => Promise<void>>(() =>
    Promise.resolve(),
  );
  vi.stubGlobal("navigator", { share });
  render(<App />);
  fireEvent.change(input(), { target: { value: "wake up" } });
  await waitFor(() => {
    expect(boardText().toLowerCase()).toBe("wake up");
  });
  fireEvent.click(screen.getByRole("button", { name: /share link/i }));

  await waitFor(() => {
    expect(share).toHaveBeenCalledTimes(1);
  });
  const [data] = share.mock.lastCall ?? [{}];
  expect(Object.keys(data)).toEqual(["url"]);
  expect(new URL(data.url ?? "").searchParams.get("q")).toBe(boardText());
});
