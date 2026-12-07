import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AmbientConceptCanvas from "../../components/AmbientConceptCanvas/AmbientConceptCanvas";
import LazyMount from "../../components/LazyMount/LazyMount";
import { getExamplesForExport } from "../../registry/exampleCoreLinks";
import {
  getEntryIntro,
  getEntryTabs,
  getEntryUsageLead,
  getEntryPanelSize,
  getEntryVisual,
  getModuleDocMode,
  MODULE_GUIDES,
  ModuleDocMode,
} from "./docsManifest";
import {
  ApiEntry,
  cleanDoc,
  comicDisplayTitle,
  getChapterForModule,
  getConceptForModule,
  getTeachingIndex,
  renderImportLine,
  teachingOrderEntries,
} from "./apiModel";
import { EntryVisual } from "./docsVisuals";

function renderEntryMeta(entry: ApiEntry, mode: ModuleDocMode) {
  const guide = MODULE_GUIDES[entry.module];
  return (
    <div className="api-docs__entry-meta">
      {/* "function" is the default case for ~87% of exports — flagging it on
          every issue is taxonomy noise. Only const/type are worth calling out. */}
      {entry.kind !== "function" && (
        <span className={`api-docs__kind api-docs__kind--${entry.kind}`}>{entry.kind}</span>
      )}
      {mode === "guide" && guide && <span className="api-docs__role">{guide.badgeLabel}</span>}
    </div>
  );
}

// The rich-altitude handoff: every documented function that some /examples
// animation teaches gets a live back-link to it, straight from the intro tab.
// Registry-driven (getExamplesForExport), so it covers functions that also have
// a docs mini-demo — the visual tab's own "example" callout only fires for
// functions with NO docs cut, so this is the complete cross-link, not a dupe.
function EntryExampleLinks({ entry }: { entry: ApiEntry }) {
  const examples = getExamplesForExport(entry.name);
  if (examples.length === 0) return null;
  return (
    <section className="api-docs__example-callout api-docs__example-callout--intro">
      <p>{examples.length === 1 ? "See it move in a full example:" : "See it move in full examples:"}</p>
      <div className="api-docs__example-links">
        {examples.map((example) => (
          <Link
            key={example.slug}
            to={`/examples/${example.slug}`}
            state={{ fromApi: true, fnName: entry.name }}
          >
            {example.title}
          </Link>
        ))}
      </div>
    </section>
  );
}

