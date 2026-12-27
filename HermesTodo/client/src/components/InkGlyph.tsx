import type { ReactNode } from "react";

/** Original, monochrome illustrated glyphs. No asset dependencies; the same
 * silhouettes reverse cleanly on the black navigation and paper cards. */
export type InkGlyphName = "camp"|"gate"|"stairs"|"hourglass"|"compass"|"mountain"|"tree"|"book"|"swords"|"crown"|"scroll"|"inbox"|"add"|"edit"|"copy"|"delete"|"import"|"reset"|"send"|"drag"|"more"|"arrow"|"key";
const glyphs: Record<InkGlyphName,ReactNode> = {
  camp:<>
    <path d="M8 51 29 45 53 53 48 56 29 51 12 56Z" fill="currentColor" stroke="none"/>
    <path d="M19 47C12 39 17 32 22 27c-1 7 3 7 4 3 2-9 2-14 8-22 0 10 5 14 8 20 2-4 1-7 1-9 6 8 11 18 3 27-4 5-20 6-27 1Z" fill="currentColor"/>
    <path d="M30 44c-5-5-2-10 2-15 0 5 3 4 4 8 2 4 0 8-3 9" stroke="var(--glyph-paper,#fff)" strokeWidth="1.2"/>
    <path d="M14 20v5m-2.5-2.5h5M48 8v6m-3-3h6M10 37h3m42-1h3" strokeWidth="1.2"/>
  </>,
  gate:<>
    <path d="M8 54V26L14 18 18 21 28 10 34 13 44 7 51 17 56 24V54H42V34c0-8-5-13-10-17-5 4-11 9-11 17v20Z" fill="currentColor"/>
    <path d="M13 30l7-5m-7 14 6-5m-5 14 5-3m26-27 7 10m-5 8 5 4m-6 5 6 3" stroke="var(--glyph-paper,#fff)" strokeWidth="1.2"/>
    <path d="M25 54h14M32 30v3m-2-1.5h4M31 41h2M6 56h52" strokeWidth="1.3"/>
  </>,
  stairs:<>
    <path d="M5 53h12V43h11V33h11V23h11V13h8v44H5Z" fill="currentColor" stroke="none"/>
    <path d="M18 54V46h12V36h12V26h11" stroke="var(--glyph-paper,#fff)" strokeWidth="1.2"/>
    <path d="M13 19v25M13 19l17-8-4 8 5 6-18 3" fill="currentColor"/>
    <path d="M37 8h3m-1.5-1.5v3M8 10h3" strokeWidth="1.1"/>
  </>,
  hourglass:<>
    <path d="M15 9h34l-3 5H18ZM15 55h34l-3-5H18Z" fill="currentColor"/>
    <path d="M21 14v8c0 7 11 10 11 10s11-3 11-10v-8M21 50v-8c0-6 11-10 11-10s11 4 11 10v8" strokeWidth="2.4"/>
    <path d="m24 23 8 7 8-7ZM24 47l8-9 8 9Z" fill="currentColor" stroke="none"/>
    <path d="M9 30v5m-2.5-2.5h5M54 22v5m-2.5-2.5h5M32 35v1" strokeWidth="1.2"/>
  </>,
  compass:<>
    <path d="M32 5 37 17 32 14 27 17ZM32 59l-5-12 5 3 5-3ZM5 32l12-5-3 5 3 5ZM59 32l-12 5 3-5-3-5Z" fill="currentColor" stroke="none"/>
    <circle cx="32" cy="32" r="19" strokeWidth="1.7"/>
    <path d="m43 20-6 17-17 6 6-17Z" fill="currentColor"/><path d="m43 20-11 12-12 11" stroke="var(--glyph-paper,#fff)" strokeWidth="1.1"/>
    <path d="M18 18l3 3m25 25-3-3m0-22 3-3M18 46l3-3" strokeWidth="1"/>
  </>,
  mountain:<>
    <path d="M4 53 18 30 24 35 35 10 59 53Z" fill="currentColor"/>
    <path d="m35 10 6 23-6-4-3 10-7-3M18 31l4 14-6-3-3 8M40 39l6 6m-2-9 7 13" stroke="var(--glyph-paper,#fff)" strokeWidth="1.35"/>
    <path d="M7 56h50M9 20h8M49 13h7" strokeWidth="1.2"/>
  </>,
  tree:<>
    <path d="M29 53V30l-7 8-3-3 7-13-13 9-4-4L22 14l10-9 12 11 10 11-4 4-13-9 8 13-3 3-7-8 1 23 8 3H18Z" fill="currentColor" stroke="none"/>
    <path d="M32 13v28m-1-20-8 5m10-6 9 6m-11 5-5 4" stroke="var(--glyph-paper,#fff)" strokeWidth="1.1"/>
    <path d="M6 55h11m31 0h10M8 14v4m-2-2h4M51 8v5m-2.5-2.5h5" strokeWidth="1"/>
  </>,
  book:<>
    <path d="M32 18C24 10 14 8 7 12l-1 38c10-2 17 0 26 4 10-4 19-6 26-4l-1-38c-8-4-18-2-25 6Z" strokeWidth="2.3"/>
    <path d="M32 19v35M11 19c6-1 12 1 17 4m-17 3c7-1 12 1 17 4m-17 4c6 0 11 1 17 3m8-14c5-3 12-5 17-4m-17 11c5-3 11-4 17-4m-17 11c5-2 11-4 17-3" strokeWidth="1.25"/>
    <path d="m8 45 5 1 7 1 12 5 10-4 13-3 1 5-24 4-25-4Z" fill="currentColor"/>
    <path d="M32 5v7m-3.5-3.5h7" strokeWidth="1.4"/>
  </>,
  swords:<>
    <path d="m9 8 15 9 28 30-5 5-29-29ZM55 8 40 17 12 47l5 5 29-29Z" fill="currentColor" stroke="none"/>
    <path d="m13 13 34 34m4-34L17 47" stroke="var(--glyph-paper,#fff)" strokeWidth="1.2"/>
    <path d="m6 41 17 17m18 0 17-17M10 51l-5 7m49-7 5 7" strokeWidth="3"/>
    <path d="M32 7v7m-3.5-3.5h7" strokeWidth="1.2"/>
  </>,
  crown:<>
    <path d="m8 18 13 11L32 10l11 19 13-11-6 30H14Z" fill="currentColor"/>
    <path d="M17 41h30m-24-6 1 3m8-18 2 14m9 0-1 4" stroke="var(--glyph-paper,#fff)" strokeWidth="1.3"/>
    <path d="M14 52h36M32 4v5" strokeWidth="2.1"/>
  </>,
  scroll:<>
    <path d="M15 10h31c6 0 6 7 1 10v28c1 6-5 9-10 9H14c-6-1-7-8 0-11V17c-8 1-8-7 1-7Z" strokeWidth="2"/>
    <path d="M15 17h12m-13 29h22c-5 4-3 9 1 11M21 24h19m-19 6h14m-14 6h11" strokeWidth="1.45"/>
    <path d="M31 43 55 14c-1 14-5 20-19 25Z" fill="currentColor"/><path d="m37 36 15-18" stroke="var(--glyph-paper,#fff)" strokeWidth="1"/>
  </>,
  inbox:<><path d="M7 29v22h50V29H7Zm0 0v-5l8-10h34l8 10v5M8 35h48" strokeWidth="2.4"/><path d="M28 28h8v13h-8Z" fill="currentColor"/><path d="M16 16v12m32-12v12M16 44v5m32-5v5" strokeWidth="1.2"/></>,
  add:<path d="M32 10v44M10 32h44" strokeWidth="4.2"/>,
  edit:<><path d="m14 49 5-15 28-26 9 10-28 27-14 4Z" strokeWidth="3"/><path d="m41 14 9 9M19 34l9 11" strokeWidth="2"/><path d="M13 52h37" strokeWidth="2"/></>,
  copy:<><path d="M17 7h28l8 8v34H17Z" strokeWidth="2.4"/><path d="M17 15H9v42h36v-8M45 7v9h8M23 25h22m-22 9h22" strokeWidth="2"/></>,
  delete:<><path d="m14 18 3 36h30l3-36M9 18h46M23 18v-8h18v8M25 25v22m14-22v22" strokeWidth="2.6"/></>,
  import:<><path d="M10 35v20h44V35M32 7v33m-12-12 12 12 12-12" strokeWidth="3"/><path d="M16 49h32" strokeWidth="1.3"/></>,
  reset:<><path d="M17 18a20 20 0 1 1-3 27M10 8v17h17" strokeWidth="3"/><path d="M32 22v11l8 5" strokeWidth="2"/></>,
  send:<path d="M5 31 58 8 42 57 30 37 5 31Zm25 6L58 8" strokeWidth="2.7"/>,
  drag:<><path d="M16 16h32M16 32h32M16 48h32" strokeWidth="3"/><path d="M8 16h1m-1 16h1m-1 16h1m46-32h1m-1 16h1m-1 16h1" strokeWidth="4"/></>,
  more:<><circle cx="14" cy="32" r="3.5" fill="currentColor"/><circle cx="32" cy="32" r="3.5" fill="currentColor"/><circle cx="50" cy="32" r="3.5" fill="currentColor"/></>,
  arrow:<path d="M7 32h48M38 15l17 17-17 17" strokeWidth="3"/>,
  key:<><circle cx="22" cy="23" r="13" strokeWidth="3"/><path d="m31 32 23 23m-10-10 8-8m-16 0 7-7" strokeWidth="3"/></>
};
export function InkGlyph({name,size=28,className=""}:{name:InkGlyphName;size?:number;className?:string}) {
  return <svg className={`ink-glyph ${className}`} data-ink-glyph={name} viewBox="0 0 64 64" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{glyphs[name]}</svg>;
}
