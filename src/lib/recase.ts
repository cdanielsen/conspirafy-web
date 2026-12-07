import { conspirafy } from "conspirafy";

/**
 * Conspirafies an edit without reshuffling the rest: characters before and
 * after the changed part keep the casing they already had, and only the
 * newly typed characters get fresh coin flips.
 */
export function recase(previousCased: string, nextText: string): string {
  const previous = previousCased.toLowerCase();
  const next = nextText.toLowerCase();

  let start = 0;
  while (
    start < previous.length &&
    start < next.length &&
    previous[start] === next[start]
  ) {
    start++;
  }

  let end = 0;
  while (
    end < previous.length - start &&
    end < next.length - start &&
    previous[previous.length - 1 - end] === next[next.length - 1 - end]
  ) {
    end++;
  }

  return (
    previousCased.slice(0, start) +
    conspirafy(nextText.slice(start, nextText.length - end)) +
    previousCased.slice(previousCased.length - end)
  );
}
