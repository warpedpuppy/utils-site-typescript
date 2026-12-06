import "./NavBar.scss";
import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import UtilspaloozaLogo from "../Logo/UtilspaloozaLogo";
function NavBar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setCollapsed(false);
  }, [location.pathname]);

  return (
    <nav className={`site-nav${location.pathname.startsWith("/examples") ? " site-nav--examples" : ""}`}>
      <div className="site-nav__brand">
        <div className="logo-container">
          <UtilspaloozaLogo />
        </div>
        <NavLink to="/" end>utilspalooza</NavLink>
      </div>

      <div
        id="hamburger"
        onClick={() => setCollapsed(!collapsed)}
        className={collapsed ? "collapsed" : ""}
      >
        <span></span>
        <span></span>
        <span></span>
      </div>
      {/* Any link tap closes the menu, even one to the page you're already on
          (that tap doesn't change the path, so the effect above won't fire). */}
      <div
        id="nav-links"
        className={collapsed ? "collapsed" : ""}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setCollapsed(false);
        }}
      >
        <NavLink to="/quickstart">start here</NavLink>
        <NavLink to="/examples">examples</NavLink>
        <NavLink to="/create-json">copy code</NavLink>
        <NavLink to="/api">api</NavLink>
        <NavLink to="/studio">projects</NavLink>
      </div>
    </nav>
  );
}

export default NavBar;
