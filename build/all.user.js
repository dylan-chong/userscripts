// ==UserScript==
// @name        all-userscripts-bundle
// @description Combined bundle of all userscripts in this repo (each sub-script only runs on its original matched sites) — install this instead of individual scripts to keep everything updated in one place
// @version     0.1148
// @match       *://*/*
// @exclude     *://challenges.cloudflare.com/*
// @run-at      document-start
// @grant       none
// @updateURL   https://raw.githubusercontent.com/dylan-chong/userscripts/main/build/all.user.js
// @downloadURL https://raw.githubusercontent.com/dylan-chong/userscripts/main/build/all.user.js
// ==/UserScript==

(function () {
  var host = location.hostname;
  var cloudflareFrame = host === 'challenges.cloudflare.com' || /\.challenges\.cloudflare\.com$/.test(host);
  var killSwitch = false;
  try { killSwitch = localStorage.getItem('userscripts_disabled') === '1'; } catch (e) {}
  if (cloudflareFrame || killSwitch) window.__userscriptsBundleDisabled = true;
})();

// floating-menu.user.js
(function () {
if (!(/^.*:\/\/.*\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
  'use strict';

  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['floating-menu']) return;
  loaded['floating-menu'] = true;

  const domain = window.location.hostname;
  const STORAGE_KEY = `floating_menu_v1_${domain}`;

  const DEFAULT_SETTINGS = {
    buttonsOnRight: true,
  };

  let settings = {};
  let menuOpen = false;
  let menuContainer = null;
  let buttonEntries = [];
  let groupContainer = null;

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) settings = JSON.parse(raw);
    } catch (e) {}
  }

  function getSettings() {
    return { ...DEFAULT_SETTINGS, ...settings };
  }

  const BUTTON_STYLE = `
    all: initial;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    margin: 0;
    border-radius: 50%;
    border: 2px solid #666;
    background-color: #333;
    color: #fff;
    font-family: system-ui, sans-serif;
    font-size: 16px;
    font-weight: normal;
    line-height: 1;
    text-align: center;
    text-transform: none;
    letter-spacing: normal;
    text-indent: 0;
    text-decoration: none;
    cursor: pointer;
    z-index: 999999;
    box-sizing: border-box;
    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    transition: all 0.2s ease;
  `;

  function createMenuButton(text, title, onClick) {
    const button = document.createElement('button');
    button.textContent = text;
    button.title = title;
    button.style.cssText = BUTTON_STYLE;
    button.addEventListener('mouseenter', function () { button.style.transform = 'translateY(0) scale(1.1)'; });
    button.addEventListener('mouseleave', function () { button.style.transform = 'translateY(0) scale(1)'; });
    button.addEventListener('click', onClick);
    return button;
  }

  function getMenuLeft() {
    return getSettings().buttonsOnRight ? 'calc(100vw - 52px)' : '16px';
  }

  function renderButtons() {
    if (!groupContainer) return;

    while (groupContainer.firstChild) {
      groupContainer.removeChild(groupContainer.firstChild);
    }

    var sorted = buttonEntries.slice().sort(function (a, b) {
      if (a.sortKey !== b.sortKey) return a.sortKey - b.sortKey;
      return a.insertOrder - b.insertOrder;
    });

    var groups = [];
    var currentGroup = null;
    sorted.forEach(function (entry) {
      var key = entry.group || ('__solo_' + entry.insertOrder);
      if (!currentGroup || currentGroup.key !== key) {
        currentGroup = { key: key, entries: [], isSolo: !entry.group };
        groups.push(currentGroup);
      }
      currentGroup.entries.push(entry);
    });

    groups.forEach(function (group, gi) {
      var wrapper = document.createElement('div');

      if (!group.isSolo && group.entries.length > 1) {
        wrapper.style.cssText = 'display:none;flex-direction:column-reverse;align-items:center;gap:4px;padding:2px;border-radius:20px;background:#333;';
        group.entries.forEach(function (entry) {
          wrapper.appendChild(entry.button);
        });
      } else {
        wrapper.style.cssText = 'display:none;flex-direction:column-reverse;align-items:center;gap:6px;';
        group.entries.forEach(function (entry) {
          wrapper.appendChild(entry.button);
        });
      }

      groupContainer.appendChild(wrapper);
    });

    updateButtonVisibility();
  }

  function updateButtonVisibility() {
    if (!groupContainer) return;
    var wrappers = groupContainer.children;
    for (var i = 0; i < wrappers.length; i++) {
      var wrapper = wrappers[i];
      var buttons = wrapper.querySelectorAll('button');
      for (var j = 0; j < buttons.length; j++) {
        var btn = buttons[j];
        if (menuOpen) {
          btn.style.display = 'flex';
          btn.style.opacity = '0';
          btn.style.transform = 'translateY(10px) scale(0.8)';
          (function (b, delay) {
            requestAnimationFrame(function () {
              b.style.transition = 'opacity 0.2s ease ' + delay + 's, transform 0.2s ease ' + delay + 's';
              b.style.opacity = b._targetOpacity || '1';
              b.style.transform = 'translateY(0) scale(1)';
            });
          })(btn, i * 0.05 + j * 0.03);
        } else {
          btn.style.transition = 'opacity 0.15s ease, transform 0.15s ease';
          btn.style.opacity = '0';
          btn.style.transform = 'translateY(10px) scale(0.8)';
          (function (b) {
            setTimeout(function () { b.style.display = 'none'; }, 150);
          })(btn);
        }
      }
      if (menuOpen) {
        wrapper.style.display = 'flex';
      } else {
        (function (w) {
          setTimeout(function () { w.style.display = 'none'; }, 150);
        })(wrapper);
      }
    }
  }

  function toggleMenu() {
    menuOpen = !menuOpen;
    updateButtonVisibility();
  }

  function addButton(text, title, onClick, options) {
    options = options || {};
    var button = createMenuButton(text, title, onClick);
    button._targetOpacity = options.opacity || '1';
    button.style.display = 'none';

    var entry = {
      button: button,
      group: options.group || null,
      sortKey: typeof options.sortKey === 'number' ? options.sortKey : 999,
      insertOrder: buttonEntries.length,
    };
    buttonEntries.push(entry);

    renderButtons();
    return button;
  }

  function createUI() {
    menuContainer = document.createElement('div');
    menuContainer.id = 'floating-menu';
    menuContainer.style.cssText =
      'position:fixed;bottom:16px;left:' + getMenuLeft() + ';display:flex;flex-direction:column-reverse;align-items:center;gap:8px;z-index:999999;transition:left 0.3s ease;';

    var mainButton = createMenuButton('⚙', 'Menu', toggleMenu);
    menuContainer.appendChild(mainButton);

    groupContainer = document.createElement('div');
    groupContainer.style.cssText = 'display:flex;flex-direction:column-reverse;gap:12px;align-items:center;';
    menuContainer.appendChild(groupContainer);

    var positionEntry = {
      button: createMenuButton(
        getSettings().buttonsOnRight ? '←' : '→',
        'Toggle button position',
        function () {
          settings.buttonsOnRight = !getSettings().buttonsOnRight;
          positionEntry.button.textContent = getSettings().buttonsOnRight ? '←' : '→';
          menuContainer.style.left = getMenuLeft();
          saveSettings();
        }
      ),
      group: '__position',
      sortKey: 9999,
      insertOrder: -1,
    };
    positionEntry.button.style.display = 'none';
    buttonEntries.push(positionEntry);
    renderButtons();

    document.body.appendChild(menuContainer);

    window.__userscriptFloatingMenu = {
      addButton: addButton,
    };
  }

  // Some sites (e.g. mobile Facebook) swap out <body> after load, which would
  // silently drop the menu, so put it back whenever it gets detached.
  function keepAttached() {
    setInterval(function () {
      if (!menuContainer.isConnected && document.body) {
        document.body.appendChild(menuContainer);
      }
    }, 1000);
  }

  function init() {
    loadSettings();
    if (document.body) {
      createUI();
      keepAttached();
    } else {
      var observer = new MutationObserver(function () {
        if (document.body) {
          observer.disconnect();
          createUI();
          keepAttached();
        }
      });
      // Observe document, not documentElement: at document-start <html> may not exist yet.
      observer.observe(document, { childList: true, subtree: true });
    }
  }

  init();
})();
} catch (e) {
  console.error("[all-userscripts-bundle] floating-menu.user.js failed:", e);
}
})();

// chess-quadrant-lines.user.js
(function () {
if (!(/^.*:\/\/.*\.chess\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['chess-quadrant-lines']) return;
  loaded['chess-quadrant-lines'] = true;

  const STORAGE_KEY = 'chess_tools_v1';
  const LINE_ID_H = 'quadrant-line-horizontal';
  const LINE_ID_V = 'quadrant-line-vertical';

  const LINE_MODES = [
    { title: 'Lines: OFF', thickness: 0 },
    { title: 'Lines: Thin (2px)', thickness: 2 },
    { title: 'Lines: Medium (6px)', thickness: 6 },
    { title: 'Lines: Thick (10px)', thickness: 10 },
  ];

  const BLUR_MODES = [
    { label: 'B', title: 'Blur: OFF', value: 0 },
    { label: 'B', title: 'Blur: 2px', value: 2 },
    { label: 'B', title: 'Blur: 4px', value: 4 },
    { label: 'B', title: 'Blur: 6px', value: 6 },
    { label: 'B', title: 'Blur: 8px', value: 8 },
    { label: 'B', title: 'Blur: 10px', value: 10 },
  ];

  let linesIndex = 2;
  let blurIndex = 0;
  let linesButton = null;
  let blurButton = null;

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var state = JSON.parse(raw);
        if (typeof state.linesIndex === 'number') linesIndex = state.linesIndex;
        if (typeof state.blurIndex === 'number') blurIndex = state.blurIndex;
      }
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ linesIndex: linesIndex, blurIndex: blurIndex }));
    } catch (e) {}
  }

  function createLine(id, isHorizontal) {
    const line = document.createElement('div');
    line.id = id;
    Object.assign(line.style, {
      position: 'absolute',
      backgroundColor: 'black',
      pointerEvents: 'none',
      zIndex: '9999',
    });
    return line;
  }

  function positionLines(board, hLine, vLine) {
    const surface = board.querySelector('canvas') || board;
    const boardRect = board.getBoundingClientRect();
    const surfaceRect = surface.getBoundingClientRect();
    const left = surfaceRect.left - boardRect.left;
    const top = surfaceRect.top - boardRect.top;
    const width = surfaceRect.width;
    const height = surfaceRect.height;

    Object.assign(hLine.style, {
      left: left + 'px',
      top: (top + height / 2) + 'px',
      width: width + 'px',
      transform: 'translateY(-50%)',
    });

    Object.assign(vLine.style, {
      top: top + 'px',
      left: (left + width / 2) + 'px',
      height: height + 'px',
      transform: 'translateX(-50%)',
    });
  }

  function applyLines() {
    const board = document.querySelector('wc-chess-board');
    if (!board) return;

    let hLine = board.querySelector('#' + LINE_ID_H);
    let vLine = board.querySelector('#' + LINE_ID_V);
    var mode = LINE_MODES[linesIndex];

    if (mode.thickness > 0) {
      if (!hLine) {
        hLine = createLine(LINE_ID_H, true);
        board.appendChild(hLine);
      }
      if (!vLine) {
        vLine = createLine(LINE_ID_V, false);
        board.appendChild(vLine);
      }
      hLine.style.height = mode.thickness + 'px';
      vLine.style.width = mode.thickness + 'px';
      hLine.style.display = '';
      vLine.style.display = '';
      positionLines(board, hLine, vLine);
    } else {
      if (hLine) hLine.style.display = 'none';
      if (vLine) vLine.style.display = 'none';
    }
  }

  function applyBlur() {
    const board = document.querySelector('wc-chess-board');
    if (!board) return;
    var mode = BLUR_MODES[blurIndex];
    board.style.filter = mode.value > 0 ? 'blur(' + mode.value + 'px)' : '';
  }

  function cycleLines() {
    linesIndex = (linesIndex + 1) % LINE_MODES.length;
    saveState();
    applyLines();
    if (linesButton) {
      linesButton.title = LINE_MODES[linesIndex].title;
    }
  }

  function cycleBlur() {
    blurIndex = (blurIndex + 1) % BLUR_MODES.length;
    saveState();
    applyBlur();
    if (blurButton) {
      blurButton.title = BLUR_MODES[blurIndex].title;
    }
  }

  function registerButtons() {
    function doRegister() {
      var menu = window.__userscriptFloatingMenu;
      if (!menu) return false;

      linesButton = menu.addButton(
        '+',
        LINE_MODES[linesIndex].title,
        cycleLines,
        { group: 'chess', sortKey: 20 }
      );

      blurButton = menu.addButton(
        'B',
        BLUR_MODES[blurIndex].title,
        cycleBlur,
        { group: 'chess', sortKey: 21 }
      );
      return true;
    }

    // Chained setTimeout, not setInterval: clearInterval doesn't stop intervals on Facebook,
    // which left this poll adding duplicate menu buttons forever.
    (function poll() {
      if (!doRegister()) setTimeout(poll, 200);
    })();
  }

  function init() {
    loadState();
    registerButtons();
    setInterval(function () {
      applyLines();
      applyBlur();
    }, 500);
    applyLines();
    applyBlur();
  }

  if (document.body) {
    init();
  } else {
    var observer = new MutationObserver(function () {
      if (document.body) {
        observer.disconnect();
        init();
      }
    });
    // Observe document, not documentElement: at document-start <html> may not exist yet.
    observer.observe(document, { childList: true, subtree: true });
  }
})();
} catch (e) {
  console.error("[all-userscripts-bundle] chess-quadrant-lines.user.js failed:", e);
}
})();

