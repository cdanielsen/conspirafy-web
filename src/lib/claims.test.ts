import { describe, expect, it, vi } from "vitest";

import { NARROW, WIDE } from "../boardSizes";
import { CLAIMS, randomClaim } from "./claims";
import { fits } from "./layout";

describe("CLAIMS", () => {
  it.each(CLAIMS)("fits on both boards: %s", (claim) => {
    expect(fits(claim, WIDE)).toBe(true);
    expect(fits(claim, NARROW)).toBe(true);
  });
});

describe("randomClaim", () => {
  it("never repeats the claim on the board", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(randomClaim(CLAIMS[0])).toBe(CLAIMS[1]);
    expect(randomClaim(CLAIMS[0].toUpperCase())).toBe(CLAIMS[1]);
    vi.restoreAllMocks();
  });
});
