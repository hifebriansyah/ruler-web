'use strict';
/* How many CSS pixels are in one real inch on this screen.
   A browser never tells this (CSS "1in" is always 96 pixels), so:
   1. a scale the user made with a card wins;
   2. the apps ask the phone itself (window.deviceScale on iOS, RulerShell on Android);
   3. the web page knows the screens of iPhones, iPads and some MacBooks by their size;
   4. everything else is a guess, and the page says so. */
const Scale = (() => {
  // Points on the screen (short x long @ pixels per point) -> points per real inch. Checked against Apple's published ppi.
  const APPLE = {
    '375x667@2': 163, '414x896@2': 163, '414x736@3': 401 * 414 / 1080,
    '414x896@3': 458 / 3, '428x926@3': 458 / 3,
    '390x844@3': 460 / 3, '393x852@3': 460 / 3, '430x932@3': 460 / 3, '402x874@3': 460 / 3, '440x956@3': 460 / 3, '420x912@3': 460 / 3,
    '744x1133@2': 163,
    '810x1080@2': 132, '820x1180@2': 132, '834x1112@2': 132, '834x1194@2': 132, '834x1210@2': 132, '1024x1366@2': 132, '1032x1376@2': 132,
  };
  // Not here, because two models share the size: 375x812 (iPhone X and 13 mini) and 768x1024 (iPad and iPad mini).
  // MacBooks: width in points of each display setting -> width of the panel in inches. Still a guess: another monitor can have the same size.
  const MAC = {
    '1512x982': 3024 / 254, '1800x1169': 3024 / 254, '1352x878': 3024 / 254,
    '1728x1117': 3456 / 254, '2056x1329': 3456 / 254, '1496x967': 3456 / 254,
    '1470x956': 2560 / 224, '1440x932': 2880 / 224,
  };

  function guess({ w, h, dpr, ua, touch }) {
    const short = Math.min(w, h), long = Math.max(w, h);
    const iPhone = /iPhone|iPod/.test(ua), iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
    if (iPhone || iPad) {
      const ppi = APPLE[`${short}x${long}@${dpr}`];
      return ppi ? { ppi, sure: true, from: `this ${iPhone ? 'iPhone' : 'iPad'}` } : { ppi: iPhone ? (dpr === 2 ? 163 : 460 / 3) : 132, sure: false };
    }
    if (/Android/.test(ua)) return { ppi: 160, sure: false };
    if (/Macintosh/.test(ua) && MAC[`${w}x${h}`]) return { ppi: w / MAC[`${w}x${h}`], sure: false };
    return { ppi: 96, sure: false };
  }

  // ---- the saved scale: in real pixels, one for each screen, so that page zoom and a second monitor both work
  const KEY = 'ruler.scale';
  const screenKey = () => {
    const k = /Firefox/.test(navigator.userAgent) ? devicePixelRatio : 1; // Firefox changes screen.width with the page zoom
    return [screen.width, screen.height].map(n => Math.round(n * k)).sort((a, b) => a - b).join('x');
  };
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  function store(ppi) {
    const all = load();
    if (ppi) all[screenKey()] = ppi * devicePixelRatio; else delete all[screenKey()];
    try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; }
  }
  let session = null; // when the browser does not let us store anything

  function own() {
    let shell = window.deviceScale;
    if (!shell && window.RulerShell) try { shell = JSON.parse(RulerShell.scale()); } catch { /* old shell */ }
    if (shell && shell.ppi > 0) return shell;
    return guess({ w: screen.width, h: screen.height, dpr: devicePixelRatio, ua: navigator.userAgent, touch: navigator.maxTouchPoints });
  }
  function get() {
    const real = load()[screenKey()];
    if (real > 0) return { ppi: real / devicePixelRatio, sure: true, mine: true };
    if (session) return { ppi: session, sure: true, mine: true };
    return own();
  }
  return {
    get, guess,
    set(ppi) { session = store(ppi) ? null : ppi; },
    reset() { session = null; store(null); },
    inApp: () => !!(window.deviceScale || window.RulerShell),
  };
})();
if (typeof module !== 'undefined') module.exports = Scale;