// dark-mode.user.js
(function () {
if (!(/^.*:\/\/.*\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
  'use strict';

  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['dark-mode']) return;
  loaded['dark-mode'] = true;

  const domain = window.location.hostname;
  const STORAGE_KEY = `darkmode_v5_${domain}`;

  const DEFAULT_SETTINGS = {
    darkModeState: 'auto',
    imagesInverted: false,
  };

  let settings = {};
  let darkModeStyle = null;
  let preloadDimStyle = null;

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error(e);
    }
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      settings = JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
  }

  function getSettings() {
    return { ...DEFAULT_SETTINGS, ...settings };
  }

  function getColorBrightness(color) {
    if (!color || color === 'transparent') return null;

    const nums = color.match(/[\d.]+/g);
    if (!nums || nums.length < 3) return null;

    const alpha = nums.length >= 4 ? parseFloat(nums[3]) : 1;
    if (alpha < 0.05) return null;

    let brightness;
    if (/^rgba?\(/.test(color)) {
      const r = parseInt(nums[0]), g = parseInt(nums[1]), b = parseInt(nums[2]);
      brightness = (r * 299 + g * 587 + b * 114) / 1000;
    } else if (/^oklch\(|^oklab\(/.test(color)) {
      brightness = parseFloat(nums[0]) * 255;
    } else if (/^lch\(|^lab\(/.test(color)) {
      brightness = parseFloat(nums[0]) * 2.55;
    } else if (/^hsla?\(/.test(color)) {
      brightness = parseFloat(nums[2]) * 2.55;
    } else if (/^color\(/.test(color)) {
      const colorNums = color.replace(/^color\(\s*[\w-]+\s*/, '').match(/[\d.]+/g);
      if (!colorNums || colorNums.length < 3) return null;
      const a = colorNums.length >= 4 ? parseFloat(colorNums[3]) : 1;
      if (a < 0.1) return null;
      const r = parseFloat(colorNums[0]) * 255, g = parseFloat(colorNums[1]) * 255, b = parseFloat(colorNums[2]) * 255;
      brightness = (r * 299 + g * 587 + b * 114) / 1000;
    }

    if (brightness == null) return null;
    return { brightness, alpha };
  }

  function getGradientBrightness(backgroundImage) {
    if (!backgroundImage || backgroundImage === 'none') return null;
    const tokens = backgroundImage.match(/\w+\([^)]+\)/g);
    if (!tokens) return null;

    let totalBrightness = 0, totalAlpha = 0, count = 0;
    for (const token of tokens) {
      if (/^(linear|radial|conic|repeating)/.test(token)) continue;
      const result = getColorBrightness(token);
      if (result) {
        totalBrightness += result.brightness;
        totalAlpha += result.alpha;
        count++;
      }
    }
    if (count === 0) return null;
    return { brightness: totalBrightness / count, alpha: Math.min(totalAlpha / count, 1) };
  }

  function getBackgroundBrightness(style) {
    return getColorBrightness(style.backgroundColor) ?? getGradientBrightness(style.backgroundImage);
  }

  // Reused offscreen canvas for sampling <img>/<video> pixel content, to
  // avoid allocating a new canvas on every sample point.
  let offscreenCanvas = null;
  function getOffscreenCanvasContext() {
    if (!offscreenCanvas) {
      offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = 1;
      offscreenCanvas.height = 1;
    }
    return offscreenCanvas.getContext('2d', { willReadFrequently: true });
  }

  // Samples the actual rendered pixel under (viewportX, viewportY) for
  // elements whose visible content is real pixels rather than a CSS
  // background: <canvas>, <img>, <video>. Returns null (falls back to the
  // CSS-based heuristic below) when unsupported, not yet loaded, or when
  // the canvas is "tainted" by cross-origin content without CORS headers —
  // reading pixels in that case throws a SecurityError, which we catch.
  //
  // Known limitation: CSS `background-image: url(...)` (as opposed to a
  // gradient) on arbitrary elements is not sampled here — doing so would
  // require loading the image asynchronously, which doesn't fit this
  // script's synchronous polling design.
  function sampleElementPixel(el, viewportX, viewportY) {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const relX = viewportX - rect.left;
    const relY = viewportY - rect.top;

    try {
      if (el.tagName === 'CANVAS') {
        const ctx = el.getContext('2d');
        if (!ctx) return null; // webgl/webgpu canvas, not readable this way
        const px = Math.floor(relX * (el.width / rect.width));
        const py = Math.floor(relY * (el.height / rect.height));
        if (px < 0 || py < 0 || px >= el.width || py >= el.height) return null;
        const data = ctx.getImageData(px, py, 1, 1).data;
        return pixelToBrightness(data);
      }

      let naturalWidth, naturalHeight;
      if (el.tagName === 'IMG') {
        naturalWidth = el.naturalWidth;
        naturalHeight = el.naturalHeight;
      } else if (el.tagName === 'VIDEO') {
        naturalWidth = el.videoWidth;
        naturalHeight = el.videoHeight;
      } else {
        return null;
      }
      if (!naturalWidth || !naturalHeight) return null; // not loaded yet

      const srcX = Math.floor(relX * (naturalWidth / rect.width));
      const srcY = Math.floor(relY * (naturalHeight / rect.height));
      if (srcX < 0 || srcY < 0 || srcX >= naturalWidth || srcY >= naturalHeight) return null;

      const ctx = getOffscreenCanvasContext();
      ctx.clearRect(0, 0, 1, 1);
      ctx.drawImage(el, srcX, srcY, 1, 1, 0, 0, 1, 1);
      const data = ctx.getImageData(0, 0, 1, 1).data;
      return pixelToBrightness(data);
    } catch (e) {
      // Tainted canvas (cross-origin image/video without CORS headers) or
      // any other read failure — fall back to the CSS-based heuristic.
      return null;
    }
  }

  function pixelToBrightness(data) {
    const [r, g, b, a] = data;
    if (a === 0) return null;
    return { brightness: (r * 299 + g * 587 + b * 114) / 1000, alpha: a / 255 };
  }

  function getVisibleBrightness(elements, x, y) {
    let compositedBrightness = 0;
    let compositedAlpha = 0;
    const layers = [];

    for (const el of elements) {
      const style = window.getComputedStyle(el);
      let result = null;
      let via = 'css';
      if (el.tagName === 'CANVAS' || el.tagName === 'IMG' || el.tagName === 'VIDEO') {
        result = sampleElementPixel(el, x, y);
        if (result) via = 'pixel';
      }
      if (!result) {
        result = getBackgroundBrightness(style);
      }
      if (!result) continue;

      const layerWeight = result.alpha * (1 - compositedAlpha);
      compositedBrightness += result.brightness * layerWeight;
      compositedAlpha += layerWeight;
      layers.push(`${'  '.repeat(layers.length)}<${el.tagName.toLowerCase()}> via=${via} a=${result.alpha.toFixed(2)} b=${result.brightness.toFixed(0)} cumA=${compositedAlpha.toFixed(2)}`);
      if (compositedAlpha >= 0.95) {
        return { el, brightness: compositedBrightness / compositedAlpha, layers };
      }
    }

    if (compositedAlpha > 0.05) {
      const whiteFill = 255 * (1 - compositedAlpha);
      layers.push(`${'  '.repeat(layers.length)}<root> white fill, cumA=1.00`);
      return { el: document.documentElement, brightness: compositedBrightness + whiteFill, layers };
    }
    layers.push(`${'  '.repeat(layers.length)}<root> default white`);
    return { el: document.documentElement, brightness: 255, layers };
  }

  function hasDarkColorScheme() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta && meta.content.includes('dark')) return true;
    const rootScheme = getComputedStyle(document.documentElement).colorScheme;
    if (rootScheme && rootScheme.includes('dark')) return true;
    if (document.body) {
      const bodyScheme = getComputedStyle(document.body).colorScheme;
      if (bodyScheme && bodyScheme.includes('dark')) return true;
    }
    return false;
  }

  function isPageDark({ log = false } = {}) {
    const t0 = performance.now();
    if (hasDarkColorScheme()) {
      if (log) console.info(`[DarkMode] hasDarkColorScheme=true, skipping pixel sampling, took=${(performance.now() - t0).toFixed(1)}ms`);
      return true;
    }

    const samplePoints = [];
    const cols = 8;
    const rows = 8;

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const x = (window.innerWidth / (cols + 1)) * (i + 1);
        const y = (window.innerHeight / (rows + 1)) * (j + 1);
        samplePoints.push({ x, y });
      }
    }

    const samples = [];
    samplePoints.forEach(({ x, y }) => {
      const elements = document.elementsFromPoint(x, y);
      if (elements.length > 0) {
        const result = getVisibleBrightness(elements, x, y);
        samples.push({ x, y, hitEl: elements[0], ...result });
      }
    });

    const darkCount = samples.filter(s => s.brightness < 80).length;
    const darkRatio = darkCount / samples.length;
    const isDark = darkRatio > 0.8;

    if (log) {
      console.info(`[DarkMode] darkRatio=${(darkRatio * 100).toFixed(0)}% (${darkCount}/${samples.length}) isDark=${isDark} took=${(performance.now() - t0).toFixed(1)}ms`);
      for (const s of samples) {
        console.info(`  (${Math.round(s.x)},${Math.round(s.y)}) brightness=${s.brightness.toFixed(1)} hit=<${s.hitEl.tagName.toLowerCase()}${s.hitEl.id ? '#' + s.hitEl.id : ''}${s.hitEl.className ? '.' + String(s.hitEl.className).split(' ')[0] : ''}>`);
        for (const layer of s.layers) {
          console.info(`    ${layer}`);
        }
      }
    }

    return isDark;
  }

  // Safari 27.3+ has Adaptive Dark Mode, which pages can't detect, so assume it's on.
  function isSafariWithAdaptiveDarkMode() {
    const ua = navigator.userAgent;
    const version = ua.match(/Version\/(\d+)\.(\d+).*Safari\//);
    if (!version || /Chrome|Chromium|CriOS|FxiOS|EdgiOS|OPiOS|Android/.test(ua)) return false;

    const major = Number(version[1]);
    const minor = Number(version[2]);
    return major > 27 || (major === 27 && minor >= 3);
  }

  function applyPreloadDim() {
    if (getSettings().darkModeState !== 'auto' || isSafariWithAdaptiveDarkMode()) return;
    preloadDimStyle = document.createElement('style');
    preloadDimStyle.id = 'dark-mode-preload-dim';
    preloadDimStyle.textContent = `
      html {
        filter: brightness(0.25);
        background-color: #000 !important;
      }
    `;
    // At document-start <html> may not exist yet; skip the preload dim then.
    var root = document.head || document.documentElement;
    if (root) root.appendChild(preloadDimStyle);
  }

  function removePreloadDim() {
    if (preloadDimStyle) {
      preloadDimStyle.remove();
      preloadDimStyle = null;
    }
  }

  const DARK_MODE_CSS = `
      html {
        filter: invert(1) hue-rotate(180deg);
        background-color: #fff;
      }

      iframe {
        filter: invert(1) hue-rotate(180deg) !important;
      }
    ` + (isSafariWithAdaptiveDarkMode()
    // Stops Adaptive Dark Mode darkening the page too, which our inversion would undo.
    ? ':root { color-scheme: light only !important; }'
    : '');

  function applyDarkMode(force = false) {
    if (!darkModeStyle) {
      darkModeStyle = document.getElementById('simple-dark-mode-invert');
      if (!darkModeStyle) {
        darkModeStyle = document.createElement('style');
        darkModeStyle.id = 'simple-dark-mode-invert';
        document.head.appendChild(darkModeStyle);
      }
    }

    if (darkModeStyle.textContent === DARK_MODE_CSS) return;
    darkModeStyle.textContent = DARK_MODE_CSS;
  }

  function removeDarkMode() {
    if (darkModeStyle && darkModeStyle.textContent !== '') {
      darkModeStyle.textContent = '';
    }
  }

  function createImageInvertStyle() {
    const style = document.createElement('style');
    style.id = 'image-invert-toggle';
    document.head.appendChild(style);
    return style;
  }

  function isDarkModeActive() {
    const el = darkModeStyle || document.getElementById('simple-dark-mode-invert');
    return !!el && el.textContent !== '';
  }

  const IMAGE_INVERT_CSS = `
        img,
        video,
        [style*="background-image"],
        *[style*="background-image"] {
          filter: invert(1) hue-rotate(180deg) !important;
        }
      `;

  function updateImageInversion(style) {
    const { imagesInverted } = getSettings();
    const isDark = isDarkModeActive();
    const shouldInvert = isDark ? imagesInverted : !imagesInverted;
    const newContent = shouldInvert ? '' : IMAGE_INVERT_CSS;
    if (style.textContent === newContent) return;
    style.textContent = newContent;
  }

  let imageStyle = null;

  function getDarkModeIcon(state) {
    switch (state) {
      case 'auto': return '◐';
      case 'off': return '☀️';
      case 'on': return '🌙';
      default: return '◐';
    }
  }

  function getDarkModeTitle(state) {
    switch (state) {
      case 'auto': return 'Dark mode: Auto';
      case 'off': return 'Dark mode: Off';
      case 'on': return 'Dark mode: On';
      default: return 'Dark mode: Auto';
    }
  }

  let darkModeButton = null;

  function registerMenuButtons() {
    var menu = window.__userscriptFloatingMenu;
    if (!menu) return;

    if (!imageStyle) {
      imageStyle = createImageInvertStyle();
    }

    darkModeButton = menu.addButton(
      getDarkModeIcon(getSettings().darkModeState),
      getDarkModeTitle(getSettings().darkModeState),
      function () {
        const states = ['auto', 'off', 'on'];
        const currentIndex = states.indexOf(getSettings().darkModeState);
        settings.darkModeState = states[(currentIndex + 1) % 3];
        darkModeButton.textContent = getDarkModeIcon(getSettings().darkModeState);
        darkModeButton.title = getDarkModeTitle(getSettings().darkModeState);
        checkAndApplyDarkMode();
        saveSettings();
      },
      { group: 'display', sortKey: 10 }
    );

    var imageButton = menu.addButton(
      '🖼️',
      'Toggle image/video inversion',
      function () {
        settings.imagesInverted = !getSettings().imagesInverted;
        updateImageInversion(imageStyle);
        imageButton._targetOpacity = getSettings().imagesInverted ? '1' : '0.5';
        imageButton.style.opacity = imageButton._targetOpacity;
        saveSettings();
      },
      { opacity: getSettings().imagesInverted ? '1' : '0.5', group: 'display', sortKey: 11 }
    );
  }

  function init() {
    loadSettings();
    applyPreloadDim();

    // Chained setTimeout, not setInterval: clearInterval doesn't stop intervals on Facebook,
    // which left this poll adding duplicate menu buttons forever.
    (function waitForMenu() {
      if (window.__userscriptFloatingMenu) registerMenuButtons();
      else setTimeout(waitForMenu, 100);
    })();

    setTimeout(function () {
      removePreloadDim();
      checkAndApplyDarkMode();
      startPeriodicChecking();
    }, 250);
  }

  function updateDarkModeButton() {
    if (!darkModeButton) return;
    var darkModeState = getSettings().darkModeState;
    darkModeButton.textContent = getDarkModeIcon(darkModeState);
    darkModeButton.title = getDarkModeTitle(darkModeState);
  }

  let lastAppliedState = null;

  function checkAndApplyDarkMode() {
    // The dark mode <style> goes in <head>; wait for it (the periodic check retries).
    if (!document.head) return;
    const darkModeState = getSettings().darkModeState;
    // Auto detection samples rendered pixels; before <body> exists every page reads as light.
    if (darkModeState === 'auto' && !document.body) return;
    let isDark;
    if (darkModeState === 'on') {
      isDark = true;
    } else if (darkModeState === 'off') {
      isDark = false;
    } else {
      isDark = !isSafariWithAdaptiveDarkMode() && !isPageDark();
    }

    if (darkModeState === lastAppliedState && isDark === isDarkModeActive()) {
      return;
    }
    lastAppliedState = darkModeState;

    if (isDark) {
      applyDarkMode(true);
    } else {
      removeDarkMode();
    }
    updateDarkModeButton();
    if (imageStyle) {
      updateImageInversion(imageStyle);
    }
  }

  const STEADY_POLL_INTERVAL_MS = 2000;

  // Chained setTimeout rather than clearInterval, which doesn't work on Facebook.
  function startPeriodicChecking() {
    const fastUntil = Date.now() + 10000;
    (function scheduleCheck() {
      setTimeout(function () {
        checkAndApplyDarkMode();
        scheduleCheck();
      }, Date.now() < fastUntil ? 1000 / 5 : STEADY_POLL_INTERVAL_MS);
    })();
  }

  init();

  window.isPageDark = isPageDark;
})();
} catch (e) {
  console.error("[all-userscripts-bundle] dark-mode.user.js failed:", e);
}
})();

