import { useId, useState } from "react";

import {
  chooseTheme,
  currentThemeChoice,
  THEME_CHOICES,
  type ThemeChoice,
} from "../lib/theme";
import { AutoIcon, MoonIcon, SunIcon } from "./icons";
import styles from "./ThemeSwitch.module.css";

const OPTIONS: Record<
  ThemeChoice,
  { label: string; Icon: () => React.JSX.Element }
> = {
  system: { label: "Auto (match system)", Icon: AutoIcon },
  light: { label: "Light", Icon: SunIcon },
  dark: { label: "Dark", Icon: MoonIcon },
};

/** Auto, Light or Dark: applies at once and is remembered on this device */
export default function ThemeSwitch() {
  const [choice, setChoice] = useState(currentThemeChoice);
  const groupId = useId();

  return (
    <fieldset className={styles.switch}>
      <legend className="visually-hidden">Theme</legend>
      {THEME_CHOICES.map((option) => {
        const { label, Icon } = OPTIONS[option];
        return (
          <label key={option} className={styles.option} title={label}>
            <input
              type="radio"
              name={groupId}
              value={option}
              checked={choice === option}
              onChange={() => {
                chooseTheme(option);
                setChoice(option);
              }}
            />
            <Icon />
            <span className="visually-hidden">{label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}
