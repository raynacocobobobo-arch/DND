/* The OS owns the normal safe viewport. Adjust only an editing sheet while
   the keyboard actually reduces the visual viewport. Never grow the app root. */
(() => {
  const doc = document.documentElement;
  const vv = window.visualViewport;
  const mobile = matchMedia('(max-width: 760px), (max-width: 960px) and (max-height: 520px)');
  let frame = 0, timers = [], hadDialog = false;
  const editing = () => {
    const el = document.activeElement;
    return !!el && (el.isContentEditable || el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=file]):not([type=hidden])'));
  };
  function clearKeyboard() {
    doc.removeAttribute('data-pilgrim-keyboard');
    doc.style.removeProperty('--pilgrim-keyboard-height');
    doc.style.removeProperty('--pilgrim-keyboard-top');
  }
  function resetScroll() {
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    const target = document.scrollingElement;
    if (target && (target.scrollTop || target.scrollLeft)) {
      target.scrollTop = 0; target.scrollLeft = 0;
    }
  }
  function update() {
    frame = 0;
    if (!mobile.matches || !vv || Math.abs(vv.scale - 1) > 0.02 || !editing()) {
      clearKeyboard();
      if (mobile.matches && !editing()) resetScroll();
      return;
    }
    const sheet = document.querySelector('.dialog-backdrop,.tp-repeat-overlay');
    if (!sheet || !vv.height || vv.height > window.innerHeight + 1) {
      clearKeyboard();
      return;
    }
    // Never set root height, safe-area padding or root offset in JS.
    doc.style.setProperty('--pilgrim-keyboard-height', Math.round(vv.height) + 'px');
    doc.style.setProperty('--pilgrim-keyboard-top', Math.round(Math.max(0,vv.offsetTop)) + 'px');
    doc.setAttribute('data-pilgrim-keyboard','');
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
  function settle() {
    schedule();
    timers.forEach(clearTimeout);
    timers = [100, 300, 650].map(ms => setTimeout(schedule, ms));
  }
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('orientationchange', settle);
  window.addEventListener('pageshow', settle);
  window.addEventListener('focus', settle);
  vv?.addEventListener('resize', schedule, {passive:true});
  vv?.addEventListener('scroll', schedule, {passive:true});
  document.addEventListener('focusin', settle);
  document.addEventListener('focusout', () => { clearKeyboard(); settle(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) settle(); });
  mobile.addEventListener?.('change', settle);
  const observer = new MutationObserver(() => {
    const open = !!document.querySelector('.dialog-backdrop,.tp-repeat-overlay');
    if (open !== hadDialog) { hadDialog = open; if (!open) clearKeyboard(); settle(); }
  });
  observer.observe(document.getElementById('root'), {childList:true,subtree:true});
  update();
})();