// dim-mode.user.js
(function () {
if (!(/^.*:\/\/.*\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
  'use strict';

  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['dim-mode']) return;
  loaded['dim-mode'] = true;

  const STORAGE_KEY = 'dim_mode_v1';
  const MODES = [
    { label: 'D', title: 'Dim: OFF', opacity: 0 },
    { label: 'D', title: 'Dim: 20%', opacity: 0.20 },
    { label: 'D', title: 'Dim: 40%', opacity: 0.40 },
    { label: 'D', title: 'Dim: 60%', opacity: 0.60 },
    { label: 'D', title: 'Dim: 80%', opacity: 0.80 }
  ];

  let modeIndex = 0;
  let overlay = null;
  let button = null;

  function loadMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        var idx = parseInt(saved, 10) || 0;
        if (idx < MODES.length) modeIndex = idx;
      }
    } catch (e) {}
  }

  function saveMode() {
    try {
      localStorage.setItem(STORAGE_KEY, String(modeIndex));
    } catch (e) {}
  }

  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.id = 'dim-mode-overlay';
    overlay.style.cssText =
      'position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:999998;background:rgba(0,0,0,0);transition:background 0.3s ease;';
    document.body.appendChild(overlay);
  }

  function applyMode() {
    ensureOverlay();
    var mode = MODES[modeIndex];
    overlay.style.background = mode.opacity > 0
      ? 'rgba(0,0,0,' + mode.opacity + ')'
      : 'rgba(0,0,0,0)';
    if (button) {
      button.textContent = mode.label;
      button.title = mode.title;
    }
  }

  function cycleMode() {
    modeIndex = (modeIndex + 1) % MODES.length;
    saveMode();
    applyMode();
  }

  function init() {
    loadMode();
    // Chained setTimeout, not setInterval: clearInterval doesn't stop intervals on Facebook,
    // which left this poll adding duplicate menu buttons forever.
    (function poll() {
      if (!window.__userscriptFloatingMenu) {
        setTimeout(poll, 100);
      } else {
        var mode = MODES[modeIndex];
        button = window.__userscriptFloatingMenu.addButton(
          mode.label,
          mode.title,
          cycleMode,
          { group: 'display', sortKey: 12 }
        );
        applyMode();
      }
    })();
  }

  if (document.body) {
    init();
  } else {
    var observer = new MutationObserver(function () {
      if (document.body) {
        observer.disconnect();
        init();
      }
    });
    // Observe document, not documentElement: at document-start <html> may not exist yet.
    observer.observe(document, { childList: true, subtree: true });
  }
})();
} catch (e) {
  console.error("[all-userscripts-bundle] dim-mode.user.js failed:", e);
}
})();

// facebook-messenger-no-header.user.js
(function () {
if (!(/^.*:\/\/.*\.facebook\.com\/messages\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['facebook-messenger-no-header']) return;
    loaded['facebook-messenger-no-header'] = true;

    function hideHeader() {
        const header = document.querySelector('nav, [role="banner"]');
        if (header) {
            header.style.display = 'none';
        }
    }

    setInterval(hideHeader, 500);
})();
} catch (e) {
  console.error("[all-userscripts-bundle] facebook-messenger-no-header.user.js failed:", e);
}
})();

// github-circleci.user.js
(function () {
if (!(/^.*:\/\/github\.com\/.*\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['github-circleci']) return;
    loaded['github-circleci'] = true;

    function getCircleCIUrl() {
        var match = window.location.pathname.match(/^\/([^/]+)\/([^/]+)(?:\/pull\/(\d+))?/);
        if (!match) return null;
        var owner = match[1];
        var repo = match[2];
        var pullNumber = match[3];
        var url = 'https://app.circleci.com/pipelines/gh/' + owner + '/' + repo;
        if (pullNumber) {
            url += '?branch=pull%2F' + pullNumber + '/head';
        }
        return url;
    }

    // Chained setTimeout, not setInterval: clearInterval doesn't stop intervals on Facebook,
    // which left this poll adding duplicate menu buttons forever.
    (function waitForMenu() {
        if (!window.__userscriptFloatingMenu) {
            setTimeout(waitForMenu, 100);
            return;
        }

        // Resolve the URL on click, not here: GitHub navigates between repos/PRs without a reload.
        window.__userscriptFloatingMenu.addButton('CI', 'Open CircleCI pipeline', function () {
            var url = getCircleCIUrl();
            if (url) window.open(url, '_blank');
        }, { group: 'dev', sortKey: 30 });
    })();
})();
} catch (e) {
  console.error("[all-userscripts-bundle] github-circleci.user.js failed:", e);
}
})();

