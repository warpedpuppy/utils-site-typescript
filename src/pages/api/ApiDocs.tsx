import { useMemo } from "react";
import { Helmet } from "react-helmet-async";
import AmbientConceptCanvas from "../../components/AmbientConceptCanvas/AmbientConceptCanvas";
import CopyInstall from "../../components/CopyInstall/CopyInstall";
import LazyMount from "../../components/LazyMount/LazyMount";
import MobileMore from "./MobileMore/MobileMore";
import {
  CORE_LICENSE,
  CORE_VERSION,
  GITHUB_URL,
  NPM_URL,
} from "../../packageMeta";
import { getEntryUsageLead, getEntryPanelSize, MODULE_GUIDES } from "./docsManifest";
import {
  apiEntries,
  comicDisplayTitle,
  getChapterNumber,
  groupByConcept,
} from "./apiModel";
import { Overview } from "./ApiOverview";
import { TABS, useApiDocsNavigation } from "./useApiDocsNavigation";
import IssueView from "./IssueView";
import "./ApiDocs.scss";

// Tile accents rotate through the comic primaries by chapter, like cover
// stripes on a shelf of the same imprint.
const TILE_ACCENTS = ["red", "blue", "yellow"] as const;

function Documentation({
  query,
  setQuery,
  fnTarget,
  onJumpToConcept,
  onFocusFunction,
  onExpandFunction,
}: {
  query: string;
  setQuery: (value: string) => void;
  fnTarget: string | null;
  onJumpToConcept: (conceptId: string) => void;
  onFocusFunction: (name: string) => void;
  onExpandFunction: (name: string) => void;
}) {
  // The Full Reference is a newsstand: chapter covers up top (the rack), then
  // one shelf per chapter holding every export as a small issue-cover tile.
  // Opening a tile — or arriving with ?fn= from a chip, related button, or an
  // external link — takes over the tab with that entry as a full comic issue.
  // A search query hides the rack and filters the shelves' tiles.
  const chapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? apiEntries.filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.module.toLowerCase().includes(q) ||
            e.description.toLowerCase().includes(q),
        )
      : apiEntries;
    return groupByConcept(filtered);
  }, [query]);

  const isFiltering = query.trim() !== "";
  const total = apiEntries.length;
  const shown = chapters.reduce(
    (n, chapter) => n + chapter.moduleGroups.reduce((m, [, list]) => m + list.length, 0),
    0,
  );
  const visibleEntryNames = useMemo(
    () =>
      new Set(
        chapters.flatMap((chapter) =>
          chapter.moduleGroups.flatMap(([, entries]) => entries.map((entry) => entry.name)),
        ),
      ),
    [chapters],
  );

  const issueEntry = fnTarget
    ? apiEntries.find((entry) => entry.name === fnTarget)
    : undefined;

  if (issueEntry) {
    return (
      <section className="api-docs__section">
        <IssueView
          entry={issueEntry}
          onJumpToConcept={onJumpToConcept}
          onFocusFunction={onFocusFunction}
          // Clearing the query clears ?fn= with it — one hop back to the rack
          // even when the issue was reached through a pre-filtered chip click.
          onBackToRack={() => setQuery("")}
        />
      </section>
    );
  }

  return (
    <section className="api-docs__section api-docs__newsstand">
      <div className="api-docs__section-head">
        <h2>Function Reference</h2>
        <MobileMore>
        <p>
          Racked like a newsstand: ten chapters in teaching order, every function its
          own issue. Pick a cover and it opens the whole story — see the math move,
          understand it, take the code. Or type a name below to jump straight there.
        </p>
        </MobileMore>
      </div>

      <div className="api-docs__filter">
        <input
          type="search"
          className="api-docs__search"
          placeholder={`Looking for someone? Filter ${total} functions…`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Filter API functions"
        />
        <p className="api-docs__count">
          Showing {shown} of {total} functions
        </p>
      </div>

      {!isFiltering && (
        <div className="api-docs__rack" aria-label="Chapters">
          {chapters.map((chapter) => (
            <a className="api-docs__cover" href={`#shelf-${chapter.id}`} key={chapter.id}>
              <div className="api-docs__cover-art">
                <LazyMount minHeight={118}>
                  <AmbientConceptCanvas conceptId={chapter.id} />
                </LazyMount>
              </div>
              <div className="api-docs__cover-no">CH.{getChapterNumber(chapter.id)}</div>
              <div className="api-docs__cover-body">
                <div className="api-docs__cover-title">{chapter.title}</div>
                <div className="api-docs__cover-count">
                  {chapter.moduleGroups.reduce((n, [, list]) => n + list.length, 0)} issues
                </div>
              </div>
            </a>
          ))}
        </div>
      )}

      {chapters.map((chapter) => {
        const chapterNo = getChapterNumber(chapter.id);
        const accent = TILE_ACCENTS[(chapterNo - 1) % TILE_ACCENTS.length];
        return (
          <section className="api-docs__shelf" id={`shelf-${chapter.id}`} key={chapter.id}>
            <header className="api-docs__shelf-head">
              <span className="api-docs__shelf-no">CH.{chapterNo}</span>
              <h3>{chapter.title}</h3>
            </header>
            <MobileMore>
            <p className="api-docs__shelf-blurb">{chapter.blurb}</p>
            {chapter.moduleGroups.map(
              ([module]) =>
                MODULE_GUIDES[module] && (
                  <article className="api-docs__guide" key={module}>
                    <div className="api-docs__guide-head">
                      <h4>{MODULE_GUIDES[module]!.title}</h4>
                      <span>start here</span>
                    </div>
                    <p>{MODULE_GUIDES[module]!.whatItIs}</p>
                    <p>{MODULE_GUIDES[module]!.howToStart}</p>
                    <pre className="api-docs__fn-sig">
                      <code>{MODULE_GUIDES[module]!.importSnippet}</code>
                    </pre>
                    <div className="api-docs__guide-pieces">
                      {MODULE_GUIDES[module]!.keyPieceNames
                        .filter((name) => visibleEntryNames.has(name))
                        .map((name) => (
                          <button type="button" key={name} onClick={() => onFocusFunction(name)}>
                            {name}
                          </button>
                        ))}
                    </div>
                  </article>
                ),
            )}
            </MobileMore>
            <div className="api-docs__tile-grid">
              {chapter.moduleGroups.flatMap(([module, entries]) =>
                entries.map((entry) => {
                  // Splash flagships rack face-out: a double-wide featured
                  // cover with the comic title, so the shelf has headliners.
                  const featured = getEntryPanelSize(entry) === "splash";
                  return (
                    <button
                      type="button"
                      key={`${module}.${entry.name}`}
                      className={`api-docs__tile api-docs__tile--${accent}${featured ? " api-docs__tile--featured" : ""}`}
                      onClick={() => onExpandFunction(entry.name)}
                    >
                      <span className="api-docs__tile-strip" aria-hidden="true" />
                      {featured && (
                        <span className="api-docs__tile-flash" aria-hidden="true">
                          ★ feature
                        </span>
                      )}
                      <span className="api-docs__tile-body">
                        {featured && (
                          <span className="api-docs__tile-feature-title">
                            {comicDisplayTitle(entry.name)}
                          </span>
                        )}
                        <span className="api-docs__tile-topline">
                          <code>{entry.name}</code>
                          {entry.kind !== "function" && (
                            <span className="api-docs__tile-kind">{entry.kind}</span>
                          )}
                        </span>
                        <span className="api-docs__tile-lead">{getEntryUsageLead(entry)}</span>
                      </span>
                    </button>
                  );
                }),
              )}
            </div>
            {/* The narrator's page-turn to the next shelf. Hidden while
                filtering: a partial shelf's "next chapter" may not be shown. */}
            {!isFiltering && chapter.handoff && (
              <MobileMore>
                <p className="api-docs__handoff api-docs__handoff--shelf">{chapter.handoff}</p>
              </MobileMore>
            )}
          </section>
        );
      })}

      {shown === 0 && (
        <p className="api-docs__empty">
          Nobody by the name “{query}” on this rack — check the spelling.
        </p>
      )}
    </section>
  );
}

