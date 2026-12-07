import { useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import "./Home.scss";
import MoveObjectToDestinationPoint from "./home-animation/HomeAnimation";
import CopyInstall from "../../components/CopyInstall/CopyInstall";
import {
  setAllAnimationsPaused,
  useAllAnimationsPaused,
} from "../../hooks/motionPreference";

function Home() {
  const allPaused = useAllAnimationsPaused();
  const instanceRef = useRef<MoveObjectToDestinationPoint | null>(null);

  useEffect(() => {
    let instance = new MoveObjectToDestinationPoint(
      "home-page--canvas-container"
    );
    instanceRef.current = instance;
    instance.init();
    return () => {
      instanceRef.current = null;
      instance.stop();
    };
  }, []);

  // The site-wide switch also freezes/unfreezes the animation behind it, live.
  useEffect(() => {
    const instance = instanceRef.current;
    if (!instance) return;
    if (allPaused) instance.pauseMotion();
    else instance.resumeMotion();
  }, [allPaused]);
  return (
    <section id="home-page">
      <Helmet>
        <title>Utilspalooza — Canvas Animation Formulas &amp; Live Demos</title>
        <meta name="description" content="A living reference of canvas animation formulas — collision detection, trig, easing, bezier curves, and more — with live interactive demos and one-click TypeScript/JavaScript export." />
        <link rel="canonical" href="https://utilspalooza.com/" />
        <meta property="og:url" content="https://utilspalooza.com/" />
        <meta property="og:title" content="Utilspalooza — Canvas Animation Formulas &amp; Live Demos" />
      </Helmet>
      <div id="home-page--text-container">
        <div id="home-page--text-container_inner">
          <h1>utilspalooza</h1>
          <p>Canvas animation math you can see, understand, and copy into your own project.</p>
          <CopyInstall />
          <div className="home-actions">
            <a href="/examples">Browse examples</a>
            <a className="home-secondary-link" href="/api">View API</a>
          </div>
          <button
            type="button"
            className="home-pause-all"
            aria-pressed={allPaused}
            onClick={() => setAllAnimationsPaused(!allPaused)}
          >
            {allPaused ? "▶ play all animations" : "❚❚ pause all animations"}
          </button>
        </div>
      </div>
      <div id="home-page--canvas-container"></div>
    </section>
  );
}

export default Home;
