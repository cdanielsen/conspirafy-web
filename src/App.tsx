import { conspirafy } from "conspirafy";
import { useEffect, useId, useMemo, useState } from "react";

import styles from "./App.module.css";
import { MAX_LENGTH, NARROW, WIDE } from "./boardSizes";
import SplitFlapBoard from "./components/SplitFlapBoard";
import ThemeSwitch from "./components/ThemeSwitch";
import { GitHubIcon, RerollIcon, ShuffleIcon } from "./components/icons";
import { useFlipBoard, type FlipMotion } from "./hooks/useFlipBoard";
import { useMediaQuery } from "./hooks/useMediaQuery";
import { randomClaim } from "./lib/claims";
import { fitText, fits, layoutBoard, roomLeft } from "./lib/layout";
import { recase } from "./lib/recase";

const DEFAULT_TEXT = "The moon landing was filmed in a parking garage";

const ARRIVAL: FlipMotion = { all: true, spread: 20 };
const TYPING: FlipMotion = { all: false, spread: 4 };
const reroll = (): FlipMotion => ({ all: true, spread: 16 });

interface Claim {
  /** What's in the text box */
  text: string;
  /** The same text as it shows on the board */
  cased: string;
}

const fresh = (text: string): Claim => ({ text, cased: conspirafy(text) });

/**
 * A shared link (?q=) carries the casing it was shared with, so it opens on
 * exactly the board the sender saw; otherwise the default claim, rolled.
 */
function initialClaim(): Claim {
  const shared = new URLSearchParams(window.location.search).get("q");
  if (!shared) return fresh(DEFAULT_TEXT);
  const text = shared.slice(0, MAX_LENGTH);
  return { text, cased: text };
}

function shareUrl(cased: string): string {
  const url = new URL(window.location.href);
  url.search = new URLSearchParams({ q: cased }).toString();
  url.hash = "";
  return url.toString();
}

type Feedback = "copied" | "linkCopied" | null;

export default function App() {
  const [claim, setClaim] = useState(initialClaim);
  const [motion, setMotion] = useState(ARRIVAL);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const inputId = useId();

  const narrow = useMediaQuery("(max-width: 600px)");
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const size = narrow ? NARROW : WIDE;

  const { cells, overflow } = useMemo(
    () => layoutBoard(claim.cased, size),
    [claim.cased, size],
  );
  const flaps = useFlipBoard(cells, motion, reduceMotion);
  const left = overflow
    ? 0
    : Math.min(roomLeft(claim.text, size), MAX_LENGTH - claim.text.length);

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

  const edit = (next: string) => {
    let text = next.slice(0, MAX_LENGTH);
    // The board sets the limit. Deletions always go through (turning a phone
    // can leave the board overflowing). Text that doesn't fit is cut to what
    // does, unless the edit was in the middle: cutting then would drop the
    // ending you already had, so the keystroke is refused instead.
    if (!fits(text, size) && text.length >= claim.text.length) {
      const editInMiddle =
        claim.text.length > 0 && text.endsWith(claim.text.slice(-1));
      if (editInMiddle) return;
      text = fitText(text, size);
    }
    setClaim({ text, cased: recase(claim.cased, text) });
    setMotion(TYPING);
    setFeedback(null);
  };

  const rollAgain = (text = claim.text) => {
    setClaim(fresh(text));
    setMotion(reroll());
    setFeedback(null);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(claim.cased);
      setFeedback("copied");
    } catch {
      // Clipboard blocked (e.g. insecure context): nothing to confirm
    }
  };

  const share = async () => {
    const url = shareUrl(claim.cased);
    if (typeof navigator.share === "function") {
      try {
        // The link alone: share targets (iOS Copy, Messages, Slack...) glue
        // text and title onto the URL, and the claim is in the link anyway
        await navigator.share({ url });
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
              Type your claim. tHEn LeT thE BoARd coOK
            </p>
          </div>
          <div className={styles.headerEnd}>
            <ThemeSwitch />
            <p className={styles.install}>npx conspirafy</p>
          </div>
        </header>

        <SplitFlapBoard
          flaps={flaps}
          cols={size.cols}
          label={claim.cased}
          full={left === 0}
        />

        <div className={styles.controls}>
          <div className={styles.field}>
            <div className={styles.fieldHead}>
              <label htmlFor={inputId}>Your claim</label>
              <button
                type="button"
                className={styles.textButton}
                onClick={() => {
                  rollAgain(randomClaim(claim.text));
                }}
              >
                <ShuffleIcon />
                Need a claim?
              </button>
            </div>
            <input
              id={inputId}
              className={styles.input}
              type="text"
              value={claim.text}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="go"
              aria-describedby={`${inputId}-room ${inputId}-hint`}
              onChange={(event) => {
                edit(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  rollAgain();
                }
              }}
            />
            <span
              id={`${inputId}-room`}
              className={
                left <= 10 ? `${styles.room} ${styles.roomLow}` : styles.room
              }
            >
              {left === 0 ? "Board full" : `${left} left`}
            </span>
            <span id={`${inputId}-hint`} className="visually-hidden">
              Press Enter to re-roll
            </span>
          </div>
          <div className={styles.buttons}>
            <button
              type="button"
              className={`${styles.button} ${styles.primary}`}
              onClick={() => {
                rollAgain();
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
          <a
            className={styles.footerLink}
            href="https://github.com/cdanielsen/conspirafy-web"
            aria-label="conspirafy-web on GitHub"
          >
            <GitHubIcon />
          </a>
        </footer>
      </div>
    </main>
  );
}
