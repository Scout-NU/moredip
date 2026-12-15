"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import "./accessibility-menu.css";
import {
  defaultSettings,
  parseSettings,
  readServerSettingsRaw,
  readSettingsRaw,
  subscribeToSettings,
  writeSettings,
  type AccessibilitySettings,
} from "./accessibility-settings";

export function useAccessibilitySettings() {
  const raw = useSyncExternalStore(subscribeToSettings, readSettingsRaw, readServerSettingsRaw);
  return parseSettings(raw);
}

/* True when the visitor asked to pause moving content */
export function usePauseMotion() {
  return useAccessibilitySettings().pauseMotion;
}

const textSizeLabels = ["Normal", "Larger", "Largest"] as const;

type ToggleKey = Exclude<keyof AccessibilitySettings, "textSize">;

const toggles: { key: ToggleKey; label: string; icon: ReactNode }[] = [
  {
    key: "readableFont",
    label: "Readable font",
    icon: <text x="12" y="17" textAnchor="middle" fontSize="15" fontFamily="Arial, sans-serif" fill="currentColor" stroke="none">Aa</text>,
  },
  {
    key: "highContrast",
    label: "High contrast",
    icon: <><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></>,
  },
  {
    key: "highlightLinks",
    label: "Highlight links",
    icon: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  },
  {
    key: "lineSpacing",
    label: "Line spacing",
    icon: <><path d="M10 6h10M10 12h10M10 18h10" /><path d="m4 8 2-3 2 3M4 16l2 3 2-3M6 5v14" /></>,
  },
  {
    key: "pauseMotion",
    label: "Pause animations",
    icon: <><circle cx="12" cy="12" r="8" /><path d="M10 9v6M14 9v6" /></>,
  },
];

export default function AccessibilityMenu() {
  const settings = useAccessibilitySettings();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const panelId = useId();

  const update = (change: Partial<AccessibilitySettings>) => writeSettings({ ...settings, ...change });
  const anyOn = JSON.stringify(settings) !== JSON.stringify(defaultSettings);

  /* Close on Escape or a click outside the panel */
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div className="a11y-menu">
      {open && (
        <div ref={panelRef} id={panelId} className="a11y-panel" role="dialog" aria-modal="false" aria-labelledby={titleId}>
          <div className="a11y-panel-header">
            <h2 id={titleId}>Accessibility</h2>
            <button type="button" className="a11y-close" aria-label="Close accessibility menu" onClick={() => { setOpen(false); buttonRef.current?.focus(); }}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
          </div>

          <div className="a11y-text-size" role="group" aria-label="Text size">
            <span className="a11y-text-size-label">
              Text size <strong>{textSizeLabels[settings.textSize]}</strong>
            </span>
            <div className="a11y-text-size-buttons">
              <button
                type="button"
                aria-label="Smaller text"
                disabled={settings.textSize === 0}
                onClick={() => update({ textSize: (settings.textSize - 1) as AccessibilitySettings["textSize"] })}
              >
                A−
              </button>
              <button
                type="button"
                aria-label="Bigger text"
                disabled={settings.textSize === 2}
                onClick={() => update({ textSize: (settings.textSize + 1) as AccessibilitySettings["textSize"] })}
              >
                A+
              </button>
            </div>
          </div>

          <div className="a11y-toggles">
            {toggles.map(({ key, label, icon }) => (
              <button
                key={key}
                type="button"
                className="a11y-toggle"
                aria-pressed={settings[key]}
                onClick={() => update({ [key]: !settings[key] })}
              >
                <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {icon}
                </svg>
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button type="button" className="a11y-reset" disabled={!anyOn} onClick={() => writeSettings(defaultSettings)}>
            Reset all settings
          </button>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        className="a11y-launcher"
        aria-label="Accessibility options"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="4.5" r="1.8" fill="currentColor" stroke="none" />
          <path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1" />
          <path d="M12 9.5v5M12 14.5 9 21M12 14.5l3 6.5" />
        </svg>
      </button>
    </div>
  );
}
