/* PILGRIM mobile viewport: keep scrolling inside app-content, not the document. */
(() => {
  const mobile = matchMedia('(max-width: 760px), (max-width: 960px) and (max-height: 520px)');
  const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const doc = document.documentElement;
  const viewport = window.visualViewport;
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;height:100vh;height:100lvh;box-sizing:content-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)';
  document.body.appendChild(probe);

  let baseline = 0, width = 0, safeTop = 0, safeBottom = 0, frame = 0, timers = [];
  let hadDialog = !!document.querySelector('.dialog-backdrop,.tp-repeat-overlay');
  const editable = () => {
    const el = document.activeElement;
    return !!el && (el.isContentEditable || el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not([type=hidden])'));
  };
  function set(name, value) {
    value = Math.round(value) + 'px';
    if (doc.style.getPropertyValue(name) !== value) doc.style.setProperty(name, value);
  }
  function resetDocumentScroll() {
    // Do not touch the scroll offset of .app-content or a task sheet.
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    const scrolling = document.scrollingElement;
    if (scrolling && (scrolling.scrollTop || scrolling.scrollLeft)) {
      scrolling.scrollTop = 0;
      scrolling.scrollLeft = 0;
    }
  }
  function update() {
    frame = 0;
    if (!mobile.matches) {
      for (const name of ['--pilgrim-viewport-height','--pilgrim-viewport-top','--pilgrim-safe-top','--pilgrim-safe-bottom']) doc.style.removeProperty(name);
      baseline = width = safeTop = safeBottom = 0;
      doc.removeAttribute('data-pilgrim-iphone-standalone');
      return;
    }
    // Do not fight native pinch zoom.
    if (viewport && Math.abs(viewport.scale - 1) > 0.02) return;
    const currentWidth = window.innerWidth;
    if (Math.abs(currentWidth - width) > 25) {
      width = currentWidth;
      baseline = safeTop = safeBottom = 0;
    }
    const visibleHeight = viewport?.height || window.innerHeight;
    const layoutHeight = window.innerHeight || visibleHeight;
    if (!visibleHeight || !layoutHeight) return;
    const editing = editable();
    const installed = standalone();
    const iPhone = installed && /iPhone|iPod/.test(navigator.userAgent || '') && (window.screen?.height || window.innerHeight) > (window.screen?.width || window.innerWidth);
    const largeHeight = parseFloat(getComputedStyle(probe).height) || layoutHeight;
    if (iPhone) doc.setAttribute('data-pilgrim-iphone-standalone','');
    else doc.removeAttribute('data-pilgrim-iphone-standalone');
    if (!editing) {
      // Installed iOS web apps can report the old keyboard-shortened
      // viewport after focus is removed. Retain the last full-screen height.
      baseline = installed ? Math.max(baseline, visibleHeight, layoutHeight, largeHeight) : visibleHeight;
      resetDocumentScroll();
      const insets = getComputedStyle(probe);
      const top = Math.min(64, Math.max(0, parseFloat(insets.paddingTop) || 0));
      const bottom = Math.min(38, Math.max(0, parseFloat(insets.paddingBottom) || 0));
      const fallbackTop = iPhone && top === 0 ? (window.screen?.height / window.screen?.width > 2 ? 54 : 24) : 0;
      safeTop = installed ? Math.max(safeTop, top, fallbackTop) : top;
      safeBottom = installed ? Math.max(safeBottom, bottom) : bottom;
    }
    const height = editing ? visibleHeight : installed ? baseline : visibleHeight;
    const top = editing ? Math.max(0, viewport?.offsetTop || 0) : 0;
    set('--pilgrim-viewport-height', height);
    set('--pilgrim-viewport-top', top);
    set('--pilgrim-safe-top', safeTop);
    set('--pilgrim-safe-bottom', safeBottom);
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function settle() {
    schedule();
    timers.forEach(clearTimeout);
    // WebKit keyboard dismissal and PWA resume can issue delayed resizes.
    timers = [80, 220, 450, 750, 1100].map(ms => setTimeout(schedule, ms));
  }
  function resetForOrientation() {
    baseline = width = safeTop = safeBottom = 0;
    settle();
  }
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('orientationchange', resetForOrientation, {passive:true});
  window.addEventListener('pageshow', settle);
  window.addEventListener('focus', settle);
  viewport?.addEventListener('resize', schedule, {passive:true});
  viewport?.addEventListener('scroll', schedule, {passive:true});
  document.addEventListener('focusin', settle);
  document.addEventListener('focusout', settle);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) settle(); });
  mobile.addEventListener?.('change', resetForOrientation);
  // Covers closing via Save, X, Escape, confirmation, or route changes.
  const observer = new MutationObserver(() => {
    const hasDialog = !!document.querySelector('.dialog-backdrop,.tp-repeat-overlay');
    if (hadDialog !== hasDialog) {
      hadDialog = hasDialog;
      settle();
    }
  });
  observer.observe(document.getElementById('root'), {childList:true,subtree:true});
  update();
})();