function ApiDocs() {
  const {
    tab,
    query,
    fnTarget,
    pickFunction,
    focusFunction,
    expandFunction,
    setTab,
    setDocumentationQuery,
    jumpToConcept,
  } = useApiDocsNavigation();

  return (
    <main className="api-docs">
      <Helmet>
        <title>API Docs — Utilspalooza</title>
        <meta
          name="description"
          content="Reference the Utilspalooza core math helpers, legacy imports, and easy canvas effects API."
        />
        <link rel="canonical" href="https://utilspalooza.com/api" />
        <meta property="og:url" content="https://utilspalooza.com/api" />
        <meta property="og:title" content="API Docs — Utilspalooza" />
      </Helmet>

      <section className="api-docs__intro">
        <p className="api-docs__eyebrow">the library behind the lessons</p>
        <h1>See the math that makes things move.</h1>
        <MobileMore label="about this library">
        <p>
          Every animation on this site comes apart into small, nameable pieces of
          math — a lerp, an easing curve, a vector reflection. This is that toolbox:
          pure functions in <code>@utilspalooza/core</code>, published on npm. (A
          companion effects package that composes these primitives into finished
          canvas effects is in the works.) Read it to understand the idea, then
          take the code.
        </p>
        <CopyInstall />
        <p className="api-docs__badges">
          <a
            className="api-docs__badge"
            href={NPM_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            v{CORE_VERSION} on npm ↗
          </a>
          <span className="api-docs__badge">{CORE_LICENSE} license</span>
          <a
            className="api-docs__badge"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            source on GitHub ↗
          </a>
        </p>
        </MobileMore>
      </section>

      <nav className="api-docs__tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            className={`api-docs__tab${tab === t.id ? " is-active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === "overview" ? (
        <Overview onPick={pickFunction} />
      ) : (
        <Documentation
          query={query}
          setQuery={setDocumentationQuery}
          fnTarget={fnTarget}
          onJumpToConcept={jumpToConcept}
          onFocusFunction={focusFunction}
          onExpandFunction={expandFunction}
        />
      )}
    </main>
  );
}

export default ApiDocs;
