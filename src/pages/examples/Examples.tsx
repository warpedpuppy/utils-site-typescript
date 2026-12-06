import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import PrimaryCanvas from "../../components/PrimaryCanvas/PrimaryCanvas";
import ExamplesUtils from "./ExamplesUtils";
import { Nullable } from "../../types/types";
import CreateChecklists from "../../services/CreateChecklists";
import { useNavigate } from "react-router-dom";
import "./Examples.scss";
import { useParams } from "react-router-dom";
import animationManifest, {
  AnimationManifestEntry,
} from "../../animationManifest";

function Examples() {
  const navigate = useNavigate();
  const { exampleName } = useParams();
  const [activeObject, setActiveObject] =
    useState<Nullable<AnimationManifestEntry>>(null);
  const [key, setKey] = useState<string>("");
  const [innerKey, setInnerKey] = useState<string>("");
  const [className, setClassName] = useState<[string, string]>(["", ""]);
  const [open, setOpen] = useState<number>(-1);
  const [filterQuery, setFilterQuery] = useState<string>("");
  // Phones: once the page is scrolled down to the menu, the now-playing
  // strip offers a way back up instead.
  const [scrolledDown, setScrolledDown] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolledDown(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Picking a new animation from the menu brings the stage back into view.
  useEffect(() => {
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" });
  }, [exampleName]);

  const { getKeyAndInnerKeyFromRouteSlug } = ExamplesUtils();
  const { createChecklist } = CreateChecklists();

  useEffect(() => {
    if (!exampleName) {
      navigate("/examples/ball-bounce", { replace: true });
    }
  }, [exampleName, navigate]);

  function clickHandler(str: string, key: string, innerKey: string) {
    // setOpen(10);
    loadCode(key, innerKey);
    navigate(str);
  }

  const loadCode = useCallback(
    (key: string, innerKey: string) => {
      if (!key && !innerKey) return;
      let objectKey = key as keyof object;
      let objectInnerKey = innerKey as keyof object;
      setClassName([objectKey, objectInnerKey]);
    },
    [setClassName]
  );

  let checklist = createChecklist(
    "example-page-checklist",
    clickHandler,
    open,
    setOpen,
    { query: filterQuery, setQuery: setFilterQuery },
    activeObject && (
      <button
        type="button"
        className="now-playing"
        onClick={(e) =>
          scrolledDown
            ? window.scrollTo({ top: 0, behavior: "smooth" })
            : e.currentTarget
                .closest(".example-page-checklist")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      >
        <span className="now-playing__title">▶ {activeObject.title}</span>
        <span className="now-playing__more">
          {scrolledDown ? "back to top ↑" : "more animations ↓"}
        </span>
      </button>
    )
  );

  useEffect(() => {
    if (!className[0]) return;
    const category = className[0] as keyof typeof animationManifest;
    const itemKey = className[1] as string;
    setActiveObject(animationManifest[category]?.[itemKey] ?? null);
  }, [className]);

  useEffect(() => {
    const { returnKey, returnInnerKey } = getKeyAndInnerKeyFromRouteSlug(
      animationManifest,
      exampleName ?? ""
    );
    setKey(returnKey);
    setInnerKey(returnInnerKey);
    if (returnKey) {
      setOpen(Object.keys(animationManifest).indexOf(returnKey));
    }
  }, [exampleName, getKeyAndInnerKeyFromRouteSlug]);

  useEffect(() => {
    if (!key && !innerKey) return;
    let objectKey = key as keyof object;
    let objectInnerKey = innerKey as keyof object;
    setClassName([objectKey, objectInnerKey]);
  }, [key, innerKey]);

  const pageTitle = activeObject
    ? `${activeObject.title} — Canvas Animation Example — Utilspalooza`
    : "Animation Examples — Utilspalooza";
  const pageUrl = activeObject
    ? `https://utilspalooza.com/examples/${activeObject.slug}`
    : "https://utilspalooza.com/examples";

  return (
    <section id="example-page">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content="Browse live canvas animation demos: ball bounce, collision detection, bezier curves, sine waves, easing, and more. Click any formula to see it animate in real time." />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={pageTitle} />
      </Helmet>
      <h1 className="sr-only">
        {activeObject
          ? `${activeObject.title} — live canvas animation example`
          : "Animation examples"}
      </h1>
      {checklist}
      <PrimaryCanvas activeObject={activeObject} />
    </section>
  );
}

export default Examples;