// night-video.user.js
(function () {
if (!(/^.*:\/\/.*\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
  'use strict';

  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['night-video']) return;
  loaded['night-video'] = true;

  const STORAGE_KEY = 'night_video_v1';

  const FILTERS = [
    { id: null, gamma: 0, lineRadius: 0, dim: 0 },
    // Gamma exponent < 1 pulls apart near-black RGB values before the edge kernel
    // runs, so dark-brown/dark-blue-vs-black differences still produce a detectable edge.
    // lineRadius is the feMorphology dilate radius controlling rendered edge line thickness.
    // dim is the brightness slope applied to the original image before blending it under the edges.
    { id: 'night-video-1', gamma: 0.35, lineRadius: 2, dim: 0.1 },
    { id: 'night-video-2', gamma: 0.5, lineRadius: 2, dim: 0.1 },
    { id: 'night-video-3', gamma: 0.5, lineRadius: 2, dim: 0.2 },
  ];

  function filterTitle(filter) {
    if (!filter.id) return 'Night Video: OFF';
    return 'Night Video: Edge Detect' + (filter.dim ? ' + Dim Original' : '');
  }

  let filterIndex = 0;
  let svgFilter = null;
  let canvasMode = null;
  let button = null;

  function loadState() {
    try {
      var stored = parseInt(localStorage.getItem(STORAGE_KEY), 10);
      filterIndex = isNaN(stored) || stored < 0 || stored >= FILTERS.length ? 0 : stored;
    } catch (e) { }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, String(filterIndex));
    } catch (e) { }
  }

  function ensureSvgFilter() {
    if (svgFilter) return;
    var ns = 'http://www.w3.org/2000/svg';
    svgFilter = document.createElementNS(ns, 'svg');
    svgFilter.setAttribute('width', '0');
    svgFilter.setAttribute('height', '0');
    svgFilter.style.position = 'absolute';

    function makeConvolve(kernelMatrix, resultName, inName) {
      var m = document.createElementNS(ns, 'feConvolveMatrix');
      m.setAttribute('order', '3');
      m.setAttribute('kernelMatrix', kernelMatrix);
      m.setAttribute('preserveAlpha', 'true');
      if (inName) m.setAttribute('in', inName);
      if (resultName) m.setAttribute('result', resultName);
      return m;
    }

    function makeLinearComponentTransfer(slope, intercept, inName, resultName) {
      var ct = document.createElementNS(ns, 'feComponentTransfer');
      if (inName) ct.setAttribute('in', inName);
      if (resultName) ct.setAttribute('result', resultName);
      ['feFuncR', 'feFuncG', 'feFuncB'].forEach(function (tag) {
        var fn = document.createElementNS(ns, tag);
        fn.setAttribute('type', 'linear');
        fn.setAttribute('slope', String(slope));
        fn.setAttribute('intercept', String(intercept));
        ct.appendChild(fn);
      });
      return ct;
    }

    function makeGammaComponentTransfer(exponent, inName, resultName) {
      var ct = document.createElementNS(ns, 'feComponentTransfer');
      if (inName) ct.setAttribute('in', inName);
      if (resultName) ct.setAttribute('result', resultName);
      ['feFuncR', 'feFuncG', 'feFuncB'].forEach(function (tag) {
        var fn = document.createElementNS(ns, tag);
        fn.setAttribute('type', 'gamma');
        fn.setAttribute('amplitude', '1');
        fn.setAttribute('exponent', String(exponent));
        fn.setAttribute('offset', '0');
        ct.appendChild(fn);
      });
      return ct;
    }

    function makeDilate(radius, inName, resultName) {
      var m = document.createElementNS(ns, 'feMorphology');
      m.setAttribute('operator', 'dilate');
      m.setAttribute('radius', String(radius));
      if (inName) m.setAttribute('in', inName);
      if (resultName) m.setAttribute('result', resultName);
      return m;
    }

    // Edge detect, optionally blended over a dimmed original.
    function makeEdgeDetectFilter(id, gamma, lineRadius, dimSlope) {
      var f = document.createElementNS(ns, 'filter');
      f.setAttribute('id', id);
      f.appendChild(makeGammaComponentTransfer(gamma, 'SourceGraphic', 'contrastBoosted'));
      f.appendChild(makeConvolve('0 -1 0 -1 4 -1 0 -1 0', 'edgesRaw', 'contrastBoosted'));
      f.appendChild(makeDilate(lineRadius, 'edgesRaw', 'edges'));
      if (dimSlope) {
        f.appendChild(makeLinearComponentTransfer(dimSlope, 0, 'SourceGraphic', 'dim'));
        var blend = document.createElementNS(ns, 'feBlend');
        blend.setAttribute('mode', 'screen');
        blend.setAttribute('in', 'dim');
        blend.setAttribute('in2', 'edges');
        f.appendChild(blend);
      }
      return f;
    }

    FILTERS.forEach(function (filter) {
      if (!filter.id) return;
      svgFilter.appendChild(makeEdgeDetectFilter(filter.id, filter.gamma, filter.lineRadius, filter.dim));
    });

    document.body.appendChild(svgFilter);
  }

  function findVideo() {
    var videos = document.querySelectorAll('video');
    for (var i = 0; i < videos.length; i++) {
      if (!videos[i].paused) return videos[i];
    }
    return videos[0] || null;
  }

  function enterCanvasMode() {
    ensureSvgFilter();
    var video = findVideo();
    if (!video) return;

    var container = document.createElement('div');
    container.id = 'night-video-container';
    container.style.cssText =
      'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:999997;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;';

    var canvasArea = document.createElement('div');
    canvasArea.style.cssText = 'width:100%;height:calc(100vh - 60px);display:flex;align-items:center;justify-content:center;';

    var canvas = document.createElement('canvas');
    canvas.style.cssText =
      'filter:url(#' + FILTERS[filterIndex].id + ');width:100%;height:100%;object-fit:contain;';
    canvasArea.appendChild(canvas);
    container.appendChild(canvasArea);

    var controls = document.createElement('div');
    controls.style.cssText = 'display:flex;gap:16px;padding:12px;';

    function makeBtn(text, title, onClick) {
      var btn = document.createElement('button');
      btn.textContent = text;
      btn.title = title;
      btn.style.cssText =
        'all:initial;display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;border:2px solid #666;background-color:#333;color:#fff;font-size:18px;cursor:pointer;';
      btn.addEventListener('click', onClick);
      return btn;
    }

    controls.appendChild(makeBtn('⏪', 'Back 10s', function () { video.currentTime -= 10; }));
    controls.appendChild(makeBtn('⏯', 'Play/Pause', function () { video.paused ? video.play() : video.pause(); }));
    controls.appendChild(makeBtn('⏩', 'Forward 10s', function () { video.currentTime += 10; }));
    container.appendChild(controls);

    document.body.appendChild(container);

    var ctx = canvas.getContext('2d');

    function draw() {
      if (!canvasMode) return;
      var vw = video.videoWidth || 300;
      var vh = video.videoHeight || 150;
      if (canvas.width !== vw) canvas.width = vw;
      if (canvas.height !== vh) canvas.height = vh;
      ctx.drawImage(video, 0, 0, vw, vh);
      canvasMode.timeoutId = setTimeout(draw, 1000 / 16);
    }

    canvasMode = { container: container, canvas: canvas, ctx: ctx, video: video, timeoutId: null };
    draw();
  }

  function exitCanvasMode() {
    if (!canvasMode) return;
    clearTimeout(canvasMode.timeoutId);
    if (canvasMode.container.parentElement) {
      canvasMode.container.parentElement.removeChild(canvasMode.container);
    }
    canvasMode = null;
  }

  function apply() {
    if (filterIndex > 0) {
      exitCanvasMode();
      enterCanvasMode();
    } else {
      exitCanvasMode();
    }
    if (button) {
      button.textContent = '📺';
      button.title = filterTitle(FILTERS[filterIndex]);
    }
  }

  function cycle() {
    filterIndex = (filterIndex + 1) % FILTERS.length;
    saveState();
    apply();
  }

  function init() {
    loadState();
    // Chained setTimeout, not setInterval: clearInterval doesn't stop intervals on Facebook,
    // which left this poll adding duplicate menu buttons forever.
    (function poll() {
      if (!window.__userscriptFloatingMenu) {
        setTimeout(poll, 100);
      } else {
        button = window.__userscriptFloatingMenu.addButton(
          '📺',
          filterTitle(FILTERS[filterIndex]),
          cycle,
          { group: 'video', sortKey: 13 }
        );
        apply();
      }
    })();
  }

  if (document.body) {
    init();
  } else {
    var observer = new MutationObserver(function () {
      if (document.body) {
        observer.disconnect();
        init();
      }
    });
    // Observe document, not documentElement: at document-start <html> may not exist yet.
    observer.observe(document, { childList: true, subtree: true });
  }
})();
} catch (e) {
  console.error("[all-userscripts-bundle] night-video.user.js failed:", e);
}
})();

