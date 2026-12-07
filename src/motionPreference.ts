import { useEffect, useState } from "react";

/**
 * Single site-wide source of truth for "should animations auto-play?".
 *
 * Policy: every animation auto-plays, regardless of the OS "reduce motion"
 * setting. A visitor who wants stillness flips the site's own
 * "pause all animations" switch (on the home page). It is remembered on the
 * device in localStorage. While it's on, animations render one still frame
 * and wait for an explicit play; user-initiated motion (pressing play,
 * dragging a demo, scrubbing a slider) is always allowed.
 */

const STORAGE_KEY = "utilspalooza:pauseAllAnimations";
const CHANGE_EVENT = "utilspalooza:pause-all-change";

/** Read the current preference. Safe anywhere, including node tests (false). */
export function allAnimationsPaused(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage?.getItem(STORAGE_KEY) === "1";
  } catch {
    return false; // storage blocked (private mode etc.) → default: play
  }
}

/** Flip the site-wide switch and tell every listener on this page. */
export function setAllAnimationsPaused(paused: boolean) {
  try {
    if (paused) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked: the change still applies to this page via the event
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: paused }));
}

/** Subscribe to changes (this tab via the custom event, other tabs via storage). */
export function onAllAnimationsPausedChange(fn: (paused: boolean) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onCustom = (e: Event) => fn((e as CustomEvent<boolean>).detail);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) fn(e.newValue === "1");
  };
  window.addEventListener(CHANGE_EVENT, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

/** React hook: live view of the preference. */
export function useAllAnimationsPaused(): boolean {
  const [paused, setPaused] = useState(allAnimationsPaused);
  useEffect(() => onAllAnimationsPausedChange(setPaused), []);
  return paused;
}
