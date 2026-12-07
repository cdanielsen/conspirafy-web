export interface BoardSize {
  cols: number;
  rows: number;
}

export interface BoardLayout {
  /** One character per flap, row by row; blank flaps are spaces */
  cells: string[];
  /** Whether some of the text didn't fit on the board */
  overflow: boolean;
}

/**
 * Word-wraps text onto a board of flaps, like a departures display: words
 * never split across rows unless one is longer than a whole row.
 */
export function layoutBoard(
  text: string,
  { cols, rows }: BoardSize,
): BoardLayout {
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

  const cells: string[] = [];
  for (let r = 0; r < rows; r++) {
    const row = lines[r] ?? "";
    for (let c = 0; c < cols; c++) cells.push(row[c] ?? " ");
  }

  return { cells, overflow: lines.length > rows };
}