// poker-chip-forum-read-listings.user.js
(function () {
if (!(/^https:\/\/www\.pokerchipforum\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function() {
  'use strict';

  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['poker-chip-forum-read-listings']) return;
  loaded['poker-chip-forum-read-listings'] = true;

  // Add CSS for viewed and unviewed listings
  function addStyles() {
    if (document.getElementById('pcf-viewed-styles')) return;

    const style = document.createElement('style');
    style.id = 'pcf-viewed-styles';
    style.textContent = `
      .pcf-viewed {
        opacity: 0.5 !important;
        background-color: #262626 !important;
        max-height: 40px !important;
        overflow: hidden !important;
        position: relative;
        transition: all 0.3s ease;
      }
      
      .pcf-viewed .structItem-cell--main,
      .pcf-viewed .contentRow-main {
        padding: 4px 8px !important;
        display: flex;
        align-items: center;
      }
      
      .pcf-viewed .structItem-title,
      .pcf-viewed h3 {
        font-size: 13px !important;
        margin: 0 !important;
        line-height: 1.3 !important;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      
      .pcf-viewed .structItem-minor,
      .pcf-viewed .structItem-meta,
      .pcf-viewed .contentRow-minor,
      .pcf-viewed .contentRow-snippet,
      .pcf-viewed .structItem-cell:not(.structItem-cell--main),
      .pcf-viewed .contentRow-extra,
      .pcf-viewed .structItem-icon,
      .pcf-viewed .contentRow-figure {
        display: none !important;
      }
      
      .pcf-viewed::after {
        content: "READ";
        position: absolute;
        top: 5px;
        right: 5px;
        background: #999;
        color: white;
        padding: 2px 8px;
        font-size: 10px;
        border-radius: 3px;
        font-weight: bold;
        z-index: 10;
      }
      
      .pcf-preview-container {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 12px 0;
        border-top: 1px solid #e0e0e0;
        margin-top: 8px;
      }
      
      .pcf-image-carousel {
        position: relative;
        width: 100%;
        overflow-x: auto;
        overflow-y: hidden;
        white-space: nowrap;
        scroll-behavior: smooth;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: thin;
        scrollbar-color: #888 #f1f1f1;
      }
      
      .pcf-image-carousel::-webkit-scrollbar {
        height: 8px;
      }
      
      .pcf-image-carousel::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 4px;
      }
      
      .pcf-image-carousel::-webkit-scrollbar-thumb {
        background: #888;
        border-radius: 4px;
      }
      
      .pcf-image-carousel::-webkit-scrollbar-thumb:hover {
        background: #555;
      }
      
      .pcf-preview-image {
        height: 300px;
        width: auto;
        display: inline-block;
        margin-right: 12px;
        border-radius: 4px;
        border: 1px solid #ddd;
        vertical-align: top;
        object-fit: contain;
        cursor: pointer;
      }
      
      .pcf-preview-placeholder {
        width: 100%;
        height: 200px;
        background: #262626;
        border-radius: 4px;
        border: 1px solid #ddd;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #999;
        font-size: 14px;
      }
      
      .pcf-mark-read-btn {
        padding: 6px 12px;
        background: #4CAF50;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
        font-weight: bold;
        transition: background 0.2s;
        z-index: 1000;
        position: relative;
      }
      
      .pcf-mark-read-btn:hover {
        background: #45a049;
      }
      
      .pcf-loading {
        color: #999;
        font-size: 11px;
        font-style: italic;
      }
    `;

    document.head.appendChild(style);
  }

  // Get stored viewed listings
  function getViewedListings() {
    try {
      const stored = localStorage.getItem('pcf_viewed_listings');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  }

  // Store viewed listing
  function addViewedListing(threadId) {
    try {
      const viewed = getViewedListings();
      if (!viewed.includes(threadId)) {
        viewed.push(threadId);
        if (viewed.length > 1000) {
          viewed.splice(0, viewed.length - 1000);
        }
        localStorage.setItem('pcf_viewed_listings', JSON.stringify(viewed));
      }
    } catch (e) {
      console.warn('Could not save viewed listing:', e);
    }
  }

  // Extract thread ID from URL
  function getThreadId(url) {
    const match = url.match(/threads\/[^\/]*\.(\d+)\//);
    return match ? match[1] : null;
  }

  // Get full-size image URL from thumbnail or parent link
  function getFullSizeUrl(imgElement) {
    // First priority: Check if image is wrapped in a link (XenForo lightbox pattern)
    const parentLink = imgElement.closest('a[href]');
    if (parentLink) {
      const linkHref = parentLink.getAttribute('href');
      // If link points to an image or attachment, use that (this is the full-size version)
      if (linkHref && (/\.(jpg|jpeg|png|gif|webp)$/i.test(linkHref) || linkHref.includes('/attachments/'))) {
        return linkHref.startsWith('/') ? 'https://www.pokerchipforum.com' + linkHref : linkHref;
      }
    }

    // Fallback: try to extract full-size from the img src itself
    let imgSrc = imgElement.getAttribute('src');
    if (!imgSrc) return null;

    let fullUrl = imgSrc;

    // Remove thumbnail size parameters
    fullUrl = fullUrl.replace(/\/thumbnails\/[^\/]+/, '');
    fullUrl = fullUrl.replace(/\?thumbnail=\d+/, '');
    fullUrl = fullUrl.replace(/&thumbnail=\d+/, '');

    // XenForo attachment format: attachments/xxx.123/ to attachments/xxx.123/
    if (fullUrl.includes('/attachments/')) {
      fullUrl = fullUrl.replace(/\/attachments\/([^\/]+\.\d+)\/.*$/, '/attachments/$1/');
      // Add full parameter if not already there
      if (!fullUrl.includes('?')) {
        fullUrl += '?full=1';
      }
    }

    // Replace common thumbnail suffixes
    fullUrl = fullUrl.replace(/-thumb\.(jpg|jpeg|png|gif|webp)$/i, '.$1');
    fullUrl = fullUrl.replace(/_thumb\.(jpg|jpeg|png|gif|webp)$/i, '.$1');
    fullUrl = fullUrl.replace(/\.thumb\.(jpg|jpeg|png|gif|webp)$/i, '.$1');

    return fullUrl;
  }

  // Check if image should be filtered out based on attributes
  function shouldFilterImage(img, src) {
    const className = img.className || '';
    const width = img.getAttribute('width');
    const height = img.getAttribute('height');

    // Skip avatar/profile pictures and smilies
    if (src.includes('/avatars/') ||
      src.includes('avatar') ||
      className.includes('avatar') ||
      src.includes('/smilies/') ||
      className.includes('smilie') ||
      className.includes('emoji')) {
      return true;
    }

    // Skip images with explicit small dimensions in attributes
    if (width && height) {
      const w = parseInt(width);
      const h = parseInt(height);
      if (!isNaN(w) && !isNaN(h) && (w < 100 || h < 100)) {
        return true;
      }
    }

    // Skip common icon/button patterns
    if (src.includes('/styles/') ||
      src.includes('/icons/') ||
      src.includes('icon.') ||
      src.includes('button.')) {
      return true;
    }

    return false;
  }

  // Fetch all images from thread page (first post only)
  async function fetchPostImages(threadUrl) {
    try {
      const response = await fetch(threadUrl);
      const html = await response.text();
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      // Look for images in the first post only
      const firstPost = doc.querySelector('.message-body, .message-content, article.message');
      if (firstPost) {
        const images = [];
        const imgElements = firstPost.querySelectorAll('img[src]');

        for (const img of imgElements) {
          const src = img.getAttribute('src');

          // Filter out unwanted images
          if (shouldFilterImage(img, src)) {
            continue;
          }

          // Get full-size version (prioritizes parent link href for XenForo lightbox)
          let imageSrc = getFullSizeUrl(img);
          if (!imageSrc) continue;
          
          if (imageSrc.startsWith('/')) {
            imageSrc = 'https://www.pokerchipforum.com' + imageSrc;
          }

          // Avoid duplicates
          if (!images.includes(imageSrc)) {
            images.push(imageSrc);
          }
        }

        return images;
      }
      return [];
    } catch (e) {
      console.warn('Could not fetch thread images:', e);
      return [];
    }
  }

  // Add preview and mark-as-read button to unread listings
  async function addPreviewToListing(container, threadUrl, threadId) {
    // Check if preview already exists
    if (container.querySelector('.pcf-preview-container')) return;

    const mainCell = container.querySelector('.structItem-cell--main, .contentRow-main');
    if (!mainCell) return;

    // Create preview container
    const previewContainer = document.createElement('div');
    previewContainer.className = 'pcf-preview-container';

    // Stop all clicks within preview container from bubbling
    previewContainer.addEventListener('click', function(e) {
      e.stopPropagation();
    }, true);

    // Create carousel container
    const carouselDiv = document.createElement('div');
    carouselDiv.className = 'pcf-image-carousel';

    // Create loading placeholder
    const placeholder = document.createElement('div');
    placeholder.className = 'pcf-preview-placeholder';
    placeholder.textContent = 'Loading images...';
    carouselDiv.appendChild(placeholder);

    previewContainer.appendChild(carouselDiv);

    // Create mark as read button
    const markReadBtn = document.createElement('button');
    markReadBtn.className = 'pcf-mark-read-btn';
    markReadBtn.textContent = 'Mark as Read';

    // Handle the actual mark as read action
    const handleMarkRead = function(e) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      
      console.log('Mark as read clicked for thread:', threadId);

      addViewedListing(threadId);
      container.classList.add('pcf-viewed');
      previewContainer.remove();

      // Clean up the container - hide all extra elements
      const minorElements = container.querySelectorAll('.structItem-minor, .structItem-meta, .contentRow-minor, .contentRow-snippet, .contentRow-extra, .structItem-icon, .contentRow-figure');
      minorElements.forEach(el => el.style.display = 'none');

      const extraCells = container.querySelectorAll('.structItem-cell:not(.structItem-cell--main)');
      extraCells.forEach(el => el.style.display = 'none');

      return false;
    };

    // Prevent propagation on all events
    const stopPropagation = function(e) {
      e.stopPropagation();
      e.stopImmediatePropagation();
    };

    // Prevent touchstart and touchmove from propagating (but don't prevent default)
    markReadBtn.addEventListener('touchstart', stopPropagation, true);
    markReadBtn.addEventListener('touchmove', stopPropagation, true);
    
    // Add the actual handler on touchend (for mobile) and click (for desktop)
    markReadBtn.addEventListener('touchend', handleMarkRead, true);
    markReadBtn.addEventListener('click', handleMarkRead, true);
    
    previewContainer.appendChild(markReadBtn);

    mainCell.appendChild(previewContainer);

    // Fetch and display all images
    const imageSrcs = await fetchPostImages(threadUrl);
    if (imageSrcs.length > 0) {
      // Remove placeholder
      placeholder.remove();

      // Add all images to horizontal scroll
      imageSrcs.forEach((imageSrc) => {
        const img = document.createElement('img');
        img.className = 'pcf-preview-image';
        img.src = imageSrc;
        img.onerror = function() {
          img.remove();
        };
        carouselDiv.appendChild(img);
      });
    } else {
      placeholder.textContent = 'No Images';
    }
  }

  // Mark listings as viewed or add previews
  function processListings() {
    const viewedListings = getViewedListings();

    const selectors = [
      '.structItem-cell--main',
      '.contentRow-main',
      '.structItem-title',
      '.searchResult-title'
    ];

    let threadElements = [];

    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        threadElements = Array.from(elements);
        break;
      }
    }

    if (threadElements.length === 0) {
      threadElements = Array.from(document.querySelectorAll('a[href*="/threads/"]'))
        .map(link => link.closest('.structItem, .contentRow, .searchResult') || link.parentElement)
        .filter(el => el);
    }

    threadElements.forEach(element => {
      const linkElement = element.querySelector('a[data-tp-primary="on"], a[href*="/threads/"]');
      if (linkElement) {
        const threadId = getThreadId(linkElement.href);
        if (threadId) {
          const container = element.closest('.structItem, .contentRow, .searchResult') || element;
          if (container) {
            if (viewedListings.includes(threadId)) {
              // Mark as viewed (shrink it)
              container.classList.add('pcf-viewed');
            } else {
              // Add preview for unread
              addPreviewToListing(container, linkElement.href, threadId);
            }
          }
        }
      }
    });
  }

  // Track clicks on listings
  function trackListingClicks() {
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a[data-tp-primary="on"], a[href*="/threads/"]');
      if (link && link.href.includes('/threads/')) {
        const threadId = getThreadId(link.href);
        if (threadId) {
          addViewedListing(threadId);
        }
      }
    });
  }

  // Mark current thread as viewed
  function markCurrentThreadAsViewed() {
    const currentUrl = window.location.href;
    const threadId = getThreadId(currentUrl);
    if (threadId) {
      addViewedListing(threadId);
    }
  }

  // Check if we're on a listing page
  function isListingPage() {
    const currentUrl = window.location.href;
    return currentUrl.includes('/forums/for-sale.25/') ||
      currentUrl.includes('/search-forums/marketplace.175/') ||
      currentUrl.includes('/forums/') ||
      currentUrl.includes('/search');
  }

  // init() re-runs on pageshow and URL changes, so the listener/observer must only start once.
  let listingWatchersStarted = false;

  // Initialize
  function init() {
    addStyles();

    const currentUrl = window.location.href;

    if (isListingPage()) {
      processListings();
      if (listingWatchersStarted) return;
      listingWatchersStarted = true;
      trackListingClicks();

      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
          if (mutation.addedNodes.length > 0) {
            setTimeout(processListings, 100);
          }
        });
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true
      });

    } else if (currentUrl.includes('/threads/')) {
      markCurrentThreadAsViewed();
    }
  }

  // Wait for page to load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Handle navigation
  window.addEventListener('pageshow', function(event) {
    setTimeout(init, 100);
  });

  document.addEventListener('visibilitychange', function() {
    if (!document.hidden && isListingPage()) {
      setTimeout(processListings, 100);
    }
  });

  let lastUrl = location.href;
  new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      setTimeout(init, 500);
    }
  }).observe(document, { subtree: true, childList: true });

})();
} catch (e) {
  console.error("[all-userscripts-bundle] poker-chip-forum-read-listings.user.js failed:", e);
}
})();

