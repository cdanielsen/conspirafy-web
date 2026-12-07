import { describe, expect, it } from "vitest";

import { fitText, fits, layoutBoard, roomLeft } from "./layout";

const rowsOf = (cells: string[], cols: number) =>
  Array.from({ length: cells.length / cols }, (_, r) =>
    cells.slice(r * cols, (r + 1) * cols).join(""),
  );

describe("layoutBoard", () => {
  it("fills every flap, padding with blanks", () => {
    const { cells, overflow } = layoutBoard("hi", { cols: 4, rows: 2 });
    expect(rowsOf(cells, 4)).toEqual(["hi  ", "    "]);
    expect(overflow).toBe(false);
  });

  it("wraps whole words", () => {
    const { cells } = layoutBoard("birds are not real", { cols: 9, rows: 3 });
    expect(rowsOf(cells, 9)).toEqual(["birds are", "not real ", "         "]);
  });

  it("splits a word longer than a row", () => {
    const { cells } = layoutBoard("a chemtrails b", { cols: 5, rows: 4 });
    expect(rowsOf(cells, 5)).toEqual(["a    ", "chemt", "rails", "b    "]);
  });

  it("collapses runs of whitespace", () => {
    const { cells } = layoutBoard("  wake \n up  ", { cols: 8, rows: 1 });
    expect(rowsOf(cells, 8)).toEqual(["wake up "]);
  });

  it("reports text that doesn't fit", () => {
    const { cells, overflow } = layoutBoard("one two three", {
      cols: 5,
      rows: 2,
    });
    expect(rowsOf(cells, 5)).toEqual(["one  ", "two  "]);
    expect(overflow).toBe(true);
  });

  it("grows from minRows to what the text needs", () => {
    const size = { cols: 5, rows: 4, minRows: 2 };
    expect(layoutBoard("one", size).rows).toBe(2);
    expect(layoutBoard("one two six", size).rows).toBe(3);
    expect(layoutBoard("one two six ten map", size)).toMatchObject({
      rows: 4,
      overflow: true,
    });
  });
});

describe("roomLeft", () => {
  const size = { cols: 4, rows: 2 };

  it("counts the empty end of the last row and the empty rows below", () => {
    expect(roomLeft("", size)).toBe(8);
    expect(roomLeft("ab", size)).toBe(6);
    expect(roomLeft("abcd ef", size)).toBe(2);
  });

  it("counts a typed trailing space", () => {
    expect(roomLeft("ab ", size)).toBe(5);
  });

  it("is 0 exactly when not one more character fits", () => {
    for (const text of [
      "abcd efgh",
      "abcd efg",
      "abcd ",
      "abcd ef ",
      "ab cd ef",
    ]) {
      expect(roomLeft(text, size) === 0).toBe(!fits(`${text}x`, size));
    }
  });

  it("is 0 when the text already overflows", () => {
    expect(roomLeft("one two three", size)).toBe(0);
  });
});

describe("fitText", () => {
  it("cuts text to the longest start that fits", () => {
    expect(fitText("one two three", { cols: 5, rows: 2 })).toBe("one two t");
  });

  it("leaves text that fits alone", () => {
    expect(fitText("one two", { cols: 5, rows: 2 })).toBe("one two");
  });
});
