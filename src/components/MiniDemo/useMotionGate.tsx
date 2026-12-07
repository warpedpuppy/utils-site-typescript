import { useEffect, useRef, useState } from "react";
import { allAnimationsPaused, onAllAnimationsPausedChange } from "../../hooks/motionPreference";

/**
 * Shared motion gate for every mini-demo host that auto-sweeps.
 *
 * `playing` starts false when the site-wide "pause all animations" switch is
 * on, so nothing auto-plays; the reader can still press play (user-initiated motion is
 * always allowed) or drive the demo by hand — drags and sliders keep working
 * while the clock is frozen. `playingRef` is for rAF loops: read it per frame
 * instead of re-creating the loop on toggle.
 */
export function useMotionGate() {
  const [playing, setPlaying] = useState(() => !allAnimationsPaused());
  const playingRef = useRef(playing);
  playingRef.current = playing;

  // Follow the site-wide "pause all animations" switch if it flips mid-visit.
  useEffect(() => onAllAnimationsPausedChange((paused) => setPlaying(!paused)), []);

  return { playing, playingRef, setPlaying };
}

/**
 * The pause/play affordance that pairs with {@link useMotionGate}. Always
 * visible: when everything is paused it's the explicit "play" the gate
 * requires; for everyone else it's "freeze the frame so I can study it".
 */
export function MotionToggle({
  playing,
  setPlaying,
}: {
  playing: boolean;
  setPlaying: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="mini-demo__motion"
      aria-pressed={!playing}
      aria-label={playing ? "Pause the demo motion" : "Play the demo motion"}
      onClick={() => setPlaying(!playing)}
    >
      {playing ? "❚❚ pause" : "▶ play"}
    </button>
  );
}
