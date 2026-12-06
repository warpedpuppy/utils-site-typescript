import { ReactNode, useState } from "react";
import "./MobileMore.scss";

// Phones only: hides its children behind a small "more ▾" toggle.
// On wider screens the wrapper is `display: contents` and the toggle is
// hidden, so desktop layout is exactly as if this component weren't there.
function MobileMore({ children, label = "more" }: { children: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`mobile-more${open ? " is-open" : ""}`}>
      <div className="mobile-more__body">{children}</div>
      <button
        type="button"
        className="mobile-more__toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "less ▴" : `${label} ▾`}
      </button>
    </div>
  );
}

export default MobileMore;
