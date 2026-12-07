import type { BoardSize } from "./lib/layout";

/** 22 × 4 flaps on wide screens */
export const WIDE: BoardSize = { cols: 22, rows: 4 };

/** 11 columns on phones: 4 rows, growing to 8 as the text needs */
export const NARROW: BoardSize = { cols: 11, rows: 8, minRows: 4 };

/** Hard cap on input; word wrapping can fill the board sooner */
export const MAX_LENGTH = 88;
