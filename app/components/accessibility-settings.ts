/*
  Accessibility settings chosen in the accessibility menu.
  They are saved in the visitor's browser and applied as classes on <html>,
  so the styles live in accessibility-menu.css.
*/

export type AccessibilitySettings = {
  /* 0 = normal, 1 = larger, 2 = largest */
  textSize: 0 | 1 | 2;
  readableFont: boolean;
  highContrast: boolean;
  highlightLinks: boolean;
  lineSpacing: boolean;
  pauseMotion: boolean;
};

export const defaultSettings: AccessibilitySettings = {
  textSize: 0,
  readableFont: false,
  highContrast: false,
  highlightLinks: false,
  lineSpacing: false,
  pauseMotion: false,
};

export const storageKey = "moredip-accessibility-v1";
const changeEvent = "moredip-accessibility-change";

let memorySettings = JSON.stringify(defaultSettings);

export function readSettingsRaw() {
  try {
    return window.localStorage.getItem(storageKey) ?? memorySettings;
  } catch {
    return memorySettings;
  }
}

export function readServerSettingsRaw() {
  return JSON.stringify(defaultSettings);
}

export function parseSettings(raw: string): AccessibilitySettings {
  try {
    const value = JSON.parse(raw) as Partial<AccessibilitySettings>;
    const textSize = value.textSize === 1 || value.textSize === 2 ? value.textSize : 0;
    return {
      textSize,
      readableFont: value.readableFont === true,
      highContrast: value.highContrast === true,
      highlightLinks: value.highlightLinks === true,
      lineSpacing: value.lineSpacing === true,
      pauseMotion: value.pauseMotion === true,
    };
  } catch {
    return defaultSettings;
  }
}

export function writeSettings(settings: AccessibilitySettings) {
  memorySettings = JSON.stringify(settings);
  try {
    window.localStorage.setItem(storageKey, memorySettings);
  } catch {
    // Settings still apply for this visit when storage is blocked.
  }
  applySettings(settings);
  window.dispatchEvent(new Event(changeEvent));
}

export function subscribeToSettings(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/* Class names put on <html> for each setting */
export function classesFor(settings: AccessibilitySettings) {
  return {
    "a11y-text-1": settings.textSize === 1,
    "a11y-text-2": settings.textSize === 2,
    "a11y-readable-font": settings.readableFont,
    "a11y-high-contrast": settings.highContrast,
    "a11y-highlight-links": settings.highlightLinks,
    "a11y-line-spacing": settings.lineSpacing,
    "a11y-pause-motion": settings.pauseMotion,
  };
}

export function applySettings(settings: AccessibilitySettings) {
  const root = document.documentElement;
  for (const [name, on] of Object.entries(classesFor(settings))) {
    root.classList.toggle(name, on);
  }
}

/*
  Runs in <head> before the page paints, so saved settings apply without a
  flash of the default look. Kept in step with classesFor above.
*/
export const applySavedSettingsScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(storageKey)})||"{}"),c=document.documentElement.classList;if(s.textSize===1)c.add("a11y-text-1");if(s.textSize===2)c.add("a11y-text-2");if(s.readableFont===true)c.add("a11y-readable-font");if(s.highContrast===true)c.add("a11y-high-contrast");if(s.highlightLinks===true)c.add("a11y-highlight-links");if(s.lineSpacing===true)c.add("a11y-line-spacing");if(s.pauseMotion===true)c.add("a11y-pause-motion")}catch(e){}`;