function EntryExplainPanel({
  entry,
  onFocusFunction,
}: {
  entry: ApiEntry;
  onFocusFunction: (name: string) => void;
}) {
  const intro = getEntryIntro(entry);
  return (
    <div className="api-docs__entry-panel">
      <div className="api-docs__teaching-grid">
        <section className="api-docs__teaching-block">
          <h3>In Plain English</h3>
          <p>{intro.whatItIs}</p>
        </section>
        <section className="api-docs__teaching-block">
          <h3>When You'd Use It</h3>
          <p>{intro.howToUse}</p>
        </section>
      </div>

      {intro.related.length > 0 && (
        <section className="api-docs__related">
          <h3>You Might Also Want</h3>
          <div className="api-docs__related-list">
            {intro.related.map((related) => (
              <button
                type="button"
                key={`${entry.name}-${related.name}`}
                className="api-docs__related-item"
                onClick={() => onFocusFunction(related.name)}
              >
                <code>{related.name}</code>
                <span>{related.reason}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function EntryVisualPanel({ entry }: { entry: ApiEntry }) {
  // No usage-lead line here: on the issue view the lead is the masthead
  // subtitle, directly above this panel — printing it twice reads as a stutter.
  return (
    <div className="api-docs__entry-panel">
      {/* Demos mount only near the viewport. minHeight approximates the block's
          real height (canvas demo vs. small example callout) so scroll stays stable. */}
      <LazyMount minHeight={getEntryVisual(entry.name).kind === "mini-demo" ? 360 : 90}>
        <EntryVisual entry={entry} />
      </LazyMount>
      <EntryExampleLinks entry={entry} />
    </div>
  );
}

function EntryReferencePanel({ entry }: { entry: ApiEntry }) {
  return (
    <div className="api-docs__entry-panel">
      <pre className="api-docs__fn-sig">
        <code>{renderImportLine(entry)}</code>
      </pre>
      <pre className="api-docs__fn-sig">
        <code>{`${entry.name}${entry.kind === "type" ? "" : `: ${entry.signature}`}`}</code>
      </pre>
      {entry.description && <p>{cleanDoc(entry.description)}</p>}
      {entry.params.length > 0 && (
        <dl className="api-docs__params">
          {entry.params.map((param) => (
            <div key={param.name}>
              <dt>{param.name}</dt>
              <dd>{cleanDoc(param.text)}</dd>
            </div>
          ))}
        </dl>
      )}
      {entry.returns && (
        <p className="api-docs__returns">
          <span>returns</span> {cleanDoc(entry.returns)}
        </p>
      )}
      {entry.example && (
        <pre className="api-docs__fn-example">
          <code>{entry.example}</code>
        </pre>
      )}
    </div>
  );
}

function EntryTabs({
  entry,
  onFocusFunction,
}: {
  entry: ApiEntry;
  onFocusFunction: (name: string) => void;
}) {
  const tabs = getEntryTabs(entry);
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? "intro");
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const panelId = `${entry.name}-${activeTab.id}-panel`;

  return (
    <>
      <nav className="api-docs__entry-tabs" aria-label={`${entry.name} sections`} role="tablist">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <button
              key={`${entry.name}-${tab.id}`}
              id={`${entry.name}-${tab.id}-tab`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${entry.name}-${tab.id}-panel`}
              className={isActive ? "api-docs__entry-tab active" : "api-docs__entry-tab"}
              onClick={() => setActiveTabId(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${entry.name}-${activeTab.id}-tab`}
        className="api-docs__entry-tabpanel"
      >
        {activeTab.panel === "intro" && (
          <EntryExplainPanel entry={entry} onFocusFunction={onFocusFunction} />
        )}
        {activeTab.panel === "visual" && <EntryVisualPanel entry={entry} />}
        {activeTab.panel === "reference" && <EntryReferencePanel entry={entry} />}
      </div>
    </>
  );
}

// A single export presented as a full comic issue: animated masthead in its
// chapter's colorway, comic-lettered title, the usage lead as the cover
// subtitle, then the unchanged three-tab anatomy (See It Move / Explain It /
// Code & Details). This is the ?fn= takeover view — the newsstand's tiles,
// Overview chips, related buttons, and external deep links all land here.
export default function IssueView({
  entry,
  onJumpToConcept,
  onFocusFunction,
  onBackToRack,
}: {
  entry: ApiEntry;
  onJumpToConcept: (conceptId: string) => void;
  onFocusFunction: (name: string) => void;
  onBackToRack: () => void;
}) {
  const concept = getConceptForModule(entry.module);
  const issueIndex = getTeachingIndex(entry.name);
  const isLast = issueIndex === teachingOrderEntries.length - 1;
  const next = teachingOrderEntries[(issueIndex + 1) % teachingOrderEntries.length];
  // The graphic-novel page-turn: when the next issue opens a new chapter, the
  // footer carries the outgoing chapter's narrator hand-off as the bridge.
  const chapter = getChapterForModule(entry.module);
  const nextChapter = getChapterForModule(next.module);
  const turnsChapter = !isLast && chapter && nextChapter && chapter.id !== nextChapter.id;
  // Phase 4 pacing: splash issues open like a double-page spread, compact ones
  // like a one-pager. All three sizes keep the full three-tab anatomy.
  const panelSize = getEntryPanelSize(entry);

  // Turning to another issue (tile, related button, NEXT ISSUE) presents it
  // from the top like a page turn, and hands focus to the article so keyboard
  // readers aren't stranded on an unmounted control.
  useEffect(() => {
    const article = document.getElementById(entry.name);
    article?.scrollIntoView({ block: "start" });
    article?.focus({ preventScroll: true });
  }, [entry.name]);

  return (
    <article
      className={`api-docs__issue api-docs__issue--${panelSize}`}
      id={entry.name}
      tabIndex={-1}
    >
      <header className="api-docs__issue-masthead">
        <div className="api-docs__issue-art" aria-hidden="true">
          {concept && <AmbientConceptCanvas conceptId={concept.id} />}
        </div>
        <div className="api-docs__issue-masthead-inner">
          <div className="api-docs__issue-topline">
            <button type="button" className="api-docs__issue-back" onClick={onBackToRack}>
              ← Back to the rack
            </button>
            <span className="api-docs__issue-badge">
              <span>issue</span>
              <strong>№{issueIndex + 1}</strong>
              <span>of {teachingOrderEntries.length}</span>
            </span>
          </div>
          <h3 className="api-docs__issue-title">{comicDisplayTitle(entry.name)}</h3>
          <div className="api-docs__issue-meta">
            <code className="api-docs__fn-name">{entry.name}</code>
            {renderEntryMeta(entry, getModuleDocMode(entry.module))}
          </div>
          <p className="api-docs__issue-subtitle">{getEntryUsageLead(entry)}</p>
        </div>
      </header>
      {concept && (
        <div className="api-docs__crumbs">
          <button type="button" onClick={() => onJumpToConcept(concept.id)}>
            Overview
          </button>
          <span>/</span>
          <button type="button" onClick={() => onJumpToConcept(concept.id)}>
            {concept.title}
          </button>
        </div>
      )}
      <EntryTabs entry={entry} onFocusFunction={onFocusFunction} />
      <footer className="api-docs__next-issue">
        {turnsChapter && chapter.handoff && (
          <p className="api-docs__handoff">{chapter.handoff}</p>
        )}
        <button type="button" onClick={() => onFocusFunction(next.name)}>
          <span>
            {isLast
              ? "That's the whole run — start over…"
              : turnsChapter
                ? `New chapter — ${nextChapter.title}…`
                : "Next issue…"}
          </span>
          <strong>{comicDisplayTitle(next.name)}!</strong>
          <em>{getEntryUsageLead(next)}</em>
        </button>
      </footer>
    </article>
  );
}
