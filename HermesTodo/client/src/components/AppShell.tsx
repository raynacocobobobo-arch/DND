import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";

import { useAuth } from "../auth/AuthProvider";
import { isCloudMode } from "../cloud/config";
import { FleurDeLis, HeraldicDivider } from "./HeraldicArt";
import { HeraldicIcon } from "./HeraldicIcon";
import { MedievalCrest } from "./MedievalCrest";
import { AILogo } from "./AILogo";

const links = [
  { to: "/today", label: "今日", end: true, glyph: "compass" },
  { to: "/", label: "场景", end: true, glyph: "fleur" },
  { to: "/inbox", label: "待办清单", end: true, glyph: "inbox" },
  { to: "/calendar", label: "日历", end: true, glyph: "calendar" },
  { to: "/ai", label: "AI", end: false, glyph: "ai" }
] satisfies Array<{ to: string; label: string; end: boolean; glyph: string }>;

export function AppShell() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const cloudMode = isCloudMode();
  // Route changes must not inherit a previous screen's scroll offset, which
  // can place the next screen's controls behind fixed iPhone navigation bars.
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname]);
  return (
    <div className="app-shell" style={{
      "--art-skyline": `url("${import.meta.env.BASE_URL}art/gothic-architecture.avif")`,
      "--art-figure": `url("${import.meta.env.BASE_URL}art/standard-bearer-foreground.webp")`
    } as React.CSSProperties}>
      {import.meta.env.VITE_STATIC_PREVIEW === "true" ? (
        <aside className="preview-banner" role="status">
          <FleurDeLis size={14}/> {cloudMode ? "云端同步 · 登录状态自动保持" : "演示模式 · 任务仅保存在本浏览器"}
        </aside>
      ) : null}
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <aside className="hermes-sidebar">
        <Link to="/" className="hermes-brand" aria-label="HermesTodo · 返回场景首页">
          <FleurDeLis className="brand-fleur" size={38}/>
          <span className="brand-name"><span>HERMES</span><span>TODO</span></span>
          <span className="brand-subtitle">THE DAILY CHRONICLE</span>
        </Link>
        <HeraldicDivider className="sidebar-divider"/>
        <span className="sidebar-nav-caption">目录 / INDEX</span>
        <nav className="main-navigation floating-tab-bar" aria-label="主导航">
          {links.map((link) => {
            const active = link.to === "/"
              ? pathname === "/" || pathname === "/contexts" || pathname.startsWith("/contexts/") || pathname.startsWith("/lists/")
              : pathname === link.to || (link.to === "/inbox" && pathname.startsWith("/inbox/"));
            return (
              <Link key={link.to} to={link.to}
                aria-current={active ? "page" : undefined}
                className={`nav-link${active ? " nav-link-active" : ""}`}>
                {link.glyph === "ai" ? <AILogo size={20}/> : <MedievalCrest name={link.glyph} size={29}/>}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-art" aria-hidden="true"><span className="sidebar-art-sigil">FORTITUDO</span></div>
        <div className="sidebar-motto"><HeraldicDivider/><p>每一个微小行动，都值得被记下。</p><span>逐项完成 · 清晰前行</span></div>
      </aside>
      <div className="hermes-main-frame">
        <div className="mobile-brand"><FleurDeLis size={22}/><span>HermesTodo</span></div>
        <main className="app-content" id="main-content" tabIndex={-1}>
          <div className="app-utility-row">
            <span className="app-edition"><span className="edition-dot"/> MANUSCRIPT EDITION <span className="edition-separator">/</span> 一册属于你的行动手稿</span>
            {!cloudMode ? (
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
