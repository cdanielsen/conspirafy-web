import { useEffect, useRef, useState } from "react";

export interface Flap {
  char: string;
  /** Still spinning through glyphs on its way to `char` */
  flipping: boolean;
}

export interface FlipMotion {
  /** Flip every lettered flap, not only the ones that changed */
  all: boolean;
  /** How many extra steps a flap may spin before it settles */
  spread: number;
}

/** Time per glyph while a flap spins */
export const STEP_MS = 45;

const GLYPHS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789?!";

const randomGlyph = () =>
  GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));

/**
 * Animates a split-flap board towards `target`. Each flap that needs to
 * change spins through random glyphs and settles on its own step, a little
 * later the further along the board it is, so changes ripple left to right.
 * A new `motion` object replays the animation even when `target` is unchanged.
 */
export function useFlipBoard(
  target: readonly string[],
  motion: FlipMotion,
  reduceMotion: boolean,
): Flap[] {
  const [flaps, setFlaps] = useState<Flap[]>(() =>
    target.map(() => ({ char: " ", flipping: false })),
  );
  const shownRef = useRef(flaps);

  useEffect(() => {
    const from = shownRef.current;
    const settleAt = target.map((char, i) => {
      if (reduceMotion) return 0;
      // Undefined for a flap on a row that was just added
      const current = from[i] as Flap | undefined;
      const unchanged = current?.char === char && !current.flipping;
      // Blank flaps stay put even on a full re-roll
      if (unchanged && (char === " " || !motion.all)) return 0;
      return (
        2 + Math.floor(Math.random() * (motion.spread + 1)) + Math.floor(i / 6)
      );
    });
    const lastStep = Math.max(0, ...settleAt);

    let step = 0;
    let lastTick = performance.now();
    let frame = 0;

    const render = () => {
      const next = target.map((char, i) =>
        step >= (settleAt[i] ?? 0)
          ? { char, flipping: false }
          : { char: randomGlyph(), flipping: true },
      );
      shownRef.current = next;
      setFlaps(next);
    };

    const tick = (now: number) => {
      if (now - lastTick >= STEP_MS) {
        step++;
        lastTick = now;
        render();
      }
      if (step < lastStep) frame = requestAnimationFrame(tick);
    };

    // The first frame runs in a callback too, so a reduced-motion change
    // still lands without setting state during the effect itself
    frame = requestAnimationFrame((now) => {
      lastTick = now;
      render();
      if (step < lastStep) frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [target, motion, reduceMotion]);

  return flaps;
}
