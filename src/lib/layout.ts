export interface BoardSize {
  cols: number;
  /** The most rows the board can grow to */
  rows: number;
  /** Rows shown even when the text needs fewer; defaults to `rows` */
  minRows?: number;
}

export interface BoardLayout {
  /** One character per flap, row by row; blank flaps are spaces */
  cells: string[];
  /** Rows on the board: what the text needs, within minRows and rows */
  rows: number;
  /** Whether some of the text didn't fit on the board */
  overflow: boolean;
}

/** Word-wraps text into lines of at most `cols` characters */
function wrap(text: string, cols: number): string[] {
  const lines: string[] = [];
  let line = "";

  for (let word of text.split(/\s+/).filter(Boolean)) {
    while (word.length > cols) {
      if (line) lines.push(line);
      lines.push(word.slice(0, cols));
      line = "";
      word = word.slice(cols);
    }
    if (!line) line = word;
    else if (line.length + 1 + word.length <= cols) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Word-wraps text onto a board of flaps, like a departures display: words
 * never split across rows unless one is longer than a whole row.
 */
export function layoutBoard(text: string, size: BoardSize): BoardLayout {
  const { cols, rows: maxRows, minRows = maxRows } = size;
  const lines = wrap(text, cols);
  const rows = Math.min(maxRows, Math.max(minRows, lines.length));

  const cells: string[] = [];
  for (let r = 0; r < rows; r++) {
    const line = lines[r] ?? "";
    for (let c = 0; c < cols; c++) cells.push(line[c] ?? " ");
  }

  return { cells, rows, overflow: lines.length > maxRows };
}

export const fits = (text: string, size: BoardSize) =>
  !layoutBoard(text, size).overflow;

/**
 * Flaps still free after the text: the empty end of its last row plus any
 * empty rows below. A space you've typed at the end takes a flap too. Words
 * wrap whole, so a word that won't fit its row can use up more than this
 * suggests, but 0 always means not one more character fits.
 */
export function roomLeft(text: string, { cols, rows }: BoardSize): number {
  const lines = wrap(text, cols);
  if (lines.length > rows) return 0;
  const last = lines.at(-1) ?? "";
  const pendingSpace = last && /\s$/.test(text) ? 1 : 0;
  const used =
    Math.max(0, lines.length - 1) * cols + last.length + pendingSpace;
  // A pending space on a full row goes nowhere: the next word starts a row
  return Math.max(0, rows * cols - Math.min(used, lines.length * cols));
}

/** The longest start of `text` that fits on the board */
export function fitText(text: string, size: BoardSize): string {
  let end = text.length;
  while (end > 0 && !fits(text.slice(0, end), size)) end--;
  return text.slice(0, end).trimEnd();
}
