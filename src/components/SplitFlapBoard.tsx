import type { CSSProperties } from "react";

import { STEP_MS, type Flap } from "../hooks/useFlipBoard";
import styles from "./SplitFlapBoard.module.css";

interface Props {
  flaps: Flap[];
  cols: number;
  /** The text as it settles on the board, for screen readers */
  label: string;
  count: number;
  capacity: number;
  overflow: boolean;
}

const isUpper = (char: string) => char !== char.toLowerCase();

export default function SplitFlapBoard({
  flaps,
  cols,
  label,
  count,
  capacity,
  overflow,
}: Props) {
  return (
    <section className={styles.board} aria-label="Split-flap board">
      <div className={styles.strip}>
        <span>NOW TRANSMITTING</span>
        {overflow ? (
          <span className={styles.full}>BOARD FULL</span>
        ) : (
          <span>
            {count} / {capacity} CHARS
          </span>
        )}
      </div>

      <p className="visually-hidden">{label}</p>
      <div
        className={styles.grid}
        style={
          { "--cols": cols, "--step": `${STEP_MS * 2}ms` } as CSSProperties
        }
        aria-hidden="true"
        data-testid="flaps"
      >
        {flaps.map((flap, i) => (
          <div
            // Flaps are fixed positions on the board, so the index is the identity
            // eslint-disable-next-line @eslint-react/no-array-index-key
            key={i}
            className={
              flap.flipping ? `${styles.flap} ${styles.flipping}` : styles.flap
            }
          >
            <span
              className={
                isUpper(flap.char)
                  ? `${styles.glyph} ${styles.upper}`
                  : styles.glyph
              }
            >
              {flap.char}
            </span>
          </div>
        ))}
      </div>

      <div className={styles.legend}>
        <span
          className={styles.key}
          style={{ "--swatch": "var(--flap-upper)" } as CSSProperties}
        >
          UPPERCASE
        </span>
        <span
          className={styles.key}
          style={{ "--swatch": "var(--flap-lower)" } as CSSProperties}
        >
          lowercase
        </span>
      </div>
    </section>
  );
}