// poker-clock-remove-ui.user.js
(function () {
if (!(/^.*:\/\/.*clock\.poker\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
// TODO doesn't match on website

(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['poker-clock-remove-ui']) return;
    loaded['poker-clock-remove-ui'] = true;

    setTimeout(() => {
        $('.title-container').style.display = 'none';
        $('.column h2').remove();
        $('.level-table').style.fontSize = "6vh";   
    }, 2000);
})();
} catch (e) {
  console.error("[all-userscripts-bundle] poker-clock-remove-ui.user.js failed:", e);
}
})();

// time-waste-blocker.user.js
(function () {
if (!(/^.*:\/\/.*\.youtube\.com\/.*$/.test(location.href) || /^.*:\/\/.*\.facebook\.com\/.*$/.test(location.href) || /^.*:\/\/.*\.instagram\.com\/.*$/.test(location.href) || /^.*:\/\/.*\.reddit\.com\/.*$/.test(location.href) || /^.*:\/\/.*\.apple\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['time-waste-blocker']) return;
  loaded['time-waste-blocker'] = true;

  // Each site entry is generic: the engine below only calls isCurrentSite() and
  // classify(site) (returning 'deny' | 'delay' | 'permit' | null when not ready yet),
  // then uses denyUrl, cooldownMs and regateWhileOnPage.
  const CONFIG = {
    meditation: {
      durationS: 5 * 60,
      videoUrl: 'https://www.youtube.com/watch?v=MK3lB-uY0gE',
      completionCountdownS: 15,
      breathingPatterns: [
        { name: 'Box Breathing', steps: [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]] },
        { name: '4-7-8 Breathing', steps: [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]] },
        { name: 'Simple Breathing', steps: [['Breathe in', 6], ['Breathe out', 6]] },
      ],
    },
    sites: [
      {
        name: 'YouTube',
        isCurrentSite: function () { return hostEndsWith('youtube.com'); },
        classify: classifyYoutube,
        criteria: [
          { action: 'delay', type: 'channelOrTitle', keywords: ['Naroditsky', 'Loresmith', 'Keyboard', 'Balboa'] },
          { action: 'permit', type: 'channelOrTitle', keywords: ['Meditation', 'Singing Bowls', 'ASMR', 'Exercise', 'Breathing', 'Mindfulness', 'Workout', 'Visualisation', 'Visualization', "Mind's Eye"] },
        ],
        denyUrl: 'https://www.youtube.com/feed/subscriptions',
        cooldownMs: 45 * 60 * 1000,
        // Don't interrupt a video that's already playing when the cooldown expires.
        regateWhileOnPage: false,
      },
      {
        name: 'Facebook',
        isCurrentSite: function () { return hostEndsWith('facebook.com'); },
        // Messenger URLs (message threads, media attachments) and events are permitted so
        // the delay gate only catches the newsfeed/watch/reels time-wasting surfaces.
        classify: delayUnlessMatches({ paths: [/^\/messages\//, /^\/messenger_media/, /^\/events(\/|$)/] }),
        denyUrl: null,
        cooldownMs: 30 * 60 * 1000,
        regateWhileOnPage: true,
      },
      {
        name: 'Instagram',
        isCurrentSite: function () { return hostEndsWith('instagram.com'); },
        classify: delayUnlessMatches({ paths: [/^\/direct\//] }),
        denyUrl: null,
        cooldownMs: 20 * 60 * 1000,
        regateWhileOnPage: true,
      },
      {
        name: 'Reddit',
        isCurrentSite: function () { return hostEndsWith('reddit.com'); },
        classify: delayUnlessMatches({ hosts: ['chat.reddit.com'], paths: [/^\/message\//, /^\/chat/] }),
        denyUrl: null,
        cooldownMs: 20 * 60 * 1000,
        regateWhileOnPage: true,
      },
      {
        name: 'Apple',
        isCurrentSite: function () { return hostEndsWith('apple.com'); },
        classify: delayUnlessMatches({ hosts: ['support.apple.com'] }),
        denyUrl: null,
        cooldownMs: 20 * 60 * 1000,
        regateWhileOnPage: true,
      },
    ],
  };

  function hostEndsWith(suffix) {
    return window.location.hostname.endsWith(suffix);
  }

  function delayUnlessMatches({ hosts = [], paths = [] }) {
    return function () {
      var hostname = window.location.hostname;
      var path = window.location.pathname;
      var isPermitted = hosts.includes(hostname) || paths.some(function (re) { return re.test(path); });
      return isPermitted ? 'permit' : 'delay';
    };
  }

  function queryFirst(...selectors) {
    for (const s of selectors) {
      const el = document.querySelector(s);
      if (el?.textContent?.trim()) return el;
    }
    return null;
  }

  function getVideoTitle() {
    const titleFromDoc = document.title.replace(/ - YouTube$/, '');
    if (titleFromDoc && titleFromDoc !== document.title) {
      return titleFromDoc;
    }
    const el = queryFirst(
      'h1.ytd-watch-metadata yt-formatted-string',
      'h2.slim-video-information-title .yt-core-attributed-string',
    );
    return el?.textContent?.trim() ?? '';
  }

  function getChannelName() {
    const el = queryFirst(
      'ytd-video-owner-renderer ytd-channel-name yt-formatted-string a',
      'ytm-slim-owner-renderer .slim-owner-icon-and-title .yt-core-attributed-string',
    );
    if (el?.textContent?.trim()) {
      return el.textContent.trim();
    }
    const metaChannel = document.querySelector('span[itemprop="author"] link[itemprop="name"]');
    return metaChannel?.getAttribute('content')?.trim() ?? '';
  }

  function containsKeyword(text, keywords) {
    const lower = text.toLowerCase();
    return keywords.some(function (kw) { return lower.includes(kw.toLowerCase()); });
  }

  function matchesCriterion(channel, title, criterion) {
    switch (criterion.type) {
      case 'channel':
        return containsKeyword(channel, criterion.keywords);
      case 'channelOrTitle':
        return containsKeyword(channel, criterion.keywords) || containsKeyword(title, criterion.keywords);
      default:
        return false;
    }
  }

  function classifyYoutube(site) {
    if (window.location.pathname !== '/watch') return 'permit';
    var channel = getChannelName();
    var title = getVideoTitle();
    if (!channel && !title) return null;
    for (var i = 0; i < site.criteria.length; i++) {
      if (matchesCriterion(channel, title, site.criteria[i])) return site.criteria[i].action;
    }
    return 'deny';
  }

  const COOLDOWN_STORAGE_KEY = 'yt-time-waste-blocker-last-completed';

  // IndexedDB survives Facebook's random localStorage.clear() calls, unlike localStorage.
  const IDB_NAME = 'time-waste-blocker-db';
  const IDB_STORE = 'kv';
  // iOS Safari's indexedDB.open can hang forever when the storage process is cold, so
  // every access is time-limited and a failed/stuck connection is dropped and reopened.
  const IDB_TIMEOUT_MS = 1500;
  let dbPromise = null;

  function openDb() {
    if (!dbPromise) {
      dbPromise = new Promise(function (resolve, reject) {
        var req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function () {
          req.result.createObjectStore(IDB_STORE);
        };
        req.onsuccess = function () {
          var db = req.result;
          db.onclose = db.onversionchange = function () { dbPromise = null; };
          resolve(db);
        };
        req.onerror = function () { reject(req.error); };
      });
    }
    return dbPromise;
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise(function (_resolve, reject) {
        setTimeout(function () { reject(new Error('IndexedDB timed out')); }, ms);
      }),
    ]);
  }

  // Fails closed: any error or timeout reads as "never completed", so the gate shows.
  async function readCooldown() {
    try {
      return await withTimeout(openDb().then(function (db) {
        return new Promise(function (resolve, reject) {
          var tx = db.transaction(IDB_STORE, 'readonly');
          var req = tx.objectStore(IDB_STORE).get(COOLDOWN_STORAGE_KEY);
          req.onsuccess = function () { resolve(parseInt(req.result) || 0); };
          req.onerror = function () { reject(req.error); };
        });
      }), IDB_TIMEOUT_MS);
    } catch (e) {
      dbPromise = null;
      return 0;
    }
  }

  async function writeCooldown(value) {
    try {
      var db = await withTimeout(openDb(), IDB_TIMEOUT_MS);
      db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).put(value, COOLDOWN_STORAGE_KEY);
    } catch (e) {
      // Nothing else to fall back to; just make the next access reconnect.
      dbPromise = null;
    }
  }

  function getSite() {
    return CONFIG.sites.find(function (site) { return site.isCurrentSite(); }) || null;
  }

  function pauseVideo() {
    var video = document.querySelector('video');
    if (video) video.pause();
  }

  function playVideo() {
    var video = document.querySelector('video');
    if (video) video.play();
  }

  // The overlay host lives directly under <html> (Facebook mobile swaps out <body>
  // children) with !important positioning, and its content sits in a closed shadow root
  // so page stylesheets can't hide or restyle it.
  let activeOverlay = null;

  function createOverlayShell() {
    var host = document.createElement('div');
    host.id = 'breathing-gate-overlay';
    [
      ['all', 'initial'],
      ['position', 'fixed'],
      ['inset', '0'],
      ['z-index', '2147483647'],
      ['display', 'block'],
    ].forEach(function ([prop, value]) { host.style.setProperty(prop, value, 'important'); });

    var content = document.createElement('div');
    content.style.cssText = 'width:100%;height:100%;background:rgba(0,0,0,0.95);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;color:#fff;';
    host.attachShadow({ mode: 'closed' }).appendChild(content);

    document.documentElement.appendChild(host);
    activeOverlay = host;
    syncDarkModeCounterFilter();
    return content;
  }

  // The dark-mode script inverts the whole page with a filter on <html>, which the overlay
  // inherits. Re-applying the same invert filter on the host cancels it out (as dark mode
  // does for iframes); other filters (e.g. its brief preload dim) are left alone.
  function syncDarkModeCounterFilter() {
    if (!activeOverlay) return;
    var htmlFilter = getComputedStyle(document.documentElement).filter;
    var counterFilter = /invert/.test(htmlFilter) ? htmlFilter : 'none';
    if (activeOverlay.style.getPropertyValue('filter') !== counterFilter) {
      activeOverlay.style.setProperty('filter', counterFilter, 'important');
    }
  }

  function ensureOverlayAttached() {
    if (activeOverlay && !activeOverlay.isConnected) {
      document.documentElement.appendChild(activeOverlay);
    }
    syncDarkModeCounterFilter();
  }

  function removeOverlay() {
    if (activeOverlay) {
      activeOverlay.remove();
      activeOverlay = null;
    }
  }

  // Both the breathing exercise and the post-exercise countdown drive their per-second
  // progress off the single main poll interval below, instead of owning their own timers.
  let breathing = null;
  let completion = null;

  function createBreathingOverlay() {
    var patterns = CONFIG.meditation.breathingPatterns;
    var pattern = patterns[Math.floor(Math.random() * patterns.length)];

    var content = createOverlayShell();

    var title = document.createElement('div');
    title.style.cssText = 'font-size:1.2rem;opacity:0.6;margin-bottom:2rem;';
    title.textContent = pattern.name;
    content.appendChild(title);

    var circle = document.createElement('div');
    circle.style.cssText = 'width:120px;height:120px;border-radius:50%;border:3px solid rgba(255,255,255,0.3);transition:transform 1s ease-in-out;margin-bottom:2rem;';
    content.appendChild(circle);

    var instruction = document.createElement('div');
    instruction.style.cssText = 'font-size:2rem;margin-bottom:1rem;min-height:3rem;';
    content.appendChild(instruction);

    var progress = document.createElement('div');
    progress.style.cssText = 'font-size:1rem;opacity:0.5;margin-bottom:2rem;';
    content.appendChild(progress);

    breathing = {
      pattern: pattern,
      cycles: calculateCycles(pattern),
      currentCycle: 0,
      currentStep: 0,
      secondsLeft: pattern.steps[0][1],
      circle: circle,
      instruction: instruction,
      progress: progress,
      content: content,
    };
    updateBreathingDisplay(breathing);
  }

  function calculateCycles(pattern) {
    const oneCycleDuration = pattern.steps
      .map(([_name, duration]) => duration)
      .reduce((prev, current) => prev + current, 0);
    const cycles = CONFIG.meditation.durationS / oneCycleDuration;
    return Math.ceil(cycles);
  }

  function updateBreathingDisplay(b) {
    var stepName = b.pattern.steps[b.currentStep][0];
    var stepDuration = b.pattern.steps[b.currentStep][1];
    b.instruction.textContent = stepName + '...';
    b.progress.textContent = 'Cycle ' + (b.currentCycle + 1) + ' of ' + b.cycles + '  •  ' + b.secondsLeft + 's';

    var scale = 1;
    var elapsed = stepDuration - b.secondsLeft;
    var t = elapsed / stepDuration;
    if (stepName === 'Breathe in') {
      scale = 1 + t * 0.5;
    } else if (stepName === 'Breathe out') {
      scale = 1.5 - t * 0.5;
    } else {
      scale = stepName === 'Hold' && b.currentStep > 0 && b.pattern.steps[b.currentStep - 1][0] === 'Breathe in' ? 1.5 : 1;
    }
    b.circle.style.transform = 'scale(' + scale + ')';
  }

  function tickBreathing() {
    if (document.hidden) return;
    pauseVideo();

    var b = breathing;
    b.secondsLeft--;
    if (b.secondsLeft <= 0) {
      b.currentStep++;
      if (b.currentStep >= b.pattern.steps.length) {
        b.currentStep = 0;
        b.currentCycle++;
        if (b.currentCycle >= b.cycles) {
          completeExercise(b.content);
          return;
        }
      }
      b.secondsLeft = b.pattern.steps[b.currentStep][1];
    }
    updateBreathingDisplay(b);
  }

  function completeExercise(content) {
    breathing = null;
    while (content.firstChild) content.removeChild(content.firstChild);

    var msg = document.createElement('div');
    msg.style.cssText = 'font-size:1.5rem;margin-bottom:2rem;';
    msg.textContent = 'Consider meditating instead';
    content.appendChild(msg);

    var link = document.createElement('a');
    link.href = CONFIG.meditation.videoUrl;
    link.textContent = 'Open singing bowls meditation';
    link.style.cssText = 'color:#7cb3ff;font-size:1.2rem;text-decoration:underline;margin-bottom:2rem;';
    content.appendChild(link);

    var countdown = document.createElement('div');
    countdown.style.cssText = 'font-size:1rem;opacity:0.5;';
    content.appendChild(countdown);

    var remaining = CONFIG.meditation.completionCountdownS;
    countdown.textContent = 'Video available in ' + remaining + 's';

    completion = { remaining: remaining, countdown: countdown };
  }

  function tickCompletion() {
    var c = completion;
    c.remaining--;
    if (c.remaining <= 0) {
      completion = null;
      writeCooldown(Date.now());
      removeOverlay();
      playVideo();
    } else {
      c.countdown.textContent = 'Video available in ' + c.remaining + 's';
    }
  }

  const ACTIVE_CHECK_WINDOW_MS = 30 * 1000;
  const STEADY_CHECK_INTERVAL_MS = 10 * 1000;
  const CHECK_INTERVAL_MS = 1000;

  let lastCheckedUrl = '';
  let activeWindowEndsAt = 0;
  let lastSteadyCheckAt = 0;

  async function runCheck() {
    // At document-start (the bundle's run-at) <html> may not exist yet; the poll retries.
    if (!document.documentElement) return;

    var site = getSite();
    if (!site) {
      removeOverlay();
      return;
    }

    var action = site.classify(site);
    if (action == null) return;

    if (action === 'deny') {
      if (site.denyUrl) window.location.replace(site.denyUrl);
      return;
    }

    // Re-read every time (not a cached variable) in case another tab/origin completed
    // the meditation and updated storage, or a previous poll's value went stale.
    var lastCompletedAt = await readCooldown();

    // Overlapping checks are possible (the poll is faster than the IndexedDB timeout), so
    // re-validate rather than act on a stale result: the exercise may have started, or the
    // page may have changed via SPA navigation, while IndexedDB was read.
    if (breathing || completion) return;
    if (getSite() !== site || site.classify(site) !== action) return;

    if (action === 'delay' && (Date.now() - lastCompletedAt > site.cooldownMs)) {
      pauseVideo();
      if (!activeOverlay) {
        createBreathingOverlay();
      }
    } else {
      removeOverlay();
    }
  }

  // Single 1s poll drives everything: SPA navigation detection (no popstate on these
  // sites, with a 30s active window afterwards to catch delayed page loads), a slower
  // steady-state check so an expiring cooldown re-gates on sites that opt in, the
  // breathing exercise countdown, and the post-exercise "video available in Ns" countdown.
  setInterval(function () {
    if (breathing || completion) {
      // Bail out of the exercise/countdown if the user navigated away from a gated
      // site entirely (e.g. via the address bar), instead of leaving them stuck.
      if (!getSite()) {
        breathing = null;
        completion = null;
        removeOverlay();
        return;
      }
      ensureOverlayAttached();
      if (breathing) {
        tickBreathing();
      } else {
        tickCompletion();
      }
      return;
    }

    var now = Date.now();
    var urlChanged = window.location.href !== lastCheckedUrl;
    if (urlChanged) {
      lastCheckedUrl = window.location.href;
      activeWindowEndsAt = now + ACTIVE_CHECK_WINDOW_MS;
    }
    if (urlChanged || now < activeWindowEndsAt) {
      runCheck();
    } else if (getSite()?.regateWhileOnPage && now - lastSteadyCheckAt >= STEADY_CHECK_INTERVAL_MS) {
      lastSteadyCheckAt = now;
      runCheck();
    }
  }, CHECK_INTERVAL_MS);

  // Returning to a backgrounded tab (or a bfcache restore) re-checks immediately on
  // sites that opt in, rather than waiting for the next steady-state poll.
  function recheckOnReturn() {
    if (document.hidden || breathing || completion) return;
    if (!getSite()?.regateWhileOnPage) return;
    activeWindowEndsAt = Date.now() + ACTIVE_CHECK_WINDOW_MS;
    runCheck();
  }
  document.addEventListener('visibilitychange', recheckOnReturn);
  window.addEventListener('pageshow', recheckOnReturn);

  // Initial page load.
  lastCheckedUrl = window.location.href;
  activeWindowEndsAt = Date.now() + ACTIVE_CHECK_WINDOW_MS;
  runCheck();
})();
} catch (e) {
  console.error("[all-userscripts-bundle] time-waste-blocker.user.js failed:", e);
}
})();

// watch-south-park-iframe-popup-blocker.user.js
(function () {
if (!(/^https:\/\/myvidplay\.com\/.*$/.test(location.href) || /^https:\/\/.*\.myvidplay\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function() {
  'use strict';

  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['watch-south-park-iframe-popup-blocker']) return;
  loaded['watch-south-park-iframe-popup-blocker'] = true;

  // Completely disable window.open
  window.open = function() {
    console.log('[MyVidPlay] Blocked window.open');
    return window;
  };

  // Block all forms of navigation that open new windows
  const blockNewWindow = (e) => {
    const target = e.target;
    const link = target.closest ? target.closest('a') : null;
    
    if (link) {
      if (link.target === '_blank' || link.target === '_new') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        console.log('[MyVidPlay] Blocked _blank link');
        return false;
      }
      
      // Block external links entirely (except video sources)
      if (link.href && !link.href.includes('myvidplay.com') && !link.href.startsWith('#')) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        console.log('[MyVidPlay] Blocked external link:', link.href);
        return false;
      }
    }
    
    // Block clicks on overlay divs that might trigger popups
    if (target.tagName === 'DIV' && !target.closest('video')) {
      const computedStyle = window.getComputedStyle(target);
      const isOverlay = computedStyle.position === 'absolute' || 
                        computedStyle.position === 'fixed';
      
      if (isOverlay && parseInt(computedStyle.zIndex) > 100) {
        console.log('[MyVidPlay] Blocked suspicious overlay click');
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }
    }
  };

  // Capture all mouse events that could trigger popups
  ['mousedown', 'mouseup', 'click', 'auxclick', 'contextmenu'].forEach(eventType => {
    document.addEventListener(eventType, blockNewWindow, true);
  });

  // Block keyboard shortcuts that might open popups (Ctrl+click, etc)
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) {
      console.log('[MyVidPlay] Blocked modified key event');
      // Don't fully block, just log for now
    }
  }, true);

  // Prevent popunder technique
  let lastFocus = Date.now();
  window.addEventListener('blur', function() {
    if (Date.now() - lastFocus < 1000) {
      setTimeout(() => window.focus(), 10);
      console.log('[MyVidPlay] Blocked popunder');
    }
  });

  window.addEventListener('focus', function() {
    lastFocus = Date.now();
  });

  // Override createElement to neuter link creation
  const originalCreateElement = document.createElement.bind(document);
  document.createElement = function(tag) {
    const el = originalCreateElement(tag);
    
    if (tag.toLowerCase() === 'a') {
      // Prevent target="_blank" from being set
      Object.defineProperty(el, 'target', {
        set: function(val) {
          if (val === '_blank' || val === '_new') {
            console.log('[MyVidPlay] Blocked target setter');
            return;
          }
          this.setAttribute('target', val);
        },
        get: function() {
          return this.getAttribute('target') || '';
        }
      });
    }
    
    return el;
  };

  // Block setAttribute for target="_blank"
  const originalSetAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function(name, value) {
    if (name === 'target' && (value === '_blank' || value === '_new')) {
      console.log('[MyVidPlay] Blocked setAttribute target="_blank"');
      return;
    }
    return originalSetAttribute.call(this, name, value);
  };

  // Remove onclick handlers that might open popups
  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) {
          // Remove onclick from suspicious elements
          if (node.onclick) {
            node.onclick = null;
            console.log('[MyVidPlay] Removed onclick handler');
          }
          
          // Fix any _blank links
          if (node.querySelectorAll) {
            const links = node.querySelectorAll('a[target="_blank"], a[target="_new"]');
            links.forEach(link => {
              link.removeAttribute('target');
              console.log('[MyVidPlay] Removed target from dynamic link');
            });
          }
        }
      });
    });
  });

  // Start observing when body is available
  const startObserver = () => {
    if (document.body) {
      observer.observe(document.body, { 
        childList: true, 
        subtree: true,
        attributes: true,
        attributeFilter: ['target', 'onclick']
      });
      console.log('[MyVidPlay] Observer started');
    } else {
      setTimeout(startObserver, 10);
    }
  };
  
  startObserver();

  // Nuclear option: block all clicks except on video element
  let videoClickAllowed = false;
  document.addEventListener('click', (e) => {
    const video = e.target.closest('video');
    if (!video && !videoClickAllowed) {
      const isVideoControl = e.target.closest('[class*="control"]') || 
                            e.target.closest('[class*="play"]') ||
                            e.target.closest('button');
      
      if (!isVideoControl) {
        console.log('[MyVidPlay] Blocked non-video click');
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }
    }
  }, true);

  console.log('[MyVidPlay] Enhanced Pop-up Blocker active');
})();
} catch (e) {
  console.error("[all-userscripts-bundle] watch-south-park-iframe-popup-blocker.user.js failed:", e);
}
})();

