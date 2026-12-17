// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import ThemeSwitch from "./ThemeSwitch";

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

const option = (name: RegExp) =>
  screen.getByRole<HTMLInputElement>("radio", { name });

it("starts on Auto when nothing is saved", () => {
  render(<ThemeSwitch />);
  expect(screen.getByRole("group", { name: "Theme" })).toBeTruthy();
  expect(option(/auto/i).checked).toBe(true);
});

it("pins the chosen theme, and Auto lets go again", () => {
  render(<ThemeSwitch />);
  fireEvent.click(option(/dark/i));
  expect(option(/dark/i).checked).toBe(true);
  expect(document.documentElement.dataset.theme).toBe("dark");

  fireEvent.click(option(/auto/i));
  expect(document.documentElement.dataset.theme).toBeUndefined();
});

it("starts on the saved choice", () => {
  localStorage.setItem("theme", "light");
  render(<ThemeSwitch />);
  expect(option(/light/i).checked).toBe(true);
});
