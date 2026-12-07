import { conspirafy } from "conspirafy";
import { useEffect, useMemo, useState } from "react";

import styles from "./App.module.css";
import SplitFlapBoard from "./components/SplitFlapBoard";
import { RerollIcon } from "./components/icons";
import { useFlipBoard, type FlipMotion } from "./hooks/useFlipBoard";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { layoutBoard } from "./lib/layout";
import { recase } from "./lib/recase";

/** Same number of flaps either way: 22 × 4 wide, 11 × 8 on a phone */
export const MAX_LENGTH = 88;
const WIDE = { cols: 22, rows: 4 };
const NARROW = { cols: 11, rows: 8 };

const DEFAULT_TEXT = "The moon landing was filmed in a parking garage";

const ARRIVAL: FlipMotion = { all: true, spread: 20 };
const TYPING: FlipMotion = { all: false, spread: 4 };
const reroll = (): FlipMotion => ({ all: true, spread: 16 });

/** Text shared in the link (?q=), else the default */
function initialText(): string {
  const shared = new URLSearchParams(window.location.search).get("q");
  return shared ? shared.slice(0, MAX_LENGTH) : DEFAULT_TEXT;
}

function shareUrl(text: string): string {
  const url = new URL(window.location.href);
  url.search = new URLSearchParams({ q: text }).toString();
  url.hash = "";
  return url.toString();
}

type Feedback = "copied" | "linkCopied" | null;

export default function App() {
  const [text, setText] = useState(initialText);
  const [cased, setCased] = useState(() => conspirafy(text));
  const [motion, setMotion] = useState(ARRIVAL);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const narrow = useMediaQuery("(max-width: 600px)");
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const size = narrow ? NARROW : WIDE;

  const { cells, overflow } = useMemo(
    () => layoutBoard(cased, size),
    [cased, size],
  );
  const flaps = useFlipBoard(cells, motion, reduceMotion);

  // "Copied" goes back to "Copy" after a moment
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => {
      setFeedback(null);
    }, 2000);
    return () => {
      clearTimeout(timer);
    };
  }, [feedback]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cased);
      setFeedback("copied");
    } catch {
      // Clipboard blocked (e.g. insecure context): nothing to confirm
    }
  };

  const share = async () => {
    const url = shareUrl(text);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "cOnSpIrAfY", text: cased, url });
      } catch {
        // Dismissed the share sheet
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("linkCopied");
    } catch {
      // Clipboard blocked: nothing to confirm
    }
  };

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <header className={styles.header}>
          <div className={styles.titles}>
            <h1 className={styles.title}>cOnSpIrAfY</h1>
            <p className={styles.tagline}>
              Type a claim. The board decides how credible it looks.
            </p>
          </div>
          <p className={styles.install}>npm i conspirafy</p>
        </header>

        <SplitFlapBoard
          flaps={flaps}
          cols={size.cols}
          label={cased}
          count={text.length}
          capacity={MAX_LENGTH}
          overflow={overflow}
        />

        <div className={styles.controls}>
          <label className={styles.field}>
            Your claim
            <input
              className={styles.input}
              type="text"
              value={text}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => {
                const next = event.target.value;
                setText(next);
                setCased(recase(cased, next));
                setMotion(TYPING);
                setFeedback(null);
              }}
            />
          </label>
          <div className={styles.buttons}>
            <button
              type="button"
              className={`${styles.button} ${styles.primary}`}
              onClick={() => {
                setCased(conspirafy(text));
                setMotion(reroll());
                setFeedback(null);
              }}
            >
              <RerollIcon />
              Re-roll
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={() => void copy()}
            >
              {feedback === "copied" ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={() => void share()}
            >
              {feedback === "linkCopied" ? "Link copied" : "Share link"}
            </button>
          </div>
        </div>

        <footer className={styles.footer}>
          <span>
            Every letter flips a coin: heads uppercase, tails lowercase.
          </span>
          <a href="https://www.npmjs.com/package/conspirafy">
            conspirafy on npm
          </a>
        </footer>
      </div>
    </main>
  );
}
