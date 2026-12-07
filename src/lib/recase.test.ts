import { describe, expect, it } from "vitest";

import { recase } from "./recase";

describe("recase", () => {
  it("keeps the casing of untouched characters when typing at the end", () => {
    const result = recase("bIrDs", "birds aren't real");
    expect(result.startsWith("bIrDs")).toBe(true);
    expect(result.toLowerCase()).toBe("birds aren't real");
  });

  it("keeps casing on both sides of an edit in the middle", () => {
    const result = recase("ThE MoOn", "the full moon");
    expect(result.startsWith("ThE ")).toBe(true);
    expect(result.endsWith(" MoOn")).toBe(true);
    expect(result.toLowerCase()).toBe("the full moon");
  });

  it("handles deletions", () => {
    expect(recase("wAkE uP", "wAkE")).toBe("wAkE");
  });

  it("handles a repeated letter at the edit point", () => {
    const result = recase("aA", "aaa");
    expect(result.toLowerCase()).toBe("aaa");
    expect(result.slice(0, 2)).toBe("aA");
  });
});