// watch-south-park-popup-blocker.user.js
(function () {
if (!(/^https:\/\/watchsouthpark\.tv\/.*$/.test(location.href) || /^https:\/\/.*\.watchsouthpark\.tv\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function() {
  'use strict';

  // Run once per window (e.g. bundle + individual install).
  var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
  if (loaded['watch-south-park-popup-blocker']) return;
  loaded['watch-south-park-popup-blocker'] = true;

  // Prevent new tabs/windows from opening
  function blockPopups() {
    // Override window.open
    const originalOpen = window.open;
    window.open = function() {
      console.log('Blocked popup attempt');
      return null;
    };

    // Block target="_blank" links
    document.addEventListener('click', function(e) {
      const link = e.target.closest('a');
      if (link && (link.target === '_blank' || link.target === '_new')) {
        e.preventDefault();
        e.stopPropagation();
        console.log('Blocked new tab link');
        return false;
      }
    }, true);

    // Block programmatic window opening attempts
    const originalCreateElement = document.createElement;
    document.createElement = function(tagName) {
      const element = originalCreateElement.call(document, tagName);
      if (tagName.toLowerCase() === 'a') {
        element.addEventListener('click', function(e) {
          if (this.target === '_blank' || this.target === '_new') {
            e.preventDefault();
            e.stopPropagation();
            console.log('Blocked dynamically created new tab link');
            return false;
          }
        });
      }
      return element;
    };
  }

  // Initialize popup blocking immediately
  blockPopups();

  // Monitor for dynamically added elements and reapply popup blocking
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      mutation.addedNodes.forEach(function(node) {
        if (node.nodeType === 1) { // Element node
          // Check for new links with target="_blank"
          const newLinks = node.querySelectorAll ? node.querySelectorAll('a[target="_blank"], a[target="_new"]') : [];
          newLinks.forEach(function(link) {
            link.addEventListener('click', function(e) {
              e.preventDefault();
              e.stopPropagation();
              console.log('Blocked dynamically added new tab link');
              return false;
            });
          });
        }
      });
    });
  });

  // Observe document, not body/documentElement: at document-start <html> may not exist yet.
  observer.observe(document, {
    childList: true,
    subtree: true
  });

  console.log('South Park TV Pop-up Blocker active');
})();
} catch (e) {
  console.error("[all-userscripts-bundle] watch-south-park-popup-blocker.user.js failed:", e);
}
})();

