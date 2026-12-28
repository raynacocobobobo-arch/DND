import { InkGlyph, type InkGlyphName } from "./InkGlyph";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useLayoutEffect, useRef } from "react";

import { useAuth } from "../auth/AuthProvider";
import { isCloudMode } from "../cloud/config";

import { HeraldicIcon } from "./HeraldicIcon";

const links = [
  { to: "/today", label: "今日", glyph: "camp" as InkGlyphName },
  { to: "/", label: "场景", glyph: "gate" as InkGlyphName },
  { to: "/inbox", label: "待办", glyph: "scroll" as InkGlyphName },
  { to: "/calendar", label: "日历", glyph: "hourglass" as InkGlyphName }
];

export function AppShell() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const cloudMode = isCloudMode();
  // Route changes must not inherit a previous screen's scroll offset, which
  // can place the next screen's controls behind fixed iPhone navigation bars.
  const content = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (content.current) content.current.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return (
    <div className="app-shell" style={{
      "--art-skyline": `url("${import.meta.env.BASE_URL}art/ink-stairway.webp")`,
      "--art-wide": `url("${import.meta.env.BASE_URL}art/ink-camp.webp")`,
      "--art-figure": `url("${import.meta.env.BASE_URL}art/ink-cavern.webp")`
    } as React.CSSProperties}>
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <aside className="hermes-sidebar">
        <Link to="/" className="hermes-brand" aria-label="HermesTodo · 返回场景首页">
          <InkGlyph name="compass" className="brand-fleur" size={35}/>
          <span className="brand-name"><span>HERMES</span><span>TODO</span></span>
          
        </Link>
        
        
        <nav className="main-navigation floating-tab-bar" aria-label="主导航">
          {links.map((link) => {
            const active = link.to === "/"
              ? pathname === "/" || pathname === "/contexts" || pathname.startsWith("/contexts/") || pathname.startsWith("/lists/")
              : pathname === link.to || (link.to === "/inbox" && pathname.startsWith("/inbox/"));
            return (
              <Link aria-label={link.to==="/inbox"?"待办清单":link.label} key={link.to} to={link.to}
                aria-current={active ? "page" : undefined}
                className={`nav-link${active ? " nav-link-active" : ""}`}>
                <InkGlyph name={link.glyph} size={30}/>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        
        
      </aside>
      <div className="hermes-main-frame">
        <div className="mobile-brand"><InkGlyph name="compass" size={25}/><span>HermesTodo</span></div>
        <main ref={content} className="app-content" id="main-content" tabIndex={-1}>
          <div className="app-utility-row">
            
            {!cloudMode && import.meta.env.VITE_STATIC_PREVIEW !== "true" ? (
              <button type="button" className="logout-button" aria-label="退出登录" title="退出登录"
                onClick={() => void logout()}><HeraldicIcon name="logout" size={19}/></button>
            ) : null}
          </div>
          <Outlet/>
        </main>
      </div>
    </div>
  );
}