// youtube-block-autoplay.user.js
(function () {
if (!(/^.*:\/\/www\.youtube\.com\/.*$/.test(location.href) || /^.*:\/\/youtube\.com\/.*$/.test(location.href) || /^.*:\/\/m\.youtube\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['youtube-block-autoplay']) return;
    loaded['youtube-block-autoplay'] = true;

    const BLOCK_AUTOPLAY_BTN_ID = 'yt-block-playlist-autoplay-btn';
    const STORAGE_KEY = 'yt-block-playlist-autoplay';
    let blockAutoplayEnabled = localStorage.getItem(STORAGE_KEY) !== 'false';
    let userInitiatedSkip = false;

    function isPlaylist() {
        return new URLSearchParams(window.location.search).has('list');
    }

    function markUserSkip() {
        userInitiatedSkip = true;
        setTimeout(() => { userInitiatedSkip = false; }, 3000);
    }

    const SVG_NS = 'http://www.w3.org/2000/svg';

    function buildBlockAutoplaySvg() {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', '24');
        svg.setAttribute('height', '24');
        svg.style.opacity = 1;

        const path = document.createElementNS(SVG_NS, 'path');
        path.setAttribute('d', 'M8 19l11-7L8 5v14zM19 5v14h3V5h-3z');
        path.setAttribute('fill', 'white');
        svg.appendChild(path);

        if (blockAutoplayEnabled) {
            const line = document.createElementNS(SVG_NS, 'line');
            line.setAttribute('x1', '4');
            line.setAttribute('y1', '20');
            line.setAttribute('x2', '20');
            line.setAttribute('y2', '4');
            line.setAttribute('stroke', '#ff4444');
            line.setAttribute('stroke-width', '3');
            line.setAttribute('stroke-linecap', 'round');
            svg.appendChild(line);
        }

        return svg;
    }

    function updateBlockAutoplayButton() {
        const btn = document.getElementById(BLOCK_AUTOPLAY_BTN_ID);
        if (!btn) return;
        btn.replaceChildren(buildBlockAutoplaySvg());
        btn.title = blockAutoplayEnabled
            ? 'Playlist autoplay blocked (click to allow)'
            : 'Playlist autoplay allowed (click to block)';
    }

    function createBlockAutoplayButton() {
        if (document.getElementById(BLOCK_AUTOPLAY_BTN_ID)) return;
        const loopRenderer = document.querySelector('ytd-playlist-loop-button-renderer') || document.querySelector('ytm-playlist-loop-button-renderer');
        if (!loopRenderer) return;

        const btn = document.createElement('button');
        btn.id = BLOCK_AUTOPLAY_BTN_ID;
        btn.style.cssText = 'background:none;border:none;cursor:pointer;width:40px;height:40px;padding:8px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;vertical-align:middle;';
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            blockAutoplayEnabled = !blockAutoplayEnabled;
            localStorage.setItem(STORAGE_KEY, blockAutoplayEnabled);
            updateBlockAutoplayButton();
        });
        loopRenderer.before(btn);
        updateBlockAutoplayButton();
    }

    function blockVideoNearEnd() {
        const video = document.querySelector('video');
        if (!video || video.paused) return;
        if (!blockAutoplayEnabled || !isPlaylist() || userInitiatedSkip) return;
        if (video.duration > 0 && video.duration - video.currentTime < 1.5) {
            video.pause();
        }
    }

    function setupVideoEndedListener() {
        const video = document.querySelector('video');
        if (!video || video._blockAutoplaySetup) return;
        video._blockAutoplaySetup = true;

        video.addEventListener('ended', (e) => {
            if (!blockAutoplayEnabled || !isPlaylist() || userInitiatedSkip) {
                userInitiatedSkip = false;
                return;
            }
            e.stopImmediatePropagation();
            e.preventDefault();
            video.pause();
        }, true);
    }

    function interceptPlayerNextVideo() {
        const player = document.getElementById('movie_player');
        if (!player?.nextVideo) return;
        if (player.nextVideo._isAutoplayBlockWrapper) return;

        const original = player.nextVideo.bind(player);
        const wrapper = function () {
            if (blockAutoplayEnabled && isPlaylist() && !userInitiatedSkip) {
                const video = document.querySelector('video');
                if (video) video.pause();
                return;
            }
            userInitiatedSkip = false;
            return original();
        };
        wrapper._isAutoplayBlockWrapper = true;
        player.nextVideo = wrapper;
    }

    function setupNextButtonTracking() {
        const btn = document.querySelector('.ytp-next-button');
        if (!btn || btn._blockAutoplayTracked) return;
        btn._blockAutoplayTracked = true;
        btn.addEventListener('click', markUserSkip, true);
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'N' && e.shiftKey) markUserSkip();
    }, true);

    setInterval(() => {
        blockVideoNearEnd();
        createBlockAutoplayButton();
        updateBlockAutoplayButton();
        setupVideoEndedListener();
        interceptPlayerNextVideo();
        setupNextButtonTracking();
    }, 250);
})();
} catch (e) {
  console.error("[all-userscripts-bundle] youtube-block-autoplay.user.js failed:", e);
}
})();

// youtube-no-comments.user.js
(function () {
if (!(/^.*:\/\/.*\.youtube\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['youtube-no-comments']) return;
    loaded['youtube-no-comments'] = true;

    function hideComments() {
        document.querySelectorAll(
            'ytd-comments#comments, ytm-comment-section-renderer, #comment-teaser, ytm-engagement-panel-section-list-renderer[target-id="comment-item-section"]'
        ).forEach(function (el) {
            el.style.display = 'none';
        });

        document.querySelectorAll('yt-video-metadata-carousel-view-model').forEach(function (el) {
            if (el.querySelector('yt-comment-teaser-carousel-item-view-model, yt-comment-input-box-carousel-item-view-model')) {
                el.style.display = 'none';
            }
        });
    }

    setInterval(hideComments, 500);
})();
} catch (e) {
  console.error("[all-userscripts-bundle] youtube-no-comments.user.js failed:", e);
}
})();

// youtube-no-subscriptions.user.js
(function () {
if (!(/^.*:\/\/.*\.youtube\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['youtube-no-subscriptions']) return;
    loaded['youtube-no-subscriptions'] = true;

    const REDIRECT_URL = 'https://www.youtube.com/watch?v=MK3lB-uY0gE';

    let lastRedirectedAt = 0;

    setInterval(() => {
        const isSubscriptionsPage = window.location.href.match(/youtube\.com\/feed\/subscriptions/);
        if (isSubscriptionsPage && Date.now() - lastRedirectedAt > 2000) {
            window.location.replace(REDIRECT_URL);
            lastRedirectedAt = Date.now();
        }
    }, 500);
})();
} catch (e) {
  console.error("[all-userscripts-bundle] youtube-no-subscriptions.user.js failed:", e);
}
})();

// youtube-no-suggestions.user.js
(function () {
if (!(/^.*:\/\/.*\.youtube\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['youtube-no-suggestions']) return;
    loaded['youtube-no-suggestions'] = true;

    // YouTube Music's home page is wanted; only the main site's homepage feed is blocked.
    const isMusic = window.location.hostname === 'music.youtube.com';

    function isMainHomepage() {
        return !isMusic && (window.location.pathname === '/' || window.location.pathname === '/feed');
    }

    function hideSuggestions() {
        document.querySelectorAll(
            [
                'ytd-watch-next-secondary-results-renderer',
                '#related',
                '.ytp-endscreen-content',
                'ytd-compact-video-renderer',
                'yt-lockup-view-model',
                'ytm-related-video-list-renderer',
                'ytm-item-section-renderer[section-identifier="related-items"]',
            ].join(', ')
        ).forEach(function (el) {
            el.style.display = 'none';
        });

        if (isMainHomepage()) {
            const grid = document.querySelector('ytd-rich-grid-renderer, ytd-two-column-browse-results-renderer');
            if (grid) {
                grid.style.display = 'none';
            }
        }
    }

    function redirectHomepage() {
        if (isMainHomepage()) {
            window.location.replace('https://www.youtube.com/feed/subscriptions');
        }
    }

    redirectHomepage();
    setInterval(hideSuggestions, 500);
})();
} catch (e) {
  console.error("[all-userscripts-bundle] youtube-no-suggestions.user.js failed:", e);
}
})();

// youtube-redirect.user.js
(function () {
if (!(/^.*:\/\/.*\.youtube\.com\/.*$/.test(location.href))) return;
if (window.__userscriptsBundleDisabled) return;
try {
(function () {
    // Run once per window (e.g. bundle + individual install).
    var loaded = window.__userscriptsLoaded = window.__userscriptsLoaded || {};
    if (loaded['youtube-redirect']) return;
    loaded['youtube-redirect'] = true;

    const getDesiredYoutubeRedirectUrl = () => {
        if (window.location.href.match(/music.youtube.com/)) {
            return;
        }

        if (window.location.href.match(/youtube.com\/?$/)) {
            return 'https://www.youtube.com/feed/subscriptions';
        }

        const shortsMatch = window.location.href.match(/.*youtube.com\/shorts\/(.*)?$/)
        if (shortsMatch) {
            const shortId = shortsMatch[1];
            return window.location.href.replace('shorts/', 'watch?v=');
        }
    }
    let lastReplacedYoutubeURLAt = 0;

    setInterval(() => {
        const desiredUrl = getDesiredYoutubeRedirectUrl();
        if (desiredUrl && window.location.href !== desiredUrl && Date.now() - lastReplacedYoutubeURLAt > 2000) {
            window.location.replace(desiredUrl);
            lastReplacedYoutubeURLAt = Date.now();
        }
    }, 200);
})();
} catch (e) {
  console.error("[all-userscripts-bundle] youtube-redirect.user.js failed:", e);
}
})();
