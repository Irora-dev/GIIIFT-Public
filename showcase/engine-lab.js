/* GIIIFT box lab — Canva-style editor UI over the box engine (window.GIIIFTBox).
 * Left tool-rail · canvas with on-box controls · contextual property panel.
 * The engine/doc model is untouched; this file is purely the authoring UI. */
(function () {
  "use strict";
  var GBX = window.GIIIFTBox;
  if (!GBX) { console.error("[box lab] GIIIFTBox not loaded"); return; }

  /* ---------------- helpers ---------------- */
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function $(s) { return document.querySelector(s); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function clamp01(v) { return clamp(v, 0, 1); }
  function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }
  function esc(s) { var d = document.createElement("div"); d.textContent = String(s == null ? "" : s); return d.innerHTML; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function isTextEntry(a) { return !!(a && (/^(input|textarea)$/i.test(a.tagName) || a.isContentEditable)); }
  var ADMIN = /[?&]admin\b/.test(location.search);   // ?admin unlocks in-browser panel authoring: drop/paste art + export a face as a registered panel
  function reducedMotion() { try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  function isMobile() { try { return window.matchMedia("(max-width:980px)").matches; } catch (e) { return false; } }

  /* ---------------- icons (stroke SVG) ---------------- */
  var S = function (inner) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + inner + "</svg>"; };
  var ICONS = {
    templates: S('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    box: S('<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>'),
    faces: S('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/>'),
    layers: S('<path d="M12 3 2 9l10 6 10-6z"/><path d="M2 15l10 6 10-6"/>'),
    stickers: S('<path d="M12 2l2.6 6.3 6.8.5-5.2 4.4 1.6 6.6L12 16.8 6.2 19.8l1.6-6.6L2.6 8.8l6.8-.5z"/>'),
    panels: S('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 4 20 21M20 3 4 20" stroke-opacity=".4"/>'),
    gift: S('<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9S9.5 3 7 4.5 9 9 12 9zM12 9s2.5-6 5-4.5S15 9 12 9z"/>'),
    code: S('<path d="M8 6 3 12l5 6M16 6l5 6-5 6"/>'),
    props: S('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),
    undo: S('<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-1"/>'),
    redo: S('<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h1"/>'),
    dup: S('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
    fwd: S('<path d="M12 20V4M5 11l7-7 7 7"/>'),
    back: S('<path d="M12 4v16M5 13l7 7 7-7"/>'),
    trash: S('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
    help: S('<circle cx="12" cy="12" r="10"/><path d="M9.1 9.2a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4"/><path d="M12 17h.01"/>'),
    open: S('<path d="M3 9l9-6 9 6v10l-9 5-9-5z"/><path d="M3 9l9 5 9-5"/>'),
    edit: S('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    orbit: S('<path d="M21 12a9 9 0 1 1-2.6-6.3"/><path d="M21 3v5h-5"/>'),
    unfold: S('<rect x="9" y="2.5" width="6" height="6" rx="1"/><rect x="2" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/><rect x="16" y="9" width="6" height="6" rx="1"/><rect x="9" y="15.5" width="6" height="6" rx="1"/>'),
    ctrx: S('<path d="M12 3v18" stroke-dasharray="3 3"/><rect x="6" y="9" width="12" height="6" rx="1.5"/>'),
    ctry: S('<path d="M3 12h18" stroke-dasharray="3 3"/><rect x="9" y="6" width="6" height="12" rx="1.5"/>'),
    eyedrop: S('<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.9.9a2.1 2.1 0 1 1-3 3l-.9-.9"/>'),
  };
  function ICON(k) { return ICONS[k] || ""; }

  /* ---------------- constants ---------------- */
  var FACES = ["front", "back", "left", "right", "top", "bottom"];
  var FACE_VIEW = { front: [0, -6], back: [180, 0], left: [90, 0], right: [-90, 0], top: [0, -86], bottom: [0, 86] };
  var FONTS = Object.keys(GBX.FONTS);                       // full engine library, insertion order = curated order
  var FONT_CATS = [["classic", "Classic"], ["bold", "Bold"], ["fun", "Fun"], ["script", "Script"], ["tech", "Tech"], ["loud", "Loud"], ["dark", "Dark"]];
  function fontMeta(k) { return (GBX.FONT_META || {})[k] || { name: k, cat: "bold", vibe: [] }; }
  var LAYER_ICON = { text: "T", graffiti: "✎", stamp: "◈", note: "✉", label: "▤", sticker: "★", art: "▢", shape: "▰", frame: "⬚", qr: "▦", seal: "✦", postmark: "◉", barcode: "‖", decal: "❖", fade: "◧" };
  var LAYER_NAME = { sticker: "Glyph", decal: "Sticker", text: "Text", graffiti: "Graffiti", stamp: "Stamp", note: "Note", label: "Label", art: "Art", shape: "Shape", frame: "Photo frame", qr: "QR code", seal: "Seal", postmark: "Postmark", barcode: "Barcode", fade: "Fade" };
  var ADD_TYPES = ["text", "graffiti", "stamp", "note", "label", "sticker", "art", "shape", "frame", "qr", "fade", "seal", "postmark", "barcode"];
  var ELEMENT_SCALE = 0.8;   // owner tune (2026-06-11): freshly placed elements land ~20% smaller — scales size/w/h at place time (fades stay full-bleed; templates and existing docs untouched)
  var LAYER_DEFAULTS = {
    text: { t: "text", value: "Your text", x: .5, y: .5, w: .72, font: "display", size: .11, weight: 600, color: "#fde68a", align: "center", italic: true, rotate: 0, lineHeight: 1.05, letterSpacing: 0, style: "plain", outline1: "#ffffff", outline2: "#111111", effect: "none", effectColor: "#ffe066", curve: 0, fillKind: "solid", fill2: "#7c3aed", fillAngle: 135, finish: "none" },
    graffiti: { t: "graffiti", value: "note!", x: .5, y: .82, w: .6, font: "marker", size: .08, color: "#a7f3d0", rotate: -3, lineHeight: 1, letterSpacing: 0, style: "plain", outline1: "#ffffff", outline2: "#111111", effect: "none", effectColor: "#ffe066", curve: 0, fillKind: "solid", fill2: "#7c3aed", fillAngle: 135, finish: "none" },
    stamp: { t: "stamp", value: "FRAGILE", x: .78, y: .16, size: .06, color: "#ff5a5a", rotate: 8 },
    note: { t: "note", label: "a note", value: "see you soon", x: .5, y: .72, w: .6, color: "#fde68a", rotate: 0 },
    label: { t: "label", title: "PRIORITY", to: "To: friend", from: "From: you", x: .34, y: .5, w: .5, rotate: -5 },
    sticker: { t: "sticker", value: "★", x: .5, y: .5, size: .13, rotate: 0 },
    art: { t: "art", src: "", fit: "cover", zoom: 1, x: .5, y: .5, w: .55, h: .55, radius: .04, rotate: 0, brightness: 1, contrast: 1, saturate: 1, blur: 0, sepia: 0, outlineW: 0, outlineColor: "#ffffff", softShadow: 0 },
    seal: { t: "seal", value: "✦", x: .5, y: .45, size: .28, color: "#fde68a", rotate: 0 },
    postmark: { t: "postmark", value: "WRAPPED WITH CARE", x: .5, y: .4, size: .3, color: "#fde68a", rotate: -8 },
    barcode: { t: "barcode", color: "#fde68a", x: .5, y: .7, w: .5, rotate: 0 },
    fade: { t: "fade", kind: "linear", color: "#000000", angle: 0, opacity: 1, x: .5, y: .75, w: 1, h: .55, rotate: 0 },
    shape: { t: "shape", shape: "rect", fill: "#fde68a", fillKind: "solid", fill2: "#7c3aed", fillAngle: 135, stroke: "#111111", strokeW: 0, strokeStyle: "solid", radius: .12, x: .5, y: .5, w: .5, h: .2, opacity: 1, rotate: 0 },
    frame: { t: "frame", frame: "circle", src: "", stroke: "#ffffff", strokeW: 0, radius: .16, x: .5, y: .5, w: .42, h: .42, opacity: 1, rotate: 0 },
    qr: { t: "qr", value: "https://giiift.com/g/your-gift", ecc: "M", dark: "#11141b", light: "#ffffff", x: .5, y: .5, w: .4, opacity: 1, rotate: 0 },
  };
  var RG = function (min, max, step, unit) { return { k: "range", min: min, max: max, step: step, unit: unit || "" }; };
  var POS = [["x", RG(0, 1, .01)], ["y", RG(0, 1, .01)], ["rotate", RG(-180, 180, 1, "°")], ["anim", "anim"], ["blend", "blendkind"], ["shadow", "shadowkind"], ["distress", "distresskind"]];
  var BLEND_OPTS = [{ value: "normal", label: "Normal" }, { value: "multiply", label: "Multiply" }, { value: "screen", label: "Screen" }, { value: "overlay", label: "Overlay" }, { value: "soft-light", label: "Soft Light" }, { value: "hard-light", label: "Hard Light" }, { value: "darken", label: "Darken" }, { value: "lighten", label: "Lighten" }, { value: "color-dodge", label: "Color Dodge" }, { value: "color-burn", label: "Color Burn" }, { value: "difference", label: "Difference" }, { value: "exclusion", label: "Exclusion" }, { value: "hue", label: "Hue" }, { value: "saturation", label: "Saturation" }, { value: "color", label: "Color" }, { value: "luminosity", label: "Luminosity" }];
  var LAYER_FIELDS = {
    text: [["value", "text"], ["textStyle", "textstyles"], ["font", "font"], ["finish", "textfinish"], ["size", RG(.02, .4, .005)], ["weight", RG(100, 900, 50)], ["lineHeight", RG(.7, 2.5, .05)], ["letterSpacing", RG(-.1, .6, .01, "em")], ["color", "color"], ["outline1", "color"], ["outline2", "color"], ["effect", "texteffect"], ["effectColor", "color"], ["curve", RG(-180, 180, 1, "°")], ["fillKind", "fillkind"], ["fill2", "color"], ["fillAngle", RG(0, 360, 1, "°")], ["fillImage", "textimage"], ["align", "align"], ["italic", "bool"], ["w", RG(.05, 1, .01)]].concat(POS),
    graffiti: [["value", "text"], ["textStyle", "textstyles"], ["font", "font"], ["finish", "textfinish"], ["size", RG(.02, .4, .005)], ["lineHeight", RG(.7, 2.5, .05)], ["letterSpacing", RG(-.1, .6, .01, "em")], ["color", "color"], ["outline1", "color"], ["outline2", "color"], ["effect", "texteffect"], ["effectColor", "color"], ["curve", RG(-180, 180, 1, "°")], ["fillKind", "fillkind"], ["fill2", "color"], ["fillAngle", RG(0, 360, 1, "°")], ["fillImage", "textimage"], ["w", RG(.05, 1, .01)]].concat(POS),
    stamp: [["value", "text"], ["color", "color"], ["size", RG(.03, .16, .005)]].concat(POS),
    note: [["label", "text"], ["value", "textarea"], ["color", "color"], ["w", RG(.2, 1, .01)]].concat(POS),
    label: [["title", "text"], ["to", "text"], ["from", "text"], ["w", RG(.25, 1, .01)]].concat(POS),
    sticker: [["value", "text"], ["glyphs", "glyphgrid"], ["size", RG(.04, .3, .005)]].concat(POS),
    art: [["src", "text"], ["fit", "fit"], ["zoom", RG(1, 4, .05, "×")], ["opacity", RG(0, 1, .05)], ["look", "artlooks"], ["brightness", RG(0, 2, .05, "×")], ["contrast", RG(0, 2, .05, "×")], ["saturate", RG(0, 2, .05, "×")], ["blur", RG(0, .04, .002)], ["sepia", RG(0, 1, .05)], ["duotone", "duotone"], ["outlineW", RG(0, .05, .002)], ["outlineColor", "color"], ["softShadow", RG(0, 1, .05)], ["flipX", "bool"], ["flipY", "bool"], ["w", RG(.1, 1, .01)], ["h", RG(.1, 1, .01)], ["radius", RG(0, .5, .01)]].concat(POS),
    seal: [["value", "text"], ["color", "color"], ["size", RG(.08, .5, .01)]].concat(POS),
    postmark: [["value", "text"], ["color", "color"], ["size", RG(.08, .5, .01)]].concat(POS),
    barcode: [["color", "color"], ["w", RG(.1, 1, .01)]].concat(POS),
    decal: [["id", "decalid"], ["", "matchbox"], ["bg", "color"], ["ink", "color"], ["w", RG(.08, 1, .01)], ["h", RG(.08, 1, .01)]].concat(POS),
    fade: [["kind", "fadekind"], ["color", "color"], ["angle", RG(0, 360, 1, "°")], ["opacity", RG(0, 1, .05)], ["w", RG(.05, 1, .01)], ["h", RG(.05, 1, .01)]].concat(POS),
    shape: [["shape", "shapekind"], ["fill", "color"], ["fillKind", "fillkind"], ["fill2", "color"], ["fillAngle", RG(0, 360, 1, "°")], ["fillFade", "bool"], ["stroke", "color"], ["strokeW", RG(0, .06, .002)], ["strokeStyle", "strokestyle"], ["radius", RG(0, .5, .01)], ["opacity", RG(0, 1, .05)], ["flipX", "bool"], ["flipY", "bool"], ["w", RG(.02, 1, .01)], ["h", RG(.02, 1, .01)]].concat(POS),
    frame: [["frame", "framekind"], ["treatment", "frametreat"], ["caption", "text"], ["src", "framephoto"], ["stroke", "color"], ["strokeW", RG(0, .06, .002)], ["radius", RG(0, .5, .01)], ["opacity", RG(0, 1, .05)], ["w", RG(.05, 1, .01)], ["h", RG(.05, 1, .01)]].concat(POS),
    qr: [["value", "text"], ["ecc", "qrecc"], ["dark", "color"], ["transparentBg", "qrtransp"], ["light", "color"], ["opacity", RG(0, 1, .05)], ["w", RG(.15, 1, .01)]].concat(POS),
  };
  var SHAPE_OPTS = [{ value: "rect", label: "▭" }, { value: "ellipse", label: "●" }, { value: "line", label: "▬" }, { value: "triangle", label: "▲" }, { value: "star", label: "★" }, { value: "diamond", label: "◆" }, { value: "heart", label: "♥" }, { value: "arrow", label: "➤" }, { value: "bubble", label: "💬" }, { value: "burst", label: "✸" }, { value: "ribbon", label: "🔖" }];
  var FRAME_OPTS = [{ value: "circle", label: "●" }, { value: "rounded", label: "▢" }, { value: "rect", label: "▭" }, { value: "heart", label: "♥" }, { value: "star", label: "★" }, { value: "triangle", label: "▲" }, { value: "hexagon", label: "⬢" }, { value: "blob", label: "☁" }];
  var FRAMETREAT_OPTS = [{ value: "none", label: "None" }, { value: "polaroid", label: "Polaroid" }, { value: "tape", label: "Tape" }, { value: "torn", label: "Torn" }, { value: "film", label: "Film" }];
  var PRESETS = [
    { name: "Aurora", c1: "#7c3aed", c2: "#ec4899", accent: "#fde68a", finish: "gradient" },
    { name: "Mint", c1: "#059669", c2: "#34d399", accent: "#ecfeff", finish: "gradient" },
    { name: "Sunset", c1: "#f97316", c2: "#ef4444", accent: "#fff7ed", finish: "gradient" },
    { name: "Ocean", c1: "#0ea5e9", c2: "#6366f1", accent: "#e0f2fe", finish: "gradient" },
    { name: "Holo", c1: "#22d3ee", c2: "#a855f7", accent: "#f5f3ff", finish: "holo" },
    { name: "Noir", c1: "#374151", c2: "#111827", accent: "#9ca3af", finish: "matte" },
    { name: "Gold", c1: "#d97706", c2: "#fbbf24", accent: "#fffbeb", finish: "gradient" },
    { name: "Candy", c1: "#f472b6", c2: "#c084fc", accent: "#fdf4ff", finish: "gradient" },
  ];
  var STYLE_FONTS = ["display", "logo", "bebas", "anton", "archivo", "bangers", "luckiest", "titan", "pacifico", "abril", "cinzel", "orbitron", "bungee", "monoton", "righteous", "permanent", "fredoka", "playfair"];
  function pickRand(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffleLook() {   // one-tap "look": random palette + finish + angle + a display font on every text layer
    var p = pickRand(PRESETS), f = pickRand(STYLE_FONTS);
    doc.palette.c1 = p.c1; doc.palette.c2 = p.c2; doc.palette.accent = p.accent; doc.palette.finish = p.finish; doc.palette.angle = pickRand([90, 120, 135, 160, 200]);
    FACES.forEach(function (pos) { ((doc.faces[pos] && doc.faces[pos].layers) || []).forEach(function (L) { if (L.t === "text" || L.t === "graffiti") L.font = f; }); });
    rerender(); record(); renderInspector(); announce("New look: " + p.name + " + " + (fontMeta(f).name || f));
  }
  var SWATCHES = ["#ffffff", "#0b1120", "#fde68a", "#f59e0b", "#ef4444", "#ec4899", "#a855f7", "#6366f1", "#0ea5e9", "#22d3ee", "#10b981", "#84cc16"];
  // Pre-styled text pairings (Canva-style font combinations). DATA-ONLY: each is a
  // bundle of EXISTING `text` layers that arrive sharing a fresh `grp` (persistent
  // group), so they move/scale/reorder together. No engine change — addCombo()
  // clones LAYER_DEFAULTS.text per spec. `accent:true` pulls the box palette accent.
  // Fonts are all from STYLE_FONTS (already supported by the text layer's font field).
  var TEXT_COMBOS = [
    { id: "headline", name: "Headline", ic: "Aa", layers: [
      { accent: true, set: { value: "HEADLINE", font: "anton", size: .13, weight: 800, italic: false, w: .86, y: .43, letterSpacing: .01 } },
      { set: { value: "a little tagline here", font: "archivo", size: .045, weight: 600, italic: false, w: .8, y: .55, letterSpacing: .16, color: "#e5e7eb" } } ] },
    { id: "elegant", name: "Elegant", ic: "✦", layers: [
      { accent: true, set: { value: "With Love", font: "playfair", size: .12, weight: 500, italic: true, w: .86, y: .43 } },
      { set: { value: "FOR SOMEONE SPECIAL", font: "cinzel", size: .04, weight: 600, italic: false, w: .82, y: .55, letterSpacing: .22, color: "#e5e7eb" } } ] },
    { id: "playful", name: "Playful", ic: "~", layers: [
      { accent: true, set: { value: "hooray!", font: "pacifico", size: .13, weight: 400, italic: false, w: .86, y: .43 } },
      { set: { value: "you did it", font: "fredoka", size: .05, weight: 600, italic: false, w: .8, y: .56, color: "#e5e7eb" } } ] },
    { id: "punch", name: "Punch", ic: "!", layers: [
      { accent: true, set: { value: "WOW", font: "bangers", size: .15, weight: 400, italic: false, w: .86, y: .42 } },
      { set: { value: "the big reveal", font: "bungee", size: .045, weight: 400, italic: false, w: .82, y: .56, letterSpacing: .04, color: "#e5e7eb" } } ] },
    { id: "minimal", name: "Minimal", ic: "▍", layers: [
      { accent: true, set: { value: "hello", font: "righteous", size: .12, weight: 400, italic: false, w: .86, y: .43 } },
      { set: { value: "a note for you", font: "archivo", size: .045, weight: 500, italic: false, w: .8, y: .55, color: "#cbd5e1" } } ] },
    { id: "retro", name: "Retro", ic: "▮", layers: [
      { accent: true, set: { value: "LEVEL UP", font: "orbitron", size: .1, weight: 700, italic: false, w: .86, y: .43, letterSpacing: .06 } },
      { set: { value: "achievement unlocked", font: "monoton", size: .05, weight: 400, italic: false, w: .84, y: .56, color: "#e5e7eb" } } ] },
  ];
  // Photo collage layouts (Canva-style multi-photo grids). DATA-ONLY: each is a bundle
  // of EXISTING empty `frame` layers that arrive sharing a fresh `grp` (persistent group),
  // so they move/scale/reorder together; tap a cell to drop a photo in. No engine change —
  // addCollage() clones LAYER_DEFAULTS.frame per cell. Coords are face fractions, x/y =
  // the cell CENTRE. Unlike single placements these are NOT element-scaled: a collage is a
  // deliberate full-face composition (like a template), so the grid fills the face as drawn.
  var PHOTO_COLLAGES = [
    { id: "two-across", name: "2 across", ic: "▢▢", cells: [
      { x: .275, y: .5, w: .42, h: .62 }, { x: .725, y: .5, w: .42, h: .62 } ] },
    { id: "two-stacked", name: "2 stacked", ic: "⊟", cells: [
      { x: .5, y: .275, w: .62, h: .42 }, { x: .5, y: .725, w: .62, h: .42 } ] },
    { id: "three-strip", name: "3 strip", ic: "▦", cells: [
      { x: .2, y: .5, w: .28, h: .52 }, { x: .5, y: .5, w: .28, h: .52 }, { x: .8, y: .5, w: .28, h: .52 } ] },
    { id: "four-grid", name: "4 grid", ic: "⊞", cells: [
      { x: .28, y: .28, w: .4, h: .4 }, { x: .72, y: .28, w: .4, h: .4 },
      { x: .28, y: .72, w: .4, h: .4 }, { x: .72, y: .72, w: .4, h: .4 } ] },
    { id: "feature-two", name: "Feature + 2", ic: "◧", cells: [
      { x: .34, y: .5, w: .52, h: .66 }, { x: .76, y: .33, w: .3, h: .3 }, { x: .76, y: .67, w: .3, h: .3 } ] },
    { id: "triptych", name: "Triptych", ic: "|||", cells: [
      { x: .19, y: .5, w: .3, h: .72 }, { x: .5, y: .5, w: .3, h: .72 }, { x: .81, y: .5, w: .3, h: .72 } ] },
  ];
  var TOOLS = [
    { id: "templates", title: "Templates", sub: "Start from a design", icon: "templates" },
    { id: "box", title: "Box", sub: "Colour, finish & shape", icon: "box" },
    { id: "faces", title: "Faces", sub: "Per-side colour & pattern", icon: "faces" },
    { id: "layers", title: "Layers", sub: "Text & elements", icon: "layers" },
    { id: "stickers", title: "Stickers", sub: "Drop a decal on a face", icon: "stickers" },
    { id: "panels", title: "Panels", sub: "Full-face wraps", icon: "panels" },
    { id: "gift", title: "Gift", sub: "Assets inside the box", icon: "gift" },
    { id: "code", title: "Code", sub: "Import / export JSON", icon: "code" },
  ];
  // SIMPLE-mode rail: the ~6 things everyone wants, grouped by intent. Each body
  // delegates to existing actions/tools (no new engine surface). Advanced = TOOLS.
  var SIMPLE_TOOLS = [
    { id: "s-start", title: "Templates", sub: "Pick a design or start blank", icon: "templates" },
    { id: "s-add", title: "Add", sub: "Text, photo, sticker & more", icon: "layers" },
    { id: "s-change", title: "Change", sub: "Colour & font", icon: "box" },
  ];
  // "Box" tool retired from the simple rail: its "Layouts" duplicated Templates and "Shuffle" only
  // added a gradient — both now live on the Templates landing (Start blank / a gradient base / a design).
  // Per-box colour + finish stay reachable via Change → "Box colour" (toolBox).

  // Always start TRULY blank: a plain white box — no text, pattern, colour or symbols.
  // Templates / the "Start blank" card layer everything else on top of this.
  var STARTER = GBX.normalize({
    shape: "mailer",
    palette: { c1: "#ffffff", c2: "#ffffff", accent: "#ececec", angle: 135, finish: "matte" },
    faces: {}, items: [],
  });

  /* ---------------- templates ---------------- */
  function tdoc(o) { return GBX.normalize(o); }
  // ROLLOUT #2 (template panels -> editable layers): piece-wise SVG art chunks of the original
  // panel artwork. Keep the panel's ORIGINAL coordinates in `body` and crop via `viewBox`, so
  // registration stays pixel-exact; place each piece with fit:"contain", radius:0, noShadow:true
  // and a layer rect mapped 1:1 from the viewBox (layer x/y/w/h = viewBox centre/size / 100).
  // Raw svg per piece stays well under ~2900 chars (normElement truncates data URIs at 4000).
  function svgArt(viewBox, body) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '">' + body + '</svg>';
    return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  }
  var TEMPLATES = [
    { id: "y2k-frame", name: "Y2K Glow", desc: "Photo in a neon-glow frame", cat: "style", c1: "#1b0a2e", c2: "#0d0518",
      motif: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><filter id="y2kMotifG" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><rect width="100" height="100" fill="#160826"/><rect x="27" y="21" width="46" height="52" rx="9" fill="#ff3df0" opacity="0.55" filter="url(#y2kMotifG)"/><rect x="29.5" y="23.5" width="41" height="47" rx="7" fill="#2a1040" stroke="#ffffff" stroke-width="2.4"/><text x="50" y="89" font-family="Verdana,sans-serif" font-size="8" fill="#ffffff" text-anchor="middle" letter-spacing="2.5">Y2K</text></svg>',
      build: function () {
        // The owner's Y2K look: photo → white edge line → outer COLOURED blur glow (not a bg wash).
        // Data-only: the `frame` element already renders stroke (white line) + the universal
        // `shadow` (the coloured glow). Front = hero frame on a dark gradient; the other faces carry
        // one glowing ★ so the box stays lively while the front stays the hero. Empty-src frame shows
        // the 🖼 placeholder = "drop your photo here".
        var spark = function (pos, size) { return { pos: pos, layers: [
          { t: "sticker", value: "★", x: 0.5, y: 0.5, size: size, rotate: 0, shadow: { x: 0, y: 0, blur: 0.05, color: "#ff3df0", opacity: 0.85 } } ] }; };
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#1b0a2e", c2: "#0d0518", accent: "#ff3df0", angle: 145, finish: "gradient" },
          faces: {
            front: { pos: "front", layers: [
              { t: "sticker", value: "✦", x: 0.16, y: 0.18, size: 0.1, rotate: 0, shadow: { x: 0, y: 0, blur: 0.04, color: "#3df0ff", opacity: 0.8 } },
              { t: "sticker", value: "✦", x: 0.85, y: 0.7, size: 0.08, rotate: 0, shadow: { x: 0, y: 0, blur: 0.04, color: "#3df0ff", opacity: 0.8 } },
              { t: "frame", frame: "rounded", src: "", stroke: "#ffffff", strokeW: 0.014, radius: 0.12, x: 0.5, y: 0.42, w: 0.62, h: 0.6, opacity: 1, rotate: 0,
                shadow: { x: 0, y: 0, blur: 0.06, color: "#ff3df0", opacity: 0.95 } },
              { t: "text", value: "✰ Y2K ✰", x: 0.5, y: 0.85, w: 0.8, font: "audiowide", size: 0.08, weight: 700, color: "#ffffff", align: "center", italic: false,
                shadow: { x: 0, y: 0, blur: 0.035, color: "#3df0ff", opacity: 0.9 } } ] },
            back: spark("back", 0.26),
            left: spark("left", 0.22),
            right: spark("right", 0.22),
            top: spark("top", 0.22),
            bottom: spark("bottom", 0.22),
          },
          features: {}, items: [{ ticker: "ETH" }], meta: { brand: "Your Gift", serial: "" }
        };
      } },
    { id: "blueprint", name: "Blueprint", desc: "Adhesive-label wrap on blueprint paper", cat: "style", c1: "#8bc1e9", c2: "#4f96ff", motif: (GBX.panelSVG ? GBX.panelSVG("blueprint-hero") : ""),
      build: function () {
        // blueprint-blue backgrounds (box-panels.js) wearing the lb-* LABELS across
        // all six faces — the owner's "Adhesive Typographic Systems" v2 sheet as a box.
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#8bc1e9", c2: "#4f96ff", accent: "#e6e600", angle: 135, finish: "matte" },
          faces: {
            front:  { pos: "front",  panel: "blueprint-hero",  layers: [
              { t: "decal", id: "lb-manifest", x: 0.5,  y: 0.36, w: 0.66 },
              { t: "decal", id: "lb-caution",  x: 0.5,  y: 0.83, w: 0.72, rotate: -6 } ] },
            back:   { pos: "back",   panel: "blueprint-side",  layers: [
              { t: "decal", id: "lb-authentic", x: 0.33, y: 0.36, w: 0.34, rotate: -10 },
              { t: "decal", id: "lb-graffiti",  x: 0.6,  y: 0.72, w: 0.56, rotate: 2 } ] },
            left:   { pos: "left",   panel: "blueprint-side",  layers: [
              { t: "decal", id: "lb-void", x: 0.5, y: 0.38, w: 0.58, rotate: 3 },
              { t: "decal", id: "lb-seal", x: 0.5, y: 0.83, w: 0.8,  rotate: -2 } ] },
            right:  { pos: "right",  panel: "blueprint-side",  layers: [
              { t: "decal", id: "lb-fragile-ego", x: 0.34, y: 0.42, w: 0.4,  rotate: 5 },
              { t: "decal", id: "lb-expired",     x: 0.62, y: 0.82, w: 0.56, rotate: -5 } ] },
            top:    { pos: "top",    panel: "blueprint-strip", layers: [
              { t: "decal", id: "lb-command",   x: 0.5, y: 0.26, w: 0.76, rotate: -3 },
              { t: "decal", id: "lb-loop-ring", x: 0.5, y: 0.68, w: 0.46 } ] },
            bottom: { pos: "bottom", panel: "blueprint-strip", layers: [] }   // all 10 labels ride the other five faces; the base stays clean
          },
          features: {}, items: [{ ticker: "ETH" }], meta: { brand: "Your Gift", serial: "" }
        };
      } },
    { id: "cmyk-print", name: "Overprint", desc: "CMYK halftone wrap, randomized per face", cat: "style", c1: "#1A6BBA", c2: "#D9382A", motif: (GBX.panelSVG ? GBX.panelSVG("cmyk-1") : ""),
      build: function () {
        // The owner's animated print-screen shader as a static CMYK-halftone WRAP. Three
        // dot-screen variants (box-panels.js cmyk-1/2/3) spread across the six faces using
        // the cube's proper 3-colouring (opposite faces share a variant) so every pair of
        // ADJACENT / visible-together faces shows a different overprint = "randomized per face".
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#1A6BBA", c2: "#D9382A", accent: "#E6AB24", angle: 135, finish: "matte" },
          faces: {
            front:  { pos: "front",  panel: "cmyk-1" },
            back:   { pos: "back",   panel: "cmyk-1" },
            left:   { pos: "left",   panel: "cmyk-2" },
            right:  { pos: "right",  panel: "cmyk-2" },
            top:    { pos: "top",    panel: "cmyk-3" },
            bottom: { pos: "bottom", panel: "cmyk-3" }
          },
          features: {}, items: [{ ticker: "ETH" }], meta: { brand: "Your Gift", serial: "" }
        };
      } },
    { id: "cel-crate", name: "Cel Crate", desc: "Industrial full-face wrap", c1: "#3c4248", c2: "#22262a", motif: (window.GIIIFTBoxStickers && GIIIFTBoxStickers["ind-hazard"] ? GIIIFTBoxStickers["ind-hazard"].svg : ""),
      build: function () { return { palette: { c1: "#3c4248", c2: "#22262a", accent: "#ffcc00", angle: 135, finish: "matte" }, faces: { front: { panel: "cel-crate" } }, items: [{ ticker: "USDC" }] }; } },
    // PROOF (template-panels -> editable layers): the cel-crate front, sliced into individual layers that fit the
    // EXISTING element categories (shape / text / barcode). Every piece is now selectable + removable in the editor.
    // FLAGGED (don't fit a category -> approximated; candidates for a new category): the hazard-stripe PATTERN (-> solid
    // yellow; needs a pattern fill or a hazard-tape element) and the two diagonal CUT-CORNER polygons (-> rects; the
    // shape set has no arbitrary polygon). See docs/TEMPLATE_LAYERS.md.
    { id: "cel-crate-edit", name: "Cel Crate (editable)", desc: "Same crate — every piece a layer you can delete", cat: "style", c1: "#3c4248", c2: "#22262a", motif: (window.GIIIFTBoxStickers && GIIIFTBoxStickers["ind-hazard"] ? GIIIFTBoxStickers["ind-hazard"].svg : ""),
      build: function () { return { palette: { c1: "#3c4248", c2: "#22262a", accent: "#ffcc00", angle: 135, finish: "matte" }, items: [{ ticker: "USDC" }], faces: { front: { pos: "front", layers: [
        { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#3c4248", fillKind: "linear", fill2: "#22262a", fillAngle: 135, radius: 0, stroke: "none" },                 // metal base
        { t: "shape", shape: "rect", x: .845, y: .15, w: .31, h: .30, fill: "#2b2f34", radius: 0, stroke: "#090a0c", strokeW: .008 },                                               // FLAG: cut-corner polygon -> rect
        { t: "shape", shape: "rect", x: .23, y: .80, w: .46, h: .40, fill: "#cf2030", radius: 0, stroke: "#090a0c", strokeW: .008 },                                                // FLAG: slanted polygon -> rect
        { t: "shape", shape: "rect", x: .5, y: .297, w: 1, h: .014, fill: "#090a0c", radius: 0, stroke: "none" },                                                                   // h divider
        { t: "shape", shape: "rect", x: .697, y: .5, w: .014, h: 1, fill: "#090a0c", radius: 0, stroke: "none" },                                                                   // v divider
        { t: "shape", shape: "rect", x: .5, y: .5, w: .97, h: .97, fill: "none", stroke: "#4b525a", strokeW: .015, radius: 0 },                                                     // border
        { t: "shape", shape: "rect", x: .18, y: .125, w: .44, h: .11, fill: "#ffcc00", rotate: -6, radius: 0, stroke: "#090a0c", strokeW: .012 },                                   // FLAG: hazard stripe pattern -> solid
        { t: "shape", shape: "rect", x: .25, y: .27, w: .36, h: .22, fill: "#ffcc00", rotate: -2, radius: .03, stroke: "#090a0c", strokeW: .014 },                                  // caution box
        { t: "text", value: "CAUTION", x: .22, y: .225, w: .34, size: .075, weight: 900, color: "#090a0c", font: "bebas", align: "center", rotate: -2 },
        { t: "shape", shape: "rect", x: .25, y: .285, w: .32, h: .006, fill: "#090a0c", rotate: -2, radius: 0, stroke: "none" },                                                    // caution rule
        { t: "text", value: "CLASS IV BIO-HAZARD", x: .25, y: .315, w: .34, size: .03, weight: 700, color: "#090a0c", font: "sharetech", align: "center", rotate: -2 },
        { t: "text", value: "DO NOT OPEN SEALS", x: .25, y: .35, w: .34, size: .03, weight: 700, color: "#090a0c", font: "sharetech", align: "center", rotate: -2 },
        { t: "shape", shape: "rect", x: .39, y: .56, w: .42, h: .20, fill: "#0b0c0e", rotate: 3, radius: .01, stroke: "#4b525a", strokeW: .012 },                                   // cyber plate
        { t: "text", value: "準備完了", x: .40, y: .55, w: .4, size: .085, weight: 900, color: "#44ff00", font: "archivo", italic: true, align: "center", rotate: 3 },
        { t: "text", value: "▶ NO REMORSE", x: .40, y: .625, w: .4, size: .034, weight: 700, color: "#d6511b", font: "sharetech", align: "center", rotate: 3 },
        { t: "shape", shape: "rect", x: .21, y: .845, w: .32, h: .21, fill: "#f0eee4", rotate: 1, radius: .005, stroke: "#090a0c", strokeW: .012 },                                 // shipping label card
        { t: "shape", shape: "rect", x: .21, y: .77, w: .32, h: .06, fill: "#090a0c", rotate: 1, radius: 0, stroke: "none" },                                                      // label header bar
        { t: "text", value: "BAD HABITS", x: .21, y: .787, w: .30, size: .04, weight: 700, color: "#f0eee4", font: "bebas", align: "center", rotate: 1 },
        { t: "barcode", x: .21, y: .86, w: .26, color: "#090a0c", rotate: 1 },
        { t: "text", value: "INFINITY 5000", x: .21, y: .935, w: .30, size: .03, weight: 400, color: "#090a0c", font: "sharetech", align: "center", rotate: 1 },
        { t: "text", value: "REJECT", x: .85, y: .79, w: .74, size: .115, weight: 700, color: "#f0eee4", font: "pacifico", italic: true, align: "center", rotate: -10, shadow: { x: 0, y: .004, blur: .006, color: "#090a0c", opacity: .9 } },
        { t: "shape", shape: "ellipse", x: .05, y: .05, w: .04, h: .04, fill: "#2b2f34", stroke: "#090a0c", strokeW: .008 },
        { t: "shape", shape: "ellipse", x: .95, y: .05, w: .04, h: .04, fill: "#2b2f34", stroke: "#090a0c", strokeW: .008 },
        { t: "shape", shape: "ellipse", x: .95, y: .95, w: .04, h: .04, fill: "#2b2f34", stroke: "#090a0c", strokeW: .008 },
        { t: "shape", shape: "ellipse", x: .05, y: .95, w: .04, h: .04, fill: "#2b2f34", stroke: "#090a0c", strokeW: .008 },
        { t: "shape", shape: "ellipse", x: .05, y: .30, w: .04, h: .04, fill: "#2b2f34", stroke: "#090a0c", strokeW: .008 },
        { t: "shape", shape: "ellipse", x: .70, y: .30, w: .04, h: .04, fill: "#2b2f34", stroke: "#090a0c", strokeW: .008 },
      ] } } }; } },
    { id: "holographic", name: "Holographic", desc: "Iridescent foil wrap", c1: "#22d3ee", c2: "#a855f7", motif: (window.GIIIFTBoxStickers && GIIIFTBoxStickers["g-rare-star"] ? GIIIFTBoxStickers["g-rare-star"].svg : ""),
      build: function () { return { palette: { c1: "#22d3ee", c2: "#a855f7", accent: "#f5f3ff", angle: 135, finish: "holo" }, faces: { front: { panel: "holo" } }, items: [{ ticker: "SOL" }] }; } },
    { id: "pop-mecha", name: "Pop Mecha", desc: "Retro pop control panel", c1: "#F26C2A", c2: "#4F61A1", motif: (GBX.panelSVG ? GBX.panelSVG("pop-mecha") : ""),
      // ROLLOUT #2: pop-mecha front sliced into layers (was panel:"pop-mecha"). The robot mascot,
      // spinner dials (spin bakes static — flagged), dot/hazard patterns, equalizer and the 6 corner
      // screws ride as consolidated svg pieces so the face stays at ~30 layers under the 32 cap.
      build: function () { return { palette: { c1: "#4F61A1", c2: "#8FD5ED", accent: "#F9C01A", angle: 135, finish: "gradient" }, faces: { front: { pos: "front", layers: [
        { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#111111", radius: 0, stroke: "none" },                                                                          // ink base
        { t: "shape", shape: "rect", x: .22, y: .26, w: .40, h: .48, fill: "#F26C2A", radius: 0, stroke: "none" },                                                                    // orange mascot panel
        { t: "art", src: svgArt("2 2 40 48", '<defs><pattern id="d" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="#111111"/></pattern></defs><rect x="2" y="2" width="40" height="48" fill="url(#d)" opacity="0.22"/>'), x: .22, y: .26, w: .40, h: .48, fit: "contain", radius: 0, noShadow: true },   // dot overlay
        { t: "art", src: svgArt("4 2 36 40", '<g transform="translate(22,27)"><line x1="0" y1="-15" x2="0" y2="-20" stroke="#111111" stroke-width="2"/><circle cx="0" cy="-21" r="2.4" fill="#F9C01A" stroke="#111111" stroke-width="1.4"/><rect x="-15" y="-15" width="30" height="27" rx="5" fill="#F4EAE0" stroke="#111111" stroke-width="2.4" stroke-linejoin="round"/><rect x="-11" y="-11" width="22" height="11" rx="2.5" fill="#8FD5ED" stroke="#111111" stroke-width="1.8"/><circle cx="-5.5" cy="-5.5" r="2.5" fill="#111111"/><circle cx="5.5" cy="-5.5" r="2.5" fill="#111111"/><circle cx="-4.6" cy="-6.3" r="0.8" fill="#F4EAE0"/><circle cx="6.4" cy="-6.3" r="0.8" fill="#F4EAE0"/><rect x="-9" y="3" width="18" height="5.5" rx="2" fill="#F9C01A" stroke="#111111" stroke-width="1.6"/><line x1="-3" y1="3" x2="-3" y2="8.5" stroke="#111111" stroke-width="1"/><line x1="3" y1="3" x2="3" y2="8.5" stroke="#111111" stroke-width="1"/></g>'), x: .22, y: .22, w: .36, h: .40, fit: "contain", radius: 0, noShadow: true },   // robot mascot (one unit)
        { t: "shape", shape: "rect", x: .71, y: .15, w: .54, h: .26, fill: "#F9C01A", radius: 0, stroke: "none" },                                                                    // yellow status panel
        { t: "text", value: "SYSTEM READY", x: .72, y: .121, w: .5, size: .055, weight: 900, color: "#F4EAE0", font: "archivo", align: "left", style: "sticker", outline1: "#111111", outline2: "#111111", shadow: { x: .01, y: .01, blur: 0, color: "#111111", opacity: .3 } },   // {{title}}
        { t: "shape", shape: "rect", x: .585, y: .219, w: .23, h: .088, fill: "#F4EAE0", stroke: "#111111", strokeW: .013, radius: 0 },                                               // gauge card 1
        { t: "text", value: "CORE TEMP", x: .59, y: .202, w: .2, size: .023, weight: 700, color: "#60605a", font: "sharetech", align: "left" },
        { t: "text", value: "402°K", x: .59, y: .238, w: .2, size: .033, weight: 700, color: "#111111", font: "sharetech", align: "left" },                                           // {{data1}}
        { t: "shape", shape: "rect", x: .83, y: .219, w: .22, h: .088, fill: "#8FD5ED", stroke: "#111111", strokeW: .013, radius: 0 },                                                // gauge card 2
        { t: "text", value: "STATUS", x: .84, y: .202, w: .2, size: .023, weight: 700, color: "#60605a", font: "sharetech", align: "left" },
        { t: "text", value: "O.K.", x: .84, y: .238, w: .2, size: .033, weight: 700, color: "#111111", font: "sharetech", align: "left" },                                            // {{data2}}
        { t: "shape", shape: "rect", x: .59, y: .40, w: .30, h: .20, fill: "#8FD5ED", radius: 0, stroke: "none" },                                                                    // sky dial panel
        { t: "art", src: svgArt("47 32 18 18", '<g transform="translate(56,41)"><g class="gbx-a-spin"><circle r="6.6" fill="none" stroke="#111111" stroke-width="2.4" stroke-dasharray="1.9 1.6"/><circle r="6.2" fill="#F9C01A" stroke="#111111" stroke-width="1"/><circle r="2.6" fill="#F4EAE0" stroke="#111111" stroke-width="1"/><circle r="0.9" fill="#111111"/></g></g>'), x: .56, y: .41, w: .18, h: .18, fit: "contain", radius: 0, noShadow: true },   // dial (spin bakes static)
        { t: "art", src: svgArt("61.5 39 12 12", '<g transform="translate(67.5,45)"><g class="gbx-a-spin"><circle r="4.4" fill="none" stroke="#111111" stroke-width="1.8" stroke-dasharray="1.5 1.3"/><circle r="4.1" fill="#F26C2A" stroke="#111111" stroke-width="0.9"/><circle r="1.6" fill="#F4EAE0" stroke="#111111" stroke-width="0.9"/></g></g>'), x: .675, y: .45, w: .12, h: .12, fit: "contain", radius: 0, noShadow: true },                       // small dial
        { t: "shape", shape: "rect", x: .87, y: .40, w: .22, h: .20, fill: "#F4EAE0", radius: 0, stroke: "none" },                                                                    // cream switch panel
        { t: "shape", shape: "rect", x: .87, y: .40, w: .06, h: .12, fill: "#111111", radius: .5, stroke: "none" },                                                                   // switch slot
        { t: "shape", shape: "rect", x: .87, y: .365, w: .11, h: .07, fill: "#F26C2A", stroke: "#111111", strokeW: .014, radius: .29 },                                               // switch knob
        { t: "shape", shape: "rect", x: .5, y: .585, w: .96, h: .13, fill: "#111111", radius: 0, stroke: "none" },                                                                    // marquee band
        { t: "shape", shape: "ellipse", x: .06, y: .585, w: .048, h: .048, fill: "#F26C2A", stroke: "#F4EAE0", strokeW: .01 },                                                        // indicator lamp
        { t: "text", value: "FUNKY MODE ENGAGED", x: .51, y: .588, w: .8, size: .062, weight: 900, color: "#F9C01A", font: "archivo", align: "left" },                                // {{marquee}}
        { t: "shape", shape: "rect", x: .18, y: .825, w: .32, h: .31, fill: "#F4EAE0", radius: 0, stroke: "none" },                                                                   // label panel
        { t: "barcode", x: .18, y: .79, w: .25, color: "#111111" },
        { t: "text", value: "UNIT 808-V", x: .19, y: .90, w: .26, size: .03, weight: 700, color: "#111111", font: "sharetech", align: "left" },                                       // {{unit}}
        { t: "text", value: "MFG. FUNKTOWN", x: .19, y: .947, w: .26, size: .023, weight: 400, color: "#4a4a46", font: "sharetech", align: "left" },
        { t: "art", src: svgArt("36 67 30 31", '<defs><pattern id="hz" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#F9C01A"/><rect x="4" width="4" height="8" fill="#111111"/></pattern></defs><rect x="36" y="67" width="30" height="31" fill="url(#hz)"/>'), x: .51, y: .825, w: .30, h: .31, fit: "contain", radius: 0, noShadow: true },   // hazard block
        { t: "shape", shape: "rect", x: .51, y: .825, w: .26, h: .11, fill: "#F4EAE0", stroke: "#111111", strokeW: .016, radius: 0, rotate: -5 },                                     // hazard plate
        { t: "text", value: "DANGER", x: .51, y: .83, w: .3, size: .056, weight: 900, color: "#EE3B24", font: "archivo", align: "center", rotate: -5 },                               // {{hazard}}
        { t: "shape", shape: "rect", x: .83, y: .825, w: .30, h: .31, fill: "#8FD5ED", radius: 0, stroke: "none" },                                                                   // sky equalizer panel
        { t: "art", src: svgArt("71 75 27 21", '<g stroke="#111111" stroke-width="1.3"><rect x="72" y="84" width="5" height="11" fill="#F26C2A"/><rect x="78.5" y="79" width="5" height="16" fill="#F9C01A"/><rect x="85" y="82" width="5" height="13" fill="#F26C2A"/><rect x="91.5" y="76" width="5" height="19" fill="#F9C01A"/></g>'), x: .845, y: .855, w: .27, h: .21, fit: "contain", radius: 0, noShadow: true },   // equalizer bars
        { t: "art", src: svgArt("0 0 100 100", '<g fill="#F4EAE0" stroke="#111111" stroke-width="0.9"><circle cx="5" cy="5" r="1.7"/><circle cx="39" cy="5" r="1.7"/><circle cx="5" cy="47" r="1.7"/><circle cx="95.5" cy="33" r="1.7"/><circle cx="95" cy="95" r="1.7"/><circle cx="5" cy="95" r="1.7"/></g>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true }   // corner screws (consolidated)
      ] },
        // ROLLOUT #3: the remaining 5 faces sliced too — pop-mecha is the first FULLY-editable
        // wrap. Reactor/turbines/gauges/recycle/vents ride as svgArt units (spin bakes static —
        // flagged), every plate is a shape and every readout an editable text layer; tokens bake
        // their panel defaults (volt HIGH VOLTAGE · rpm RPM x100 · caution/warn · flow COOLANT FLOW
        // · top THIS END UP · mfg/unit). Each face ≤32 layers.
        back: { pos: "back", layers: [
          { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#4F61A1", radius: 0, stroke: "none" },                                          // blue base
          { t: "art", src: svgArt("0 0 100 100", '<defs><pattern id="d" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#111111"/></pattern></defs><rect width="100" height="100" fill="url(#d)" opacity="0.16"/>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },   // dot overlay
          { t: "shape", shape: "rect", x: .5, y: .5, w: .94, h: .94, fill: "none", stroke: "#111111", strokeW: .024, radius: 0 },                        // frame
          { t: "art", src: svgArt("27 15 46 46", '<g transform="translate(50,38)"><circle r="23" fill="#A01B0B"/><circle r="23" fill="#EE3B24" opacity="0.45"/><circle r="14.5" fill="#111111" stroke="#EE3B24" stroke-width="3"/><polygon points="3,-10 8,-10 1,-1 6,-1 -3,11 1,0 -4,0" fill="#F9C01A"/></g>'), x: .5, y: .38, w: .46, h: .46, fit: "contain", radius: 0, noShadow: true },   // reactor core
          { t: "art", src: svgArt("5 66 28 28", '<g transform="translate(19,80)"><circle r="14" fill="none" stroke="#111111" stroke-width="4.6" stroke-dasharray="3.7 3"/><circle r="13" fill="#F9C01A" stroke="#111111" stroke-width="1.6"/><circle r="5.2" fill="#4F61A1" stroke="#111111" stroke-width="1.6"/><circle r="1.6" fill="#111111"/></g>'), x: .19, y: .80, w: .28, h: .28, fit: "contain", radius: 0, noShadow: true },   // turbine (spin baked static)
          { t: "art", src: svgArt("73 8 20 20", '<g transform="translate(83,18)"><circle r="10" fill="none" stroke="#111111" stroke-width="3.6" stroke-dasharray="3 2.6"/><circle r="9" fill="#F26C2A" stroke="#111111" stroke-width="1.4"/><circle r="3.4" fill="#F4EAE0" stroke="#111111" stroke-width="1.4"/></g>'), x: .83, y: .18, w: .20, h: .20, fit: "contain", radius: 0, noShadow: true },   // small turbine
          { t: "art", src: svgArt("67 73 26 26", '<g transform="translate(80,86)"><path d="M-13,0 A13,13 0 0 1 13,0 Z" fill="#F4EAE0" stroke="#111111" stroke-width="2"/><g transform="rotate(-42)"><line x1="0" y1="0" x2="0" y2="-11" stroke="#EE3B24" stroke-width="2"/></g><circle r="2.2" fill="#111111"/></g>'), x: .80, y: .86, w: .26, h: .26, fit: "contain", radius: 0, noShadow: true },   // gauge dial
          { t: "shape", shape: "rect", x: .5, y: .665, w: .42, h: .09, fill: "#111111", radius: 0, stroke: "none" },                                     // volt plate
          { t: "text", value: "HIGH VOLTAGE", x: .5, y: .665, w: .42, size: .044, weight: 900, color: "#F9C01A", font: "archivo", align: "center" },     // {{volt}}
          { t: "text", value: "RPM x100", x: .46, y: .905, w: .3, size: .032, weight: 700, color: "#F4EAE0", font: "sharetech", align: "center" }        // {{rpm}}
        ] },
        left: { pos: "left", layers: [
          { t: "art", src: svgArt("0 0 100 100", '<defs><pattern id="h" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5.5" height="11" fill="#F9C01A"/><rect x="5.5" width="5.5" height="11" fill="#111111"/></pattern></defs><rect width="100" height="100" fill="url(#h)"/>'), x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true },   // hazard stripes
          { t: "shape", shape: "rect", x: .5, y: .5, w: .94, h: .94, fill: "none", stroke: "#111111", strokeW: .024, radius: 0 },                        // frame
          { t: "shape", shape: "rect", x: .5, y: .44, w: .70, h: .30, fill: "#F4EAE0", stroke: "#111111", strokeW: .03, rotate: -5, radius: 0 },          // caution card
          { t: "art", src: svgArt("44 32 12 11", '<polygon points="50,32 56,43 44,43" fill="#EE3B24" stroke="#111111" stroke-width="1.4" stroke-linejoin="round"/>'), x: .50, y: .375, w: .12, h: .11, fit: "contain", radius: 0, noShadow: true, rotate: -5 },   // warning triangle
          { t: "text", value: "CAUTION", x: .5, y: .45, w: .66, size: .11, weight: 900, color: "#EE3B24", font: "archivo", align: "center", rotate: -5 },  // {{caution}}
          { t: "shape", shape: "rect", x: .5, y: .735, w: .64, h: .11, fill: "#111111", radius: 0, stroke: "none" },                                     // warn band
          { t: "text", value: "DO NOT OPEN", x: .5, y: .735, w: .62, size: .042, weight: 700, color: "#F9C01A", font: "sharetech", align: "center" }     // {{warn}}
        ] },
        right: { pos: "right", layers: [
          { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#F4EAE0", radius: 0, stroke: "none" },                                           // cream base
          { t: "shape", shape: "rect", x: .5, y: .5, w: .94, h: .94, fill: "none", stroke: "#111111", strokeW: .024, radius: 0 },                        // frame
          { t: "shape", shape: "rect", x: .23, y: .59, w: .26, h: .62, fill: "#8FD5ED", stroke: "#111111", strokeW: .024, radius: 0 },                    // readout module
          { t: "shape", shape: "rect", x: .23, y: .405, w: .18, h: .09, fill: "#00E5FF", stroke: "#111111", strokeW: .016, radius: .04 },                 // button
          { t: "shape", shape: "rect", x: .23, y: .605, w: .18, h: .13, fill: "#00E5FF", stroke: "#111111", strokeW: .016, radius: .05 },                 // button (was pulse)
          { t: "shape", shape: "rect", x: .23, y: .805, w: .18, h: .09, fill: "#00E5FF", stroke: "#111111", strokeW: .016, radius: .04 },                 // button
          { t: "shape", shape: "rect", x: .23, y: .49, w: .34, h: .06, fill: "#F4EAE0", stroke: "#111111", strokeW: .016, radius: 0 },                     // divider
          { t: "shape", shape: "rect", x: .23, y: .73, w: .34, h: .06, fill: "#F4EAE0", stroke: "#111111", strokeW: .016, radius: 0 },                     // divider
          { t: "shape", shape: "rect", x: .505, y: .75, w: .09, h: .26, fill: "#F26C2A", stroke: "#111111", strokeW: .016, radius: 0 },                    // bar
          { t: "shape", shape: "rect", x: .625, y: .67, w: .09, h: .42, fill: "#F9C01A", stroke: "#111111", strokeW: .016, radius: 0 },                    // bar
          { t: "shape", shape: "rect", x: .745, y: .72, w: .09, h: .32, fill: "#F26C2A", stroke: "#111111", strokeW: .016, radius: 0 },                    // bar
          { t: "shape", shape: "rect", x: .865, y: .64, w: .09, h: .48, fill: "#F9C01A", stroke: "#111111", strokeW: .016, radius: 0 },                    // bar
          { t: "shape", shape: "rect", x: .68, y: .185, w: .48, h: .09, fill: "#111111", radius: 0, stroke: "none" },                                     // flow plate
          { t: "text", value: "COOLANT FLOW", x: .68, y: .185, w: .46, size: .036, weight: 700, color: "#F9C01A", font: "sharetech", align: "center" }   // {{flow}}
        ] },
        top: { pos: "top", layers: [
          { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#111111", radius: 0, stroke: "none" },                                           // ink base
          { t: "shape", shape: "rect", x: .5, y: .50, w: 1, h: .24, fill: "#F9C01A", radius: 0, stroke: "none" },                                        // ticker band
          { t: "shape", shape: "rect", x: .5, y: .372, w: 1, h: .024, fill: "#111111", radius: 0, stroke: "none" },                                      // band edge
          { t: "shape", shape: "rect", x: .5, y: .632, w: 1, h: .024, fill: "#111111", radius: 0, stroke: "none" },                                      // band edge
          { t: "shape", shape: "ellipse", x: .07, y: .50, w: .064, h: .064, fill: "#F26C2A", stroke: "#111111", strokeW: .014 },                          // dot
          { t: "text", value: "THIS END UP", x: .44, y: .505, w: .62, size: .065, weight: 900, color: "#111111", font: "archivo", align: "left" },       // {{top}} — box centred on x; .44/.62 → left-justified from ~13% (clears the dot, before the right vents)
          { t: "art", src: svgArt("0 0 100 100", '<g stroke="#F4EAE0" stroke-width="2.4"><line x1="14" y1="17" x2="34" y2="17"/><line x1="14" y1="24" x2="34" y2="24"/><line x1="66" y1="17" x2="86" y2="17"/><line x1="66" y1="24" x2="86" y2="24"/><line x1="14" y1="76" x2="34" y2="76"/><line x1="14" y1="83" x2="34" y2="83"/><line x1="66" y1="76" x2="86" y2="76"/><line x1="66" y1="83" x2="86" y2="83"/></g>'), x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true }   // vent lines
        ] },
        bottom: { pos: "bottom", layers: [
          { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#F4EAE0", radius: 0, stroke: "none" },                                           // cream base
          { t: "shape", shape: "rect", x: .5, y: .5, w: .94, h: .94, fill: "none", stroke: "#111111", strokeW: .024, radius: 0 },                        // frame
          { t: "shape", shape: "rect", x: .5, y: .195, w: .80, h: .11, fill: "#F26C2A", stroke: "#111111", strokeW: .02, radius: 0 },                     // mfg band
          { t: "text", value: "MFG. FUNKTOWN", x: .5, y: .195, w: .78, size: .052, weight: 900, color: "#F4EAE0", font: "archivo", align: "center" },    // {{mfg}}
          { t: "barcode", x: .5, y: .52, w: .80, color: "#111111" },                                                                                    // barcode strip (was 15 hand rects)
          { t: "shape", shape: "rect", x: .5, y: .82, w: .80, h: .12, fill: "#111111", radius: 0, stroke: "none" },                                      // unit band
          { t: "text", value: "UNIT 808-V", x: .5, y: .82, w: .78, size: .05, weight: 700, color: "#F9C01A", font: "sharetech", align: "center" }        // {{unit}}
        ] }
      }, items: [{ ticker: "USDC" }] }; } },
    // ROLLOUT (template-panels -> editable layers, after the cel-crate proof): the kraft "Parcel" front,
    // sliced from the monolithic `kraft` panel into individual removable layers (shape / text). 0 paths in the
    // source, so it slices faithfully. Editable bits ({{msg}}/{{stamp}}/{{avion}}/{{fragile}}) are now plain text layers.
    { id: "parcel", name: "Parcel", desc: "Kraft paper & twine — every piece a layer", c1: "#c9a472", c2: "#a87a48", motif: '<div style="font-size:30px">✉</div>',
      build: function () { return { palette: { c1: "#c9a472", c2: "#a87a48", accent: "#3a2a18", angle: 135, finish: "matte" }, items: [{ ticker: "USDC" }], faces: { front: { pos: "front", layers: [
        { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#c9a472", fillKind: "linear", fill2: "#a87a48", fillAngle: 120, radius: 0, stroke: "none" },                 // kraft paper base
        { t: "shape", shape: "rect", x: .5, y: .5, w: .99, h: .99, fill: "none", stroke: "#8a5f33", strokeW: .008, opacity: .5, radius: 0 },                                       // inner border
        { t: "shape", shape: "rect", x: .495, y: .5, w: .09, h: 1, fill: "#6f4a28", radius: 0, stroke: "none" },                                                                  // twine — vertical band
        { t: "shape", shape: "rect", x: .5, y: .625, w: 1, h: .09, fill: "#6f4a28", radius: 0, stroke: "none" },                                                                  // twine — horizontal band
        { t: "shape", shape: "rect", x: .496, y: .5, w: .012, h: 1, fill: "#4d3019", radius: 0, stroke: "none" },                                                                 // twine vertical shadow
        { t: "shape", shape: "rect", x: .5, y: .626, w: 1, h: .012, fill: "#4d3019", radius: 0, stroke: "none" },                                                                 // twine horizontal shadow
        { t: "shape", shape: "ellipse", x: .495, y: .625, w: .1, h: .1, fill: "#5e3d20", stroke: "#3a2410", strokeW: .008 },                                                      // knot
        { t: "shape", shape: "rect", x: .33, y: .30, w: .48, h: .32, fill: "#f6f1e4", stroke: "#3a2a18", strokeW: .01, rotate: -2, radius: 0 },                                   // address card
        { t: "shape", shape: "rect", x: .37, y: .21, w: .34, h: .006, fill: "#b8a989", rotate: -2, radius: 0, stroke: "none" },                                                   // ruled line
        { t: "shape", shape: "rect", x: .33, y: .28, w: .42, h: .006, fill: "#b8a989", rotate: -2, radius: 0, stroke: "none" },                                                   // ruled line
        { t: "shape", shape: "rect", x: .33, y: .35, w: .42, h: .006, fill: "#b8a989", rotate: -2, radius: 0, stroke: "none" },                                                   // ruled line
        { t: "text", value: "TO:", x: .27, y: .205, w: .3, size: .034, weight: 400, color: "#3a2a18", font: "sharetech", align: "left", rotate: -2 },
        { t: "text", value: "with love", x: .34, y: .42, w: .44, size: .052, italic: true, color: "#3a2a18", font: "display", align: "left", rotate: -2 },                        // {{msg}}
        { t: "shape", shape: "rect", x: .82, y: .20, w: .24, h: .24, fill: "#d8c4a0", stroke: "#ffffff", strokeW: .014, strokeStyle: "dashed", rotate: 7, radius: 0 },            // stamp paper (perforated)
        { t: "shape", shape: "ellipse", x: .82, y: .20, w: .16, h: .16, fill: "#b0473a", rotate: 7 },                                                                             // wax seal
        { t: "text", value: "G", x: .82, y: .20, w: .2, size: .07, weight: 700, color: "#f6f1e4", font: "logo", align: "center", rotate: 7 },                                     // {{stamp}}
        { t: "shape", shape: "rect", x: .77, y: .825, w: .34, h: .09, fill: "#1f4f8a", radius: 0, stroke: "none" },                                                               // air-mail band
        { t: "text", value: "PAR AVION", x: .77, y: .825, w: .34, size: .04, weight: 400, color: "#ffffff", font: "sharetech", align: "center", letterSpacing: .06 },             // {{avion}}
        { t: "text", value: "FRAGILE", x: .26, y: .74, w: .5, size: .07, weight: 900, color: "#b0473a", font: "bebas", align: "center", rotate: -8 }                              // {{fragile}}
      ] } } }; } },
    { id: "manga", name: "Manga Box", desc: "Inked manga panel wrap", c1: "#7c3aed", c2: "#ec4899", motif: (GBX.panelSVG ? GBX.panelSVG("manga-front") : ""),
      build: function () {
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#7c3aed", c2: "#ec4899", accent: "#fde68a", angle: 135, finish: "gradient" },
          faces: {
            // ALL 6 FACES sliced to layers — manga is now a fully-editable wrap (like pop-mecha).
            // Per the triage rule, painterly clusters (sun, starburst, comic panels, the Chrono
            // Drifter cover illustration, auth seal, barcodes) + the vertical-rl JP accents ride as
            // VERBATIM svgArt units (gbx-a spin/breathe baked static — flagged); every {{token}}
            // field is an editable text layer (page fonts); static micro-text rides in the shells.
            front: { pos: "front", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#57446C", radius: 0, stroke: "none" },                                                                     // ink-violet base
              { t: "art", src: svgArt("0 0 100 100", '<defs><pattern id="h" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="0.9" cy="0.9" r="0.8" fill="#17181F"/></pattern></defs><rect width="100" height="100" fill="url(#h)" opacity="0.25"/>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },             // halftone overlay
              { t: "shape", shape: "ellipse", x: .51, y: .5, w: .67, h: .64, fill: "#17181F", stroke: "none" },                                                                       // sun (ink shadow)
              { t: "shape", shape: "ellipse", x: .5, y: .5, w: .65, h: .65, fill: "#F2AC29", stroke: "#17181F", strokeW: .02 },                                                      // sun (amber)
              { t: "art", src: svgArt("0 0 100 100", '<defs><pattern id="s" width="5" height="16" patternUnits="userSpaceOnUse"><line x1="1.5" y1="0" x2="1.5" y2="16" stroke="#17181F" stroke-width="0.4"/><line x1="3.5" y1="0" x2="3.5" y2="16" stroke="#17181F" stroke-width="0.9"/></pattern></defs><rect width="100" height="100" fill="url(#s)" opacity="0.1"/>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },   // speedline overlay
              { t: "art", src: svgArt("84 27 14 26", '<text x="90.5" y="40" font-family="\'Noto Sans JP\',\'Hiragino Sans\',\'Yu Gothic\',sans-serif" font-weight="900" font-size="5.6" fill="#F2AC29" stroke="#17181F" stroke-width="0.5" paint-order="stroke" style="writing-mode:vertical-rl" text-anchor="middle">ギフト</text>'), x: .91, y: .40, w: .14, h: .26, fit: "contain", radius: 0, noShadow: true },   // JP accent (vertical-rl bakes)
              { t: "shape", shape: "rect", x: .5, y: .5, w: .94, h: .94, fill: "none", stroke: "#17181F", strokeW: .036, radius: 0 },                                                  // ink border (outer)
              { t: "shape", shape: "rect", x: .5, y: .5, w: .90, h: .90, fill: "none", stroke: "#17181F", strokeW: .007, radius: 0 },                                                  // ink border (inner)
              { t: "shape", shape: "rect", x: .5, y: .13, w: .76, h: .09, fill: "#17181F", radius: 0, stroke: "none" },                                                                // tagline bar
              { t: "text", value: "THE GREATEST GIFT SAGA!", x: .5, y: .137, w: .76, size: .032, weight: 700, color: "#F2AC29", font: "sharetech", align: "center", letterSpacing: .16 },   // {{tagline}}
              { t: "text", value: "A GIIIFT", x: .5, y: .42, w: .9, size: .23, weight: 400, color: "#E63544", font: "bangers", align: "center", rotate: -5, style: "sticker", outline1: "#17181F", outline2: "#F4F1ED" },   // {{title1}}
              { t: "text", value: "FOR YOU", x: .5, y: .39, w: .9, size: .20, weight: 400, color: "#F2AC29", font: "bangers", align: "center", rotate: -5, style: "sticker", outline1: "#17181F", outline2: "#F4F1ED" },    // {{title2}}
              { t: "shape", shape: "rect", x: .225, y: .855, w: .31, h: .13, fill: "#E63544", stroke: "#17181F", strokeW: .014, radius: 0 },                                           // issue box
              { t: "text", value: "ISSUE No.01", x: .225, y: .832, w: .31, size: .033, weight: 700, color: "#F4F1ED", font: "oswald", align: "center", letterSpacing: .12 },          // {{issue}}
              { t: "text", value: "¥400", x: .225, y: .885, w: .31, size: .06, weight: 400, color: "#F2AC29", font: "bangers", align: "center" }                                       // {{price}}
            ] },
            back: { pos: "back", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#E8DECC", radius: 0, stroke: "none" },                                                                       // cream base
              { t: "art", src: svgArt("0 0 100 100", `<rect x="3" y="3" width="94" height="94" fill="none" stroke="#17181F" stroke-width="3"/><circle cx="28" cy="32" r="15" fill="none" stroke="#17181F" stroke-width="1.3" stroke-dasharray="3.4 1.8"/><circle cx="28" cy="32" r="11.5" fill="#57446C" stroke="#17181F" stroke-width="1"/><g><path d="M28 24 l2.6 5.4 5.9 0.8 -4.3 4.1 1 5.9 -5.2 -2.8 -5.2 2.8 1 -5.9 -4.3 -4.1 5.9 -0.8 z" fill="#F2AC29"/></g><text x="28" y="14.5" font-family="'Oswald','Arial Narrow',sans-serif" font-weight="700" font-size="3.4" fill="#17181F" text-anchor="middle">APPROVED BY</text><text x="28" y="52.5" font-family="'Oswald','Arial Narrow',sans-serif" font-weight="700" font-size="3.4" fill="#17181F" text-anchor="middle">GIIIFT CODE</text><text x="50.5" y="22" font-family="'Space Mono','Courier New',monospace" font-weight="700" font-size="3" fill="#17181F">SYS://GIIIFT_AUTH</text><text x="50.5" y="29" font-family="'Space Mono','Courier New',monospace" font-size="2.5" fill="#57446C">WARNING: PROLONGED JOY MAY</text><text x="50.5" y="34" font-family="'Space Mono','Courier New',monospace" font-size="2.5" fill="#57446C">CAUSE CHRONAL DELIGHT.</text><text x="50.5" y="39" font-family="'Space Mono','Courier New',monospace" font-size="2.5" fill="#57446C">PRINTED IN NEO-TOKYO SEC-4.</text><g transform="translate(19 60)" fill="#17181F"><rect x="0" y="0" width="2" height="23"/><rect x="4" y="0" width="1" height="23"/><rect x="7" y="0" width="4" height="23"/><rect x="13" y="0" width="1" height="23"/><rect x="16" y="0" width="3" height="23"/><rect x="21.5" y="0" width="2" height="23"/><rect x="26" y="0" width="5" height="23"/><rect x="33" y="0" width="1" height="23"/><rect x="36" y="0" width="3" height="23"/><rect x="41" y="0" width="1" height="23"/><rect x="44" y="0" width="4" height="23"/><rect x="50" y="0" width="2" height="23"/><rect x="54" y="0" width="1" height="23"/><rect x="57" y="0" width="4" height="23"/></g>`), x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true },   // auth seal + credits + barcode (spin baked static)
              { t: "text", value: "7 49201 84729", x: .5, y: .92, w: .7, size: .032, weight: 700, color: "#17181F", font: "sharetech", align: "center", letterSpacing: .06 }            // {{code}}
            ] },
            left: { pos: "left", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#E63544", radius: 0, stroke: "none" },                                                                       // red base
              { t: "art", src: svgArt("0 0 100 100", `<defs><pattern id="mgH" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="0.9" cy="0.9" r="0.8" fill="#17181F"/></pattern></defs><rect width="100" height="100" fill="url(#mgH)" opacity="0.22"/><rect x="3" y="3" width="94" height="94" fill="none" stroke="#17181F" stroke-width="3"/><g><polygon points="96,50 76,40 80,18 60,27 54,4 44,25 26,9 28,32 6,30 22,46 2,58 24,60 14,82 36,75 38,98 52,80 68,93 66,70 90,74 74,58" fill="#F2AC29" stroke="#17181F" stroke-width="2.2" stroke-linejoin="round"/><polygon points="88,50 71,41.5 74.4,23 57.5,30.6 52.4,11 44,28.7 28.7,15.1 30.4,34.6 12,33 25.4,46.4 8.6,56.6 27,58.3 19.3,77 37.6,71.1 39.3,90.6 51,75 64.5,85.5 62.8,66 82.8,69.3 69.3,56.5" fill="none" stroke="#F4F1ED" stroke-width="1" stroke-linejoin="round"/></g>`), x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true },   // halftone + starburst (spin baked static)
              { t: "text", value: "YOUR SAGA", x: .5, y: .45, w: .9, size: .13, weight: 400, color: "#E63544", font: "bangers", align: "center", rotate: -5, style: "sticker", outline1: "#17181F", outline2: "#17181F" },   // {{saga1}}
              { t: "text", value: "BEGINS!", x: .5, y: .63, w: .9, size: .16, weight: 400, color: "#17181F", font: "bangers", align: "center", rotate: -5 }                              // {{saga2}}
            ] },
            right: { pos: "right", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#E8DECC", radius: 0, stroke: "none" },                                                                       // cream base
              { t: "art", src: svgArt("0 0 100 100", `<defs><pattern id="mpH" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="0.9" cy="0.9" r="0.8" fill="#17181F"/></pattern><pattern id="mpS" width="5" height="16" patternUnits="userSpaceOnUse"><line x1="1.5" y1="0" x2="1.5" y2="16" stroke="#17181F" stroke-width="0.5"/><line x1="3.5" y1="0" x2="3.5" y2="16" stroke="#17181F" stroke-width="1.1"/></pattern><pattern id="mpG" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M6 0 L0 0 0 6" fill="none" stroke="#5EA89A" stroke-width="0.5" stroke-opacity="0.6"/></pattern></defs><rect x="7" y="7" width="48" height="38" fill="#57446C"/><rect x="7" y="7" width="48" height="38" fill="url(#mpS)" opacity="0.18"/><polygon points="14,42 26,16 33,18 22,44" fill="#5EA89A" stroke="#17181F" stroke-width="1.4"/><polygon points="34,42 44,20 49,22 41,44" fill="#F2AC29" stroke="#17181F" stroke-width="1.2"/><rect x="57" y="7" width="36" height="38" fill="#5EA89A"/><rect x="57" y="7" width="36" height="38" fill="url(#mpG)"/><circle cx="75" cy="26" r="11" fill="#E63544" stroke="#17181F" stroke-width="1.6"/><circle cx="75" cy="26" r="11" fill="url(#mpH)" opacity="0.28"/><rect x="7" y="47" width="86" height="46" fill="#E63544"/><rect x="7" y="47" width="86" height="46" fill="url(#mpH)" opacity="0.26"/><g stroke="#17181F" stroke-width="0.7" opacity="0.5"><line x1="50" y1="70" x2="12" y2="50"/><line x1="50" y1="70" x2="12" y2="90"/><line x1="50" y1="70" x2="88" y2="50"/><line x1="50" y1="70" x2="88" y2="90"/></g><g fill="none" stroke="#17181F" stroke-width="3"><rect x="7" y="7" width="48" height="38"/><rect x="57" y="7" width="36" height="38"/><rect x="7" y="47" width="86" height="46"/></g><rect x="3" y="3" width="94" height="94" fill="none" stroke="#17181F" stroke-width="3"/>`), x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true },   // comic panels + speed shards (breathe baked static)
              { t: "text", value: "KAYAAA!", x: .5, y: .77, w: .9, size: .24, weight: 400, color: "#F2AC29", font: "bangers", align: "center", rotate: -6, style: "sticker", outline1: "#17181F", outline2: "#17181F" }   // {{fx}}
            ] },
            top: { pos: "top", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#E8DECC", radius: 0, stroke: "none" },                                                                       // cream base
              { t: "art", src: svgArt("0 0 100 100", `<defs><pattern id="mpH" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="0.9" cy="0.9" r="0.8" fill="#17181F"/></pattern><pattern id="mpS" width="5" height="16" patternUnits="userSpaceOnUse"><line x1="1.5" y1="0" x2="1.5" y2="16" stroke="#17181F" stroke-width="0.5"/><line x1="3.5" y1="0" x2="3.5" y2="16" stroke="#17181F" stroke-width="1.1"/></pattern><pattern id="mpG" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M6 0 L0 0 0 6" fill="none" stroke="#5EA89A" stroke-width="0.5" stroke-opacity="0.6"/></pattern></defs><rect x="7" y="7" width="48" height="38" fill="#57446C"/><rect x="7" y="7" width="48" height="38" fill="url(#mpS)" opacity="0.18"/><polygon points="14,42 26,16 33,18 22,44" fill="#5EA89A" stroke="#17181F" stroke-width="1.4"/><polygon points="34,42 44,20 49,22 41,44" fill="#F2AC29" stroke="#17181F" stroke-width="1.2"/><rect x="57" y="7" width="36" height="38" fill="#5EA89A"/><rect x="57" y="7" width="36" height="38" fill="url(#mpG)"/><circle cx="75" cy="26" r="11" fill="#E63544" stroke="#17181F" stroke-width="1.6"/><circle cx="75" cy="26" r="11" fill="url(#mpH)" opacity="0.28"/><rect x="7" y="47" width="86" height="46" fill="#E63544"/><rect x="7" y="47" width="86" height="46" fill="url(#mpH)" opacity="0.26"/><g stroke="#17181F" stroke-width="0.7" opacity="0.5"><line x1="50" y1="70" x2="12" y2="50"/><line x1="50" y1="70" x2="12" y2="90"/><line x1="50" y1="70" x2="88" y2="50"/><line x1="50" y1="70" x2="88" y2="90"/></g><g fill="none" stroke="#17181F" stroke-width="3"><rect x="7" y="7" width="48" height="38"/><rect x="57" y="7" width="36" height="38"/><rect x="7" y="47" width="86" height="46"/></g><rect x="3" y="3" width="94" height="94" fill="none" stroke="#17181F" stroke-width="3"/>`), x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true },   // same comic-panel art, BOOM! variant
              { t: "text", value: "BOOM!", x: .5, y: .77, w: .9, size: .24, weight: 400, color: "#F2AC29", font: "bangers", align: "center", rotate: -6, style: "sticker", outline1: "#17181F", outline2: "#17181F" }     // {{fx}}
            ] },
            bottom: { pos: "bottom", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#E8DECC", radius: 0, stroke: "none" },                                                                       // cream base
              { t: "art", src: "data:image/jpeg;base64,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1W/VVd19I8R+8VASj1byycl9Tx1XZKdp87JSzUvLbEh/NcnMo30B01ED/wCDvX++9K9J7MMjkaGgEpzmklBKFBt+DvX++9K9J7ML4O9f770r0nsw/ms3SYSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/wB96V6T2YXwd6/33pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/33pXpPZhfB3r/AH3pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/wB96V6T2YXwd6/33pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/33pXpPZhfB3r/AH3pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/wB96V6T2YXwd6/33pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/33pXpPZhfB3r/AH3pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/wB96V6T2YXwd6/33pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/33pXpPZhfB3r/AH3pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/wB96V6T2YXwd6/33pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/33pXpPZhfB3r/AH3pXpPZg5rN0YSglCg2/B3r/felek9mF8Hev996V6T2YOazdGEoJQoNvwd6/wB96V6T2YXwd6/33pXpPZg5rN0YSglBu6lRIOLawq3ZCRAH7RPqjHwd6/33pXpPZggcjfJfU8C12dnahOyUy1MS2xAYzXBzJN9QNNDDJJGlpAKVrSCv/9k=", x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true },   // full Chrono Drifter cover: character + spine + credits + barcode (spin/breathe baked static; JP vertical rides as art)
              { t: "text", value: "CHRONO", x: .525, y: .365, w: .8, size: .16, weight: 400, color: "#E63544", font: "bangers", align: "center", rotate: -5, style: "sticker", outline1: "#17181F", outline2: "#F4F1ED" },   // {{title1}}
              { t: "text", value: "DRIFTER", x: .525, y: .50, w: .8, size: .14, weight: 400, color: "#F2AC29", font: "bangers", align: "center", rotate: -5, style: "sticker", outline1: "#17181F", outline2: "#F4F1ED" },   // {{title2}}
              { t: "text", value: "THE GREATEST CYBER-ACTION SAGA!", x: .43, y: .078, w: .52, size: .024, weight: 700, color: "#F2AC29", font: "sharetech", align: "center", letterSpacing: .04 },   // {{tagline}}
              { t: "text", value: "ISSUE No.01", x: .865, y: .084, w: .16, size: .026, weight: 700, color: "#17181F", font: "oswald", align: "center" },   // {{issue}}
              { t: "text", value: "¥400", x: .865, y: .138, w: .16, size: .046, weight: 400, color: "#F4F1ED", font: "bangers", align: "center", style: "sticker", outline1: "#17181F", outline2: "#17181F" }   // {{price}}
            ] }
          },
          features: {}, items: [{ ticker: "ETH" }], meta: { brand: "Your Gift", serial: "" }
        };
      } },
    { id: "specimen", name: "Specimen Box", desc: "Sealed containment crate", c1: "#7c3aed", c2: "#ec4899", motif: (GBX.panelSVG ? GBX.panelSVG("cel-msg", { message: "DON'T OPEN" }) : ""),
      build: function () {
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#7c3aed", c2: "#ec4899", accent: "#fde68a", angle: 135, finish: "gradient" },
          faces: {
            // ROLLOUT #2: cel-msg front sliced into layers (was panel:"cel-msg" + panelText). Hazard
            // bands ride as pixel-faithful svg pieces (the proof's solid-yellow approximation, fixed);
            // panelText "DON'T OPEN" bakes into the message text layer. ~17 layers.
            front: { pos: "front", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#3c4248", fillKind: "linear", fill2: "#22262a", fillAngle: 135, radius: 0, stroke: "none" },              // steel base
              { t: "shape", shape: "rect", x: .5, y: .5, w: .97, h: .97, fill: "none", stroke: "#4b525a", strokeW: .015, radius: 0 },                                                 // border
              { t: "art", src: svgArt("0 13 100 11", '<defs><pattern id="hz" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#ffcc00"/><rect x="4" width="4" height="8" fill="#090a0c"/></pattern></defs><rect x="0" y="14" width="100" height="8.5" fill="url(#hz)" stroke="#090a0c" stroke-width="1"/>'), x: .5, y: .185, w: 1, h: .11, fit: "contain", radius: 0, noShadow: true },   // hazard band (top)
              { t: "art", src: svgArt("0 82.5 100 11", '<defs><pattern id="hz" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#ffcc00"/><rect x="4" width="4" height="8" fill="#090a0c"/></pattern></defs><rect x="0" y="83.5" width="100" height="8.5" fill="url(#hz)" stroke="#090a0c" stroke-width="1"/>'), x: .5, y: .88, w: 1, h: .11, fit: "contain", radius: 0, noShadow: true },     // hazard band (bottom)
              { t: "shape", shape: "ellipse", x: .06, y: .06, w: .044, h: .044, fill: "#2b2f34", stroke: "#090a0c", strokeW: .009 },                                                  // rivet
              { t: "shape", shape: "ellipse", x: .94, y: .06, w: .044, h: .044, fill: "#2b2f34", stroke: "#090a0c", strokeW: .009 },
              { t: "shape", shape: "ellipse", x: .06, y: .94, w: .044, h: .044, fill: "#2b2f34", stroke: "#090a0c", strokeW: .009 },
              { t: "shape", shape: "ellipse", x: .94, y: .94, w: .044, h: .044, fill: "#2b2f34", stroke: "#090a0c", strokeW: .009 },
              { t: "shape", shape: "rect", x: .50, y: .52, w: .7, h: .46, fill: "#090a0c", radius: 0, stroke: "none" },                                                               // envelope shadow
              { t: "shape", shape: "rect", x: .48, y: .50, w: .7, h: .46, fill: "#f0eee4", stroke: "#090a0c", strokeW: .016, radius: 0 },                                             // envelope card
              { t: "shape", shape: "rect", x: .48, y: .315, w: .7, h: .09, fill: "#090a0c", radius: 0, stroke: "none" },                                                              // header bar
              { t: "text", value: "▶ PRIORITY DISPATCH", x: .38, y: .32, w: .44, size: .044, weight: 400, color: "#ffcc00", font: "bebas", align: "left", letterSpacing: .09 },
              { t: "text", value: "TO: A FRIEND", x: .34, y: .42, w: .36, size: .03, weight: 400, color: "#544c41", font: "sharetech", align: "left" },
              { t: "text", value: "DON'T OPEN", x: .48, y: .532, w: .64, size: .08, weight: 400, color: "#090a0c", font: "bebas", align: "center", letterSpacing: .05 },              // {{message}}
              { t: "art", src: svgArt("14 57 68 10", '<line x1="16" y1="62" x2="80" y2="62" stroke="#090a0c" stroke-width="0.5" stroke-dasharray="2 1.5"/>'), x: .48, y: .62, w: .68, h: .1, fit: "contain", radius: 0, noShadow: true },   // tear line
              { t: "text", value: "FROM: YOU", x: .34, y: .68, w: .36, size: .03, weight: 400, color: "#544c41", font: "sharetech", align: "left" },
              { t: "barcode", x: .7, y: .678, w: .2, color: "#090a0c" }
            ] },
            back: { pos: "back", panel: "cel-octo", pattern: "dots", layers: [] },
            left: { pos: "left", panel: "cel-banner", pattern: "dots", layers: [] },
            right: { pos: "right", panel: "cel-crate", pattern: "dots", layers: [] },
            top: { pos: "top", panel: "cel-side", pattern: "dots", layers: [] },
            bottom: { pos: "bottom", panel: "cel-side", pattern: "dots", layers: [] }
          },
          features: {}, items: [{ ticker: "ETH" }], meta: { brand: "Your Gift", serial: "" }
        };
      } },
    { id: "expedition", name: "Expedition Box", desc: "Vintage expedition crate", c1: "#7c3aed", c2: "#ec4899", motif: (GBX.panelSVG ? GBX.panelSVG("explorer-front") : ""),
      build: function () {
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#7c3aed", c2: "#ec4899", accent: "#fde68a", angle: 135, finish: "gradient" },
          faces: {
            // ROLLOUT #2: explorer-front sliced into layers (was panel:"explorer-front"). Straps-with-
            // buckles ride as unit pieces; the SEAL MEDALLION is ONE piece with its ring text BAKED
            // (engine curve caps at ±180° — a full-circle textPath can't be a text layer, flagged);
            // dept/London + the 3 manifest stats consolidate into multi-line texts. ~27 layers.
            front: { pos: "front", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#DCD0B9", fillKind: "radial", fill2: "#B59E78", radius: 0, stroke: "none" },                              // aged-paper base
              { t: "art", src: svgArt("0 0 100 100", '<g stroke="#84725C" stroke-width="0.4" opacity=".14"><line x1="33" y1="0" x2="33" y2="100"/><line x1="67" y1="0" x2="67" y2="100"/></g>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },             // plank lines
              { t: "shape", shape: "rect", x: .5, y: .5, w: .9, h: .9, fill: "none", stroke: "#84725C", strokeW: .008, radius: 0 },                                                  // border (outer)
              { t: "shape", shape: "rect", x: .5, y: .5, w: .85, h: .85, fill: "none", stroke: "#84725C", strokeW: .004, opacity: .6, radius: 0 },                                   // border (inner)
              { t: "art", src: svgArt("19 0 12 100", '<rect x="20" y="0" width="10" height="100" fill="#332418" stroke="#211A13" stroke-width="0.6"/><g stroke="#ffffff" stroke-opacity=".16" stroke-width="0.5" stroke-dasharray="2 2"><line x1="22" y1="0" x2="22" y2="100"/><line x1="28" y1="0" x2="28" y2="100"/></g><g fill="none" stroke="#C19A5B" stroke-width="1.4"><rect x="21" y="30" width="8" height="6" rx="1"/><rect x="21" y="66" width="8" height="6" rx="1"/></g>'), x: .25, y: .5, w: .12, h: 1, fit: "contain", radius: 0, noShadow: true },   // strap + buckles (left)
              { t: "art", src: svgArt("69 0 12 100", '<rect x="70" y="0" width="10" height="100" fill="#332418" stroke="#211A13" stroke-width="0.6"/><g stroke="#ffffff" stroke-opacity=".16" stroke-width="0.5" stroke-dasharray="2 2"><line x1="72" y1="0" x2="72" y2="100"/><line x1="78" y1="0" x2="78" y2="100"/></g><g fill="none" stroke="#C19A5B" stroke-width="1.4"><rect x="71" y="30" width="8" height="6" rx="1"/><rect x="71" y="66" width="8" height="6" rx="1"/></g>'), x: .75, y: .5, w: .12, h: 1, fit: "contain", radius: 0, noShadow: true },   // strap + buckles (right)
              { t: "art", src: svgArt("0 0 100 100", '<g fill="#C19A5B" stroke="#211A13" stroke-width="0.6"><path d="M5,5 L16,5 L16,9 L9,9 L9,16 L5,16 Z"/><path d="M95,5 L84,5 L84,9 L91,9 L91,16 L95,16 Z"/><path d="M5,95 L16,95 L16,91 L9,91 L9,84 L5,84 Z"/><path d="M95,95 L84,95 L84,91 L91,91 L91,84 L95,84 Z"/></g>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },   // corner brackets
              { t: "art", src: svgArt("0 0 100 100", '<g fill="#475C3A" opacity=".9"><path d="M9,22 q6,5 4,13 q-4,-6 -9,-3 q6,-3 5,-10z"/><path d="M91,78 q-6,-5 -4,-13 q4,6 9,3 q-6,3 -5,10z"/></g>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },     // foliage
              { t: "art", src: svgArt("9 14 7 10", '<path d="M12 16 V22 M12 16 L10.5 18 M12 16 L13.5 18" stroke="#211A13" stroke-width="0.9" fill="none"/>'), x: .125, y: .19, w: .07, h: .1, fit: "contain", radius: 0, noShadow: true },                                          // this-end-up arrow
              { t: "text", value: "THIS END UP", x: .19, y: .256, w: .2, size: .026, weight: 400, color: "#211A13", font: "bebas", align: "left", letterSpacing: .08 },
              { t: "text", value: "MANIFEST REF", x: .5, y: .138, w: .3, size: .021, weight: 400, color: "#84725C", font: "sharetech", align: "center", letterSpacing: .19 },
              { t: "text", value: "AMZ-47", x: .5, y: .196, w: .4, size: .07, weight: 400, color: "#211A13", font: "bebas", align: "center" },                                        // {{ref}}
              { t: "text", value: "TO:", x: .75, y: .143, w: .3, size: .021, weight: 400, color: "#211A13", font: "sharetech", align: "right" },
              { t: "text", value: "ROYAL MUSEUM", x: .70, y: .185, w: .4, size: .03, weight: 700, color: "#211A13", font: "sharetech", align: "right" },                              // {{dest}}
              { t: "text", value: "DEPT. OF ANTIQUITIES\nLONDON, UK", x: .70, y: .243, w: .4, size: .02, weight: 400, color: "#84725C", font: "sharetech", align: "right", lineHeight: 1.65 },
              { t: "shape", shape: "rect", x: .5, y: .29, w: .82, h: .006, fill: "#211A13", radius: 0, stroke: "none" },                                                              // divider
              { t: "art", src: svgArt("29 29 42 42", '<defs><path id="sl" d="M50 33 a17 17 0 1 1 0 34 a17 17 0 1 1 0 -34" fill="transparent"/></defs><circle cx="50" cy="50" r="19.5" fill="none" stroke="#211A13" stroke-width="1.3"/><circle cx="50" cy="50" r="17" fill="none" stroke="#211A13" stroke-width="0.5"/><text font-family="\'EB Garamond\',serif" font-size="3" fill="#211A13" font-weight="600" letter-spacing="0.3"><textPath href="#sl" startOffset="50%" text-anchor="middle">SOCIETY FOR ARCHAEOLOGICAL EXPLORATION · EST. 1894</textPath></text><circle cx="50" cy="50" r="12.5" fill="#B59E78" stroke="#211A13" stroke-width="0.8"/><path d="M50 39 L56 45 L53 45 L58 51 L42 51 L47 45 L44 45 Z" fill="#211A13"/>'), x: .5, y: .5, w: .42, h: .42, fit: "contain", radius: 0, noShadow: true },   // seal medallion (ring text bakes)
              { t: "shape", shape: "rect", x: .5, y: .535, w: .5, h: .11, fill: "#DCD0B9", stroke: "#211A13", strokeW: .01, radius: 0 },                                              // title plate
              { t: "text", value: "AMAZONAS EXPEDITION", x: .5, y: .524, w: .48, size: .046, weight: 400, color: "#211A13", font: "bebas", align: "center", letterSpacing: .065 },    // {{title}}
              { t: "text", value: "SECTOR 7 · UNDOCUMENTED RUINS", x: .5, y: .567, w: .48, size: .02, weight: 400, color: "#84725C", font: "sharetech", align: "center", letterSpacing: .1 },   // {{sub}}
              { t: "shape", shape: "rect", x: .5, y: .77, w: .82, h: .006, fill: "#211A13", radius: 0, stroke: "none" },                                                              // divider
              { t: "text", value: "GR.WT 184 LBS\nDIM   36x24x24\nCAT   ARTIFACT", x: .28, y: .852, w: .34, size: .023, weight: 400, color: "#211A13", font: "sharetech", align: "left", lineHeight: 1.74 },   // manifest stats
              { t: "text", value: "FRAGILE", x: .71, y: .826, w: .4, size: .07, weight: 400, color: "#211A13", font: "bebas", align: "right" },                                       // {{warn}}
              { t: "text", value: "HANDLE WITH CARE", x: .71, y: .888, w: .4, size: .02, weight: 400, color: "#84725C", font: "sharetech", align: "right" },
              { t: "shape", shape: "rect", x: .30, y: .375, w: .30, h: .09, fill: "none", stroke: "#A33327", strokeW: .011, opacity: .8, radius: 0, rotate: -12 },                    // red stamp frame
              { t: "text", value: "QUARANTINE CLEARED", x: .30, y: .381, w: .3, size: .036, weight: 400, color: "#ad4a39", font: "bebas", align: "center", rotate: -12, letterSpacing: .055 },   // {{stamp1}}
              { t: "shape", shape: "ellipse", x: .77, y: .67, w: .16, h: .16, fill: "none", stroke: "#211A13", strokeW: .009, opacity: .5 },                                          // date stamp ring
              { t: "text", value: "DEC 1934", x: .77, y: .676, w: .25, size: .027, weight: 700, color: "#6f6353", font: "sharetech", align: "center", rotate: 8 }                     // {{stamp2}}
            ] },
            back: { pos: "back", panel: "explorer-side", pattern: "dots", layers: [] },
            left: { pos: "left", panel: "explorer-scan", panelText: { id: "DISCOVERY_" }, pattern: "dots", layers: [] },
            // the personal note kept, moved off the front
            right: { pos: "right", panel: "explorer-msg", pattern: "dots", layers: [] },
            top: { pos: "top", panel: "explorer-side", pattern: "dots", layers: [] },
            bottom: { pos: "bottom", panel: "explorer-side", pattern: "dots", layers: [] }
          },
          features: {}, items: [{ ticker: "ETH" }], meta: { brand: "Your Gift", serial: "" }
        };
      } },
    { id: "sugar-panic", name: "Sugar Panic", desc: "Kawaii birthday bakery", cat: "occasion", c1: "#8BC3F0", c2: "#67AEE6", motif: (GBX.panelSVG ? GBX.panelSVG("sugar-cake") : ""),
      build: function () {
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#8BC3F0", c2: "#67AEE6", accent: "#F28C9F", angle: 135, finish: "gradient" },
          faces: {
            // ROLLOUT #2: sugar-cake front sliced into layers (was panel:"sugar-cake"). THE CAKE rides
            // as three meaningful pieces — plate+body+drips / candles+flames / face+cherry+sprinkles —
            // so candles or the face can be removed individually (breathe/pulse bake static). ~15 layers.
            front: { pos: "front", pattern: "dots", layers: [
              { t: "shape", shape: "rect", x: .5, y: .5, w: 1, h: 1, fill: "#67AEE6", radius: 0, stroke: "none" },                                                                    // sky base
              { t: "art", src: svgArt("0 0 100 100", '<defs><pattern id="d" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.7" fill="#FDFCE6" opacity=".5"/><circle cx="9.5" cy="9.5" r="1.7" fill="#FDFCE6" opacity=".5"/></pattern></defs><rect width="100" height="100" fill="url(#d)"/>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },   // confetti dots
              { t: "shape", shape: "rect", x: .5, y: .5, w: .96, h: .96, fill: "none", stroke: "#2B1F4C", strokeW: .026, radius: .052 },                                              // ink border
              { t: "shape", shape: "rect", x: .5, y: .5, w: .896, h: .896, fill: "none", stroke: "#FDFCE6", strokeW: .009, opacity: .7, radius: .039 },                               // cream border
              { t: "text", value: "HAPPY B-DAY!", x: .53, y: .143, w: .8, size: .092, weight: 600, color: "#FDFCE6", font: "fredoka", align: "center", rotate: -3, style: "sticker", outline1: "#2B1F4C", outline2: "#2B1F4C", letterSpacing: .03, shadow: { x: .011, y: .011, blur: 0, color: "#2B1F4C", opacity: 1 } },   // {{title}}
              { t: "art", src: svgArt("18 24 64 68", '<ellipse cx="50" cy="83.5" rx="29" ry="6.5" fill="#67AEE6" stroke="#2B1F4C" stroke-width="1.4"/><ellipse cx="50" cy="82" rx="29" ry="6.5" fill="#ffffff" stroke="#2B1F4C" stroke-width="1.4"/><path d="M28 81.5 C28 81.5 24.5 60 31 52.5 C38 44.5 62 44.5 69 52.5 C75.5 60 72 81.5 72 81.5 Z" fill="#FDFCE6" stroke="#2B1F4C" stroke-width="1.6" stroke-linejoin="round"/><path d="M34 70.5 l0 5 M42 72.6 l0 5 M50 73.5 l0 5 M58 72.6 l0 5 M66 70.5 l0 5" stroke="#2B1F4C" stroke-width="1" stroke-linecap="round" opacity=".45"/><path d="M24 50 C20 41 28 33 36 36 C39 27 53 25 58 31 C68 27 77 36 71 45 C76 52 68 59 62 55 C61.5 61 56 62 55 57.5 C50 62.5 42 62 39.5 57 C39 63 32 63 31.5 57.5 C26 59.5 22 55 24 50 Z" fill="#D92548" stroke="#2B1F4C" stroke-width="1.6" stroke-linejoin="round"/>'), x: .5, y: .58, w: .64, h: .68, fit: "contain", radius: 0, noShadow: true },   // cake: plate + body + drip frosting
              { t: "art", src: svgArt("33 19 34 17", '<rect x="35" y="26.5" width="3.4" height="7.5" rx="1.1" fill="#FDFCE6" stroke="#2B1F4C" stroke-width="1.1"/><path d="M35.2 29.8 l3 -1.1 M35.2 32.8 l3 -1.1" stroke="#F28C9F" stroke-width="1" stroke-linecap="round"/><rect x="61.6" y="26.5" width="3.4" height="7.5" rx="1.1" fill="#FDFCE6" stroke="#2B1F4C" stroke-width="1.1"/><path d="M61.8 29.8 l3 -1.1 M61.8 32.8 l3 -1.1" stroke="#F28C9F" stroke-width="1" stroke-linecap="round"/><path d="M36.7 21.6 C35.2 23.9 35.6 25.7 36.7 25.7 C37.8 25.7 38.2 23.9 36.7 21.6 Z" fill="#FFD166" stroke="#2B1F4C" stroke-width=".9"/><path d="M63.3 21.6 C61.8 23.9 62.2 25.7 63.3 25.7 C64.4 25.7 64.8 23.9 63.3 21.6 Z" fill="#FFD166" stroke="#2B1F4C" stroke-width=".9"/>'), x: .5, y: .275, w: .34, h: .17, fit: "contain", radius: 0, noShadow: true },   // cake: candles + flames
              { t: "art", src: svgArt("30 20 40 33", '<path d="M50 27.5 q1 -4.5 4.8 -5.5" fill="none" stroke="#2B1F4C" stroke-width="1.2" stroke-linecap="round"/><circle cx="50" cy="31" r="4.4" fill="#B01E41" stroke="#2B1F4C" stroke-width="1.3"/><path d="M47.6 29.6 q.9 -1.5 2.5 -1.7" fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/><path d="M39.5 45.5 q2.4 -2.6 4.8 0" fill="none" stroke="#2B1F4C" stroke-width="1.3" stroke-linecap="round"/><circle cx="58" cy="45" r="2.5" fill="#2B1F4C"/><circle cx="58.9" cy="44.1" r=".85" fill="#ffffff"/><path d="M47.5 50 q2.5 3 5 0" fill="none" stroke="#2B1F4C" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="38" cy="50" rx="2.5" ry="1.5" fill="#F28C9F" opacity=".9"/><ellipse cx="61.5" cy="49.5" rx="2.5" ry="1.5" fill="#F28C9F" opacity=".9"/><rect x="31" y="40.5" width="2.6" height="1.1" rx=".55" fill="#FFD166" transform="rotate(22 32.3 41)"/><rect x="43" y="35.5" width="2.6" height="1.1" rx=".55" fill="#FDFCE6" transform="rotate(-18 44.3 36)"/><rect x="52" y="37.5" width="2.6" height="1.1" rx=".55" fill="#67AEE6" transform="rotate(30 53.3 38)"/><rect x="62" y="39.5" width="2.6" height="1.1" rx=".55" fill="#FFD166" transform="rotate(-24 63.3 40)"/><rect x="36" y="44" width="2.6" height="1.1" rx=".55" fill="#FDFCE6" transform="rotate(-30 37.3 44.5)"/><rect x="66" y="46" width="2.6" height="1.1" rx=".55" fill="#FDFCE6" transform="rotate(18 67.3 46.5)"/>'), x: .5, y: .365, w: .4, h: .33, fit: "contain", radius: 0, noShadow: true },   // cake: face + cherry + sprinkles
              { t: "art", src: svgArt("0 0 100 100", '<g transform="translate(87.5 26)"><path d="M0 -4.2 L1 -1 L4.2 0 L1 1 L0 4.2 L-1 1 L-4.2 0 L-1 -1 Z" fill="#FDFCE6" stroke="#2B1F4C" stroke-width=".9" stroke-linejoin="round"/></g><g transform="translate(10.5 62) scale(.78)"><path d="M0 -4.2 L1 -1 L4.2 0 L1 1 L0 4.2 L-1 1 L-4.2 0 L-1 -1 Z" fill="#FFD166" stroke="#2B1F4C" stroke-width=".9" stroke-linejoin="round"/></g><g transform="translate(90 71) scale(.6)"><path d="M0 -4.2 L1 -1 L4.2 0 L1 1 L0 4.2 L-1 1 L-4.2 0 L-1 -1 Z" fill="#FDFCE6" stroke="#2B1F4C" stroke-width=".9" stroke-linejoin="round"/></g>'), x: .5, y: .5, w: 1, h: 1, fit: "contain", radius: 0, noShadow: true },   // sparkles
              { t: "shape", shape: "ellipse", x: .142, y: .142, w: .172, h: .172, fill: "#2B1F4C", stroke: "none" },                                                                  // badge shadow
              { t: "shape", shape: "ellipse", x: .13, y: .13, w: .172, h: .172, fill: "#D92548", stroke: "#2B1F4C", strokeW: .015 },                                                  // badge
              { t: "text", value: "OMG!", x: .13, y: .135, w: .2, size: .045, weight: 600, color: "#FDFCE6", font: "fredoka", align: "center", rotate: -12 },                         // {{badge}}
              { t: "shape", shape: "rect", x: .507, y: .923, w: .35, h: .084, fill: "#2B1F4C", radius: .5, stroke: "none", rotate: 2 },                                               // tag shadow
              { t: "shape", shape: "rect", x: .495, y: .911, w: .35, h: .084, fill: "#FFD166", stroke: "#2B1F4C", strokeW: .014, radius: .5, rotate: 2 },                             // tag pill
              { t: "text", value: "MAX VIBES", x: .495, y: .911, w: .35, size: .042, weight: 600, color: "#2B1F4C", font: "fredoka", align: "center", rotate: 2, letterSpacing: .12 } // {{tag}}
            ] },
            back: { pos: "back", panel: "sugar-slice", pattern: "dots", layers: [] },
            left: { pos: "left", panel: "sugar-cupcake", pattern: "dots", layers: [] },
            // the bakery order ticket carries to/message/from (the personal note face)
            right: { pos: "right", panel: "sugar-msg", pattern: "dots", layers: [] },
            top: { pos: "top", panel: "sugar-dots", pattern: "dots", layers: [] },
            bottom: { pos: "bottom", panel: "sugar-stripes", pattern: "dots", layers: [] }
          },
          features: {}, items: [{ ticker: "USDC" }], meta: { brand: "Your Gift", serial: "" }
        };
      } },
    { id: "dvd-bounce", name: "DVD Bounce", desc: "Black box · a GIIIFT logo bounces on every face · they drift across & pile up · corner hit = ✨", cat: "style", c1: "#0a0a0a", c2: "#000000",
      motif: '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="#0a0a0a"/><g fill="#ff4fa3"><text x="50" y="45" text-anchor="middle" font-family="Arial Black,sans-serif" font-weight="900" font-size="21" transform="skewX(-9)">GIIIFT</text><path fill-rule="evenodd" d="M50 52 C72 52 88 56 88 60 C88 64 72 68 50 68 C28 68 12 64 12 60 C12 56 28 52 50 52 Z M50 57 C43 57 38 58 38 60 C38 62 43 63 50 63 C57 63 62 62 62 60 C62 58 57 57 50 57 Z"/></g></svg>',
      build: function () {
        var f = function (pos) { return { pos: pos, pattern: "none", layers: [] }; };
        return {
          v: 2, shape: "mailer",
          palette: { c1: "#0a0a0a", c2: "#000000", accent: "#ff4fa3", angle: 135, finish: "matte" },
          faces: { front: f("front"), back: f("back"), left: f("left"), right: f("right"), top: f("top"), bottom: f("bottom") },
          features: {}, items: [], meta: { brand: "", serial: "" },
          screensaver: { kind: "dvd", color: "#ff4fa3", speed: 0.17, cross: 0.32, flash: true, perFace: true }
        };
      } },
  ];
  // Template gallery categories (occasion/type sections in the picker). New templates set their own `cat`; the map categorises the built-in wraps without editing their entries.
  var TPL_CATS = [["occasion", "Occasions"], ["seasonal", "Seasonal & holidays"], ["love", "Love & thanks"], ["crypto", "Crypto-native"], ["collector", "Collector & TCG"], ["style", "Wraps & styles"]];
  var TPL_CAT = { "cel-crate": "style", "holographic": "collector", "parcel": "style", "manga": "style", "specimen": "style", "expedition": "style" };
  function tplCat(t) { return t.cat || TPL_CAT[t.id] || "style"; }

  /* ---------------- state ---------------- */
  var doc = GBX.normalize(STARTER);
  // Progressive disclosure: the lab opens in SIMPLE mode (intent-grouped, ~6 core
  // actions) with the full tool rail behind an "Advanced" reveal. Returning users who
  // chose Advanced stay there (localStorage). Advanced IS the original rail, untouched —
  // a simple-mode issue degrades to Advanced and never breaks the editor.
  var simpleMode = (function () { try { return !localStorage.getItem("giiift-lab-advanced"); } catch (e) { return true; } })();
  var activeFace = "front", sel = null, selX = [], activeTool = simpleMode ? "s-start" : "templates";   // simple mode opens on Templates (pick a design or start blank); selX: extra layer indices shift-clicked into the selection (same face as sel)
  var clip = [];                                     // internal layer clipboard (Cmd/Ctrl+C → +V): deep-cloned layers, session-scoped, pastes onto the active face
  var labVertical = null;                            // lab-only "Recommended for" override (preview only — never writes the global vertical state)
  var cutBase = {}, cutSeq = 0;                      // touch-up brush: pre-mask crops keyed by layer.cutId, so Restore can re-add what the AI over-cut (session-only, never persisted)
  var viewRot = FACE_VIEW.front.slice(), rotating = null;
  var faceTiles = {};
  var panelFamily = null;   // null = show the set list; else the open set id
  var mount, stage, inspBody;
  var history = [], hidx = -1;
  var zoom = 1, pendingFocus = null, statusNode, toastNode, toastT;
  var orbit = false, spaceDown = false, placeType = null, editingText = false, gesture = null, THRESH = 5;
  var flatMode = false;                                // unfold view: faces laid out as a 2D cross net
  var lastTapT = 0, lastTapX = 0, lastTapY = 0;        // own double-tap detection (panel SVG text isn't hit-testable, native dblclick is unreliable under the arbiter)
  var TAP_MS = 380, TAP_SLOP = 16;                     // looser on touch: fat fingers land farther apart
  try { if (matchMedia("(pointer:coarse)").matches) { TAP_MS = 420; TAP_SLOP = 28; } } catch (e) {}

  function selLayer() { return sel ? doc.faces[sel.face].layers[sel.li] : null; }
  function faceLayers() { return doc.faces[activeFace].layers; }
  function selAll() { return sel ? [sel.li].concat(selX) : []; }                 // anchor first
  function selLayers() { var f = sel && doc.faces[sel.face]; return f ? selAll().map(function (i2) { return f.layers[i2]; }).filter(Boolean) : []; }
  function isSel(face, li) { return !!sel && sel.face === face && (sel.li === li || selX.indexOf(li) >= 0); }
  function multiSel() { return !!sel && selX.length > 0; }

  /* ---------------- history ---------------- */
  function record() {
    var snap = JSON.stringify(doc);
    if (hidx >= 0 && history[hidx] === snap) return;
    history = history.slice(0, hidx + 1); history.push(snap); hidx = history.length - 1;
    if (history.length > 80) { history.shift(); hidx--; }
    refreshUndoUI(); saveDraft();
  }
  /* ---------------- autosave draft (reload insurance; presets stay the deliberate save) ---------------- */
  var DRAFT_KEY = "giiift-lab-draft", draftT = null;
  function saveDraft() {
    clearTimeout(draftT);
    draftT = setTimeout(function () { try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ t: Date.now(), doc: doc })); } catch (e) {} }, 800);
  }
  function maybeRestoreDraft() {
    var raw = null; try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) {}
    var draft = null; try { draft = raw && JSON.parse(raw); } catch (e) {}
    var d = draft && draft.doc;
    var hasWork = d && d.faces && FACES.some(function (k) { return d.faces[k] && ((d.faces[k].layers || []).length || d.faces[k].panel); });
    if (!hasWork || Date.now() - (draft.t || 0) > 7 * 864e5) return maybeCoach();
    // embedded in the wrap flow (M4): the wizard seeded this draft on purpose — restore silently
    if (document.documentElement.classList.contains("embed")) {
      closeOverlays();
      doc = GBX.normalize(d); activeFace = "front"; viewRot = FACE_VIEW.front.slice(); sel = null; selX = [];
      rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
      return;
    }
    modal({
      title: "Restore your last session?",
      message: "An unsaved box from your last visit is still here.",
      okText: "Restore", cancelText: "Start fresh",
      onOk: function () {
        closeOverlays();
        doc = GBX.normalize(d); activeFace = "front"; viewRot = FACE_VIEW.front.slice(); sel = null; selX = [];
        rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
        toast("Session restored");
      },
      onCancel: function () { maybeCoach(); }
    });
  }
  function undo() { if (hidx <= 0) return; hidx--; doc = JSON.parse(history[hidx]); afterHistory(); announce("Undone"); }
  function redo() { if (hidx >= history.length - 1) return; hidx++; doc = JSON.parse(history[hidx]); afterHistory(); announce("Redone"); }
  function afterHistory() {
    if (sel) { var f = doc.faces[sel.face]; if (!f || !f.layers[sel.li]) { sel = null; selX = []; } else selX = selX.filter(function (i2) { return !!f.layers[i2]; }); }
    rerender(); renderInspector(); refreshStageToolbar(); updateCrumb(); refreshUndoUI();
  }
  function refreshUndoUI() {
    var u = $("#tb-undo"), r = $("#tb-redo");
    if (u) u.disabled = hidx <= 0;
    if (r) r.disabled = hidx >= history.length - 1;
  }

  /* ---------------- core render ---------------- */
  function applyView() { var box = mount && mount.querySelector(".gbx-box"); if (box) box.style.transform = "rotateY(" + viewRot[0] + "deg) rotateX(" + viewRot[1] + "deg)"; }

  /* ---- hover preview: paint a candidate doc onto the box only; any real rerender restores ---- */
  var hoverPrev = { t: null, on: false };
  function clearHoverPreview() { clearTimeout(hoverPrev.t); hoverPrev.t = null; hoverPrev.on = false; }
  function previewBox(d) {
    var nd; try { nd = GBX.normalize(d); } catch (err) { return; }
    GBX.render(mount, nd, { mode: "edit", burst: false, flat: flatMode });
    var box = mount.querySelector(".gbx-box"); if (!box) return;
    box.style.transition = "none"; applyView();
    var sf = box.querySelector('.gbx-face[data-pos="' + activeFace + '"]'); if (sf) sf.dataset.active = "1";
  }
  // getDoc is called lazily on hover; the real doc is never touched, so restore = rerender()
  function armHoverPreview(node, getDoc) {
    var canHover; try { canHover = matchMedia("(hover:hover)").matches; } catch (e) { canHover = false; }
    if (!canHover) return;
    node.addEventListener("mouseenter", function () {
      if (editingText || gesture || placeType) return;
      clearTimeout(hoverPrev.t);
      hoverPrev.t = setTimeout(function () { hoverPrev.on = true; previewBox(getDoc()); }, 140);
    });
    node.addEventListener("mouseleave", function () {
      clearTimeout(hoverPrev.t); hoverPrev.t = null;
      if (hoverPrev.on) rerender();                            // rerender() clears the flag
    });
  }

  function rerender() {
    clearHoverPreview();
    GBX.render(mount, doc, { mode: "edit", burst: false, flat: flatMode });
    var box = mount.querySelector(".gbx-box");
    box.style.transition = reducedMotion() ? "none" : "transform .45s cubic-bezier(.5,.02,.2,1)";
    applyView();
    var sf = box.querySelector('.gbx-face[data-pos="' + activeFace + '"]'); if (sf) sf.dataset.active = "1";
    markSelection();
    refreshFaceNet();
    refreshFaceStrip();
    syncJson();
  }
  // Box pointer interaction is delegated to a single capture-based arbiter bound once
  // to the persistent #stage (see bindStage). No per-node listeners to rebind on render.
  function markSelection() {
    var box = mount.querySelector(".gbx-box"); if (!box) return;
    box.querySelectorAll(".gbx-sel").forEach(function (e) { e.classList.remove("gbx-sel"); });
    box.querySelectorAll(".gbx-rs, .gbx-rot").forEach(function (e) { e.remove(); });
    if (sel && sel.face === activeFace) {
      selAll().forEach(function (li2) {
        var m2 = box.querySelector('[data-face="' + sel.face + '"][data-li="' + li2 + '"]');
        if (m2) m2.classList.add("gbx-sel");
      });
      var n = box.querySelector('[data-face="' + sel.face + '"][data-li="' + sel.li + '"]');
      var anchorL = doc.faces[sel.face].layers[sel.li];
      if (n && !(anchorL && anchorL.locked)) {                // a locked layer exposes no transform handles
        var rot = el("div", "gbx-rot"); rot.title = multiSel() ? "Drag to rotate the group" : "Drag to rotate"; rot.setAttribute("aria-hidden", "true"); n.appendChild(rot);
        var h = el("div", "gbx-rs"); h.title = multiSel() ? "Drag to resize the group" : "Drag to resize"; h.setAttribute("aria-hidden", "true"); n.appendChild(h);
      }
    }
  }

  // (layer move / resize / element-rotate now live in the pointer arbiter below)
  function inlineEdit(n, fresh) {                        // fresh = element was just created by this double-tap
    if (n.dataset.li == null) return;
    var face = n.dataset.face, li = +n.dataset.li;
    var L = doc.faces[face].layers[li];
    if (L.t !== "text" && L.t !== "graffiti") return;
    editingText = true;                                  // lock rotate/drag while typing
    var original = L.value || "", cancelled = false;
    n.contentEditable = "true"; n.focus();
    var r = document.createRange(); r.selectNodeContents(n); var s = getSelection(); s.removeAllRanges(); s.addRange(r);
    function onKey(e) {
      if (e.key === "Enter" && (e.shiftKey || e.metaKey || e.ctrlKey)) { e.preventDefault(); n.blur(); }   // ⇧/⌘-Enter finishes
      else if (e.key === "Enter") { e.preventDefault(); document.execCommand("insertText", false, "\n"); } // Enter = new line
      else if (e.key === "Escape") { e.preventDefault(); cancelled = true; n.textContent = original; n.blur(); }  // Esc cancels
      e.stopPropagation();
    }
    n.addEventListener("keydown", onKey);
    n.addEventListener("blur", function (ev) {
      n.removeEventListener("keydown", onKey);
      var val = (n.innerText != null ? n.innerText : n.textContent).replace(/\n$/, "").slice(0, 160);   // innerText keeps the line breaks
      n.contentEditable = "false"; editingText = false;
      var headedTo = ev && ev.relatedTarget;
      if (fresh && (cancelled || !val.trim())) {         // cancelled / left-empty creation: take it back out
        if (hidx > 0 && hidx === history.length - 1) { history.pop(); hidx--; doc = JSON.parse(history[hidx]); }
        else { var fl = doc.faces[face]; if (fl && fl.layers[li]) fl.layers.splice(li, 1); }
        sel = null; afterHistory();
        announce("Text cancelled"); restoreStageFocus(headedTo);
        return;
      }
      L.value = val;
      rerender(); record(); updateCrumb(); if (sel) renderInspector();
      restoreStageFocus(headedTo);
    }, { once: true });
  }
  // After an inline edit ends with Enter/Esc, focus drops to <body>; bring it back to the stage so
  // keyboard flow continues. When the edit ended because the user clicked another control
  // (blur's relatedTarget is set), leave focus alone.
  function restoreStageFocus(headedTo) {
    if (headedTo) return;
    setTimeout(function () { var a = document.activeElement; if ((!a || a === document.body) && stage) stage.focus(); }, 0);
  }

  /* ---------------- selection / face ---------------- */
  function nearYaw(target, current) {                  // equivalent angle closest to where we already are (no unwinding spins)
    var t = target;
    while (t - current > 180) t -= 360;
    while (current - t > 180) t += 360;
    return t;
  }
  function setActiveFace(pos) {
    var tgt = FACE_VIEW[pos], ty = nearYaw(tgt[0], viewRot[0]);
    // only skip when the VIEW is already there too — arrow keys rotate without changing
    // activeFace, and early-returning on the name alone left this face's button dead
    if (activeFace === pos && Math.abs(viewRot[0] - ty) < .5 && Math.abs(viewRot[1] - tgt[1]) < .5) return;
    activeFace = pos; viewRot = [ty, tgt[1]];
    if (sel && sel.face !== pos) { sel = null; selX = []; }
    rerender(); renderInspector(); refreshStageToolbar(); updateCrumb();
  }
  function selectLayer(face, li, additive) {
    if (additive && face != null && sel && sel.face === face && face === activeFace) {
      if (sel.li === li) { if (selX.length) sel.li = selX.shift(); else sel = null; }   // shift-click the anchor: drop it
      else { var ix = selX.indexOf(li); if (ix >= 0) selX.splice(ix, 1); else selX.push(li); }
      markSelection(); renderInspector(); refreshStageToolbar(); updateCrumb();
      announce(sel ? selAll().length + " selected" : "Selection cleared");
      return;
    }
    if (face != null && face !== activeFace) setActiveFace(face);
    sel = (face == null) ? null : { face: face, li: li }; selX = [];
    if (sel) {                                                 // persistent groups: selecting a member selects the group (shift-click still reaches one member)
      var gL = (doc.faces[face].layers || [])[li];
      if (gL && gL.grp != null) selX = grpMembers(face, gL.grp).filter(function (i) { return i !== li; });
    }
    markSelection(); renderInspector(); refreshStageToolbar(); updateCrumb();
  }
  function updateCrumb() {
    var c = $("#crumb"); if (!c) return;
    var face = '<span class="seg2">' + cap(activeFace) + "</span> face";
    if (sel && multiSel()) { c.innerHTML = face + '<span class="chev">›</span><span class="seg2">' + selAll().length + " elements</span>"; }
    else if (sel) { var L = selLayer(); var lbl = L.value || L.title || L.label || (LAYER_NAME[L.t] || L.t); c.innerHTML = face + '<span class="chev">›</span><span class="seg2">' + esc(String(lbl).slice(0, 22)) + "</span>"; }
    else c.innerHTML = face;
  }

  /* ---------------- actions ---------------- */
  function scaledDefaults(type) {                              // ELEMENT_SCALE tune on every add path; fades stay full-bleed scrims
    var o = clone(LAYER_DEFAULTS[type]);
    if (type !== "fade") {
      if (o.size != null) o.size = +(o.size * ELEMENT_SCALE).toFixed(3);
      if (o.w != null) o.w = +(o.w * ELEMENT_SCALE).toFixed(3);
      if (o.h != null) o.h = +(o.h * ELEMENT_SCALE).toFixed(3);
    }
    return o;
  }
  function addLayer(type) {
    var L = faceLayers(); L.push(scaledDefaults(type));
    selectLayer(activeFace, L.length - 1); rerender(); record();
    announce((LAYER_NAME[type] || type) + " added to the " + activeFace + " face");
  }
  function addDecal(id) {
    var s = GBX.STICKERS[id]; if (!s) return;
    var w = +(.34 * ELEMENT_SCALE).toFixed(3), h = +(w / (s.ar || 1)).toFixed(3);
    var L = faceLayers(); L.push({ t: "decal", id: id, x: .5, y: .5, w: w, h: h, rotate: 0 });
    selectLayer(activeFace, L.length - 1); rerender(); record();
    announce((s.name || "Sticker") + " added");
  }
  function addCombo(id) {                                       // Text combinations: a bundle of preset text layers in one persistent group
    var combo = null; for (var ci = 0; ci < TEXT_COMBOS.length; ci++) if (TEXT_COMBOS[ci].id === id) { combo = TEXT_COMBOS[ci]; break; }
    if (!combo) return;
    var L = faceLayers(), gid = nextGrpId(), start = L.length;
    var accent = (doc.palette && doc.palette.accent) || null;
    combo.layers.forEach(function (spec) {
      var o = clone(LAYER_DEFAULTS.text), s = spec.set || {};
      Object.keys(s).forEach(function (key) { o[key] = s[key]; });
      if (spec.accent && accent) o.color = accent;
      if (o.size != null) o.size = +(o.size * ELEMENT_SCALE).toFixed(3);   // match the editor's element-scale tune
      if (o.w != null) o.w = +(o.w * ELEMENT_SCALE).toFixed(3);
      o.grp = gid;
      L.push(o);
    });
    selectLayer(activeFace, start);                            // selecting the head auto-selects the whole persistent group (grp)
    rerender(); record();
    announce(combo.name + " text pairing added as a group to the " + activeFace + " face");
  }
  function addCollage(id) {                                     // Photo collage: a bundle of empty `frame` layers in one persistent group, laid out as a grid
    var col = null; for (var ci = 0; ci < PHOTO_COLLAGES.length; ci++) if (PHOTO_COLLAGES[ci].id === id) { col = PHOTO_COLLAGES[ci]; break; }
    if (!col) return;
    var L = faceLayers(), gid = nextGrpId(), start = L.length;
    col.cells.forEach(function (cell) {
      var o = clone(LAYER_DEFAULTS.frame);
      o.frame = "rounded"; o.radius = .05; o.stroke = "#ffffff"; o.strokeW = .01; o.src = "";   // white-bordered photo slots; empty src renders the "🖼" drop placeholder
      Object.keys(cell).forEach(function (key) { o[key] = cell[key]; });   // x/y/w/h centre + size (NO element-scale: the layout is drawn to fill the face)
      o.grp = gid;
      L.push(o);
    });
    selectLayer(activeFace, start);                            // selecting the head auto-selects the whole persistent group (grp)
    rerender(); record();
    announce(col.name + " photo collage (" + col.cells.length + " empty frames) added as a group to the " + activeFace + " face. Tap a frame to add a photo.");
  }
  function applyPanel(id) {
    if (!GBX.PANELS[id]) return; var f = doc.faces[activeFace];
    f.panel = id; delete f.panelText; delete f.panelScale;     // layers stay: panels are the base, compositions ride on top
    pendingFocus = "panel-" + id; rerender(); record(); renderInspector();
    var kept = (f.layers || []).length;
    if (kept) toast((GBX.PANELS[id].name || "Panel") + " applied under your " + kept + " layer" + (kept > 1 ? "s" : ""));
    announce((GBX.PANELS[id].name || "Panel") + " applied to the " + activeFace + " face" + (kept ? ", keeping " + kept + " layers" : ""));
  }
  function clearPanel() { delete doc.faces[activeFace].panel; delete doc.faces[activeFace].panelText; delete doc.faces[activeFace].panelScale; rerender(); record(); renderInspector(); announce("Panel cleared from the " + activeFace + " face"); }
  // map a panel's font-family string to one of the editor's font keys (best-effort)
  function mapFontFamily(fam) {
    var first = (String(fam || "").split(",")[0] || "").replace(/['"]/g, "").trim().toLowerCase();
    if (!first) return "display";
    var FONTS = (GBX && GBX.FONTS) || {};
    for (var k in FONTS) { if (((FONTS[k] && FONTS[k].name) || "").toLowerCase() === first) return k; }
    if (/arial black|impact|anton|haas|helvetica neue/.test(first)) return "anton";
    if (/mono|courier|consol|share tech|space mono/.test(first)) return "sharetech";
    if (/bangers|comic/.test(first)) return "bangers";
    if (/oswald|narrow|bebas/.test(first)) return "oswald";
    if (/playfair|georgia|times|serif|cinzel|abril/.test(first)) return "playfair";
    if (/archivo|grotesk|inter|manrope/.test(first)) return "archivo";
    return "display";
  }
  // GENERIC PANEL EXPLODER: turn a paneled face into editable layers — a verbatim (or rasterised, to dodge
  // box-engine's 4000-char svg-art cap) art piece + each {{token}} field pulled out as a measured text layer.
  // Runs in-browser, so token text is positioned by getBBox() of the substituted render = precise.
  function explodePanel() {
    var fc = doc.faces[activeFace]; var id = fc && fc.panel; if (!id) return;
    var P = GBX.PANELS[id]; if (!P || !P.svg) { announce("This panel can't be broken apart"); return; }
    var raw = P.svg, fields = P.fields || [], pText = fc.panelText || {};
    function fieldVal(key) { var v = null; fields.forEach(function (f) { if (f.key === key) v = f.value; }); return (pText[key] != null) ? pText[key] : (v != null ? v : ""); }
    var xmlns = '<svg xmlns="http://www.w3.org/2000/svg" ';
    // raw parse: which <text> (in document order) carry a {{token}}
    var rawDoc = new DOMParser().parseFromString(raw.replace("<svg ", xmlns), "image/svg+xml");
    var rawTexts = [].slice.call(rawDoc.documentElement.querySelectorAll("text"));
    var byKey = {};
    rawTexts.forEach(function (t, i) { var m = /\{\{(\w+)\}\}/.exec(t.textContent || ""); if (m) (byKey[m.key = m[1]] = byKey[m[1]] || []).push({ i: i, el: t }); });
    // art shell = raw minus token texts minus animation classes (keep bg + all static art)
    var artDoc = new DOMParser().parseFromString(raw.replace("<svg ", xmlns), "image/svg+xml");
    [].slice.call(artDoc.documentElement.querySelectorAll("text")).forEach(function (t) { if (/\{\{\w+\}\}/.test(t.textContent || "")) t.remove(); });
    [].slice.call(artDoc.documentElement.querySelectorAll("[class]")).forEach(function (e) { if (/gbx-a/.test(e.getAttribute("class") || "")) e.removeAttribute("class"); });
    var artBody = ""; [].slice.call(artDoc.documentElement.childNodes).forEach(function (n) { artBody += new XMLSerializer().serializeToString(n); });
    artBody = artBody.replace(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "").replace(/ xmlns:xlink="[^"]*"/g, "");
    // measure token positions by rendering the substituted panel offscreen
    var holder = el("div"); holder.style.cssText = "position:fixed;left:-99999px;top:0;width:400px;height:400px;pointer-events:none";
    holder.innerHTML = GBX.panelSVG(id, pText, fc.panelScale); document.body.appendChild(holder);
    var rTexts = []; var rsvg = holder.querySelector("svg"); if (rsvg) rTexts = [].slice.call(rsvg.querySelectorAll("text"));
    var textLayers = [];
    Object.keys(byKey).forEach(function (key) {
      var occ = byKey[key], top = occ[occ.length - 1], a = top.el, rt = rTexts[top.i], bb = null;
      try { bb = rt ? rt.getBBox() : null; } catch (e) { }
      var fs = parseFloat(a.getAttribute("font-size") || "4");
      var fill = a.getAttribute("fill") || ((a.getAttribute("style") || "").match(/fill:\s*([^;]+)/) || [])[1] || "#111111";
      var rot = 0, rm = /rotate\(\s*(-?[\d.]+)/.exec(a.getAttribute("transform") || ""); if (rm) rot = parseFloat(rm[1]);
      var cx, cy, w;
      if (bb && bb.width) { cx = (bb.x + bb.width / 2) / 100; cy = (bb.y + bb.height / 2) / 100; w = Math.min(1, bb.width / 100 * 1.5 + 0.07); }   // generous width so the re-rendered text (incl. sticker outline) doesn't wrap; align:center keeps the position
      else { cx = parseFloat(a.getAttribute("x") || "50") / 100; cy = parseFloat(a.getAttribute("y") || "50") / 100 - fs * 0.0035; w = 0.6; }
      var L = { t: "text", value: String(fieldVal(key)), x: +cx.toFixed(4), y: +cy.toFixed(4), w: +w.toFixed(3), size: +(fs / 100).toFixed(4), weight: parseInt(a.getAttribute("font-weight") || "700", 10) || 700, color: String(fill).trim(), font: mapFontFamily(a.getAttribute("font-family")), align: "center", rotate: rot };
      if (occ.length > 1) { L.style = "sticker"; L.outline1 = occ[0].el.getAttribute("fill") || "#111111"; L.outline2 = "#ffffff"; }
      textLayers.push(L);
    });
    holder.remove();
    var existing = fc.layers || [];
    function finish(artSrc) {
      fc.layers = [{ t: "art", src: artSrc, x: .5, y: .5, w: 1, h: 1, fit: "fill", radius: 0, noShadow: true }].concat(textLayers, existing);
      delete fc.panel; delete fc.panelText; delete fc.panelScale;
      selectLayer(activeFace, 0); rerender(); record(); renderInspector(); refreshStageToolbar && refreshStageToolbar();
      announce((P.name || "Panel") + " broken into " + fc.layers.length + " layer" + (fc.layers.length > 1 ? "s" : ""));
    }
    var artURI = svgArt("0 0 100 100", artBody);
    if (artURI.length <= 4000) { finish(artURI); return; }
    // too big for the engine's svg-art cap → rasterise the (opaque, bg-backed) art shell to a JPEG
    var full = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' + artBody + "</svg>";
    var img = new Image();
    img.onload = function () { var N = 460, c = document.createElement("canvas"); c.width = N; c.height = N; try { c.getContext("2d").drawImage(img, 0, 0, N, N); finish(c.toDataURL("image/jpeg", 0.82)); } catch (e) { finish(artURI.slice(0, 4000)); } };
    img.onerror = function () { finish(artURI.slice(0, 4000)); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(full);
  }
  function panelFamilies() {
    var sets = window.GIIIFTBoxPanelSets || [], all = GBX.PANELS;
    return sets.map(function (s) {
      var members = Object.keys(all).filter(function (k) { return all[k].family === s.id; });
      var fronts = members.filter(function (k) { return all[k].group !== "side"; });
      var sides = members.filter(function (k) { return all[k].group === "side"; });
      var msgFront = fronts.find(function (k) { return (all[k].fields || []).some(function (f) { return f.key === "message"; }); });
      return { id: s.id, name: s.name, desc: s.desc, members: members, front: msgFront || fronts[0] || members[0], side: sides[0] || null, sides: sides };
    }).filter(function (f) { return f.members.length; });
  }
  // Spread ALL side designs across the non-front faces (visible faces first), cycling if there are fewer sides than faces.
  function dressDoc(d, fam) {
    var sides = (fam.sides && fam.sides.length) ? fam.sides : (fam.side ? [fam.side] : []);
    var order = ["front", "right", "top", "left", "back", "bottom"], si = 0;
    order.forEach(function (face) {
      if (!d.faces[face]) return;
      var pid = (face === "front") ? (fam.front || sides[0]) : (sides.length ? sides[(si++) % sides.length] : fam.front);
      if (pid) { d.faces[face].panel = pid; delete d.faces[face].panelText; delete d.faces[face].panelScale; }   // layers survive a dress too
    });
    return d;
  }
  function applyPanelSet(familyId) {
    var fam = panelFamilies().find(function (f) { return f.id === familyId; }); if (!fam) return;
    dressDoc(doc, fam);
    rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
    announce(fam.name + " applied across all faces");
  }
  var styleClip = null;                                        // format painter clipboard: { fam, props }
  var STYLE_FAMS = {                                           // what "style" means per family (never position/rotation/content)
    text: ["font", "size", "weight", "color", "italic", "lineHeight", "letterSpacing", "align", "style", "outline1", "outline2", "effect", "effectColor", "curve", "fillKind", "fill2", "fillAngle", "finish"],
    shape: ["fill", "fillKind", "fill2", "fillAngle", "fillFade", "stroke", "strokeW", "strokeStyle", "radius", "opacity"],
    art: ["brightness", "contrast", "saturate", "blur", "sepia", "opacity", "outlineW", "outlineColor", "softShadow", "radius", "noShadow"],
  };
  function styleFam(t) { return (t === "text" || t === "graffiti") ? "text" : (t === "shape" || t === "art") ? t : null; }
  function copyStyle() {
    var L = selLayer(); if (!L) return;
    var fam = styleFam(L.t); if (!fam) { toast("This element type has no copyable style", true); return; }
    var props = {}; STYLE_FAMS[fam].forEach(function (p) { if (L[p] !== undefined) props[p] = L[p]; });
    styleClip = { fam: fam, props: props };
    toast("Style copied — select another element, then Paste style (⌥⌘V)"); announce("Style copied");
  }
  function pasteStyle() {
    if (!styleClip) { toast("Copy a style first (⌥⌘C)", true); return; }
    var n = 0;
    selLayers().forEach(function (L) {
      if (styleFam(L.t) !== styleClip.fam) return;
      Object.keys(styleClip.props).forEach(function (p) { L[p] = styleClip.props[p]; });
      n++;
    });
    if (!n) { toast("Select a " + styleClip.fam + " element to paste onto", true); return; }
    rerender(); record(); renderInspector(); toast("Style pasted"); announce("Style pasted to " + n + " element" + (n > 1 ? "s" : ""));
  }
  function grpMembers(face, gid) { var out = []; ((doc.faces[face] || {}).layers || []).forEach(function (Lr, i) { if (Lr && Lr.grp === gid) out.push(i); }); return out; }
  function nextGrpId() { var m = 0; FACES.forEach(function (f) { ((doc.faces[f] || {}).layers || []).forEach(function (Lr) { if (Lr && typeof Lr.grp === "number" && Lr.grp > m) m = Lr.grp; }); }); return m + 1; }
  function groupSel() {                                        // ⌘G: a persistent group — clicking any member selects them all (editor-only field, dropped on export like `locked`)
    if (!multiSel()) { toast("Select 2+ elements to group (shift-click or marquee)", true); return; }
    var id = nextGrpId(), L = doc.faces[sel.face].layers;
    selAll().forEach(function (i) { if (L[i]) L[i].grp = id; });
    record(); renderInspector(); toast("Grouped — click any member to grab the whole group");
    announce(selAll().length + " elements grouped");
  }
  function ungroupSel() {                                      // ⇧⌘G
    if (!sel) return; var L = doc.faces[sel.face].layers, n = 0;
    selAll().forEach(function (i) { if (L[i] && L[i].grp != null) { delete L[i].grp; n++; } });
    if (n) { record(); renderInspector(); toast("Ungrouped"); announce("Ungrouped"); }
  }
  function regroupClones(clones) {                             // duplicated/pasted members form NEW groups (same partitions, fresh ids)
    var base2 = nextGrpId(), remap = {};
    clones.forEach(function (c2) { if (c2.grp != null) { if (remap[c2.grp] == null) remap[c2.grp] = base2 + Object.keys(remap).length; c2.grp = remap[c2.grp]; } });
  }
  function dupSel() {
    if (!sel) return; var L = doc.faces[sel.face].layers;
    if (multiSel()) {                                          // clones land on top, as the new selection
      var idxs = selAll().slice().sort(function (a, b) { return a - b; });
      var clones = idxs.map(function (i2) { var c2 = clone(L[i2]); if (c2.x != null) c2.x = clamp01(c2.x + .04); if (c2.y != null) c2.y = clamp01(c2.y + .04); return c2; });
      regroupClones(clones);
      var base = L.length; clones.forEach(function (c2) { L.push(c2); });
      sel.li = base; selX = clones.slice(1).map(function (_, k) { return base + 1 + k; });
      rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
      announce(clones.length + " elements duplicated"); return;
    }
    var c = clone(L[sel.li]); if (c.grp != null) delete c.grp;   // a lone clone leaves the group
    if (c.x != null) c.x = clamp01(c.x + .04); if (c.y != null) c.y = clamp01(c.y + .04);
    L.splice(sel.li + 1, 0, c); sel.li += 1; rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
  }
  function delSel() {
    if (!sel) return;
    var L = doc.faces[sel.face].layers;
    var idxs = selAll().slice().sort(function (a, b) { return b - a; });
    idxs.forEach(function (i2) { L.splice(i2, 1); });
    sel = null; selX = [];
    rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
    announce(idxs.length > 1 ? idxs.length + " elements deleted" : "Element deleted"); focusActiveTool();
  }
  function moveSel(dir) { // dir +1 forward (up in z), -1 back — moves the whole selection as a block
    if (!sel) return; var L = doc.faces[sel.face].layers;
    var set = selAll().slice().sort(function (a, b) { return a - b; });
    var inSet = {}; set.forEach(function (i2) { inSet[i2] = 1; });
    var order = dir > 0 ? set.slice().reverse() : set, moved = false;
    order.forEach(function (i2) {
      var j = i2 + dir;
      if (j < 0 || j >= L.length || inSet[j]) return;          // edge, or blocked by another member: the block holds shape
      var t = L[i2]; L[i2] = L[j]; L[j] = t;
      delete inSet[i2]; inSet[j] = 1; moved = true;
      if (sel.li === i2) sel.li = j; else { var xi = selX.indexOf(i2); if (xi >= 0) selX[xi] = j; }
    });
    if (!moved) return;
    rerender(); record(); renderInspector(); refreshStageToolbar();
  }
  function moveSelEnd(dir) { // dir +1 = bring to front (top of the stack), -1 = send to back (bottom) — selection stays a block
    if (!sel) return; var L = doc.faces[sel.face].layers;
    var set = selAll().slice().sort(function (a, b) { return a - b; }); if (!set.length) return;
    var inSet = {}; set.forEach(function (i2) { inSet[i2] = 1; });
    var block = set.map(function (i2) { return L[i2]; });
    var rest = L.filter(function (_, i2) { return !inSet[i2]; });
    if (!rest.length) return;
    var base = dir > 0 ? rest.length : 0;
    doc.faces[sel.face].layers = dir > 0 ? rest.concat(block) : block.concat(rest);
    var map = {}; set.forEach(function (oldI, k) { map[oldI] = base + k; });   // selected block keeps its order, now contiguous
    sel.li = map[sel.li]; selX = selX.map(function (i2) { return map[i2]; });
    rerender(); record(); renderInspector(); refreshStageToolbar();
  }
  function toggleLockSel() { // lock/unlock the whole selection together (synced to the anchor's new state)
    if (!sel) return; var L = doc.faces[sel.face].layers; var to = !L[sel.li].locked;
    selAll().forEach(function (i2) { if (L[i2]) L[i2].locked = to; });
    rerender(); record(); renderInspector(); refreshStageToolbar(); announce(to ? "Locked" : "Unlocked");
  }
  // ---- clipboard: copy the current selection, paste clones onto the active face ----
  // Internal (not the OS clipboard) so it round-trips full layer objects, incl. art data-URIs.
  // Works cross-face: copy on one face, switch faces, paste.
  function copySel() {
    if (!sel) return;
    var L = doc.faces[sel.face].layers;
    var idxs = selAll().slice().sort(function (a, b) { return a - b; });
    clip = idxs.map(function (i2) { return clone(L[i2]); });
    announce(clip.length > 1 ? clip.length + " elements copied" : "Element copied");
  }
  function pasteClip() {
    if (!clip || !clip.length) return;
    var L = faceLayers(); var base = L.length;
    var made = clip.map(function (c2) { var n = clone(c2); if (n.x != null) n.x = clamp01(n.x + .04); if (n.y != null) n.y = clamp01(n.y + .04); return n; });
    regroupClones(made);
    made.forEach(function (n) { L.push(n); });
    sel = { face: activeFace, li: base }; selX = made.slice(1).map(function (_, k) { return base + 1 + k; });   // pasted clones land selected, on top
    rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
    announce(made.length > 1 ? made.length + " elements pasted" : "Element pasted");
  }
  // ---- layers-overview row actions: reorder / duplicate WITHOUT leaving the list ----
  // The overview only shows while nothing is selected, so these act on a single row and
  // re-render the list in place (you nudge or duplicate the same layer many times in a row).
  function relist(li, focusWhich) {
    renderInspector();                                 // sel is null here → re-renders the layer overview
    if (!inspBody) return;
    var row = inspBody.querySelector('.lyr[data-li="' + li + '"]');
    if (!row) return;
    row.classList.add("just-bumped");
    var btn = focusWhich && row.querySelector("[data-" + focusWhich + "]");
    if (btn) { try { btn.focus(); } catch (e) {} }     // keep focus on the moved row's button so it can be pressed again
    try { row.scrollIntoView({ block: "nearest" }); } catch (e) {}
  }
  function nudgeInList(i, dir, which) {                 // dir +1 = bring forward (up the stack), -1 = send back
    var L = faceLayers(); var j = i + dir;
    if (j < 0 || j >= L.length) return;
    var t = L[i]; L[i] = L[j]; L[j] = t;
    rerender(); record(); relist(j, which);
  }
  function dupLayerInList(i) {
    var L = faceLayers(); if (i < 0 || i >= L.length) return;
    var c = clone(L[i]); if (c.grp != null) delete c.grp;       // a lone clone leaves the group
    if (c.x != null) c.x = clamp01(c.x + .04); if (c.y != null) c.y = clamp01(c.y + .04);
    L.splice(i + 1, 0, c);
    rerender(); record(); relist(i + 1, "dup");
    announce("Element duplicated");
  }
  function applyTemplate(id) {
    var t = TEMPLATES.find(function (x) { return x.id === id; }); if (!t) return;
    closeOverlays();
    doc = tdoc(t.build()); activeFace = "front"; viewRot = FACE_VIEW.front.slice(); sel = null;
    rerender(); record(); setTool("box"); announce(t.name + " template applied");
  }
  function closeOverlays() { var pe = $(".panel-edit"); if (pe) pe.remove(); editingText = false; }   // bail out of any open text editor before replacing the doc
  function resetDoc() { closeOverlays(); doc = GBX.normalize(STARTER); activeFace = "front"; viewRot = FACE_VIEW.front.slice(); sel = null; rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb(); announce("Box reset"); }

  /* ---------------- saved presets (user templates, persisted to localStorage) ---------------- */
  var PRESET_KEY = "giiift-lab-presets";
  function loadPresets() { try { return JSON.parse(localStorage.getItem(PRESET_KEY)) || []; } catch (e) { return []; } }
  function savePresets(a) { try { localStorage.setItem(PRESET_KEY, JSON.stringify(a)); } catch (e) {} }
  function saveCurrentAsPreset() {
    var def = (doc.meta && doc.meta.brand) || (doc.faces.front && doc.faces.front.panel) || "My box";
    modal({
      title: "Save preset", message: "Save the current box, panels and all, to reuse it as a template.",
      input: true, value: def, okText: "Save",
      onOk: function (name) {
        name = (name || "").trim() || "Preset";
        var a = loadPresets();
        a.push({ id: "p" + Date.now().toString(36), name: name, doc: JSON.parse(JSON.stringify(doc)) });
        savePresets(a);
        setTool("templates");                        // re-render the tab so the new preset shows
        toast("Preset saved");
      }
    });
  }
  function applyPreset(p) {
    closeOverlays();
    doc = GBX.normalize(p.doc); activeFace = "front"; viewRot = FACE_VIEW.front.slice(); sel = null;
    rerender(); record(); setTool("box");
  }
  function deletePreset(id) { savePresets(loadPresets().filter(function (p) { return p.id !== id; })); setTool("templates"); }

  /* ---------------- field components ---------------- */
  function fmtNum(v, rg) { v = +v; if (rg.step >= 1) return Math.round(v); if (rg.step >= .1) return v.toFixed(1); if (rg.step >= .01) return v.toFixed(2); return v.toFixed(3); }
  function field(labelText) { var f = el("div", "field"); var l = el("div", "field-lbl"); l.innerHTML = "<span>" + labelText + "</span>"; f.appendChild(l); return { f: f, l: l }; }
  function numField(labelText, get, set, rg) {
    var w = field(labelText);
    var row = el("div", "num");
    var slider = el("input"); slider.type = "range"; slider.min = rg.min; slider.max = rg.max; slider.step = rg.step; slider.value = get();
    var st = el("div", "stepper");
    var minus = el("button"); minus.type = "button"; minus.textContent = "−";
    var inp = el("input"); inp.type = "number"; inp.min = rg.min; inp.max = rg.max; inp.step = rg.step; inp.value = fmtNum(get(), rg);
    var plus = el("button"); plus.type = "button"; plus.textContent = "+";
    st.append(minus, inp, plus); if (rg.unit) { var u = el("span", "unit"); u.textContent = rg.unit; st.appendChild(u); }
    row.append(slider, st); w.f.appendChild(row);
    function show(v) { slider.value = v; inp.value = fmtNum(v, rg); }
    slider.addEventListener("input", function () { var v = +slider.value; inp.value = fmtNum(v, rg); set(v, false); });
    slider.addEventListener("change", function () { set(+slider.value, true); });
    inp.addEventListener("input", function () { var v = parseFloat(inp.value); if (isNaN(v)) return; v = clamp(v, rg.min, rg.max); slider.value = v; set(v, false); });
    inp.addEventListener("change", function () { var v = clamp(parseFloat(inp.value) || rg.min, rg.min, rg.max); show(v); set(v, true); });
    minus.addEventListener("click", function () { var v = clamp((+slider.value) - rg.step, rg.min, rg.max); show(v); set(v, true); });
    plus.addEventListener("click", function () { var v = clamp((+slider.value) + rg.step, rg.min, rg.max); show(v); set(v, true); });
    return w.f;
  }
  function docColors() {
    // every colour currently on the box — palette, then face fill overrides, then layer colours — deduped, doc order
    var out = [], seen = {};
    var add = function (c) { if (typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c)) { var k = c.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(c); } } };
    add(doc.palette.c1); add(doc.palette.c2); add(doc.palette.accent);
    FACES.forEach(function (k) {
      var f = doc.faces[k]; if (!f) return;
      if (f.fill) { add(f.fill.c1); add(f.fill.c2); add(f.fill.accent); }
      (f.layers || []).forEach(function (L) { add(L.color); });
    });
    return out;
  }
  function colorField(labelText, get, set, withSwatches) {
    var w = field(labelText);
    var row = el("div", "color");
    var sw = el("input"); sw.type = "color"; sw.className = "sw"; sw.value = get();
    var hex = el("input"); hex.className = "hex"; hex.value = get(); hex.spellcheck = false; hex.maxLength = 7;
    row.append(sw, hex);
    function pick(c) { sw.value = c; hex.value = c; set(c, true); }
    if (typeof window.EyeDropper === "function") {
      // Chromium eyedropper: sample any rendered pixel (panel art, photos, other faces — Unfold shows all six at once)
      var eye = el("button", "eyedrop"); eye.type = "button"; eye.innerHTML = ICON("eyedrop");
      eye.title = "Pick a colour from the box · tip: Unfold (U) shows every face";
      eye.setAttribute("aria-label", "Eyedropper: sample a colour from the screen");
      eye.addEventListener("click", function () {
        new window.EyeDropper().open().then(function (r) { if (r && r.sRGBHex) pick(r.sRGBHex); }).catch(function () { /* Esc = cancelled */ });
      });
      row.appendChild(eye);
    }
    w.f.appendChild(row);
    function valid(v) { if (v && v[0] !== "#") v = "#" + v; return /^#[0-9a-fA-F]{6}$/.test(v) ? v : null; }
    sw.addEventListener("input", function () { hex.value = sw.value; set(sw.value, false); });
    sw.addEventListener("change", function () { set(sw.value, true); });
    hex.addEventListener("input", function () { var v = valid(hex.value.trim()); if (v) { sw.value = v; set(v, false); } });
    hex.addEventListener("change", function () { var v = valid(hex.value.trim()); if (v) { sw.value = v; hex.value = v; set(v, true); } else { sw.value = get(); hex.value = get(); } });
    if (withSwatches) {
      var mine = docColors();
      if (mine.length) {
        var dh = el("div", "sw-h"); dh.textContent = "On this box";
        var ds = el("div", "swatches"); ds.setAttribute("role", "group"); ds.setAttribute("aria-label", labelText + ": colours already on this box");
        mine.slice(0, 14).forEach(function (c) { var ch = el("button", "ch"); ch.type = "button"; ch.style.background = c; ch.title = c + " · already on this box"; ch.setAttribute("aria-label", "Use box colour " + c); ch.addEventListener("click", function () { pick(c); }); ds.appendChild(ch); });
        w.f.append(dh, ds);
      }
      var sws = el("div", "swatches"); sws.setAttribute("role", "group"); sws.setAttribute("aria-label", labelText + " swatches"); SWATCHES.forEach(function (c) { var ch = el("button", "ch"); ch.type = "button"; ch.style.background = c; ch.title = c; ch.setAttribute("aria-label", "Use colour " + c); ch.addEventListener("click", function () { pick(c); }); sws.appendChild(ch); });
      if (mine.length) { var gh = el("div", "sw-h"); gh.textContent = "Quick colours"; w.f.appendChild(gh); }
      w.f.appendChild(sws);
    }
    return w.f;
  }
  function fontField(labelText, get, set) {
    // grouped gallery — every chip renders in its own face so the picker IS the preview
    var w = field(labelText);
    var gal = el("div", "fontgal");
    FONT_CATS.forEach(function (c) {
      var keys = FONTS.filter(function (k) { return fontMeta(k).cat === c[0]; });
      if (!keys.length) return;
      var h = el("div", "sw-h"); h.textContent = c[1]; gal.appendChild(h);
      var grid = el("div", "fontgrid");
      keys.forEach(function (k) {
        var m = fontMeta(k);
        var b = el("button", "font-chip" + (get() === k ? " on" : "")); b.type = "button"; b.title = m.name; b.dataset.fkey = "font-" + k;
        b.innerHTML = '<span class="fc-aa" style="font-family:' + GBX.FONTS[k].replace(/"/g, "&quot;") + '">Aa</span><span class="fc-nm">' + esc(m.name) + "</span>";
        b.setAttribute("aria-pressed", get() === k ? "true" : "false");
        b.addEventListener("click", function () {
          set(k);
          gal.querySelectorAll(".font-chip").forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
        });
        grid.appendChild(b);
      });
      gal.appendChild(grid);
    });
    w.f.appendChild(gal);
    return w.f;
  }
  /* ---- text STYLES: one-click "looks" (a bundle of existing text props: font + sticker outline + effect + foil + gradient). Hovering a chip previews it on the current text; click applies. Replaces the bare Plain/Sticker toggle. ---- */
  var TEXT_STYLES = [
    { id: "vibrant", name: "Vibrant", p: { font: "titan", color: "#e62024", style: "sticker", outline1: "#f5ebd6", outline2: "#f5ebd6", effect: "shadow", letterSpacing: -0.02, italic: false } },
    { id: "glitch", name: "Glitch", p: { font: "archivo", color: "#e0e0d8", style: "plain", effect: "chromatic", letterSpacing: 0.02 } },
    { id: "halftone", name: "Halftone", p: { font: "anton", color: "#151515", style: "plain", fillKind: "halftone" } },
    { id: "worn", name: "Worn", p: { font: "archivo", color: "#cfc8b8", style: "plain", distress: 2 } },
    { id: "comic", name: "Comic", p: { font: "bangers", color: "#fde68a", style: "sticker", outline1: "#ffffff", outline2: "#111111", effect: "shadow" } },
    { id: "outline", name: "Outline", p: { font: "anton", color: "#f5ebd6", style: "sticker", outline1: "#165aae", outline2: "#165aae", effect: "none", italic: false } },
    { id: "neon", name: "Neon", p: { font: "orbitron", color: "#eafff6", style: "plain", effect: "neon", effectColor: "#34f5c5" } },
    { id: "gold", name: "Gold foil", p: { font: "cinzel", style: "plain", effect: "lift", finish: "gold" } },
    { id: "sunset", name: "Sunset", p: { font: "anton", style: "plain", fillKind: "linear", color: "#fbc20b", fill2: "#f1681a", fillAngle: 95 } },
    { id: "marker", name: "Marker", p: { font: "permanent", color: "#111111", style: "plain", effect: "none" } },
    { id: "riot", name: "Riot", p: { font: "anton", color: "#eae5d9", style: "sticker", outline1: "#e82a85", outline2: "#151515", effect: "lift", letterSpacing: 0.02 } },
    { id: "bubble", name: "Bubble", p: { font: "luckiest", color: "#151515", style: "sticker", outline1: "#f4f4f0", outline2: "#151515", effect: "shadow" } },
    { id: "tag", name: "Tag", p: { font: "permanent", color: "#e82a85", style: "sticker", outline1: "#f4f4f0", outline2: "#151515", effect: "shadow" } },
    { id: "acid", name: "Acid", p: { font: "bungee", color: "#1fa637", style: "sticker", outline1: "#151515", outline2: "#151515", effect: "shadow" } },
    { id: "riso", name: "Riso Pop", p: { font: "anton", color: "#e2f82d", style: "sticker", outline1: "#15181a", outline2: "#15181a", letterSpacing: 0.04, effect: "none" } },
    { id: "terminal", name: "Terminal", p: { font: "orbitron", color: "#5cf25c", style: "plain", effect: "neon", effectColor: "#5cf25c", letterSpacing: 0.08 } },
    { id: "hazard", name: "Hazard", p: { font: "bebas", color: "#5cf25c", style: "sticker", outline1: "#7a9ee6", outline2: "#e685b5", effect: "shadow", letterSpacing: 0.04 } },
    { id: "gothic", name: "Gothic", p: { font: "fraktur", color: "#151515", style: "plain", effect: "none" } },
    { id: "typewriter", name: "Typewriter", p: { font: "typewriter", color: "#222222", style: "plain", effect: "none", letterSpacing: 0.02 } },
    { id: "pixel", name: "Pixel", p: { font: "pressstart", color: "#5cf25c", style: "plain", effect: "none" } },
    { id: "creep", name: "Creep", p: { font: "creepster", color: "#1fa637", style: "sticker", outline1: "#151515", outline2: "#151515", effect: "none" } },
    { id: "overprint", name: "Overprint", p: { font: "anton", color: "#e7ad1e", style: "plain", effect: "shadow", letterSpacing: -0.04, italic: false } },
    { id: "clean", name: "Clean", p: { style: "plain", effect: "none", finish: "none", fillKind: "solid" } },
  ];
  var STYLE_DEFS = { style: "plain", effect: "none", effectColor: "#ffe066", finish: "none", fillKind: "solid", fill2: "#7c3aed", fillAngle: 135, outline1: "#ffffff", outline2: "#111111", letterSpacing: 0, italic: false, distress: 0 };
  var STYLE_SNAP = Object.keys(STYLE_DEFS).concat(["font", "color", "weight"]);
  function applyTextStyle(L, p) {                                  // reset the "look" props to neutral, then layer the style's overrides on top
    Object.keys(STYLE_DEFS).forEach(function (k) { L[k] = STYLE_DEFS[k]; });
    Object.keys(p).forEach(function (k) { L[k] = p[k]; });
  }
  function styleChipSample(p) {                                    // a small "Aa" rendered with the style, reusing the engine's own gbx-* CSS so the preview is faithful
    var s = el("span", "tsx-sample gbx-text" + (p.style === "sticker" ? " gbx-ol" : "") + (p.effect && p.effect !== "none" ? " gbx-fx-" + p.effect : ""));
    s.textContent = "Aa"; s.style.cssText = "font-size:24px;line-height:1.15;min-height:28px;display:flex;align-items:center;white-space:nowrap";
    s.style.fontFamily = GBX.FONTS[p.font] || GBX.FONTS.display;
    s.style.color = p.color || "#fde68a";
    if (p.style === "sticker") { s.setAttribute("data-text", "Aa"); s.style.setProperty("--ol-c1", p.outline1 || "#ffffff"); s.style.setProperty("--ol-c2", p.outline2 || "#111111"); }
    if (p.effect === "neon" || p.effect === "highlight") s.style.setProperty("--fx-c", p.effectColor || "#ffe066");
    if (p.finish && p.finish !== "none") { s.style.backgroundImage = (GBX.FOILS && GBX.FOILS[p.finish]) || "linear-gradient(135deg,#a9791f,#ffe9a8,#a9791f)"; s.style.webkitBackgroundClip = "text"; s.style.backgroundClip = "text"; s.style.color = "transparent"; }
    else if (p.fillKind === "linear" || p.fillKind === "radial") { var g2 = p.fill2 || p.color || "#f97316", c0 = p.color || "#f97316"; s.style.backgroundImage = (p.fillKind === "radial" ? "radial-gradient(circle," + c0 + "," + g2 + ")" : "linear-gradient(" + (p.fillAngle != null ? p.fillAngle : 135) + "deg," + c0 + "," + g2 + ")"); s.style.webkitBackgroundClip = "text"; s.style.backgroundClip = "text"; s.style.color = "transparent"; }
    else if (p.fillKind === "halftone") { s.style.backgroundImage = "radial-gradient(" + (p.color || "#151515") + " 30%, transparent 32%)"; s.style.backgroundSize = "8px 8px"; s.style.webkitBackgroundClip = "text"; s.style.backgroundClip = "text"; s.style.color = "transparent"; }
    if (p.distress) s.style.filter = "url(#gbx-distress-" + p.distress + ")";
    return s;
  }
  function textStyleField(L) {
    var w = field("Text style");
    var grid = el("div", "tsx-grid"); grid.style.cssText = "display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:4px";
    var canHover; try { canHover = matchMedia("(hover:hover)").matches; } catch (e) { canHover = false; }
    TEXT_STYLES.forEach(function (st) {
      var chip = el("button", "tsx-chip"); chip.type = "button"; chip.title = "Apply the " + st.name + " style";
      chip.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 6px;border:1px solid var(--acc-line,#2a2f3a);border-radius:9px;background:rgba(255,255,255,.04);cursor:pointer;overflow:hidden";
      chip.appendChild(styleChipSample(st.p));
      var nm = el("span"); nm.textContent = st.name; nm.style.cssText = "font-size:10px;opacity:.7"; chip.appendChild(nm);
      var orig = null;
      if (canHover) {
        chip.addEventListener("mouseenter", function () { if (editingText || gesture) return; orig = {}; STYLE_SNAP.forEach(function (k) { orig[k] = L[k]; }); applyTextStyle(L, st.p); rerender(); });
        chip.addEventListener("mouseleave", function () { if (orig) { STYLE_SNAP.forEach(function (k) { if (orig[k] === undefined) delete L[k]; else L[k] = orig[k]; }); orig = null; rerender(); } });
      }
      chip.addEventListener("click", function () { orig = null; applyTextStyle(L, st.p); rerender(); record(); renderInspector(); announce(st.name + " style applied"); });
      grid.appendChild(chip);
    });
    w.f.appendChild(grid);
    return w.f;
  }
  function textField(labelText, get, set, opts) {
    opts = opts || {}; var w = field(labelText);
    var inp = el(opts.area ? "textarea" : "input", "txt"); if (!opts.area) inp.type = "text";
    inp.value = get() || ""; if (opts.placeholder) inp.placeholder = opts.placeholder;
    inp.addEventListener("input", function () { set(inp.value, false); });
    inp.addEventListener("change", function () { set(inp.value, true); });
    w.f.appendChild(inp); return w.f;
  }
  function segField(labelText, options, get, set, ariaLabel) {
    var w = labelText ? field(labelText) : { f: el("div", "field") };
    var seg = el("div", "seg"); seg.setAttribute("role", "group"); var al = labelText || ariaLabel; if (al) seg.setAttribute("aria-label", al);
    options.forEach(function (o) {
      var b = el("button"); b.type = "button"; b.dataset.v = o.value; b.appendChild(document.createTextNode(o.label));
      if (o.disabled) { b.disabled = true; b.setAttribute("aria-label", o.label + " (coming soon)"); } if (o.badge) { var s2 = el("span", "badge"); s2.textContent = o.badge; b.appendChild(s2); }
      b.addEventListener("click", function () { if (o.disabled) return; set(o.value); paint(); });
      seg.appendChild(b);
    });
    function paint() { seg.querySelectorAll("button").forEach(function (b) { var on = b.dataset.v === String(get()); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); }
    paint(); w.f.appendChild(seg); return w.f;
  }
  function toggleField(labelText, get, set, key) {
    var row = el("div", "toggle"); var l = el("span", "lbl"); l.textContent = labelText;
    var t = el("button", "sw-toggle"); t.type = "button"; t.setAttribute("role", "switch"); t.setAttribute("aria-label", labelText);
    t.setAttribute("aria-checked", get() ? "true" : "false"); t.classList.toggle("on", !!get());
    if (key) t.setAttribute("data-fkey", key);
    t.addEventListener("click", function () { set(!get()); var on = !!get(); t.classList.toggle("on", on); t.setAttribute("aria-checked", on ? "true" : "false"); });
    row.append(l, t); return row;
  }
  function group(title, note) { var g = el("div", "grp"); if (title) { var h = el("h3", "grp-h"); h.textContent = title; g.appendChild(h); } if (note) { var n = el("div", "grp-note"); n.textContent = note; g.appendChild(n); } return g; }
  function emptyState(icon, t, s) { var e = el("div", "empty"); e.innerHTML = '<div class="e-ic">' + icon + '</div><div class="e-t">' + esc(t) + '</div><div class="e-s">' + esc(s) + "</div>"; return e; }

  /* ---------------- inspector dispatch ---------------- */
  var TOOL_RENDER = { templates: toolTemplates, box: toolBox, faces: toolFaces, layers: toolLayers, stickers: toolStickers, panels: toolPanels, gift: toolGift, code: toolCode, "s-start": toolTemplates, "s-add": toolSAdd, "s-change": toolSChange, "s-whole": toolSWhole };
  function renderInspector() {
    var insp = $("#inspector");
    var ae = document.activeElement;
    var savedFocus = (inspBody && ae && inspBody.contains(ae) && ae.getAttribute && ae.getAttribute("data-fkey")) || pendingFocus;
    insp.innerHTML = "";
    var head = el("div", "insp-head"); var body = el("div", "insp-body");
    head.appendChild(el("div", "sheet-grip"));
    var title, sub, icon, back = false;
    if (sel && multiSel()) { title = selAll().length + " elements"; sub = "selected on the " + sel.face + " face"; icon = ICON("layers"); back = true; }
    else if (sel) { var L = selLayer(); title = (LAYER_NAME[L.t] || L.t); sub = "on the " + sel.face + " face"; icon = ICON("props"); back = true; }
    else { var t = TOOLS.concat(SIMPLE_TOOLS).find(function (x) { return x.id === activeTool; }) || TOOLS[0]; title = t.title; sub = t.sub; icon = ICON(t.icon); }
    var hc = el("div"); hc.style.cssText = "display:flex;align-items:center;gap:10px;flex:1;min-width:0";
    hc.innerHTML = '<div class="ih-ic" aria-hidden="true">' + icon + '</div><div style="min-width:0"><h2 class="ih-t" id="insp-title">' + esc(title) + '</h2><div class="ih-sub">' + esc(sub) + "</div></div>";
    head.appendChild(hc);
    if (back) { var b = el("button", "ih-back"); b.textContent = "Done"; b.addEventListener("click", function () { selectLayer(null); focusActiveTool(); }); head.appendChild(b); }
    head.addEventListener("click", function (e) { if (e.target.closest("button")) return; toggleSheet(); });
    insp.setAttribute("role", "region"); insp.setAttribute("aria-labelledby", "insp-title");
    insp.append(head, body); inspBody = body;
    if (sel) propsPanel(body); else TOOL_RENDER[activeTool](body);
    if (savedFocus) { var tgt = body.querySelector('[data-fkey="' + savedFocus + '"]'); if (tgt) tgt.focus(); }
    pendingFocus = null;
  }

  /* ---------------- props panel (selected element) ---------------- */
  function propsPanel(body) {
    if (multiSel()) return multiPanel(body);
    var L = selLayer(); if (!L) return;
    var fields = LAYER_FIELDS[L.t] || [];
    var g = group();
    fields.forEach(function (pair) {
      var prop = pair[0], kind = pair[1];
      if ((prop === "outline1" || prop === "outline2") && L.style !== "sticker") return;   // outline colours only apply to the sticker style
      if (prop === "effectColor" && L.effect !== "neon" && L.effect !== "highlight") return;   // effect colour only for the neon glow / highlight marker
      if (prop === "outlineColor" && !(L.outlineW > 0)) return;      // outline colour only once there is an outline
      if (prop === "strokeStyle" && L.stroke === "none") return;   // border style whenever a stroke colour is set (sliders don't re-render the inspector, so don't gate on width)
      if (prop === "radius" && ((L.t === "shape" && L.shape !== "rect") || (L.t === "frame" && L.frame !== "rounded"))) return;   // corner radius only for rects / rounded frames
      if (prop === "caption" && L.treatment !== "polaroid") return;   // the polaroid caption strip only
      if ((prop === "fill2" || prop === "fillAngle" || prop === "fillFade") && (L.fillKind || "solid") === "solid") return;   // gradient sub-controls only when a gradient fill is on
      if (prop === "fillAngle" && L.fillKind === "radial") return;   // angle is linear-only
      if (prop === "fill2" && L.fillFade) return;                    // fade-to-transparent ignores the 2nd colour
      if (prop === "light" && L.light === "none") return;            // QR background colour hidden when transparent
      g.appendChild(buildPropControl(L, prop, kind));
    });
    body.appendChild(g);
    if (styleFam(L.t)) {                                       // format painter
      var fpRow = el("div", "btn-row"); fpRow.style.marginTop = "6px";
      var bc = el("button", "btn"); bc.textContent = "🖌 Copy style"; bc.title = "⌥⌘C"; bc.addEventListener("click", copyStyle);
      fpRow.appendChild(bc);
      if (styleClip && styleClip.fam === styleFam(L.t)) { var bp = el("button", "btn"); bp.textContent = "Paste style"; bp.title = "⌥⌘V"; bp.addEventListener("click", pasteStyle); fpRow.appendChild(bp); }
      body.appendChild(fpRow);
    }
    if (L.t === "art" && typeof L.src === "string" && L.src) {
      var cg = group("Crop", L.crop ? "This photo is reframed. Re-crop or clear it." : "Reframe the photo to any window.");
      var cb = el("button", "btn"); cb.textContent = "⛶ Crop / reframe"; cb.style.cssText = "width:100%;font-weight:600";
      cb.addEventListener("click", function () { cropTool(L); });
      cg.appendChild(cb);
      if (L.crop) { var clr = el("button", "btn"); clr.textContent = "Clear crop"; clr.style.cssText = "width:100%;margin-top:5px;font-size:11px"; clr.addEventListener("click", function () { delete L.crop; rerender(); record(); renderInspector(); toast("Crop cleared"); }); cg.appendChild(clr); }
      body.appendChild(cg);
    }
    if (L.t === "art" && typeof L.src === "string" && L.src.indexOf("data:") === 0) {
      var tg = group("Cutout", "Remove the background with AI, then Touch up to clean the edges.");
      var cob = el("button", "btn"); cob.textContent = "✂ Cut out subject"; cob.style.cssText = "width:100%;font-weight:600"; cob.title = "AI background removal on this image (downloads a 42 MB model once)";
      cob.addEventListener("click", function () { cutOutLayer(L); });
      var tb = el("button", "btn"); tb.textContent = "✎ Touch up edges"; tb.style.cssText = "width:100%;font-weight:600;margin-top:5px";
      tb.addEventListener("click", function () { touchUp(L); });
      tg.append(cob, tb); body.appendChild(tg);
    }
    if (ADMIN && (L.t === "text" || L.t === "graffiti" || L.t === "art")) { var pg = pairingGroup(); if (pg) body.appendChild(pg); }
    var tip = el("div", "grp-note"); tip.style.marginTop = "4px";
    tip.textContent = "Tip: drag on the box to move · corner handle to resize · arrow keys nudge · ⌫ deletes.";
    body.appendChild(tip);
  }
  function elExtents(L) {                                    // approximate half-extents for alignment (text height ≈ its size)
    return { hw: (L.w != null ? L.w : L.size != null ? L.size : .3) / 2, hh: (L.h != null ? L.h : L.size != null ? L.size : .12) / 2 };
  }
  function alignSel(mode) {
    var Ls = selLayers(); if (Ls.length < 2) return;
    var horiz = mode === "left" || mode === "cx" || mode === "right";
    var lo = Infinity, hi = -Infinity;
    Ls.forEach(function (L) {
      var ex = elExtents(L);
      if (horiz) { lo = Math.min(lo, L.x - ex.hw); hi = Math.max(hi, L.x + ex.hw); }
      else { lo = Math.min(lo, L.y - ex.hh); hi = Math.max(hi, L.y + ex.hh); }
    });
    Ls.forEach(function (L) {
      var ex = elExtents(L);
      if (mode === "left") L.x = clamp01(lo + ex.hw);
      else if (mode === "cx") L.x = clamp01((lo + hi) / 2);
      else if (mode === "right") L.x = clamp01(hi - ex.hw);
      else if (mode === "top") L.y = clamp01(lo + ex.hh);
      else if (mode === "cy") L.y = clamp01((lo + hi) / 2);
      else if (mode === "bottom") L.y = clamp01(hi - ex.hh);
    });
    rerender(); record(); renderInspector();
    announce("Aligned " + Ls.length + " elements");
  }
  function distributeSel(axis) {
    var Ls = selLayers();
    if (Ls.length < 3) { toast("Select at least 3 elements to distribute", true); return; }
    var k = axis === "x" ? "x" : "y";
    var sorted = Ls.slice().sort(function (a, b) { return a[k] - b[k]; });
    var first = sorted[0][k], last = sorted[sorted.length - 1][k], step = (last - first) / (sorted.length - 1);
    sorted.forEach(function (L, i2) { L[k] = clamp01(first + step * i2); });
    rerender(); record(); renderInspector();
    announce("Distributed evenly");
  }
  function multiPanel(body) {
    var g = group(selAll().length + " elements selected", "They move, resize and reorder together.");
    var rowG = el("div", "btn-row"); rowG.style.marginBottom = "6px";
    var bg2 = el("button", "btn"); bg2.textContent = "⛓ Group"; bg2.title = "⌘G — clicking any member then selects the whole group"; bg2.addEventListener("click", groupSel);
    rowG.appendChild(bg2);
    if (selLayers().some(function (Lr) { return Lr.grp != null; })) { var bu2 = el("button", "btn"); bu2.textContent = "Ungroup"; bu2.title = "⇧⌘G"; bu2.addEventListener("click", ungroupSel); rowG.appendChild(bu2); }
    g.appendChild(rowG);
    var row = el("div", "btn-row");
    var dup = el("button", "btn"); dup.textContent = "Duplicate all"; dup.addEventListener("click", dupSel);
    var del = el("button", "btn"); del.textContent = "Delete all"; del.style.color = "#ffb3c4"; del.addEventListener("click", delSel);
    row.append(dup, del); g.appendChild(row); body.appendChild(g);
    var ga = group("Align & distribute", "Edges align to the selection's bounds; distribute spaces centres evenly.");
    var mk2 = function (label, title, fn) { var b = el("button", "btn"); b.type = "button"; b.textContent = label; b.title = title; b.style.cssText = "flex:1;font-size:11px;padding:7px 4px"; b.addEventListener("click", fn); return b; };
    var rA = el("div", "btn-row");
    rA.append(mk2("⇤ Left", "Align left edges", function () { alignSel("left"); }),
              mk2("↔ Mid", "Align horizontal centres", function () { alignSel("cx"); }),
              mk2("Right ⇥", "Align right edges", function () { alignSel("right"); }));
    var rB = el("div", "btn-row"); rB.style.marginTop = "6px";
    rB.append(mk2("⤒ Top", "Align top edges", function () { alignSel("top"); }),
              mk2("↕ Mid", "Align vertical centres", function () { alignSel("cy"); }),
              mk2("Btm ⤓", "Align bottom edges", function () { alignSel("bottom"); }));
    var rC = el("div", "btn-row"); rC.style.marginTop = "6px";
    rC.append(mk2("Spread ↔", "Distribute horizontally (3+)", function () { distributeSel("x"); }),
              mk2("Spread ↕", "Distribute vertically (3+)", function () { distributeSel("y"); }));
    ga.append(rA, rB, rC); body.appendChild(ga);
    var tip = el("div", "grp-note"); tip.style.marginTop = "4px";
    tip.textContent = "Drag any selected element to move the group · the corner handle scales the group · ↑/↓ reorder together · shift-click adds or removes.";
    body.appendChild(tip);
  }
  function buildPropControl(L, prop, kind) {
    var label = prop === "bg" ? "Sticker bg" : prop === "ink" ? "Ink / text" : prop === "flipX" ? "Flip ↔" : prop === "flipY" ? "Flip ↕" : prop === "outline1" ? "Outline" : prop === "outline2" ? "Edge" : prop === "effectColor" ? "Effect colour" : prop === "fillKind" ? "Fill" : prop === "fill2" ? "Fill 2" : prop === "fillAngle" ? "Angle" : prop === "fillFade" ? "Fade to clear" : prop === "saturate" ? "Saturation" : prop === "lineHeight" ? "Line height" : prop === "letterSpacing" ? "Letter spacing" : prop === "strokeStyle" ? "Border style" : prop === "outlineW" ? "Sticker outline" : prop === "outlineColor" ? "Outline colour" : prop === "softShadow" ? "Soft shadow" : prop === "finish" ? "Finish" : prop === "look" ? "Looks" : prop === "glyphs" ? "Pick a glyph" : prop === "anim" ? "Animate" : prop === "treatment" ? "Frame style" : prop === "caption" ? "Caption" : prop === "blend" ? "Blend" : prop === "ecc" ? "Error correction" : prop === "dark" ? "Modules" : prop === "light" ? "Background" : prop === "transparentBg" ? "Transparent bg" : cap(prop);
    function setV(v, c) { L[prop] = v; rerender(); if (c) record(); if (prop === "value" || prop === "title" || prop === "label") updateCrumb(); }
    if (kind === "text") return textField(label, function () { return L[prop]; }, setV);
    if (kind === "textarea") return textField(label, function () { return L[prop]; }, setV, { area: true });
    if (kind === "color") return colorField(label, function () { return L[prop] || "#ffffff"; }, setV, true);
    if (kind === "bool") return toggleField(label, function () { return !!L[prop]; }, function (v) { setV(v, true); });
    if (kind === "font") return fontField(label, function () { return L[prop]; }, function (v) { setV(v, true); });
    if (kind === "textstyles") return textStyleField(L);
    if (kind === "align") return segField(label, [{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }], function () { return L[prop]; }, function (v) { setV(v, true); });
    if (kind === "fit") return segField(label, [{ value: "cover", label: "Cover" }, { value: "contain", label: "Contain" }], function () { return L[prop]; }, function (v) { setV(v, true); });
    if (kind === "fadekind") return segField(label, [{ value: "linear", label: "Linear" }, { value: "radial", label: "Radial" }], function () { return L[prop]; }, function (v) { setV(v, true); });
    if (kind === "textstyle") return segField(label, [{ value: "plain", label: "Plain" }, { value: "sticker", label: "Sticker" }], function () { return L.style || "plain"; }, function (v) { setV(v, true); renderInspector(); });   // re-render so the outline colour pickers show/hide
    if (kind === "texteffect") return segField(label, [{ value: "none", label: "None" }, { value: "shadow", label: "Shadow" }, { value: "lift", label: "Lift" }, { value: "neon", label: "Neon" }, { value: "highlight", label: "Mark" }, { value: "chromatic", label: "Split" }], function () { return L.effect || "none"; }, function (v) {
      if (v === "highlight" && (!L.effectColor || L.effectColor.toLowerCase() === "#ffe066")) {   // stock marker default only: auto-contrast it against the text colour (light text would vanish on the yellow marker)
        var hc = parseInt(String(L.color || "#ffffff").slice(1), 16);
        var hlum = (0.2126 * ((hc >> 16) & 255) + 0.7152 * ((hc >> 8) & 255) + 0.0722 * (hc & 255)) / 255;
        if (hlum > 0.5) L.effectColor = "#111111";
      }
      setV(v, true); renderInspector();
    });   // re-render so the effect-colour picker shows/hides
    if (kind === "decalid") return decalSwap(L);
    if (kind === "matchbox") return matchBoxField(L);
    if (kind === "shapekind") return segField(label, SHAPE_OPTS, function () { return L.shape || "rect"; }, function (v) { setV(v, true); renderInspector(); });
    if (kind === "textfinish") return segField(label, [{ value: "none", label: "None" }, { value: "gold", label: "Gold" }, { value: "silver", label: "Silver" }, { value: "rosegold", label: "Rose" }, { value: "holo", label: "Holo" }], function () { return L.finish || "none"; }, function (v) { setV(v, true); });
    if (kind === "strokestyle") return segField(label, [{ value: "solid", label: "——" }, { value: "dashed", label: "– –" }, { value: "dotted", label: "· ·" }], function () { return L.strokeStyle || "solid"; }, function (v) { setV(v, true); });
    if (kind === "artlooks") return artLooksField(L);
    if (kind === "glyphgrid") return glyphGridField(L);
    if (kind === "framekind") return segField(label, FRAME_OPTS, function () { return L.frame || "circle"; }, function (v) { setV(v, true); renderInspector(); });
    if (kind === "frametreat") return segField(label, FRAMETREAT_OPTS, function () { return L.treatment || "none"; }, function (v) { if (v === "none") delete L.treatment; else L.treatment = v; rerender(); record(); renderInspector(); });
    if (kind === "qrecc") return segField(label, [{ value: "L", label: "L" }, { value: "M", label: "M" }, { value: "Q", label: "Q" }, { value: "H", label: "H" }], function () { return L.ecc || "M"; }, function (v) { setV(v, true); });
    if (kind === "qrtransp") return toggleField(label, function () { return L.light === "none"; }, function (on) { L.light = on ? "none" : "#ffffff"; rerender(); record(); renderInspector(); });
    if (kind === "fillkind") { var fko = [{ value: "solid", label: "Solid" }, { value: "linear", label: "Linear" }, { value: "radial", label: "Radial" }]; if (L.t === "text" || L.t === "graffiti") fko.push({ value: "halftone", label: "Halftone" }); return segField(label, fko, function () { return L.fillKind || "solid"; }, function (v) { setV(v, true); renderInspector(); }); }
    if (kind === "anim") return segField(label, [{ value: "none", label: "None" }, { value: "pop", label: "Pop" }, { value: "fade", label: "Fade" }, { value: "rise", label: "Rise" }, { value: "spin", label: "Spin" }, { value: "float", label: "Float" }], function () { return L.anim || "none"; }, function (v) { if (v === "none") delete L.anim; else L.anim = v; rerender(); record(); });
    if (kind === "blendkind") {
      var bw = field(label);
      var bs = el("select"); bs.style.cssText = "width:100%;padding:7px 9px;border-radius:7px;border:1px solid var(--acc-line,#2a2f3a);background:rgba(255,255,255,.05);color:inherit;font:inherit;cursor:pointer";
      BLEND_OPTS.forEach(function (o) { var op = el("option"); op.value = o.value; op.textContent = o.label; if ((L.blend || "normal") === o.value) op.selected = true; bs.appendChild(op); });
      bs.addEventListener("change", function () { if (bs.value === "normal") delete L.blend; else L.blend = bs.value; rerender(); record(); });
      bw.f.appendChild(bs); return bw.f;
    }
    if (kind === "framephoto") return framePhotoField(L);
    if (kind === "duotone") return duotoneField(L);
    if (kind === "shadowkind") return shadowField(L);
    if (kind === "distresskind") return segField(label, [{ value: "0", label: "None" }, { value: "1", label: "Light" }, { value: "2", label: "Worn" }, { value: "3", label: "Heavy" }], function () { return String(L.distress || 0); }, function (v) { var dn = +v; if (!dn) delete L.distress; else L.distress = dn; rerender(); record(); });
    if (kind === "textimage") return textImageField(L);
    if (kind && kind.k === "range") return numField(label, function () { return L[prop] != null ? L[prop] : 0; }, setV, kind);
    return el("div");
  }
  function framePhotoField(L) {
    var w = field("Photo");
    var row = el("div", "color");
    var thumb = el("div", "pthumb"); thumb.style.cssText = "width:38px;height:38px;flex:0 0 38px;border-radius:9px;overflow:hidden;border:1px solid var(--line-2);background:rgba(255,255,255,.04) center/cover no-repeat";
    if (L.src) thumb.style.backgroundImage = 'url("' + L.src + '")';
    var btn = el("button", "btn"); btn.style.flex = "1"; btn.textContent = L.src ? "Replace photo" : "Add a photo";
    var inp = el("input"); inp.type = "file"; inp.accept = "image/*"; inp.style.display = "none";
    btn.addEventListener("click", function () { inp.click(); });
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      fileToCanvas(f, function (cv) { L.src = encodeSmart(cv, false); rerender(); record(); renderInspector(); }, function () { toast("Could not read that image", true); });
    });
    row.append(thumb, btn); w.f.append(row, inp);
    if (L.src) { var rm = el("button", "btn"); rm.textContent = "Remove photo"; rm.style.cssText = "margin-top:5px;font-size:11px;color:#ffb3c4"; rm.addEventListener("click", function () { L.src = ""; rerender(); record(); renderInspector(); }); w.f.appendChild(rm); }
    var note = el("div", "grp-note"); note.textContent = "The photo fills the frame shape; size and position it below.";
    w.f.appendChild(note);
    return w.f;
  }
  // duotone colour-grade: Off + preset pairs (one from the box palette) + Shadow/Highlight pickers when on
  function duotoneField(L) {
    var w = field("Duotone");
    var pal = doc.palette || {};
    var presets = [
      { id: "off", name: "Off" },
      { id: "palette", name: "Palette", a: pal.c1 || "#1e293b", b: pal.accent || "#fde68a" },
      { id: "ink", name: "Ink", a: "#0b1120", b: "#e5e7eb" },
      { id: "sunset", name: "Sunset", a: "#7c2d12", b: "#fde68a" },
      { id: "ocean", name: "Ocean", a: "#0c4a6e", b: "#a5f3fc" },
      { id: "berry", name: "Berry", a: "#4a044e", b: "#fbcfe8" }
    ];
    var row = el("div", "swatches"); row.style.flexWrap = "wrap";
    presets.forEach(function (p) {
      var b = el("button", "ch"); b.type = "button"; b.title = p.name;
      b.style.cssText = "width:30px;height:22px;border-radius:6px;" + (p.id === "off" ? "background:rgba(255,255,255,.06);font-size:9px;color:var(--ink-dim)" : "background:linear-gradient(135deg," + p.a + "," + p.b + ")");
      if (p.id === "off") b.textContent = "Off";
      var on = (p.id === "off" && !L.duotone) || (L.duotone && L.duotone.a === p.a && L.duotone.b === p.b);
      if (on) b.style.outline = "2px solid var(--acc,#00ff9d)";
      b.addEventListener("click", function () { if (p.id === "off") delete L.duotone; else L.duotone = { a: p.a, b: p.b }; rerender(); record(); renderInspector(); });
      row.appendChild(b);
    });
    w.f.appendChild(row);
    if (L.duotone) {
      w.f.appendChild(colorField("Shadow", function () { return L.duotone.a; }, function (v, c) { L.duotone.a = v; rerender(); if (c) record(); }, true));
      w.f.appendChild(colorField("Highlight", function () { return L.duotone.b; }, function (v, c) { L.duotone.b = v; rerender(); if (c) record(); }, true));
    }
    return w.f;
  }
  // universal shadow/glow: a preset seg (None/Soft/Drop/Glow) + a colour picker when on
  var SHADOW_PRESETS = { soft: { x: 0, y: 0.012, blur: 0.03, color: "#000000", opacity: 0.4 }, drop: { x: 0.012, y: 0.02, blur: 0.012, color: "#000000", opacity: 0.55 }, glow: { x: 0, y: 0, blur: 0.045, color: "#ffe066", opacity: 0.9 } };
  function shadowField(L) {
    var w = field("Shadow / glow");
    var cur = !L.shadow ? "none" : (L.shadow.x === 0 && L.shadow.y === 0 ? "glow" : (L.shadow.blur <= 0.018 ? "drop" : "soft"));
    var seg = el("div", "seg"); seg.setAttribute("role", "group");
    [["none", "None"], ["soft", "Soft"], ["drop", "Drop"], ["glow", "Glow"]].forEach(function (o) {
      var b = el("button"); b.type = "button"; b.textContent = o[1];
      var on = cur === o[0]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
      b.addEventListener("click", function () {
        if (o[0] === "none") delete L.shadow;
        else { var p = SHADOW_PRESETS[o[0]]; L.shadow = { x: p.x, y: p.y, blur: p.blur, color: (L.shadow && L.shadow.color) || p.color, opacity: p.opacity }; }
        rerender(); record(); renderInspector();
      });
      seg.appendChild(b);
    });
    w.f.appendChild(seg);
    if (L.shadow) w.f.appendChild(colorField("Shadow colour", function () { return L.shadow.color || "#000000"; }, function (v, c) { L.shadow.color = v; rerender(); if (c) record(); }, true));
    return w.f;
  }
  // image-filled text: pick a photo/pattern clipped into the glyphs
  function textImageField(L) {
    var w = field("Image fill");
    var btn = el("button", "btn"); btn.style.width = "100%"; btn.textContent = L.fillImage ? "Replace fill image" : "Fill text with an image";
    var inp = el("input"); inp.type = "file"; inp.accept = "image/*"; inp.style.display = "none";
    btn.addEventListener("click", function () { inp.click(); });
    inp.addEventListener("change", function () { var f = inp.files && inp.files[0]; if (!f) return; fileToCanvas(f, function (cv) { L.fillImage = encodeSmart(cv, false); rerender(); record(); renderInspector(); }, function () { toast("Could not read that image", true); }); });
    w.f.append(btn, inp);
    if (L.fillImage) { var rm = el("button", "btn"); rm.textContent = "Clear image fill"; rm.style.cssText = "width:100%;margin-top:5px;font-size:11px;color:#ffb3c4"; rm.addEventListener("click", function () { delete L.fillImage; rerender(); record(); renderInspector(); }); w.f.appendChild(rm); }
    var note = el("div", "grp-note"); note.textContent = L.fillImage ? "The image shows through the letters (overrides colour/gradient/foil)." : "Clips a photo or pattern into the letters."; w.f.appendChild(note);
    return w.f;
  }
  var LOOKS = [   // one-tap colour grades: bundles of the existing filter fields (sliders fine-tune after)
    { id: "none", name: "None", v: { brightness: 1, contrast: 1, saturate: 1, blur: 0, sepia: 0 } },
    { id: "vintage", name: "Vintage", v: { brightness: 1.05, contrast: .92, saturate: .8, blur: 0, sepia: .45 } },
    { id: "noir", name: "Noir", v: { brightness: .95, contrast: 1.25, saturate: 0, blur: 0, sepia: 0 } },
    { id: "dreamy", name: "Dreamy", v: { brightness: 1.08, contrast: .85, saturate: 1.15, blur: .004, sepia: 0 } },
    { id: "punch", name: "Punch", v: { brightness: 1, contrast: 1.18, saturate: 1.35, blur: 0, sepia: 0 } },
    { id: "faded", name: "Faded", v: { brightness: 1.08, contrast: .82, saturate: .7, blur: 0, sepia: .12 } },
    { id: "warm", name: "Warm", v: { brightness: 1.03, contrast: 1.02, saturate: 1.1, blur: 0, sepia: .25 } },
  ];
  function artLooksField(L) {
    var w = field("Looks");
    var row = el("div", "btn-row"); row.style.flexWrap = "wrap"; row.style.gap = "4px";
    LOOKS.forEach(function (lk) {
      var b = el("button", "btn"); b.type = "button"; b.textContent = lk.name; b.style.cssText = "flex:1 0 28%;font-size:11px;padding:6px 4px";
      var active = Object.keys(lk.v).every(function (k) { var cur = L[k] != null ? L[k] : (k === "blur" || k === "sepia" ? 0 : 1); return Math.abs(cur - lk.v[k]) < .001; });
      if (active) b.style.outline = "1px solid var(--acc,#00ff9d)";
      b.addEventListener("click", function () {
        Object.keys(lk.v).forEach(function (k) { L[k] = lk.v[k]; });
        rerender(); record(); renderInspector(); announce(lk.name === "None" ? "Look cleared" : lk.name + " look applied");
      });
      row.appendChild(b);
    });
    w.f.appendChild(row);
    return w.f;
  }
  var GLYPHS = ["★", "✦", "✧", "♥", "✸", "✿", "❄", "☀", "☾", "⚡", "♛", "♬", "✈", "⚓", "☘", "✌", "🎁", "🎀", "🎉", "🎊", "🥳", "🎂", "🧁", "🍾", "🥂", "✨", "🌈", "🔥", "🍀", "🌸", "🌹", "🦋", "🐝", "🐻", "🐱", "🐶", "🦄", "👑", "💎", "🔮", "🎈", "🏆", "💌", "😍", "🤩", "🫶", "💫", "🌟"];
  function glyphGridField(L) {
    var w = field("Pick a glyph");
    var grid = el("div"); grid.style.cssText = "display:grid;grid-template-columns:repeat(8,1fr);gap:4px";
    GLYPHS.forEach(function (gch) {
      var b = el("button", "btn"); b.type = "button"; b.textContent = gch;
      b.setAttribute("aria-label", "Use " + gch); b.style.cssText = "padding:5px 0;font-size:15px;line-height:1";
      if (L.value === gch) b.style.outline = "1px solid var(--acc,#00ff9d)";
      b.addEventListener("click", function () { L.value = gch; rerender(); record(); renderInspector(); });
      grid.appendChild(b);
    });
    w.f.appendChild(grid);
    return w.f;
  }
  function decalSwap(L) {
    var w = field("Sticker");
    var cur = GBX.STICKERS[L.id];
    var row = el("div", "color");
    var thumb = el("div", "pthumb"); thumb.style.cssText = "width:38px;height:38px;flex:0 0 38px;border-radius:9px;overflow:hidden;border:1px solid var(--line-2);background:rgba(255,255,255,.04);display:grid;place-items:center";
    thumb.innerHTML = cur ? cur.svg : "";
    var btn = el("button", "btn"); btn.style.flex = "1"; btn.textContent = cur ? ("Change · " + cur.name) : "Pick a sticker";
    btn.addEventListener("click", function () { setTool("stickers"); });
    row.append(thumb, btn); w.f.appendChild(row);
    var note = el("div", "grp-note"); note.textContent = "Browse the Stickers tool to swap; size/position below.";
    w.f.appendChild(note);
    return w.f;
  }

  /* ---- sticker recolour: "Match to box" + custom bg/ink (engine reads L.bg / L.ink → --gbx-deco-* vars) ---- */
  function mbHexToRgb(h) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(h || "").trim());
    if (!m) return [124, 58, 237];
    var x = m[1]; if (x.length === 3) x = x[0] + x[0] + x[1] + x[1] + x[2] + x[2];
    var n = parseInt(x, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mbHex(r, g, b) { return "#" + [r, g, b].map(function (v) { return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join(""); }
  function matchBoxColors() {
    // sticker bg = a SHADE of the box's primary colour, pushed away for legibility; ink = guaranteed-contrast text
    var c = mbHexToRgb((doc.palette && doc.palette.c1) || "#7c3aed");
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2;
    if (mx !== mn) { var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h /= 6; }
    var l2 = l < 0.5 ? Math.min(0.86, l + 0.20) : Math.max(0.15, l - 0.24);
    var s2 = Math.max(0, Math.min(1, s * 0.92));
    function hue(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
    var q = l2 < 0.5 ? l2 * (1 + s2) : l2 + s2 - l2 * s2, p = 2 * l2 - q;
    var br = hue(p, q, h + 1 / 3) * 255, bg = hue(p, q, h) * 255, bb = hue(p, q, h - 1 / 3) * 255;
    var lum = (0.2126 * br + 0.7152 * bg + 0.0722 * bb) / 255;
    return { bg: mbHex(br, bg, bb), ink: lum > 0.55 ? "#141414" : "#ffffff" };
  }
  function matchBoxField(L) {
    var w = field("Recolour");
    var row = el("div", "color"); row.style.cssText = "display:flex;gap:6px;align-items:stretch";
    var bMatch = el("button", "btn"); bMatch.type = "button"; bMatch.textContent = "🎨 Match to box"; bMatch.title = "Recolour this sticker to a shade of the box, with contrasting text"; bMatch.style.cssText = "flex:2;font-size:11px;padding:7px 4px";
    bMatch.addEventListener("click", function () { var k = matchBoxColors(); L.bg = k.bg; L.ink = k.ink; rerender(); record(); renderInspector(); announce("Sticker matched to the box"); });
    var bReset = el("button", "btn"); bReset.type = "button"; bReset.textContent = "Reset"; bReset.title = "Back to the sticker's original colours"; bReset.style.cssText = "flex:1;font-size:11px;padding:7px 4px";
    bReset.addEventListener("click", function () { delete L.bg; delete L.ink; rerender(); record(); renderInspector(); announce("Sticker colours reset"); });
    row.append(bMatch, bReset); w.f.appendChild(row);
    var note = el("div", "grp-note");
    note.textContent = (L.bg || L.ink) ? "Custom colours on — tweak Sticker bg / Ink below, or Reset." : "Match the box, or set Sticker bg / Ink yourself below.";
    w.f.appendChild(note);
    return w.f;
  }

  /* ---------------- tool: templates ---------------- */
  var lastTplSnippet = "";
  var editingTplId = null;                             // admin: which existing template the authoring group is updating (persists across tool switches)
  function templateAuthoringGroup() {                 // admin: save the whole box as a NEW reusable template, or update an existing one
    var ga = group("Author a template", "Save the whole box as a reusable template, or pick one to update.");
    var cur = editingTplId ? (TEMPLATES.find(function (t) { return t.id === editingTplId; }) || null) : null;
    var inputCss = "width:100%;margin:4px 0;padding:7px 9px;border-radius:7px;border:1px solid var(--acc-line,#2a2f3a);background:rgba(255,255,255,.05);color:inherit;font:inherit";
    // pick an existing template to UPDATE (loads it into the editor; the choice persists while you tweak + come back to save)
    var selLbl = el("div"); selLbl.textContent = "Update an existing template"; selLbl.style.cssText = "font-size:11px;opacity:.7;margin-bottom:3px";
    var sel = el("select"); sel.style.cssText = inputCss + ";cursor:pointer";
    var optNew = el("option"); optNew.value = ""; optNew.textContent = "✦ New template (save current box)"; sel.appendChild(optNew);
    TEMPLATES.forEach(function (t) { var o = el("option"); o.value = t.id; o.textContent = "Update: " + t.name; if (t.id === editingTplId) o.selected = true; sel.appendChild(o); });
    sel.addEventListener("change", function () {
      if (!sel.value) { editingTplId = null; renderInspector(); return; }   // back to "new"
      editingTplId = sel.value; applyTemplate(sel.value);   // load it to tweak (jumps to the Box tool); editingTplId persists for the return trip
    });
    ga.append(selLbl, sel);
    var mk = function (ph, val) { var i = el("input"); i.type = "text"; i.placeholder = ph; if (val) i.value = val; i.spellcheck = false; i.style.cssText = inputCss; return i; };
    var idIn = mk("template-id", cur ? cur.id : ""), nameIn = mk("Display name", cur ? cur.name : ""), descIn = mk("Short description", cur ? (cur.desc || "") : "");
    if (cur) { idIn.readOnly = true; idIn.style.opacity = ".6"; }   // keep the id fixed while updating so it replaces in place (use "✦ New" to clone)
    ga.append(idIn, nameIn, descIn);
    var saveBtn = el("button", "btn"); saveBtn.textContent = cur ? ("Update “" + cur.name + "”") : "Save current box as a template"; saveBtn.style.cssText = "width:100%;margin-top:6px;font-weight:600";
    saveBtn.addEventListener("click", function () {
      var res = exportDocAsTemplate(idIn.value, nameIn.value, descIn.value);
      var existed = TEMPLATES.some(function (t) { return t.id === res.id; });
      lastTplSnippet = templateSnippet(res);
      try { navigator.clipboard.writeText(lastTplSnippet); } catch (e) {}
      registerTemplateLive(res.entry);
      // Layer 2 (design persistence): also persist to the Supabase working layer when the
      // backend is on. No-op (resolves null) when disabled -> the snippet/bundle path is
      // unchanged. The render path still runs cleanDoc/normalize, so a DB row is no more
      // trusted than a gift token. See docs/DESIGN_PERSISTENCE.md.
      if (window.GIIIFTDesignStore && GIIIFTDesignStore.enabled) {
        GIIIFTDesignStore.save({
          id: res.id, kind: "template", name: res.entry.name,
          cat: tplCat({ id: res.id, cat: res.entry.cat }),
          data: { doc: JSON.parse(res.snap), motif: res.entry.motif || "" },
          meta: { desc: res.entry.desc || "" }, status: "published",
        }).then(function (saved) { if (saved) toast('"' + res.entry.name + '" saved to your library'); })
          .catch(function (e) { toast("Library save failed: " + ((e && e.message) || e), true); });
      }
      editingTplId = res.id;                             // stay in update-mode for this id
      toast('Template "' + res.entry.name + '" ' + (existed ? "updated" : "saved") + " — snippet copied");
      renderInspector();
    });
    ga.appendChild(saveBtn);
    if (lastTplSnippet) {
      var det = el("details"); det.style.cssText = "margin-top:8px"; det.open = true;
      var sm = el("summary"); sm.textContent = "Snippet — " + (cur ? "replace the entry with this id" : "paste") + " in TEMPLATES (engine-lab.js) to keep it"; sm.style.cssText = "font-size:11px;opacity:.7;cursor:pointer";
      var out = el("textarea"); out.readOnly = true; out.value = lastTplSnippet; out.style.cssText = "width:100%;height:110px;margin-top:6px;font-family:monospace;font-size:11px";
      var cp = el("button", "btn"); cp.textContent = "Copy snippet"; cp.style.cssText = "margin-top:4px";
      cp.addEventListener("click", function () { out.select(); try { navigator.clipboard.writeText(out.value); } catch (e) {} toast("Snippet copied"); });
      det.append(sm, out, cp); ga.appendChild(det);
    }
    var note = el("p"); note.style.cssText = "font-size:11px;opacity:.65;margin-top:7px;line-height:1.4";
    note.textContent = cur
      ? 'Editing "' + cur.name + '": tweak the box, then Update to overwrite it in place. The change is live this session; paste the snippet over the matching id in engine-lab.js to keep it.'
      : "Captures the box exactly as it stands (art rides along as embedded images). Session templates vanish on reload — paste the snippet to keep one.";
    ga.appendChild(note);
    return ga;
  }
  function miniBox(prev, docFactory) {                 // render a real small 3D box inside a card (synchronous: previews are static, modest count)
    if (!window.GIIIFTBox || !GIIIFTBox.render) return;
    try { var holder = el("div", "tpl-box"); prev.appendChild(holder); GIIIFTBox.render(holder, docFactory(), { mode: "view", size: "82px", burst: false }); } catch (e) {}
  }
  var dbDesignsLoaded = false;   // session-once: merge Supabase design_assets into the gallery on first Templates open (no-op when the backend is off)
  function ensureDbDesigns() {
    if (dbDesignsLoaded) return;
    if (!(window.GIIIFTDesignStore && GIIIFTDesignStore.enabled)) { dbDesignsLoaded = true; return; }
    dbDesignsLoaded = true;      // set BEFORE the async work so the renderInspector() below (which re-enters toolTemplates) can't relaunch it
    Promise.all([GIIIFTDesignStore.list("template"), GIIIFTDesignStore.list("panel")]).then(function (r) {
      var rows = (r[0] || []).map(GIIIFTDesignStore.toTemplateEntry).filter(Boolean);
      var merged = GIIIFTDesignStore.merge(TEMPLATES, rows);
      TEMPLATES.length = 0; Array.prototype.push.apply(TEMPLATES, merged);   // mutate in place — closures hold the TEMPLATES ref
      GIIIFTDesignStore.registerPanels(r[1] || []);
      if (activeTool === "templates" || activeTool === "s-start") renderInspector();   // refresh the gallery once the DB designs are in
    }).catch(function () {});
  }
  function toolTemplates(body) {
    ensureDbDesigns();
    if (ADMIN) body.appendChild(templateAuthoringGroup());
    var g = group(null, "Start blank, pick a gradient base, or choose a design below.");
    function goBuild() { setTool(simpleMode ? "s-add" : "layers"); }   // after starting, land on Add so the next step is obvious
    var blank = el("button", "btn-add"); blank.textContent = "＋ Start blank · a plain white box";
    blank.style.cssText = "width:100%;font-weight:700;margin-bottom:8px";
    blank.addEventListener("click", function () { resetDoc(); goBuild(); toast("Blank white box — add your first element from Add"); });
    g.appendChild(blank);
    // Start with a gradient base: a plain box pre-filled with a ready palette. Absorbs the retired
    // Shuffle's "adds a gradient" value, but choosable + repeatable; refine via Change → Box colour.
    var gh = el("div", "sw-h"); gh.textContent = "Or start with a gradient base"; g.appendChild(gh);
    var ggrid = el("div", "grad-grid");
    PRESETS.forEach(function (p) {
      var b = el("button", "grad-chip"); b.type = "button";
      b.style.backgroundImage = "linear-gradient(135deg," + p.c1 + "," + p.c2 + ")";
      b.innerHTML = '<span class="grad-nm">' + esc(p.name) + "</span>";
      b.setAttribute("aria-label", "Start with the " + p.name + " gradient base");
      b.addEventListener("click", function () {
        resetDoc();
        doc.palette.c1 = p.c1; doc.palette.c2 = p.c2; doc.palette.accent = p.accent; doc.palette.finish = p.finish; doc.palette.angle = 135;
        rerender(); record(); goBuild(); toast(p.name + " base — add your first element from Add");
      });
      ggrid.appendChild(b);
    });
    g.appendChild(ggrid);
    var th = el("div", "sw-h"); th.textContent = "Or choose a design"; g.appendChild(th);
    function tplCard(t) {
      var card = el("button", "tpl-card");
      var prev = el("div", "tpl-prev"); prev.style.background = "linear-gradient(135deg," + t.c1 + "55," + t.c2 + "55)";   // faint tint until the real mini box renders
      miniBox(prev, function () { return t.build(); });
      var meta = el("div", "tpl-meta"); meta.innerHTML = '<div class="tpl-name">' + esc(t.name) + '</div><div class="tpl-desc">' + esc(t.desc) + "</div>";
      card.append(prev, meta);
      card.addEventListener("click", function () { applyTemplate(t.id); });
      armHoverPreview(card, function () { return t.build(); });
      return card;
    }
    var shown = {};
    TPL_CATS.forEach(function (c) {                          // group the picker by occasion/type so it scales (and stays browsable) as templates are added
      var inCat = TEMPLATES.filter(function (t) { return tplCat(t) === c[0]; });
      if (!inCat.length) return;
      shown[c[0]] = 1;
      var h = el("div", "sw-h"); h.textContent = c[1]; g.appendChild(h);
      var grid = el("div", "tpl-grid"); inCat.forEach(function (t) { grid.appendChild(tplCard(t)); }); g.appendChild(grid);
    });
    var rest = TEMPLATES.filter(function (t) { return !shown[tplCat(t)]; });   // any cat not listed in TPL_CATS
    if (rest.length) { var hr = el("div", "sw-h"); hr.textContent = "More"; g.appendChild(hr); var gr = el("div", "tpl-grid"); rest.forEach(function (t) { gr.appendChild(tplCard(t)); }); g.appendChild(gr); }
    body.appendChild(g);

    /* ---- your presets: save the current box (panels and all) as a reusable template ---- */
    var gs = group("Your presets", "Save the current box, panels and all, to reuse it as a template.");
    var save = el("button", "btn-add"); save.style.width = "100%"; save.textContent = "＋ Save current box as preset";
    save.addEventListener("click", saveCurrentAsPreset);
    gs.appendChild(save);
    var presets = loadPresets();
    if (presets.length) {
      var pg = el("div", "tpl-grid"); pg.style.marginTop = "10px";
      presets.forEach(function (p) {
        var card = el("div", "tpl-card"); card.style.position = "relative"; card.setAttribute("role", "button"); card.tabIndex = 0; card.setAttribute("aria-label", "Apply preset " + p.name);
        var pal = (p.doc && p.doc.palette) || {};
        var prev = el("div", "tpl-prev"); prev.style.background = "linear-gradient(135deg," + (pal.c1 || "#334155") + "55," + (pal.c2 || "#111827") + "55)";
        miniBox(prev, function () { return clone(p.doc); });
        var meta = el("div", "tpl-meta"); meta.innerHTML = '<div class="tpl-name">' + esc(p.name) + '</div><div class="tpl-desc">saved preset</div>';
        var del = el("button"); del.type = "button"; del.textContent = "✕"; del.title = "Delete preset"; del.setAttribute("aria-label", "Delete preset " + p.name);
        del.style.cssText = "position:absolute;top:5px;right:6px;font-size:11px;line-height:1;color:#fff;opacity:.75;z-index:3;cursor:pointer;background:rgba(0,0,0,.45);border:none;border-radius:6px;width:22px;height:22px";
        del.addEventListener("click", function (e) { e.stopPropagation(); modal({ title: "Delete preset", message: 'Delete "' + p.name + '"? This cannot be undone.', okText: "Delete", danger: true, onOk: function () { deletePreset(p.id); toast("Preset deleted"); } }); });
        card.append(prev, meta, del);
        card.addEventListener("click", function () { applyPreset(p); });
        card.addEventListener("keydown", function (e) { if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); applyPreset(p); } });
        armHoverPreview(card, function () { return clone(p.doc); });
        pg.appendChild(card);
      });
      gs.appendChild(pg);
    } else {
      var none = el("div"); none.style.cssText = "font-size:11px;color:var(--ink-dim);margin-top:9px;line-height:1.4";
      none.textContent = "No saved presets yet. Design a box (or dress it in panels), then save it here to reuse as a template.";
      gs.appendChild(none);
    }
    body.appendChild(gs);
  }

  /* ---------------- tool: box ---------------- */
  function toolBox(body) {
    var g = group("Theme");
    var pr = el("div", "presets");
    PRESETS.forEach(function (t) {
      var b = el("button", "preset"); b.title = t.name; b.style.background = "linear-gradient(135deg," + t.c1 + "," + t.c2 + ")";
      var n = el("span", "pn"); n.textContent = t.name; b.appendChild(n);
      b.addEventListener("click", function () { doc.palette.c1 = t.c1; doc.palette.c2 = t.c2; doc.palette.accent = t.accent; doc.palette.finish = t.finish; rerender(); record(); renderInspector(); });
      pr.appendChild(b);
    });
    g.appendChild(pr);
    var shuf = el("button", "btn"); shuf.textContent = "🎲 Shuffle look"; shuf.title = "Random palette + finish + font across the whole box"; shuf.style.cssText = "width:100%;margin-top:8px;font-weight:600"; shuf.addEventListener("click", shuffleLook); g.appendChild(shuf);
    body.appendChild(g);

    var g2 = group("Finish");
    g2.appendChild(segField(null, [{ value: "gradient", label: "Gradient" }, { value: "holo", label: "Holo" }, { value: "matte", label: "Matte" }, { value: "solid", label: "Solid" }], function () { return doc.palette.finish; }, function (v) { doc.palette.finish = v; rerender(); record(); }, "Finish"));
    body.appendChild(g2);

    var g3 = group("Colours");
    g3.appendChild(colorField("Base", function () { return doc.palette.c1; }, function (v, c) { doc.palette.c1 = v; rerender(); if (c) record(); }, true));
    g3.appendChild(colorField("Blend", function () { return doc.palette.c2; }, function (v, c) { doc.palette.c2 = v; rerender(); if (c) record(); }, true));
    g3.appendChild(colorField("Accent", function () { return doc.palette.accent; }, function (v, c) { doc.palette.accent = v; rerender(); if (c) record(); }, true));
    g3.appendChild(numField("Gradient angle", function () { return doc.palette.angle; }, function (v, c) { doc.palette.angle = v; rerender(); if (c) record(); }, RG(0, 360, 1, "°")));
    body.appendChild(g3);

    var g4 = group("Shape");
    g4.appendChild(segField(null, [{ value: "mailer", label: "Mailer" }, { value: "present", label: "Present", disabled: true, badge: "soon" }, { value: "cube", label: "Cube", disabled: true, badge: "soon" }, { value: "envelope", label: "Env", disabled: true, badge: "soon" }], function () { return doc.shape; }, function (v) { doc.shape = v; rerender(); record(); }, "Shape"));
    body.appendChild(g4);
  }

  /* ---------------- tool: faces ---------------- */
  function buildFaceNet() {
    var net = el("div", "facenet"); faceTiles = {};
    FACES.forEach(function (pos) {
      var t = el("button", "ftile ft-" + pos); t.dataset.face = pos;
      var ov = el("div", "ftile-pat"); var nm = el("span", "ftile-nm"); nm.textContent = pos;
      t.append(ov, nm);
      t.addEventListener("click", function () { setActiveFace(pos); });
      faceTiles[pos] = { el: t, ov: ov }; net.appendChild(t);
    });
    return net;
  }
  function paintFaceTile(pos) {
    var t = faceTiles[pos]; if (!t || !t.el.isConnected) return;
    var fill = doc.faces[pos].fill || doc.palette; var bg = GBX.faceBackground(fill, pos);
    t.el.style.background = bg.bg; t.el.style.backgroundSize = bg.size;
    var pat = doc.faces[pos].pattern || "none";
    t.ov.className = "ftile-pat" + (pat !== "none" ? (" gbx-pattern gbx-pat-" + pat) : "");
    t.el.classList.toggle("on", pos === activeFace);
  }
  function refreshFaceNet() { Object.keys(faceTiles).forEach(paintFaceTile); }
  function toolFaces(body) {
    var g = group("Faces", "Click a side to edit it. The box rotates to show that face.");
    g.appendChild(buildFaceNet()); body.appendChild(g);
    refreshFaceNet();

    var g2 = group("This face");
    g2.appendChild(toggleField("Override colour", function () { return !!doc.faces[activeFace].fill; }, function (on) {
      if (on) doc.faces[activeFace].fill = Object.assign({}, doc.palette); else delete doc.faces[activeFace].fill;
      pendingFocus = "face-override"; rerender(); record(); renderInspector();
    }, "face-override"));
    if (doc.faces[activeFace].fill) {
      var f = doc.faces[activeFace].fill;
      g2.appendChild(colorField("Base", function () { return f.c1; }, function (v, c) { f.c1 = v; rerender(); if (c) record(); }, true));
      g2.appendChild(colorField("Blend", function () { return f.c2; }, function (v, c) { f.c2 = v; rerender(); if (c) record(); }, true));
    }
    body.appendChild(g2);

    var g3 = group("Pattern");
    var pg = el("div", "patgrid"); pg.id = "patgrid";
    var cur = doc.faces[activeFace].pattern || "none";
    Object.keys(GBX.PATTERNS).forEach(function (name) {
      var b = el("button", "patcell" + (name === cur ? " on" : "")); b.dataset.pat = name; b.title = name;
      var fill = el("div", "patcell-fill");
      if (name === "none") { var n = el("span", "patcell-none"); n.textContent = "none"; fill.appendChild(n); }
      else { var po = el("div", "gbx-pattern gbx-pat-" + name); fill.appendChild(po); }
      b.appendChild(fill);
      b.addEventListener("click", function () { doc.faces[activeFace].pattern = name; rerender(); record(); pg.querySelectorAll(".patcell").forEach(function (c) { c.classList.toggle("on", c.dataset.pat === name); }); });
      pg.appendChild(b);
    });
    g3.appendChild(pg); body.appendChild(g3);
  }

  /* ---------------- tool: layers ---------------- */
  function toolLayers(body) {
    var g = group("Add element", "Pick a type, then tap the box where you want it. Or double-click an empty spot to type.");
    var add = el("div", "addgrid");
    ADD_TYPES.forEach(function (t) {
      var b = el("button", "addcell");
      b.innerHTML = '<span class="addcell-ic" aria-hidden="true">' + (LAYER_ICON[t] || "+") + '</span><span class="addcell-nm">' + (LAYER_NAME[t] || t) + "</span>";
      b.addEventListener("click", function () { armPlace(t); });
      add.appendChild(b);
    });
    g.appendChild(add); body.appendChild(g);

    var gc = group("Text combinations", "Pre-styled pairings, dropped in as one group you can move together.");
    var cgrid = el("div", "addgrid");
    TEXT_COMBOS.forEach(function (c) {
      var b = el("button", "addcell");
      b.innerHTML = '<span class="addcell-ic" aria-hidden="true">' + c.ic + '</span><span class="addcell-nm">' + c.name + "</span>";
      b.setAttribute("aria-label", "Add the " + c.name + " text pairing as a group");
      b.addEventListener("click", function () { addCombo(c.id); });
      cgrid.appendChild(b);
    });
    gc.appendChild(cgrid); body.appendChild(gc);

    var gp = group("Photo collage", "A grid of photo frames, dropped in as one group. Tap a frame to add a photo.");
    var pgrid = el("div", "addgrid");
    PHOTO_COLLAGES.forEach(function (c) {
      var b = el("button", "addcell");
      b.innerHTML = '<span class="addcell-ic" aria-hidden="true">' + c.ic + '</span><span class="addcell-nm">' + c.name + "</span>";
      b.setAttribute("aria-label", "Add the " + c.name + " photo collage as a group");
      b.addEventListener("click", function () { addCollage(c.id); });
      pgrid.appendChild(b);
    });
    gp.appendChild(pgrid); body.appendChild(gp);

    var g2 = group("Stack", "Topmost is in front. Click to edit.");
    var L = faceLayers();
    if (!L.length) { g2.appendChild(emptyState("▤", "No elements yet", "Add text, a label or a sticker to this face.")); }
    else {
      var stack = el("div", "stack");
      // show topmost first
      for (var i = L.length - 1; i >= 0; i--) (function (i) {
        var e = L[i]; var row = el("div", "lyr" + (isSel(activeFace, i) ? " on" : "") + (e.locked ? " locked" : ""));
        row.dataset.li = i;
        var label = e.value || e.title || e.label || (e.t === "decal" ? (GBX.STICKERS[e.id] && GBX.STICKERS[e.id].name) || "sticker" : e.t === "shape" ? "Shape · " + (e.shape || "rect") : e.t === "frame" ? "Frame · " + (e.frame || "circle") : (LAYER_NAME[e.t] || e.t));
        row.innerHTML = '<button class="lyr-grip" title="Drag to reorder" aria-label="Drag to reorder (or use the arrow buttons)">⋮⋮</button><span class="lyr-ic" aria-hidden="true">' + (LAYER_ICON[e.t] || "•") + '</span><span class="lyr-v"></span><span class="lyr-btns"><button data-up title="Bring forward" aria-label="Bring forward">↑</button><button data-down title="Send back" aria-label="Send back">↓</button><button data-dup title="Duplicate" aria-label="Duplicate element">⧉</button><button data-lock title="' + (e.locked ? "Unlock" : "Lock") + '" aria-label="' + (e.locked ? "Unlock element" : "Lock element") + '">' + (e.locked ? "🔒" : "🔓") + '</button><button data-del title="Delete" aria-label="Delete element">✕</button></span>';
        row.querySelector(".lyr-v").textContent = label;
        if (e.grp != null) { row.style.boxShadow = "inset 3px 0 0 hsl(" + ((e.grp * 67) % 360) + " 80% 60%)"; row.title = "Grouped — clicking selects the whole group"; }
        row.addEventListener("click", function (ev) {
          if (ev.target.closest(".lyr-grip")) return;          // grip never selects
          var d = ev.target.dataset || {};
          // row buttons reorder / duplicate / delete in place and KEEP you on the overview
          // (you press the same one repeatedly) instead of dropping into the details panel
          if (d.up != null)   { nudgeInList(i,  1, "up");   return; }
          if (d.down != null) { nudgeInList(i, -1, "down"); return; }
          if (d.dup != null)  { dupLayerInList(i); return; }
          if (d.lock != null) { faceLayers()[i].locked = !faceLayers()[i].locked; rerender(); record(); renderInspector(); return; }
          if (d.del != null)  { sel = { face: activeFace, li: i }; selX = []; delSel(); return; }   // delSel clears the selection → renderInspector falls back to the overview
          selectLayer(activeFace, i, ev.shiftKey);
        });
        // row hover lights the element on the box (the stage side of the sync is in onHoverIn)
        row.addEventListener("mouseenter", function () { var n = mount.querySelector('[data-face="' + activeFace + '"][data-li="' + i + '"]'); if (n) n.classList.add("gbx-hov"); });
        row.addEventListener("mouseleave", function () { var n = mount.querySelector('[data-face="' + activeFace + '"][data-li="' + i + '"]'); if (n) n.classList.remove("gbx-hov"); });
        bindRowDrag(row.querySelector(".lyr-grip"), row, stack);
        stack.appendChild(row);
      })(i);
      g2.appendChild(stack);
    }
    body.appendChild(g2);
  }

  /* ---------------- layer drag-to-reorder (grip) ---------------- */
  function bindRowDrag(grip, row, stack) {
    if (!grip) return;
    grip.addEventListener("click", function (e) { e.stopPropagation(); });
    grip.addEventListener("pointerdown", function (e) {
      if (e.button != null && e.button > 0) return;
      e.preventDefault(); e.stopPropagation();
      try { grip.setPointerCapture(e.pointerId); } catch (_) {}
      var moved = false, y0 = e.clientY;
      function mv(ev) {
        if (ev.pointerId !== e.pointerId) return;
        if (!moved && Math.abs(ev.clientY - y0) < 4) return;
        if (!moved) { moved = true; row.classList.add("dragging"); }
        var others = Array.from(stack.querySelectorAll(".lyr")).filter(function (r) { return r !== row; });
        var next = null;
        for (var i = 0; i < others.length; i++) { var rb = others[i].getBoundingClientRect(); if (ev.clientY < rb.top + rb.height / 2) { next = others[i]; break; } }
        if (next) stack.insertBefore(row, next); else stack.appendChild(row);
      }
      function up(ev) {
        if (ev.pointerId !== e.pointerId) return;
        grip.removeEventListener("pointermove", mv); grip.removeEventListener("pointerup", up); grip.removeEventListener("pointercancel", up);
        try { grip.releasePointerCapture(e.pointerId); } catch (_) {}
        row.classList.remove("dragging");
        if (moved) commitStackOrder(stack);
      }
      grip.addEventListener("pointermove", mv); grip.addEventListener("pointerup", up); grip.addEventListener("pointercancel", up);
    });
  }
  function commitStackOrder(stack) {
    var L = faceLayers();
    var order = Array.from(stack.querySelectorAll(".lyr")).map(function (r) { return +r.dataset.li; });  // visual: topmost first
    if (order.length !== L.length) return;
    var docOrder = order.slice().reverse();                    // doc array runs bottom -> top
    var selLi = (sel && sel.face === activeFace) ? sel.li : null;
    doc.faces[activeFace].layers = docOrder.map(function (li) { return L[li]; });
    if (selLi != null) sel.li = docOrder.indexOf(selLi);
    rerender(); record(); renderInspector(); refreshStageToolbar(); updateCrumb();
    announce("Layers reordered");
  }

  /* ---------------- tool: stickers ---------------- */
  /* ---------------- vertical "Recommended" rows (stickers + panels) ---------------- */
  // The vertical packs (verticals/*.js) list featured sticker/panel ids per audience
  // (wrap.<kind>.featured). We surface them as a "Recommended · <vertical>" row atop the
  // Stickers/Panels tools. `labVertical` is a lab-only preview override (no global change).
  var VERT_SHORT = { tcg: "TCG", pokemon: "Pokémon", onepiece: "One Piece" };
  function vList() { var V = window.GIIIFTVertical; return (V && V.list) ? V.list().filter(function (v) { return !v.hidden; }) : []; }
  function labVertId() { var V = window.GIIIFTVertical; return labVertical || (V && V.id && V.id()) || "core"; }
  function vFeatured(kind) {   // kind: "stickers" | "panels"
    var V = window.GIIIFTVertical; if (!V) return { id: "core", label: "", ids: [] };
    var id = labVertId(), cfg = (V.find && V.find(id)) || (V.active && V.active()) || null;
    var sec = cfg && cfg.wrap && cfg.wrap[kind];
    return { id: id, label: (cfg && cfg.label) || id, ids: (sec && Array.isArray(sec.featured)) ? sec.featured : [] };
  }
  function verticalPicker() {   // segmented "Recommended for" selector; null when no packs are registered
    var list = vList(); if (!list.length) return null;
    var opts = [{ value: "core", label: "None" }].concat(list.map(function (v) { return { value: v.id, label: VERT_SHORT[v.id] || v.label || v.id }; }));
    return segField("Recommended for", opts, labVertId, function (v) { labVertical = v; renderInspector(); });
  }
  function featuredRow(body, label, gridCls, ids, buildCell) {   // labelled grid; no-op when empty
    if (!ids.length) return;
    var lbl = el("div", "stk-grp"); lbl.textContent = "Recommended · " + label; body.appendChild(lbl);
    var grid = el("div", gridCls); ids.forEach(function (id) { grid.appendChild(buildCell(id)); }); body.appendChild(grid);
  }

  function toolStickers(body) {
    var g = group("Stickers", "Pick a decal, then tap the box where you want it.");
    body.appendChild(g);
    var all = GBX.STICKERS || {};
    var pick = verticalPicker(); if (pick) body.appendChild(pick);
    var fS = vFeatured("stickers");
    if (fS.id !== "core") featuredRow(body, fS.label, "stk-grid", fS.ids.filter(function (id) { return all[id]; }), function (id) {
      var c = el("button", "stk-cell"); c.title = all[id].name;
      c.innerHTML = all[id].svg + '<span class="nm">' + esc(all[id].name) + "</span>";
      c.addEventListener("click", function () { armPlace("decal:" + id); });
      return c;
    });
    var groups = { web3: "Web3", game: "Game / TCG", street: "Streetwear", industrial: "Industrial", label: "Labels", punk: "Punk / Bootleg", geo: "Geometric", mono: "Mono / Editorial", archive: "Archive / Spec", cute: "Cute / Kawaii", riso: "Riso / Print", retro: "Retro / Vintage" };
    Object.keys(groups).forEach(function (grp) {
      var ids = Object.keys(all).filter(function (k) { return all[k].group === grp; });
      if (!ids.length) return;
      var gl = el("div", "stk-grp"); gl.textContent = groups[grp]; body.appendChild(gl);
      var grid = el("div", "stk-grid");
      ids.forEach(function (id) {
        var c = el("button", "stk-cell"); c.title = all[id].name;
        c.innerHTML = all[id].svg + '<span class="nm">' + esc(all[id].name) + "</span>";
        c.addEventListener("click", function () { armPlace("decal:" + id); });
        grid.appendChild(c);
      });
      body.appendChild(grid);
    });
  }

  /* ---------------- tool: panels ---------------- */
  var lastSnippet = "";
  function authoringGroup() {                              // admin: Midjourney render -> compose -> save as a reusable panel, no code editor
    var ga = group("Author a panel", "Drop or paste a render onto the box, add wording with the Layers tab, then save this face as a reusable panel.");
    var mk = function (ph, val) { var i = el("input"); i.type = "text"; i.placeholder = ph; if (val) i.value = val; i.spellcheck = false; i.style.cssText = "width:100%;margin:4px 0;padding:7px 9px;border-radius:7px;border:1px solid var(--acc-line,#2a2f3a);background:rgba(255,255,255,.05);color:inherit;font:inherit"; return i; };
    var idIn = mk("panel-id", "custom-" + activeFace), nameIn = mk("Display name", "");
    ga.append(idIn, nameIn);
    var grp = "side", seg = el("div", "btn-row"), bFront = el("button", "btn"), bSide = el("button", "btn");
    bFront.textContent = "Front"; bSide.textContent = "Side";
    var syncSeg = function () { bFront.style.opacity = grp === "front" ? "1" : ".5"; bSide.style.opacity = grp === "side" ? "1" : ".5"; };
    bFront.addEventListener("click", function () { grp = "front"; syncSeg(); }); bSide.addEventListener("click", function () { grp = "side"; syncSeg(); });
    syncSeg(); seg.append(bFront, bSide); ga.appendChild(seg);
    var saveBtn = el("button", "btn"); saveBtn.textContent = "Save this face as a panel"; saveBtn.style.cssText = "width:100%;margin-top:6px;font-weight:600";
    saveBtn.addEventListener("click", function () {
      var res = exportFaceAsPanel(idIn.value, nameIn.value, grp);
      lastSnippet = panelSnippet(res, "custom");
      try { navigator.clipboard.writeText(lastSnippet); } catch (e) {}
      registerPanelLive(res.id, res.entry, "custom");
      // Layer 2 (design persistence): persist the panel to the Supabase working layer
      // when the backend is on; no-op (resolves null) + bundle fallback when off.
      if (window.GIIIFTDesignStore && GIIIFTDesignStore.enabled) {
        GIIIFTDesignStore.save({
          id: res.id, kind: "panel", name: res.name || res.id, cat: res.group,
          data: { svg: res.entry.svg, group: res.group, fields: res.entry.fields, fonts: res.entry.fonts, family: res.entry.family },
          status: "published",
        }).then(function (saved) { if (saved) toast('"' + (res.name || res.id) + '" saved to your library'); })
          .catch(function (e) { toast("Library save failed: " + ((e && e.message) || e), true); });
      }
      panelFamily = null;
      toast('Saved "' + res.id + '" — it is in the Session panels set below' + (res.skipped ? " · " + res.skipped + " layer(s) skipped" : ""));
      renderInspector();
    });
    ga.appendChild(saveBtn);
    if (lastSnippet) {
      var det = el("details"); det.style.cssText = "margin-top:8px";
      var sm = el("summary"); sm.textContent = "Snippet — paste into box-panels.js to keep it permanently"; sm.style.cssText = "font-size:11px;opacity:.7;cursor:pointer";
      var out = el("textarea"); out.readOnly = true; out.value = lastSnippet; out.style.cssText = "width:100%;height:110px;margin-top:6px;font-family:monospace;font-size:11px";
      var cp = el("button", "btn"); cp.textContent = "Copy snippet"; cp.style.cssText = "margin-top:4px";
      cp.addEventListener("click", function () { out.select(); try { navigator.clipboard.writeText(out.value); } catch (e) {} toast("Snippet copied"); });
      det.append(sm, out, cp); ga.appendChild(det);
    }
    var note = el("p"); note.style.cssText = "font-size:11px;opacity:.65;margin-top:7px;line-height:1.4"; note.textContent = "Drag an image onto the box (or ⌘/Ctrl-V paste) for full-bleed art. Saves text (effects/curve/gradients), art (filters/flip), shapes, photo frames and fades; stamps/labels/notes/seals/postmarks/barcodes/stickers are skipped. Session panels vanish on reload — paste the snippet to keep one.";
    ga.appendChild(note);
    return ga;
  }
  function toolPanels(body) {
    if (ADMIN) { var pg = pairingGroup(); if (pg) body.appendChild(pg); body.appendChild(authoringGroup()); }
    var all = GBX.PANELS, id = doc.faces[activeFace].panel, p = id && all[id];
    // --- what's on this face + its editable text ---
    var g = group("This face", "Panel on the " + activeFace + " face. Layers still sit on top.");
    var row = el("div", "panelrow");
    var thumb = el("div", "pthumb"); thumb.innerHTML = p ? GBX.panelSVG(id, doc.faces[activeFace].panelText, doc.faces[activeFace].panelScale) : '<span class="none">none</span>';
    var meta = el("div", "pmeta"); var name = el("div", "pname"); name.textContent = p ? p.name : ("No panel on the " + activeFace + " face");
    var btns = el("div", "pbtns");
    if (p) { var brk = el("button", "btn"); brk.textContent = "✂ Break into layers"; brk.title = "Decompose this panel into editable layers — an art piece + each text field"; brk.style.cssText = "margin-right:6px;font-size:11px"; brk.addEventListener("click", explodePanel); btns.appendChild(brk); var clr = el("button", "pclear"); clr.textContent = "Clear"; clr.addEventListener("click", clearPanel); btns.appendChild(clr); }
    meta.append(name, btns); row.append(thumb, meta); g.appendChild(row); body.appendChild(g);
    if (p && p.fields && p.fields.length) {
      var gt = group("Panel text", "Type your own wording — it keeps the panel's style.");
      p.fields.forEach(function (f) {
        gt.appendChild(textField(f.label,
          function () { var pt = doc.faces[activeFace].panelText; return (pt && pt[f.key] != null) ? pt[f.key] : f.value; },
          function (v, c) { var fc = doc.faces[activeFace]; fc.panelText = fc.panelText || {}; fc.panelText[f.key] = String(v).slice(0, f.max || 60); rerender(); if (c) record(); },
          { placeholder: f.value }));
      });
      body.appendChild(gt);
    }

    // --- set browser (list of families → drill into one) ---
    var fams = panelFamilies();
    if (!panelFamily) {
      var pick = verticalPicker(); if (pick) body.appendChild(pick);
      var fP = vFeatured("panels");
      if (fP.id !== "core") featuredRow(body, fP.label, "stk-grid panel-grid", fP.ids.filter(function (pid) { return all[pid]; }), function (pid) {
        var c = el("button", "stk-cell panel-cell" + (pid === id ? " on" : "")); c.title = all[pid].name;
        c.innerHTML = GBX.panelSVG(pid) + '<span class="nm">' + esc(all[pid].name) + "</span>";
        c.addEventListener("click", function () { applyPanel(pid); });
        armHoverPreview(c, function () { var d = clone(doc), fc = d.faces[activeFace]; fc.panel = pid; delete fc.panelText; delete fc.panelScale; fc.layers = []; return d; });
        return c;
      });
      var gl = group("Panel sets", "Open a set to see its panels, or 'Dress box' to apply it (front to front; the other faces get the set's side designs spread across them).");
      body.appendChild(gl);
      var sg = el("div", "setgrid");
      fams.forEach(function (fam) {
        var card = el("div", "set-card"); card.addEventListener("click", function () { panelFamily = fam.id; renderInspector(); });
        var prev = el("div", "set-prev"); prev.innerHTML = GBX.panelSVG(fam.front);
        var m = el("div", "set-meta");
        var nm = el("div", "set-name"); nm.textContent = fam.name;
        var cnt = el("div", "set-cnt"); cnt.textContent = fam.members.length + " panels · " + fam.desc;
        var dress = el("button", "set-dress"); dress.textContent = "Dress box"; dress.title = "Apply " + fam.name + " across all faces";
        dress.addEventListener("click", function (e) { e.stopPropagation(); applyPanelSet(fam.id); });
        armHoverPreview(card, function () { return dressDoc(clone(doc), fam); });
        m.append(nm, cnt, dress); card.append(prev, m); sg.appendChild(card);
      });
      body.appendChild(sg);
    } else {
      var fam = fams.find(function (f) { return f.id === panelFamily; }) || fams[0];
      var back = el("button", "insp-back-link"); back.textContent = "‹ All sets"; back.addEventListener("click", function () { panelFamily = null; renderInspector(); });
      body.appendChild(back);
      var gd = group(fam.name + " set", fam.desc);
      var dressAll = el("button", "btn-add"); dressAll.textContent = "✦ Dress whole box in " + fam.name; dressAll.addEventListener("click", function () { applyPanelSet(fam.id); });
      gd.appendChild(dressAll); body.appendChild(gd);
      var hasMsg = function (k) { return (all[k].fields || []).some(function (f) { return f.key === "message"; }) ? 1 : 0; };
      var fronts = fam.members.filter(function (k) { return all[k].group !== "side"; }).sort(function (a, b) { return hasMsg(b) - hasMsg(a); });
      var sides = fam.members.filter(function (k) { return all[k].group === "side"; });
      var isFront = activeFace === "front";
      var sections = isFront ? [["Front panels", fronts, true], ["Side panels", sides, false]] : [["Side panels", sides, true], ["Front panels", fronts, false]];
      sections.forEach(function (sec) {
        if (!sec[1].length) return;
        var lbl = el("div", "stk-grp"); lbl.textContent = sec[0] + (sec[2] ? " · suggested for this face" : "");
        body.appendChild(lbl);
        var grid = el("div", "stk-grid panel-grid");
        sec[1].forEach(function (pid) {
          var c = el("button", "stk-cell panel-cell" + (pid === id ? " on" : "")); c.title = all[pid].name; c.dataset.fkey = "panel-" + pid;
          c.innerHTML = GBX.panelSVG(pid) + '<span class="nm">' + esc(all[pid].name) + "</span>";
          c.addEventListener("click", function () { applyPanel(pid); });
          armHoverPreview(c, function () { var d = clone(doc), fc = d.faces[activeFace]; fc.panel = pid; delete fc.panelText; delete fc.panelScale; fc.layers = []; return d; });
          grid.appendChild(c);
        });
        body.appendChild(grid);
      });
    }
  }

  /* ---------------- tool: gift ---------------- */
  function toolGift(body) {
    var g = group("Assets inside", "These pop out of the box when it opens.");
    var list = el("div", "items"); list.id = "items"; g.appendChild(list);
    var qa = el("div", "chips");
    ["ETH", "BTC", "USDC", "SOL", "USDT", "DEGEN"].forEach(function (tk) { var b = el("button", "chip"); b.textContent = "+ " + tk; b.addEventListener("click", function () { doc.items.push({ ticker: tk, amount: "" }); record(); renderItems(); }); qa.appendChild(b); });
    g.appendChild(qa);
    var addB = el("button", "btn-add"); addB.textContent = "+ Add custom asset"; addB.addEventListener("click", function () { doc.items.push({ ticker: "", amount: "" }); record(); renderItems(); });
    g.appendChild(addB); body.appendChild(g);
    renderItems();

    var g2 = group("Box label");
    g2.appendChild(textField("Brand", function () { return doc.meta.brand; }, function (v, c) { doc.meta.brand = v; if (c) record(); }, { placeholder: "Your Gift" }));
    g2.appendChild(textField("Serial", function () { return doc.meta.serial; }, function (v, c) { doc.meta.serial = v; if (c) record(); }, { placeholder: "optional" }));
    body.appendChild(g2);
  }
  function renderItems() {
    var host = $("#items"); if (!host) return; host.innerHTML = "";
    if (!doc.items.length) { host.appendChild(emptyState("🎁", "No assets yet", "Add ETH, USDC or a custom ticker below.")); return; }
    doc.items.forEach(function (it, i) {
      var row = el("div", "item");
      var tk = el("input", "txt tk"); tk.type = "text"; tk.placeholder = "TICKER"; tk.value = it.ticker || "";
      tk.addEventListener("input", function () { it.ticker = tk.value.toUpperCase().slice(0, 8); }); tk.addEventListener("change", record);
      var am = el("input", "txt"); am.type = "text"; am.placeholder = "amount"; am.value = it.amount || "";
      am.addEventListener("input", function () { it.amount = am.value.slice(0, 16); }); am.addEventListener("change", record);
      var del = el("button", "item-del"); del.textContent = "✕"; del.setAttribute("aria-label", "Remove asset"); del.addEventListener("click", function () { doc.items.splice(i, 1); record(); renderItems(); });
      row.append(tk, am, del); host.appendChild(row);
    });
  }

  /* ---------------- tool: code ---------------- */
  function toolCode(body) {
    var g = group("Document JSON", "The lab speaks the same schema the receive page renders.");
    var ta = el("textarea"); ta.id = "json"; ta.spellcheck = false; ta.value = JSON.stringify(clone(doc));
    g.appendChild(ta);
    var row = el("div", "btn-row");
    var copy = el("button", "btn"); copy.textContent = "Copy JSON"; copy.addEventListener("click", function () { ta.select(); try { navigator.clipboard.writeText(ta.value); } catch (e) {} var old = copy.textContent; copy.textContent = "Copied!"; setTimeout(function () { copy.textContent = old; }, 1200); toast("Copied to clipboard"); });
    var load = el("button", "btn"); load.textContent = "Load JSON"; load.addEventListener("click", function () { try { doc = GBX.normalize(JSON.parse(ta.value)); activeFace = "front"; viewRot = FACE_VIEW.front.slice(); sel = null; rerender(); record(); renderInspector(); updateCrumb(); toast("Loaded"); } catch (e) { toast("Invalid JSON", true); } });
    row.append(copy, load); g.appendChild(row); body.appendChild(g);
    if (ADMIN) { var hint = group("Panel authoring", "Moved to the Panels tab → 'Author a panel'. Drop art on the box, compose, save — no code needed."); body.appendChild(hint); }
  }
  function syncJson() { var ta = $("#json"); if (ta && document.activeElement !== ta) ta.value = JSON.stringify(clone(doc)); }

  /* ---------------- stage toolbar ---------------- */
  function refreshStageToolbar() {
    var bar = $("#stage-toolbar"), hint = $("#hint"); if (!bar) return;
    if (!sel) { bar.hidden = true; if (hint) hint.textContent = flatMode ? "all six faces at once · click a face · ⇧drag selects" : "drag to rotate · click a face · double-click text to type · ⇧drag selects"; return; }
    var L = selLayer(); bar.hidden = false; bar.innerHTML = "";
    bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Element actions");
    var title = el("span", "st-title"); title.textContent = multiSel() ? selAll().length + " selected" : (LAYER_NAME[L.t] || L.t); bar.appendChild(title);
    if (!multiSel() && (L.t === "text" || L.t === "graffiti")) {
      bar.appendChild(stbtn("edit", "Edit text", function () { var nn = mount.querySelector('[data-face="' + sel.face + '"][data-li="' + sel.li + '"]'); if (nn) inlineEdit(nn); }));
      bar.appendChild(el("span", "st-sep"));
    }
    bar.appendChild(stbtn("ctrx", "Center horizontally", function () { centerSel("x"); }));
    bar.appendChild(stbtn("ctry", "Center vertically", function () { centerSel("y"); }));
    bar.appendChild(el("span", "st-sep"));
    bar.appendChild(stbtn("fwd", "Bring forward", function () { moveSel(1); }));
    bar.appendChild(stbtn("back", "Send back", function () { moveSel(-1); }));
    bar.appendChild(el("span", "st-sep"));
    bar.appendChild(stbtn("dup", "Duplicate", dupSel));
    bar.appendChild(stbtn("trash", "Delete", delSel, true));
    if (hint) hint.textContent = "drag to move · corner to resize · ⌫ delete · esc deselect";
  }
  function stbtn(icon, title, fn, danger) { var b = el("button", "stbtn" + (danger ? " danger" : "")); b.type = "button"; b.title = title; b.setAttribute("aria-label", title); b.innerHTML = ICON(icon); b.addEventListener("click", fn); return b; }

  /* ---------------- topbar + rail ---------------- */
  function setTool(id) {
    activeTool = id; sel = null;
    $("#rail").querySelectorAll(".rail-btn").forEach(function (b) { var on = b.dataset.tool === id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
    if (isMobile()) document.body.classList.add("sheet-open");
    markSelection(); renderInspector(); refreshStageToolbar(); updateCrumb();
    if (!isTextEntry(document.activeElement)) focusActiveTool();
  }
  function focusActiveTool() { var ab = document.querySelector("#rail .rail-btn.on"); if (ab) ab.focus(); }
  function toggleSheet() { if (isMobile()) document.body.classList.toggle("sheet-open"); }
  /* ---------------- simple mode (progressive disclosure) ---------------- */
  function simpleActions(title, note, items) {                 // a row of big delegate buttons (reuses the addgrid/addcell styling)
    var g = group(title, note), grid = el("div", "addgrid");
    items.forEach(function (it) {
      var b = el("button", "addcell"); b.type = "button";
      b.innerHTML = '<span class="addcell-ic" aria-hidden="true">' + it.ic + '</span><span class="addcell-nm">' + it.nm + "</span>";
      b.setAttribute("aria-label", it.nm);
      b.addEventListener("click", it.fn);
      grid.appendChild(b);
    });
    g.appendChild(grid); return g;
  }
  function toolSAdd(body) {
    body.appendChild(simpleActions("Add something", "Tap one, then tap the box where you want it.", [
      { ic: LAYER_ICON.text || "T", nm: "Text", fn: function () { armPlace("text"); } },
      { ic: LAYER_ICON.art || "▢", nm: "Photo", fn: function () { armPlace("art"); } },
      { ic: LAYER_ICON.sticker || "★", nm: "Sticker", fn: function () { setTool("stickers"); } },
      { ic: LAYER_ICON.shape || "▰", nm: "Shape", fn: function () { armPlace("shape"); } },
      { ic: LAYER_ICON.frame || "⬚", nm: "Frame", fn: function () { armPlace("frame"); } },
      { ic: LAYER_ICON.label || "▤", nm: "Label", fn: function () { armPlace("label"); } },
      { ic: LAYER_ICON.note || "✉", nm: "Note", fn: function () { armPlace("note"); } },
      { ic: LAYER_ICON.stamp || "◈", nm: "Stamp", fn: function () { armPlace("stamp"); } },
      { ic: LAYER_ICON.qr || "▦", nm: "QR", fn: function () { armPlace("qr"); } },
    ]));
  }
  function toolSChange(body) {
    body.appendChild(simpleActions("Change this", "Recolour the box, or restyle the words.", [
      { ic: "🎨", nm: "Box colour", fn: function () { setTool("box"); } },
    ]));
    var gf = group("Font", "Sets the font on every word on the box."), grid = el("div", "addgrid");
    ["display", "anton", "playfair", "pacifico", "bangers", "righteous"].forEach(function (f) {
      var b = el("button", "addcell"); b.type = "button";
      b.innerHTML = '<span class="addcell-nm" style="font-size:12.5px">' + (fontMeta(f).name || f) + "</span>";
      b.setAttribute("aria-label", "Use the " + (fontMeta(f).name || f) + " font");
      b.addEventListener("click", function () { applyFontAll(f); });
      grid.appendChild(b);
    });
    gf.appendChild(grid); body.appendChild(gf);
  }
  function toolSWhole(body) {
    body.appendChild(simpleActions("Whole box", "Start from a ready-made design, or shuffle the whole look.", [
      { ic: "▦", nm: "Layouts", fn: function () { setTool("templates"); } },
      { ic: "🎲", nm: "Shuffle look", fn: shuffleLook },
    ]));
  }
  function applyFontAll(f) {
    FACES.forEach(function (pos) { ((doc.faces[pos] && doc.faces[pos].layers) || []).forEach(function (L) { if (L.t === "text" || L.t === "graffiti") L.font = f; }); });
    rerender(); record(); announce("Font set to " + (fontMeta(f).name || f));
  }
  function setSimple(on) {
    simpleMode = on;
    try { on ? localStorage.removeItem("giiift-lab-advanced") : localStorage.setItem("giiift-lab-advanced", "1"); } catch (e) {}
    buildRail(); setTool(on ? "s-start" : "templates");
    announce(on ? "Simple view" : "Advanced tools shown");
  }
  function buildRail() {
    var rail = $("#rail"); rail.innerHTML = ""; rail.setAttribute("role", "tablist"); rail.setAttribute("aria-label", "Editor tools");
    (simpleMode ? SIMPLE_TOOLS : TOOLS).forEach(function (t) {
      var on = t.id === activeTool;
      var b = el("button", "rail-btn" + (on ? " on" : "")); b.dataset.tool = t.id; b.title = t.sub; b.type = "button";
      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", on ? "true" : "false");
      b.innerHTML = '<span class="rail-ic" aria-hidden="true">' + ICON(t.icon) + '</span><span class="rail-lbl">' + t.title + "</span>";
      b.addEventListener("click", function () { setTool(t.id); });
      rail.appendChild(b);
    });
    // progressive-disclosure toggle, pinned to the bottom of the rail
    var tog = el("button", "rail-btn"); tog.type = "button"; tog.style.marginTop = "auto";
    tog.title = simpleMode ? "Show all tools" : "Back to the simple view";
    tog.innerHTML = '<span class="rail-ic" aria-hidden="true">' + ICON(simpleMode ? "code" : "templates") + '</span><span class="rail-lbl">' + (simpleMode ? "Advanced" : "Simple") + "</span>";
    tog.addEventListener("click", function () { setSimple(!simpleMode); });
    rail.appendChild(tog);
  }
  function buildTopbar() {
    var tb = $("#topbar"); tb.innerHTML = '<span class="tb-logo" aria-hidden="true">G<span class="i1">I</span><span class="i2">I</span><span class="i3">I</span>FT box lab</span><div class="tb-crumb" id="crumb"></div><span class="tb-spacer"></span>';
    function ic(id, icon, title, fn) { var b = el("button", "tb-ic"); b.id = id; b.type = "button"; b.title = title; b.setAttribute("aria-label", title); b.innerHTML = ICON(icon); b.addEventListener("click", fn); return b; }
    tb.appendChild(ic("tb-undo", "undo", "Undo (⌘Z)", undo));
    tb.appendChild(ic("tb-redo", "redo", "Redo (⌘⇧Z)", redo));
    var d1 = el("span", "tb-divider"); tb.appendChild(d1);
    tb.appendChild(ic("tb-help", "help", "Shortcuts", toggleHelp));
    var open = el("button", "tb-btn primary"); open.textContent = "Open lid"; open.addEventListener("click", openLid); tb.appendChild(open);
    var reset = el("button", "tb-btn"); reset.textContent = "Reset"; reset.addEventListener("click", resetDoc); tb.appendChild(reset);
  }
  function openLid() {
    if (flatMode) setFlat(false);                            // the reveal is a 3D moment: fold first
    var handle = GBX.render(mount, doc, { mode: "edit", burst: true });
    var box = mount.querySelector(".gbx-box"); box.style.transform = "rotateY(" + viewRot[0] + "deg) rotateX(" + viewRot[1] + "deg)";
    setTimeout(function () { handle.open(); }, 60);   // (attachBox was removed with the per-node listeners; the stage arbiter covers the rebuilt box)
  }
  var helpOpen = false;
  function toggleHelp() {
    var ex = $("#help-pop"); if (ex) { ex.remove(); helpOpen = false; return; }
    var p = el("div", "help-pop"); p.id = "help-pop";
    p.innerHTML = "<h4>Keyboard</h4>" +
      kb("Undo / Redo", "⌘Z / ⌘⇧Z") + kb("Duplicate", "⌘D") + kb("Delete element", "⌫") +
      kb("Nudge / big nudge", "Arrows / ⇧Arrows") + kb("Resize element", "+ / −") + kb("Deselect", "Esc") +
      kb("Select all on face", "⌘A") + kb("Marquee select", "⇧Drag") +
      kb("Rotate box (box focused)", "Arrows") + kb("Jump to a face", "1 – 6") + kb("Orbit (hold)", "Space") + kb("Unfold / fold the box", "U") + kb("Finish editing text", "Enter / Esc") +
      '<div class="grp-note" style="margin-top:10px">Drag the bare box or empty space to turn it. Press an element to move it, the grip to rotate, the corner to resize. Double-click text to edit it (panel wording or your own), or an empty spot to add text. Toggle Orbit (or hold Space) to turn the box without touching your elements.</div>';
    document.body.appendChild(p); helpOpen = true;
    setTimeout(function () { document.addEventListener("pointerdown", closeHelp, { once: true }); }, 0);
  }
  function closeHelp(e) { var p = $("#help-pop"); if (p && !p.contains(e.target) && e.target.id !== "tb-help") { p.remove(); helpOpen = false; } else if (p) document.addEventListener("pointerdown", closeHelp, { once: true }); }
  function kb(label, keys) { return '<div class="kb"><span>' + label + "</span><kbd>" + keys + "</kbd></div>"; }

  /* ---------------- pointer arbiter (one gesture, decided once, never hijacked) ---------------- */
  function orbiting() { return orbit || spaceDown; }
  function setOrbitVisual() {
    stage.classList.toggle("can-orbit", orbiting());
    var b = $("#orbit-toggle"); if (b) { b.classList.toggle("on", orbit); b.setAttribute("aria-checked", orbit ? "true" : "false"); }
  }
  function bindStage() {
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    stage.addEventListener("lostpointercapture", onUp);
    stage.addEventListener("pointerover", onHoverIn);
    stage.addEventListener("pointerout", onHoverOut);
    stage.addEventListener("contextmenu", onCtxMenu);
  }
  /* hovering an element on the box lights its row in the Layers stack (and vice versa, see toolLayers) */
  function onHoverIn(e) {
    if (gesture || editingText || placeType || orbiting()) return;
    var n = e.target.closest && e.target.closest("[data-li]");
    if (!n || n.dataset.face !== activeFace) return;
    n.classList.add("gbx-hov");
    if (inspBody) { var row = inspBody.querySelector('.lyr[data-li="' + n.dataset.li + '"]'); if (row) row.classList.add("hov"); }
  }
  function onHoverOut(e) {
    var n = e.target.closest && e.target.closest("[data-li]");
    if (!n || (e.relatedTarget && n.contains(e.relatedTarget))) return;
    n.classList.remove("gbx-hov");
    if (inspBody) { var row = inspBody.querySelector('.lyr[data-li="' + n.dataset.li + '"]'); if (row) row.classList.remove("hov"); }
  }
  function onDown(e) {
    if (e.button != null && e.button > 0) return;            // primary button / touch only
    if (gesture || editingText) return;                       // one gesture at a time; locked while typing
    var t = e.target;
    if (t.closest && (t.closest(".stage-toolbar") || t.closest(".zoom-ctl") || t.closest(".orbit-toggle") || t.closest(".unfold-toggle") || t.closest(".place-banner") || t.closest(".coach") || t.closest(".coach-veil") || t.closest(".face-bar"))) return;
    t = resolveStageTarget(t, e.clientX, e.clientY);          // side faces: hit-test misses, coordinates don't
    if (placeType) {                                          // place mode: drop the armed element where you click
      var pf = t.closest && t.closest(".gbx-face");
      if (pf) placeArmedAt(pf, e); else clearPlaceMode();
      e.preventDefault(); return;
    }
    if (t.closest(".gbx-rot")) return beginGesture(e, "elrotate");
    if (t.closest(".gbx-rs")) return beginGesture(e, "elresize");
    if (orbiting()) return beginGesture(e, "orbit");          // safe-rotate override
    var ln = pickLayerAt(e.clientX, e.clientY, t);            // visual hit-test: the layer you SEE, not a covering text box
    if (ln) {
      if (e.shiftKey && ln.dataset.face === activeFace) {     // shift-click: toggle into / out of the selection, no drag
        selectLayer(activeFace, +ln.dataset.li, true);
        e.preventDefault(); return;
      }
      var pL = doc.faces[ln.dataset.face] && doc.faces[ln.dataset.face].layers[+ln.dataset.li];
      if (pL && pL.locked) { selectLayer(ln.dataset.face, +ln.dataset.li); e.preventDefault(); return; }   // locked: select it (so you can unlock) but never drag
      return beginGesture(e, "layer", ln);                    // press a layer -> move it (the whole selection if it's a member)
    }
    if (e.shiftKey) return beginGesture(e, "marquee");        // shift-drag on bare face / empty space = rubber-band select
    var fc = t.closest(".gbx-face");
    if (fc) return beginGesture(e, "face", fc);               // bare face -> tap selects, drag rotates
    beginGesture(e, "orbit");                                 // empty space -> rotate
  }
  function beginGesture(e, kind, node) {
    var box = mount.querySelector(".gbx-box"); if (!box) return;
    try { stage.setPointerCapture(e.pointerId); } catch (_) {}
    gesture = { kind: kind, id: e.pointerId, node: node || null, x0: e.clientX, y0: e.clientY, moved: false, box: box, size: (box.offsetWidth || 360) * zoom };
    if (kind === "orbit" || kind === "face") { gesture.ry = viewRot[0]; gesture.rx = viewRot[1]; }
    if (kind === "face") gesture.face = node.dataset.pos;
    if (kind === "layer") {
      var face = node.dataset.face, li = +node.dataset.li;
      if (!isSel(face, li)) selectLayer(face, li);            // fresh press collapses to that one; a selected member keeps the set (group drag)
      box = mount.querySelector(".gbx-box");                  // re-fetch: selectLayer may have re-rendered
      gesture.box = box; gesture.size = (box.offsetWidth || 360) * zoom;
      gesture.node = box.querySelector('[data-face="' + face + '"][data-li="' + li + '"]') || node;
      gesture.L = doc.faces[face].layers[li];
      gesture.sx = gesture.L.x; gesture.sy = gesture.L.y;
      gesture.group = selAll().map(function (gi) {            // every UNLOCKED member rides the drag (locked ones sit out); the pressed one drives snapping
        var ML = doc.faces[face].layers[gi];
        return (ML && !ML.locked) ? { L: ML, sx: ML.x, sy: ML.y, node: box.querySelector('[data-face="' + face + '"][data-li="' + gi + '"]') } : null;
      }).filter(Boolean);
      gesture.faceEl = box.querySelector('.gbx-face[data-pos="' + face + '"]');
      gesture.size = faceDragSize(gesture.faceEl, box);
    }
    if (kind === "elresize" || kind === "elrotate") {
      var L = selLayer(); if (!L) { gesture = null; return; }
      gesture.L = L;
      if (kind === "elresize") {
        gesture.sw = (L.w != null ? L.w : L.size != null ? L.size : .3); gesture.sh = (L.h != null ? L.h : .3);
        gesture.prop = (L.w != null) ? "w" : (L.size != null ? "size" : "w");
        gesture.size = faceDragSize(box.querySelector('.gbx-face[data-pos="' + activeFace + '"]'), box);
        if (multiSel()) {                                     // group scale: sizes multiply, positions spread about the group centre
          var mems = [], sumx = 0, sumy = 0;
          selAll().forEach(function (gi) {
            var ML = doc.faces[sel.face].layers[gi]; if (!ML || ML.locked) return;   // locked members sit out group transforms
            mems.push({ L: ML, sw: ML.w != null ? ML.w : null, ssz: ML.size != null ? ML.size : null, sh: ML.h != null ? ML.h : null, sx: ML.x, sy: ML.y });
            sumx += ML.x; sumy += ML.y;
          });
          if (mems.length > 1) { gesture.members = mems; gesture.gcx = sumx / mems.length; gesture.gcy = sumy / mems.length; }
        }
      } else {
        if (multiSel()) {                                     // group rotate: spin every member about the group centroid
          var rmems = [], rsx = 0, rsy = 0;
          selAll().forEach(function (gi) { var ML = doc.faces[sel.face].layers[gi]; if (!ML || ML.locked) return; rmems.push({ L: ML, sx: ML.x, sy: ML.y, srot: ML.rotate || 0 }); rsx += ML.x; rsy += ML.y; });   // locked members sit out group transforms
          gesture.members = rmems; gesture.gcx = rsx / rmems.length; gesture.gcy = rsy / rmems.length;
          var rfe = box.querySelector('.gbx-face[data-pos="' + sel.face + '"]'), rfr = (rfe || box).getBoundingClientRect();
          gesture.cx = rfr.left + gesture.gcx * rfr.width; gesture.cy = rfr.top + gesture.gcy * rfr.height;
        } else {
          var rn = box.querySelector('[data-face="' + sel.face + '"][data-li="' + sel.li + '"]');
          var rr = (rn || box).getBoundingClientRect();
          gesture.cx = rr.left + rr.width / 2; gesture.cy = rr.top + rr.height / 2;
        }
        gesture.a0 = Math.atan2(e.clientY - gesture.cy, e.clientX - gesture.cx);
        gesture.rot0 = L.rotate || 0;
      }
    }
    if (kind === "marquee") {
      var mq = el("div", "gbx-marquee");
      mq.style.cssText = "position:fixed;border:1px dashed var(--acc,#00ff9d);background:rgba(0,255,157,.07);z-index:80;pointer-events:none;left:" + e.clientX + "px;top:" + e.clientY + "px;width:0;height:0";
      document.body.appendChild(mq);
      gesture.mq = mq;
    }
    if (kind === "orbit" && !flatMode) { box.style.transition = "none"; stage.classList.add("dragging"); }
    e.preventDefault();
  }
  function onMove(e) {
    if (!gesture || e.pointerId !== gesture.id) return;
    var dx = e.clientX - gesture.x0, dy = e.clientY - gesture.y0;
    if (!gesture.moved) {
      if (Math.abs(dx) < THRESH && Math.abs(dy) < THRESH) return;   // below threshold = still a click, do nothing
      gesture.moved = true;
      if (gesture.kind === "face" && !flatMode) { gesture.kind = "orbit"; gesture.box.style.transition = "none"; stage.classList.add("dragging"); }
    }
    if (gesture.kind === "orbit") { if (flatMode) return; viewRot[0] = gesture.ry + dx * 0.4; viewRot[1] = clamp(gesture.rx - dy * 0.4, -90, 90); applyView(); }
    else if (gesture.kind === "marquee") doMarquee(e);
    else if (gesture.kind === "layer") doLayerDrag(e);
    else if (gesture.kind === "elresize") doResize(e);
    else if (gesture.kind === "elrotate") doElRotate(e);
  }
  function doMarquee(e) {
    var g = gesture, x0 = Math.min(g.x0, e.clientX), y0 = Math.min(g.y0, e.clientY);
    var w = Math.abs(e.clientX - g.x0), h = Math.abs(e.clientY - g.y0);
    g.mq.style.left = x0 + "px"; g.mq.style.top = y0 + "px"; g.mq.style.width = w + "px"; g.mq.style.height = h + "px";
    g.rect = { left: x0, top: y0, right: x0 + w, bottom: y0 + h };
  }
  function onUp(e) {
    if (!gesture || (e.pointerId != null && e.pointerId !== gesture.id)) return;
    var g = gesture; gesture = null;
    try { stage.releasePointerCapture(g.id); } catch (_) {}
    stage.classList.remove("dragging"); clearGuides(g);
    if (g.kind === "marquee") {                               // select everything the band touched on the active face
      if (g.mq) g.mq.remove();
      if (g.moved && g.rect) {
        var hits = [];
        mount.querySelectorAll('.gbx-face[data-pos="' + activeFace + '"] [data-li]').forEach(function (n2) {
          var r2b = n2.getBoundingClientRect();
          if (r2b.width && r2b.left < g.rect.right && r2b.right > g.rect.left && r2b.top < g.rect.bottom && r2b.bottom > g.rect.top) hits.push(+n2.dataset.li);
        });
        if (hits.length) {
          var FLm = doc.faces[activeFace].layers, hitSet = {};   // a marquee that touches one member takes the whole group
          hits.forEach(function (h) { hitSet[h] = 1; var gv = FLm[h] && FLm[h].grp; if (gv != null) grpMembers(activeFace, gv).forEach(function (i2) { hitSet[i2] = 1; }); });
          hits = Object.keys(hitSet).map(Number);
          hits.sort(function (a, b) { return a - b; });
          sel = { face: activeFace, li: hits[hits.length - 1] };   // topmost = anchor
          selX = hits.slice(0, -1);
          markSelection(); renderInspector(); refreshStageToolbar(); updateCrumb();
          announce(hits.length + " element" + (hits.length > 1 ? "s" : "") + " selected");
        } else selectLayer(null);
      }
      return;
    }
    if (!g.moved) {                                           // a tap, not a drag
      var now = Date.now();
      var dbl = (now - lastTapT < TAP_MS) && Math.abs(g.x0 - lastTapX) < TAP_SLOP && Math.abs(g.y0 - lastTapY) < TAP_SLOP;
      lastTapT = dbl ? 0 : now; lastTapX = g.x0; lastTapY = g.y0;   // reset on dbl so a triple doesn't re-fire
      if (dbl) { handleDoubleTap(g); return; }
      if (g.kind === "face") { if (g.face !== activeFace) setActiveFace(g.face); else selectLayer(null); }
      else if (g.kind === "orbit" && !orbiting()) selectLayer(null);   // click empty space to deselect
      return;
    }
    if (g.kind === "layer" || g.kind === "elresize" || g.kind === "elrotate") { record(); renderInspector(); }
    else if (g.kind === "orbit" && !flatMode) settleToFace(); // free spin released -> glide to the nearest face
  }
  // After an orbit drag ends, ease the view to the nearest squared-up face so the box
  // never rests at an awkward angle. Yaw snaps to the closest 90° in the SAME revolution
  // (no unwinding spins), so the equivalent face is derived from the snapped quadrant.
  function settleToFace() {
    var yaw = viewRot[0], pitch = viewRot[1], face, ty, tp;
    if (pitch <= -50) { face = "top"; ty = Math.round(yaw / 90) * 90; tp = -86; }
    else if (pitch >= 50) { face = "bottom"; ty = Math.round(yaw / 90) * 90; tp = 86; }
    else {
      var q = Math.round(yaw / 90); ty = q * 90;
      face = ["front", "left", "back", "right"][((q % 4) + 4) % 4];
      tp = face === "front" ? -6 : 0;
    }
    viewRot = [ty, tp];
    var box = mount.querySelector(".gbx-box");
    if (box) box.style.transition = reducedMotion() ? "none" : "transform .45s cubic-bezier(.5,.02,.2,1)";
    applyView();
    if (face === activeFace) { refreshFaceStrip(); return; }
    // adopt the settled face as active WITHOUT rerendering — a rebuild would cut the glide
    activeFace = face;
    if (sel && sel.face !== face) { sel = null; selX = []; }
    if (box) {
      var old = box.querySelector('.gbx-face[data-active="1"]'); if (old) old.removeAttribute("data-active");
      var sf = box.querySelector('.gbx-face[data-pos="' + face + '"]'); if (sf) sf.dataset.active = "1";
    }
    markSelection(); refreshFaceNet(); refreshFaceStrip(); renderInspector(); refreshStageToolbar(); updateCrumb();
    announce(cap(face) + " face");
  }
  function clearGuides(g) { if (!g) return; if (g.gv) g.gv.remove(); if (g.gh) g.gh.remove(); if (g.ro) g.ro.remove(); g.gv = g.gh = g.ro = null; }
  function guide(faceEl, cls) { if (cls === "readout") { var r = el("div", "gbx-readout"); faceEl.appendChild(r); return r; } var g = el("div", "gbx-guide " + cls); faceEl.appendChild(g); return g; }
  // Screen-x equals face-x on every visible face: each face's own rotation cancels the view
  // yaw that squares it up (back is rotY(180) seen at yaw 180, etc.), and any face you can
  // grab has cos(total yaw) > 0. The old per-face mirror sign for back/left moved elements
  // opposite to the cursor there.
  // Sibling alignment targets on the active face (each element's centre + both edges),
  // excluding the dragged element(s). Computed once per drag — siblings don't move.
  function dragSnapTargets(g) {
    var face = (sel && sel.face) || activeFace;
    var layers = (doc.faces[face] && doc.faces[face].layers) || [];
    var moving = {};
    (g.group && g.group.length ? g.group : [{ L: g.L }]).forEach(function (m) { var i = layers.indexOf(m.L); if (i >= 0) moving[i] = 1; });
    var X = [], Y = [];
    layers.forEach(function (S, i) {
      if (moving[i] || !S) return;
      var ex = elExtents(S);
      X.push(S.x, S.x - ex.hw, S.x + ex.hw);
      Y.push(S.y, S.y - ex.hh, S.y + ex.hh);
    });
    return { X: X, Y: Y };
  }
  // Snap one axis: align the dragged centre OR either edge to a sibling target (pink "el" guide),
  // the .25/.5/.75 grid (centre only), or the 0/1 face border (edges). Closest within T wins.
  function snapAxis(c, he, elTs, T) {
    var best = null;
    function take(target, pt, isEl) { var d = Math.abs(target - pt); if (d <= T && (!best || d < best.d)) best = { d: d, c: c + (target - pt), guide: target, el: isEl }; }
    elTs.forEach(function (t) { take(t, c, true); take(t, c - he, true); take(t, c + he, true); });
    [0.25, 0.5, 0.75].forEach(function (t) { take(t, c, false); });
    [0, 1].forEach(function (t) { take(t, c - he, false); take(t, c + he, false); });
    return best || { c: c, guide: null, el: false };
  }
  // Resize snapping: the centre stays put, so snap a MOVING EDGE to a sibling target (or the
  // face border) by adjusting the half-extent. Single-layer resize only — group scale stays free.
  function snapEdge(c, he, elTs, T) {
    var best = null;
    function take(target, isEl) {
      var d = Math.min(Math.abs(target - (c + he)), Math.abs(target - (c - he))), nhe = Math.abs(target - c);
      if (d <= T && nhe > .025 && (!best || d < best.d)) best = { d: d, he: nhe, guide: target, el: isEl };
    }
    elTs.forEach(function (t) { take(t, true); });
    [0, 1].forEach(function (t) { take(t, false); });
    return best || { he: he, guide: null, el: false };
  }
  function drawResizeGuide(g, axis, snap) {                    // doResize rerenders every move, so guides are re-created fresh on the NEW face node
    var fe = mount.querySelector('.gbx-face[data-pos="' + ((sel && sel.face) || activeFace) + '"]'); if (!fe) return;
    if (snap.guide == null) { if (axis === "v") g.gv = null; else g.gh = null; return; }
    var gl = guide(fe, axis); if (snap.el) gl.classList.add("el");
    if (axis === "v") { gl.style.left = (snap.guide * 100) + "%"; g.gv = gl; } else { gl.style.top = (snap.guide * 100) + "%"; g.gh = gl; }
  }
  function doLayerDrag(e) {
    var g = gesture, L = g.L;
    if (!g.snapT) g.snapT = dragSnapTargets(g);             // siblings are static for the drag — compute targets once
    var ext = elExtents(L), T = Math.max(0.012, 7 / g.size);
    var rx = snapAxis(clamp01(g.sx + (e.clientX - g.x0) / g.size), ext.hw, g.snapT.X, T);
    var ry = snapAxis(clamp01(g.sy + (e.clientY - g.y0) / g.size), ext.hh, g.snapT.Y, T);
    L.x = clamp01(rx.c); L.y = clamp01(ry.c);
    g.node.style.left = (L.x * 100) + "%"; g.node.style.top = (L.y * 100) + "%";
    if (g.group && g.group.length > 1) {
      var gdx = L.x - g.sx, gdy = L.y - g.sy;                // the snapped anchor drives the whole group
      g.group.forEach(function (m) {
        if (m.L === L) return;
        m.L.x = clamp01(m.sx + gdx); m.L.y = clamp01(m.sy + gdy);
        if (m.node) { m.node.style.left = (m.L.x * 100) + "%"; m.node.style.top = (m.L.y * 100) + "%"; }
      });
    }
    var fe = g.faceEl; if (!fe) return;
    if (rx.guide != null) { g.gv = g.gv || guide(fe, "v"); g.gv.style.left = (rx.guide * 100) + "%"; g.gv.classList.toggle("el", !!rx.el); } else if (g.gv) { g.gv.remove(); g.gv = null; }
    if (ry.guide != null) { g.gh = g.gh || guide(fe, "h"); g.gh.style.top = (ry.guide * 100) + "%"; g.gh.classList.toggle("el", !!ry.el); } else if (g.gh) { g.gh.remove(); g.gh = null; }
    g.ro = g.ro || guide(fe, "readout"); g.ro.style.left = (L.x * 100) + "%"; g.ro.style.top = (L.y * 100) + "%"; g.ro.textContent = Math.round(L.x * 100) + ", " + Math.round(L.y * 100);
  }
  function doResize(e) {
    var g = gesture, L = g.L; var d = (e.clientX - g.x0) / g.size * 2;
    if (g.members && g.members.length > 1) {
      var f2 = clamp((g.sw + d) / (g.sw || .3), .1, 8);        // scale factor from the anchor's own resize
      g.members.forEach(function (m) {
        if (m.sw != null) m.L.w = clamp(m.sw * f2, .05, 1);
        if (m.ssz != null) m.L.size = clamp(m.ssz * f2, .02, .5);
        if (m.sh != null) m.L.h = clamp(m.sh * f2, .05, 1);
        m.L.x = clamp01(g.gcx + (m.sx - g.gcx) * f2);
        m.L.y = clamp01(g.gcy + (m.sy - g.gcy) * f2);
      });
      rerender(); return;
    }
    var sxr = null, syr = null;
    if (g.prop === "size") L.size = clamp(g.sw + d, .02, .5);   // glyph-scale layers (stamps/seals) don't edge-snap
    else {
      if (!g.snapT) g.snapT = dragSnapTargets(g);
      var T3 = Math.max(0.012, 7 / g.size);
      var nw = clamp(g.sw + d, .05, 1);
      sxr = snapEdge(L.x, nw / 2, g.snapT.X, T3);
      L.w = sxr.guide != null ? clamp(sxr.he * 2, .05, 1) : nw;
    }
    if (L.t === "decal" || L.t === "art" || L.t === "fade") {
      if (!g.snapT) g.snapT = dragSnapTargets(g);
      var nh = clamp(g.sh + (e.clientY - g.y0) / g.size * 2, .05, 1);
      syr = snapEdge(L.y, nh / 2, g.snapT.Y, Math.max(0.012, 7 / g.size));
      L.h = syr.guide != null ? clamp(syr.he * 2, .05, 1) : nh;
    }
    rerender();
    if (sxr) drawResizeGuide(g, "v", sxr);                      // after rerender: the face node is fresh
    if (syr) drawResizeGuide(g, "h", syr);
  }
  function doElRotate(e) {
    var g = gesture, L = g.L;
    var deg = (Math.atan2(e.clientY - g.cy, e.clientX - g.cx) - g.a0) * 180 / Math.PI;
    if (g.members && g.members.length > 1) {                  // group: rotate each member's position about the centroid + spin the member
      var d = e.shiftKey ? Math.round(deg / 15) * 15 : deg, rad = d * Math.PI / 180, cs = Math.cos(rad), sn = Math.sin(rad);
      g.members.forEach(function (m) {
        var dx = m.sx - g.gcx, dy = m.sy - g.gcy;
        m.L.x = clamp01(g.gcx + dx * cs - dy * sn);
        m.L.y = clamp01(g.gcy + dx * sn + dy * cs);
        m.L.rotate = Math.round(m.srot + d);
      });
      rerender(); return;
    }
    var v = g.rot0 + deg; if (e.shiftKey) v = Math.round(v / 15) * 15;
    L.rotate = Math.round(v); rerender();
  }
  // px-per-face-fraction for cursor math: the face's projected on-screen size, not the box's
  // layout width — perspective renders faces ~15% larger than --gbx-size, so offsetWidth-based
  // math makes dragged elements lead the cursor and placements land past the tap point.
  // The projected rect also bakes in zoom. Falls back to layout size when the rect is collapsed.
  function faceDragSize(faceEl, box) {
    var r = faceEl && faceEl.getBoundingClientRect();
    var s = r ? Math.max(r.width, r.height) : 0;               // tilted faces compress one axis; the larger is truer
    return s > 40 ? s : ((box || mount.querySelector(".gbx-box") || {}).offsetWidth || 360) * zoom;
  }
  function overFace(face, x, y) {                              // .gbx-box rect collapses to 0 when a side face is squared up; use the face's own rect
    var fe = mount.querySelector('.gbx-face[data-pos="' + face + '"]'); if (!fe) return false;
    var r = fe.getBoundingClientRect(); if (!r.width || !r.height) return false;
    return x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 8 && y <= r.bottom + 8;
  }
  function inRectPad(node, x, y, pad) {
    var r = node.getBoundingClientRect(); if (!r.width && !r.height) return false;
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }
  // DOM hit-testing through the 3D transform can miss everything on a squared-up side face —
  // the tap resolves to the scene/stage even though it visually lands on the box. When the DOM
  // target is that uninformative, re-derive the intent from coordinates on the active face:
  // selection handles first (visually topmost), then layers, then the face itself.
  function resolveStageTarget(t, x, y) {
    if (t.closest && (t.closest(".gbx-rot") || t.closest(".gbx-rs") || t.closest("[data-li]") || t.closest(".gbx-face"))) return t;
    var rot = mount.querySelector(".gbx-rot"); if (rot && inRectPad(rot, x, y, 6)) return rot;
    var rs = mount.querySelector(".gbx-rs"); if (rs && inRectPad(rs, x, y, 6)) return rs;
    // True 3D hit-test (respects the projected quad): empty space around an ANGLED box resolves to
    // nothing-on-the-box, so the gesture orbits, instead of a layer's loose axis-aligned rect catching it.
    var real = faceOrLayerFromPoint(x, y); if (real) return real;
    // No surface under the point. Only recover via coordinate math when a face is squared-up (flat to
    // camera): there the box rect collapses and DOM hit-testing can miss the face, but the face's own
    // rect is axis-tight so the AABB test is safe. On an ANGLED box a miss means the point is genuinely
    // off the box → leave it for orbit (this is the fix: no more phantom layer-drags in empty space).
    if (faceIsSquaredUp(activeFace)) {
      var ln = layerAtPoint(activeFace, x, y); if (ln) return ln;
      if (overFace(activeFace, x, y)) return mount.querySelector('.gbx-face[data-pos="' + activeFace + '"]') || t;
    }
    return t;
  }
  // VISUAL hit-test: pick the layer you can actually SEE at the cursor, not just the topmost whose
  // bounding box covers it. A text layer's box is usually bigger than its glyphs, so clicking the empty
  // part of it must fall through to the layer underneath. Uses elementsFromPoint (full z-stack incl.
  // covered layers) + a glyph-rect test for text; falls back to the plain closest target (side faces).
  function isTextLayerEl(n) { return !!(n && n.classList && (n.classList.contains("gbx-text") || n.classList.contains("gbx-graffiti"))); }
  function pointOnTextInk(n, x, y) {
    try {
      var rng = document.createRange(); rng.selectNodeContents(n);
      var rs = rng.getClientRects(); if (!rs.length) return true;          // empty text → keep it grabbable by its box
      var PAD = 4;                                                          // a little forgiveness around the glyphs
      for (var i = 0; i < rs.length; i++) { var r = rs[i]; if (r.width && r.height && x >= r.left - PAD && x <= r.right + PAD && y >= r.top - PAD && y <= r.bottom + PAD) return true; }
      return false;                                                        // inside the box but off the actual text → not a hit
    } catch (e) { return true; }
  }
  function pickLayerAt(x, y, fallback) {
    var els; try { els = document.elementsFromPoint(x, y); } catch (e) { els = []; }
    var seen = {}, ordered = [];
    for (var i = 0; i < els.length; i++) {
      var n = els[i].closest && els[i].closest("[data-li]"); if (!n) continue;
      var key = n.dataset.face + "|" + n.dataset.li; if (seen[key]) continue; seen[key] = 1;
      ordered.push(n);
    }
    if (!ordered.length) return (fallback && fallback.closest) ? fallback.closest("[data-li]") : null;
    // LOCK to the face you actually clicked. elementsFromPoint also returns layers on OTHER (occluded)
    // faces behind the box, so falling through a text box must NOT punch through to a layer on another
    // face — only fall through to layers on this same face.
    var face = ordered[0].dataset.face;
    // BUT elementsFromPoint can't be trusted to order the front face first when the active face is
    // SQUARED UP to the camera: its opposite face sits exactly behind it (coplanar in screen space) and
    // the browser tie-breaks by DOM order, so the opposite (DOM-earlier) face is returned first — which
    // would grab e.g. a TOP-face layer when you click the BOTTOM you're looking at, spinning the box.
    // When squared up, the face you see IS the active face: lock to it if it has a candidate here.
    if (faceIsSquaredUp(activeFace) && ordered.some(function (n) { return n.dataset.face === activeFace; })) face = activeFace;
    var onFace = ordered.filter(function (m) { return m.dataset.face === face; });
    for (var j = 0; j < onFace.length; j++) {
      var m = onFace[j];
      if (isTextLayerEl(m) && !pointOnTextInk(m, x, y)) continue;          // empty area of a text box → fall through (same face only)
      return m;
    }
    return onFace[0] || null;                                             // only empty text boxes on this face → keep its top so it stays grabbable (never an opposite-face layer)
  }
  // the real element under a screen point via the browser's 3D-aware hit test: a layer on the active
  // face (→ drag-move), else any face surface (→ tap-select / drag-rotate), else null (→ orbit).
  function faceOrLayerFromPoint(x, y) {
    var els = document.elementsFromPoint(x, y);
    var squared = faceIsSquaredUp(activeFace);   // see pickLayerAt: when squared up, the coplanar opposite face is returned first; ignore it so empty-area clicks select the face you see, not its opposite
    for (var i = 0; i < els.length; i++) {
      var e = els[i]; if (!e.closest) continue;
      var li = e.closest("[data-li]");
      if (li && li.dataset.face === activeFace) return li;
      if (li && squared && li.dataset.face !== activeFace) continue;       // skip the opposite face's layers
      var fc = e.closest(".gbx-face");
      if (fc && squared && fc.dataset.pos !== activeFace) continue;        // ...and the opposite face itself
      if (fc) return fc;
    }
    return null;
  }
  // is the view aligned flat-on to this face? (then its rect is axis-tight, so AABB recovery is safe)
  function faceIsSquaredUp(face) {
    var tv = FACE_VIEW[face]; if (!tv) return false;
    var ty = nearYaw(tv[0], viewRot[0]);
    return Math.abs(viewRot[0] - ty) < 8 && Math.abs(viewRot[1] - tv[1]) < 8;
  }
  function handleDoubleTap(g) {
    if (editingText || placeType) return;
    if (g.kind === "layer" && g.node) {                       // double-tap a text element -> edit it
      var ln = g.node.closest ? g.node.closest("[data-li]") : g.node;
      if (ln) inlineEdit(ln);
      return;
    }
    // 3D hit-testing returns a wrapper (.gbx-scene) over rotated / side faces, so the tap reads as "orbit".
    // Resolve the face we mean: the specific face if one was hit, otherwise the face we're looking at (active).
    var face = (g.kind === "face" && g.face) ? g.face : activeFace;
    var f = doc.faces[face]; if (!f) return;
    if (face !== activeFace) { setActiveFace(face); if (!flatMode) return; }   // 3D squares up first; flat cells are already in view, act immediately
    // hit-testing can miss layer nodes on squared-up faces (same collapse that breaks panel text),
    // so the tap arrives as "face"/"orbit" even over an element: resolve layers by coordinates first
    var hitNode = layerAtPoint(face, g.x0, g.y0);
    if (hitNode) {
      var hli = +hitNode.dataset.li, hL = f.layers[hli];
      selectLayer(face, hli);
      if (hL && (hL.t === "text" || hL.t === "graffiti")) {
        var hn = mount.querySelector('[data-face="' + face + '"][data-li="' + hli + '"]');
        if (hn) inlineEdit(hn);
      }
      return;
    }
    if (f.panel) {                                            // paneled face -> edit the panel's wording
      var textEl = textAtPoint(face, g.x0, g.y0);             // panel text isn't hit-testable; find by coordinates
      if (textEl) {
        var field = panelFieldAt(face, textEl);
        if (field) { editPanelField(face, field, textEl); return; }
      }
      if (overFace(face, g.x0, g.y0)) { setTool("panels"); toast("Edit this panel's wording in the Panels tool"); }
      return;
    }
    // bare face -> create text where you tapped
    if (!overFace(face, g.x0, g.y0)) return;                  // ignore real empty-space double-taps
    var faceEl = mount.querySelector('.gbx-face[data-pos="' + face + '"]'); if (!faceEl) return;
    var pt = faceLocalXY(faceEl, { clientX: g.x0, clientY: g.y0 });
    var li = addLayerAt("text", pt.x, pt.y);
    var n = mount.querySelector('[data-face="' + face + '"][data-li="' + li + '"]'); if (n) inlineEdit(n, true);
  }
  // find the layer element whose box contains the point (coordinate twin of textAtPoint, for the same reason)
  function layerAtPoint(face, x, y) {
    var nodes = mount.querySelectorAll('.gbx-face[data-pos="' + face + '"] [data-li]');
    var best = null, bestArea = Infinity;
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4) {
        var area = r.width * r.height; if (area < bestArea) { bestArea = area; best = nodes[i]; }  // smallest = most specific
      }
    }
    return best;
  }
  // find the panel <text>/<tspan> whose box contains the point (hit-testing can't reach pointer-events:none SVG)
  function textAtPoint(face, x, y) {
    var panel = mount.querySelector('.gbx-face[data-pos="' + face + '"] .gbx-panel'); if (!panel) return null;
    var nodes = panel.querySelectorAll("text, tspan"), best = null, bestArea = Infinity;
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4) {
        var area = r.width * r.height; if (area < bestArea) { bestArea = area; best = nodes[i]; }  // smallest = most specific line
      }
    }
    return best;
  }
  // map a double-clicked panel <text> to its editable field by matching the rendered text to field values
  function panelFieldAt(face, textEl) {
    var id = doc.faces[face].panel, p = GBX.PANELS[id];
    if (!p || !p.fields || !p.fields.length) return null;
    var pt = doc.faces[face].panelText || {};
    function cur(fld) { return String((pt[fld.key] != null ? pt[fld.key] : fld.value) || "").trim(); }
    var clicked = (textEl.textContent || "").trim(); if (!clicked) return null;
    var cu = clicked.toUpperCase();
    var exact = p.fields.filter(function (fld) { return cur(fld).toUpperCase() === cu; });
    if (exact.length === 1) return exact[0];
    var loose = p.fields.filter(function (fld) { var v = cur(fld).toUpperCase(); return v && (v.indexOf(cu) >= 0 || cu.indexOf(v) >= 0); });
    if (loose.length === 1) return loose[0];
    return null;                                              // static text or ambiguous -> caller routes to Panels tool
  }
  function editPanelField(face, field, textEl) {
    var fc = doc.faces[face], pt = fc.panelText || {};
    var curVal = (pt[field.key] != null ? pt[field.key] : field.value) || "";
    var rect = textEl.getBoundingClientRect();
    var scale0 = (fc.panelScale && fc.panelScale[field.key]) || 1, scale = scale0;
    var wrap = el("div", "panel-edit-wrap");
    wrap.style.left = Math.max(8, rect.left - 38) + "px";
    wrap.style.top = Math.max(8, rect.top - 4) + "px";
    var inp = el("input", "panel-edit"); inp.type = "text"; inp.value = curVal; inp.maxLength = field.max || 60;
    inp.setAttribute("aria-label", field.label || "Panel text");
    inp.style.minWidth = Math.max(rect.width + 18, 90) + "px";
    function applyScale(v) {                                  // live: the text under the editor grows/shrinks
      scale = clamp(Math.round(v * 100) / 100, .4, 2.5);
      fc.panelScale = fc.panelScale || {};
      if (Math.abs(scale - 1) < .01) delete fc.panelScale[field.key]; else fc.panelScale[field.key] = scale;
      if (!Object.keys(fc.panelScale).length) delete fc.panelScale;
      rerender();
      announce("Text size " + Math.round(scale * 100) + " percent");
    }
    function sizeBtn(label, dir, title) {
      var b = el("button", "pe-size"); b.type = "button"; b.textContent = label; b.title = title;
      b.setAttribute("aria-label", title);
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); });   // keep focus (and the blur-commit) on the input
      b.addEventListener("click", function () { applyScale(dir > 0 ? scale * 1.12 : scale / 1.12); });
      return b;
    }
    wrap.append(sizeBtn("A−", -1, "Smaller text (↓)"), inp, sizeBtn("A+", 1, "Larger text (↑)"));
    document.body.appendChild(wrap);
    // keep the floating editor on-screen: clamp to the right edge (same idiom as the context
    // menu below), and on touch pin it near the top so the on-screen keyboard can't cover it.
    var pw = wrap.getBoundingClientRect();
    wrap.style.left = Math.max(8, Math.min(rect.left - 38, innerWidth - pw.width - 8)) + "px";
    try { if (window.matchMedia("(pointer:coarse)").matches) wrap.style.top = "calc(8px + env(safe-area-inset-top,0px))"; } catch (e) {}
    editingText = true; inp.focus(); inp.select();
    var done = false;
    function commit(save, headedTo) {
      if (done) return; done = true; editingText = false;
      if (save) {
        fc.panelText = fc.panelText || {}; fc.panelText[field.key] = inp.value.slice(0, field.max || 60);
        rerender(); record(); renderInspector();              // one record captures wording + size together
      } else if (Math.abs(scale - scale0) > .005) {
        applyScale(scale0);                                   // cancel: put the size back too
      }
      wrap.remove();
      restoreStageFocus(headedTo);
    }
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); commit(true); }
      else if (e.key === "Escape") { e.preventDefault(); commit(false); }
      else if (e.key === "ArrowUp") { e.preventDefault(); applyScale(scale * 1.12); }
      else if (e.key === "ArrowDown") { e.preventDefault(); applyScale(scale / 1.12); }
      e.stopPropagation();
    });
    inp.addEventListener("blur", function (ev) { commit(true, ev && ev.relatedTarget); });
    announce("Editing " + (field.label || "panel text") + ". Type to change the wording; A plus and A minus (or up and down arrows) resize it. Enter to save, Escape to cancel.");
  }
  function faceLocalXY(faceEl, e) {
    var size = faceDragSize(faceEl, mount.querySelector(".gbx-box"));
    var r = faceEl.getBoundingClientRect(); var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return { x: clamp01(.5 + (e.clientX - cx) / size), y: clamp01(.5 + (e.clientY - cy) / size) };
  }

  /* ---------------- context menu ---------------- */
  function closeCtxMenu() {
    var m = $("#ctx-menu"); if (!m) return;
    m.remove();
    document.removeEventListener("pointerdown", ctxAway, true);
    document.removeEventListener("keydown", ctxKeys, true);
  }
  function ctxAway(e) { var m = $("#ctx-menu"); if (m && !m.contains(e.target)) closeCtxMenu(); }
  function ctxKeys(e) {
    var m = $("#ctx-menu"); if (!m) return;
    var items = Array.from(m.querySelectorAll("button"));
    var idx = items.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeCtxMenu(); stage.focus(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); items[(idx + 1) % items.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); items[(idx - 1 + items.length) % items.length].focus(); }
    else if (e.key === "Tab") { e.preventDefault(); items[(idx + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus(); }
  }
  function openCtxMenu(x, y, entries) {
    closeCtxMenu();
    var m = el("div", "ctx-menu"); m.id = "ctx-menu"; m.setAttribute("role", "menu");
    entries.forEach(function (en) {
      if (en === "-") { m.appendChild(el("div", "sep")); return; }
      var b = el("button", en.danger ? "danger" : ""); b.type = "button"; b.setAttribute("role", "menuitem");
      var ic = el("span", "ci"); ic.setAttribute("aria-hidden", "true"); ic.textContent = en.icon || "";
      var lb = el("span"); lb.textContent = en.label;
      b.append(ic, lb);
      if (en.k) { var k = el("span", "k"); k.setAttribute("aria-hidden", "true"); k.textContent = en.k; b.appendChild(k); }
      b.addEventListener("click", function () { closeCtxMenu(); en.fn(); });
      m.appendChild(b);
    });
    document.body.appendChild(m);
    var r = m.getBoundingClientRect();
    m.style.left = Math.max(8, Math.min(x, innerWidth - r.width - 8)) + "px";
    m.style.top = Math.max(8, Math.min(y, innerHeight - r.height - 8)) + "px";
    document.addEventListener("keydown", ctxKeys, true);
    setTimeout(function () {
      document.addEventListener("pointerdown", ctxAway, true);
      var f = m.querySelector("button"); if (f) f.focus();
    }, 0);
  }
  function onCtxMenu(e) {
    if (editingText) return;                                  // typing: leave the native menu alone
    e.preventDefault();
    if (placeType) { clearPlaceMode(); return; }
    var t = e.target;
    if (t.closest && (t.closest(".zoom-ctl") || t.closest(".orbit-toggle") || t.closest(".unfold-toggle") || t.closest(".face-bar") || t.closest(".stage-toolbar") || t.closest(".coach") || t.closest(".coach-veil"))) return;
    var node = t.closest && t.closest("[data-li]");
    var faceEl = t.closest && t.closest(".gbx-face");
    var face = (faceEl && faceEl.dataset.pos) || activeFace;
    if (!node && face === activeFace) node = layerAtPoint(face, e.clientX, e.clientY);   // same fallback as double-tap
    if (node) {
      var li = +node.dataset.li, nf = node.dataset.face || face;
      selectLayer(nf, li);
      var L = selLayer(); if (!L) return;
      var entries = [];
      if (L.t === "text" || L.t === "graffiti") entries.push({ label: "Edit text", icon: "✎", fn: function () { var nn = mount.querySelector('[data-face="' + nf + '"][data-li="' + li + '"]'); if (nn) inlineEdit(nn); } });
      entries.push({ label: "Center horizontally", icon: "⇆", fn: function () { centerSel("x"); } });
      entries.push({ label: "Center vertically", icon: "⇅", fn: function () { centerSel("y"); } });
      entries.push("-");
      entries.push({ label: "Bring forward", icon: "↑", fn: function () { moveSel(1); } });
      entries.push({ label: "Send back", icon: "↓", fn: function () { moveSel(-1); } });
      entries.push("-");
      entries.push({ label: "Duplicate", icon: "⧉", k: "⌘D", fn: dupSel });
      entries.push({ label: "Delete", icon: "✕", k: "⌫", danger: true, fn: delSel });
      openCtxMenu(e.clientX, e.clientY, entries);
      return;
    }
    if (face !== activeFace) setActiveFace(face);
    var f = doc.faces[activeFace], entries2 = [];
    if (overFace(activeFace, e.clientX, e.clientY) && !f.panel) {
      entries2.push({ label: "Add text here", icon: "T", fn: (function (cx, cy) {
        return function () {
          var fe = mount.querySelector('.gbx-face[data-pos="' + activeFace + '"]'); if (!fe) return;
          var pt = faceLocalXY(fe, { clientX: cx, clientY: cy });
          var nli = addLayerAt("text", pt.x, pt.y);
          var nn = mount.querySelector('[data-face="' + activeFace + '"][data-li="' + nli + '"]'); if (nn) inlineEdit(nn, true);
        };
      })(e.clientX, e.clientY) });
    }
    if (f.panel) entries2.push({ label: "Edit panel wording", icon: "▦", fn: function () { setTool("panels"); } });
    if (f.panel) entries2.push({ label: "Break into layers", icon: "✂", fn: explodePanel });
    entries2.push({ label: "Face colour & pattern", icon: "▤", fn: function () { setTool("faces"); } });
    entries2.push({ label: "Add an element…", icon: "✚", fn: function () { setTool("layers"); } });
    openCtxMenu(e.clientX, e.clientY, entries2);
  }

  /* ---------------- click-to-place ---------------- */
  function armPlace(type) {
    placeType = type; selectLayer(null); stage.classList.add("placing");
    var label = (type.indexOf("decal:") === 0) ? ((GBX.STICKERS[type.slice(6)] || {}).name || "sticker") : (LAYER_NAME[type] || type);
    var b = $("#place-banner"); if (b) { b.querySelector(".pb-text").textContent = "Tap the box to place your " + label; b.hidden = false; }
    refreshStageToolbar();
    announce("Placing " + label + ". Tap the box, or press Escape to cancel.");
  }
  function clearPlaceMode() { placeType = null; stage.classList.remove("placing"); var b = $("#place-banner"); if (b) b.hidden = true; }
  function placeArmedAt(faceEl, e) {
    var type = placeType, pt = faceLocalXY(faceEl, e), face = faceEl.dataset.pos;
    if (face !== activeFace) setActiveFace(face);
    clearPlaceMode();
    if (type.indexOf("decal:") === 0) addDecalAt(type.slice(6), pt.x, pt.y); else addLayerAt(type, pt.x, pt.y);
  }
  function addLayerAt(type, x, y) {
    var L = faceLayers(); var o = scaledDefaults(type); o.x = x; o.y = y; L.push(o);
    selectLayer(activeFace, L.length - 1); rerender(); record();
    announce((LAYER_NAME[type] || type) + " placed");
    return L.length - 1;
  }
  function addDecalAt(id, x, y) {
    var s = GBX.STICKERS[id]; if (!s) return;
    var w = +(.34 * ELEMENT_SCALE).toFixed(3), h = +(w / (s.ar || 1)).toFixed(3);
    var L = faceLayers(); L.push({ t: "decal", id: id, x: x, y: y, w: w, h: h, rotate: 0 });
    selectLayer(activeFace, L.length - 1); rerender(); record();
    announce((s.name || "Sticker") + " placed");
  }
  function centerSel(axis) {
    if (!sel) return; var Ls = selLayers(); if (!Ls.length) return;
    if (Ls.length > 1) {                                       // shift the GROUP so its centre hits the middle; spacing kept
      var sum = 0; Ls.forEach(function (Ln) { sum += (axis === "x" ? Ln.x : Ln.y); });
      var dlt = .5 - sum / Ls.length;
      Ls.forEach(function (Ln) { if (axis === "x") Ln.x = clamp01(Ln.x + dlt); else Ln.y = clamp01(Ln.y + dlt); });
    } else { if (axis === "x") Ls[0].x = .5; else Ls[0].y = .5; }
    rerender(); record(); renderInspector();
    announce(axis === "x" ? "Centred horizontally" : "Centred vertically");
  }
  /* ---------------- face bar (labeled face nav with content badges) ---------------- */
  var stripTiles = {};
  function buildFaceStrip() {
    var bar = el("div", "face-bar"); bar.id = "face-strip";
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Faces");
    FACES.forEach(function (pos, i) {
      var b = el("button", "fb-btn"); b.type = "button"; b.dataset.face = pos;
      var nm = el("span", "fb-name"); nm.textContent = cap(pos);
      var pn = el("span", "fb-panel"); pn.textContent = "▦"; pn.hidden = true; pn.setAttribute("aria-hidden", "true");
      var ct = el("span", "fb-count"); ct.hidden = true; ct.setAttribute("aria-hidden", "true");
      b.append(nm, pn, ct);
      b.addEventListener("click", function () { setActiveFace(pos); });
      stripTiles[pos] = { el: b, pn: pn, ct: ct, key: i + 1 };
      bar.appendChild(b);
    });
    stage.appendChild(bar);
  }
  function refreshFaceStrip() {
    FACES.forEach(function (pos) {
      var t = stripTiles[pos]; if (!t) return;
      var f = doc.faces[pos];
      var n = (f.layers || []).length;
      t.ct.hidden = !n; if (n) t.ct.textContent = n;
      var p = f.panel && GBX.PANELS[f.panel];
      t.pn.hidden = !p;
      var on = pos === activeFace;
      t.el.classList.toggle("on", on);
      t.el.setAttribute("aria-pressed", on ? "true" : "false");
      t.el.setAttribute("aria-label", cap(pos) + " face" + (n ? ", " + n + " element" + (n > 1 ? "s" : "") : "") + (p ? ", panel: " + p.name : ""));
      t.el.title = cap(pos) + " face (" + t.key + ")" + (p ? " · " + p.name : "") + (n ? " · " + n + " element" + (n > 1 ? "s" : "") : "");
    });
  }

  function buildOrbitToggle() {
    var b = el("button", "orbit-toggle"); b.id = "orbit-toggle"; b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", "false");
    b.title = "Orbit mode: drag anywhere to turn the box (or hold Space)";
    b.innerHTML = ICON("orbit") + "<span>Orbit</span>";
    b.addEventListener("click", function () { orbit = !orbit; setOrbitVisual(); announce(orbit ? "Orbit mode on. Drag anywhere to turn the box." : "Orbit mode off."); });
    stage.appendChild(b);
  }

  /* ---------------- unfold (flat net) mode ---------------- */
  function setFlat(on) {
    on = !!on;
    if (flatMode === on) return;
    flatMode = on;
    closeOverlays(); clearPlaceMode(); closeCtxMenu();
    rerender(); refreshStageToolbar(); updateCrumb();
    var b = $("#unfold-toggle");
    if (b) {
      b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false");
      var lbl = b.querySelector("span"); if (lbl) lbl.textContent = on ? "Fold" : "Unfold";
    }
    announce(on ? "Unfolded. All six faces are flat; click any face to work on it." : "Folded back to 3D.");
  }
  function buildUnfoldToggle() {
    var b = el("button", "unfold-toggle"); b.id = "unfold-toggle"; b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", "false");
    b.title = "Unfold the box into a flat net to edit every face at once (U)";
    b.innerHTML = ICON("unfold") + "<span>Unfold</span>";
    b.addEventListener("click", function () { setFlat(!flatMode); });
    stage.appendChild(b);
  }
  function buildPlaceBanner() {
    var b = el("div", "place-banner"); b.id = "place-banner"; b.hidden = true; b.setAttribute("role", "status");
    var t = el("span", "pb-text"); var c = el("button", "pb-cancel"); c.type = "button"; c.textContent = "Cancel"; c.setAttribute("aria-label", "Cancel placing");
    c.addEventListener("click", clearPlaceMode);
    b.append(t, c); stage.appendChild(b);
  }

  /* ---------------- keyboard ---------------- */
  function bindKeys() {
    window.addEventListener("keydown", function (e) {
      var a = document.activeElement; var editing = isTextEntry(a);
      var meta = e.metaKey || e.ctrlKey;
      if (meta && (e.key === "z" || e.key === "Z")) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if (meta && (e.key === "y" || e.key === "Y")) { e.preventDefault(); redo(); return; }
      // z-order: ⌘/⌃ + ] forward · [ back — works whenever a layer is selected, regardless of focus
      // (also preventDefault'd to stop the browser's ⌘[ / ⌘] history nav). Reorder beats typing brackets.
      if (meta && sel && (e.code === "BracketRight" || e.key === "]" || e.key === "}")) { e.preventDefault(); if (e.shiftKey) { moveSelEnd(1); announce("Brought to front"); } else { moveSel(1); announce("Brought forward"); } return; }
      if (meta && sel && (e.code === "BracketLeft" || e.key === "[" || e.key === "{")) { e.preventDefault(); if (e.shiftKey) { moveSelEnd(-1); announce("Sent to back"); } else { moveSel(-1); announce("Sent back"); } return; }
      if (editing) return;
      if (e.code === "Space" && (a === stage || a === document.body)) { if (!spaceDown) { spaceDown = true; setOrbitVisual(); } e.preventDefault(); return; }
      if (e.key === "Escape" && placeType) { clearPlaceMode(); announce("Placement cancelled"); return; }
      if (meta && (e.key === "d" || e.key === "D")) { e.preventDefault(); if (sel) dupSel(); return; }
      if (meta && (e.key === "g" || e.key === "G")) { e.preventDefault(); if (e.shiftKey) ungroupSel(); else groupSel(); return; }
      if (meta && e.shiftKey && e.code === "KeyL") { e.preventDefault(); if (sel) toggleLockSel(); return; }   // ⌘⇧L lock/unlock the selection
      if (e.key === "Tab" && (a === stage || a === document.body) && faceLayers().length) {                   // Tab / ⇧Tab cycle the layer selection on this face
        e.preventDefault(); var FLt = faceLayers(), nt = FLt.length, ct = sel ? sel.li : (e.shiftKey ? 0 : -1);
        var nx = e.shiftKey ? (ct - 1 + nt) % nt : (ct + 1) % nt;
        selectLayer(activeFace, nx); if (stage && stage.focus) stage.focus();
        announce("Layer " + (nx + 1) + " of " + nt); return;
      }
      if (meta && e.altKey && e.code === "KeyC") { if (sel) { e.preventDefault(); copyStyle(); } return; }       // format painter (⌥⌘C) — checked before plain copy; ⌥ remaps e.key on macOS so match on code
      if (meta && e.altKey && e.code === "KeyV") { if (sel) { e.preventDefault(); pasteStyle(); } return; }
      if (meta && (e.key === "c" || e.key === "C")) { if (sel) { e.preventDefault(); copySel(); } return; }     // copy selection (else let the browser copy text)
      if (meta && (e.key === "v" || e.key === "V")) { if (clip.length) { e.preventDefault(); pasteClip(); } return; }
      if (meta && (e.key === "a" || e.key === "A")) {
        e.preventDefault();
        var FL = faceLayers(); if (!FL.length) return;
        sel = { face: activeFace, li: FL.length - 1 };          // topmost = anchor
        selX = []; for (var ai = FL.length - 2; ai >= 0; ai--) selX.push(ai);
        markSelection(); renderInspector(); refreshStageToolbar(); updateCrumb();
        announce(FL.length + " elements selected"); return;
      }
      if (!meta && (e.key === "u" || e.key === "U")) { e.preventDefault(); setFlat(!flatMode); return; }
      // box focused, nothing selected: arrows rotate, 1-6 jump to a face
      if (!sel && a === stage) {
        if (/^Arrow/.test(e.key)) {
          if (flatMode) return;                                // flat net: nothing to rotate
          e.preventDefault(); var step = e.shiftKey ? 30 : 12;
          if (e.key === "ArrowLeft") viewRot[0] -= step; if (e.key === "ArrowRight") viewRot[0] += step;
          if (e.key === "ArrowUp") viewRot[1] = clamp(viewRot[1] - step, -90, 90); if (e.key === "ArrowDown") viewRot[1] = clamp(viewRot[1] + step, -90, 90);
          applyView(); return;
        }
        if (e.key >= "1" && e.key <= "6") { e.preventDefault(); var fp = FACES[+e.key - 1]; setActiveFace(fp); announce(cap(fp) + " face"); return; }
      }
      if ((e.key === "Delete" || e.key === "Backspace") && sel) { e.preventDefault(); delSel(); return; }
      if (e.key === "Escape" && sel) { selectLayer(null); focusActiveTool(); return; }
      if (sel && (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_")) {
        e.preventDefault(); var d = ((e.key === "+" || e.key === "=") ? 1 : -1) * (e.shiftKey ? .05 : .02);
        selLayers().forEach(function (Lr) {
          if (Lr.w != null) Lr.w = clamp(Lr.w + d, .05, 1); else if (Lr.size != null) Lr.size = clamp(Lr.size + d, .02, .5);
          if ((Lr.t === "decal" || Lr.t === "art" || Lr.t === "fade") && Lr.h != null) Lr.h = clamp(Lr.h + d, .05, 1);
        });
        rerender(); record(); renderInspector(); return;
      }
      if (sel && /^Arrow/.test(e.key)) {
        e.preventDefault(); var d = e.shiftKey ? .05 : .01;
        selLayers().forEach(function (L) {
          if (e.key === "ArrowLeft") L.x = clamp01(L.x - d); if (e.key === "ArrowRight") L.x = clamp01(L.x + d);
          if (e.key === "ArrowUp") L.y = clamp01(L.y - d); if (e.key === "ArrowDown") L.y = clamp01(L.y + d);
        });
        rerender(); record();
      }
    });
    window.addEventListener("keyup", function (e) { if (e.code === "Space" && spaceDown) { spaceDown = false; setOrbitVisual(); } });
    window.addEventListener("blur", function () { if (spaceDown) { spaceDown = false; setOrbitVisual(); } });
  }

  /* ---------------- status (screen-reader live region) ---------------- */
  function buildStatusRegion() { statusNode = el("div", "sr-only"); statusNode.id = "lab-status"; statusNode.setAttribute("role", "status"); statusNode.setAttribute("aria-live", "polite"); document.body.appendChild(statusNode); }
  function announce(msg) { if (statusNode) { statusNode.textContent = ""; statusNode.textContent = msg; } }

  /* ---------------- toast + modal dialogs ---------------- */
  function toast(msg, err) {
    if (!toastNode) { toastNode = el("div", "toast"); document.body.appendChild(toastNode); }
    toastNode.className = "toast" + (err ? " err" : ""); toastNode.textContent = msg;
    void toastNode.offsetWidth; toastNode.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { toastNode.classList.remove("show"); }, 1900);
    announce(msg);
  }
  function modal(opts) {
    var prev = document.activeElement;
    var back = el("div", "modal-back");
    var m = el("div", "modal"); m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "modal-h");
    var h = el("h3"); h.id = "modal-h"; h.textContent = opts.title || ""; m.appendChild(h);
    if (opts.message) { var p = el("p"); p.textContent = opts.message; m.appendChild(p); }
    var inp = null;
    if (opts.input) { inp = el("input", "txt"); inp.type = "text"; inp.value = opts.value || ""; inp.setAttribute("aria-label", opts.title || "Value"); m.appendChild(inp); }
    var row = el("div", "modal-row");
    var cancel = el("button", "btn"); cancel.type = "button"; cancel.textContent = opts.cancelText || "Cancel";
    var ok = el("button", "btn acc"); ok.type = "button"; ok.textContent = opts.okText || "OK";
    if (opts.danger) { ok.classList.remove("acc"); ok.style.cssText = "background:rgba(255,77,109,.16);border-color:rgba(255,107,139,.45);color:#ffb3c4"; }
    row.append(cancel, ok); m.appendChild(row); back.appendChild(m); document.body.appendChild(back);
    function close() { back.remove(); document.removeEventListener("keydown", onKey, true); if (prev && prev.focus) prev.focus(); }
    function doOk() { var v = inp ? inp.value : true; close(); if (opts.onOk) opts.onOk(v); }
    function doCancel() { close(); if (opts.onCancel) opts.onCancel(); }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); doCancel(); }
      else if (e.key === "Enter" && (inp || document.activeElement === ok)) { e.preventDefault(); doOk(); }
      else if (e.key === "Tab") {
        var f = m.querySelectorAll("button,input"); if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    cancel.addEventListener("click", doCancel); ok.addEventListener("click", doOk);
    back.addEventListener("pointerdown", function (e) { if (e.target === back) doCancel(); });
    document.addEventListener("keydown", onKey, true);
    setTimeout(function () { (inp || ok).focus(); if (inp) inp.select(); }, 0);
  }

  /* ---------------- stage a11y + zoom + coachmark ---------------- */
  function setupStageA11y() {
    stage.tabIndex = 0; stage.setAttribute("role", "application");
    stage.setAttribute("aria-roledescription", "3D box preview");
    stage.setAttribute("aria-label", "Box preview. Use arrow keys to rotate, number keys 1 to 6 to jump to a face.");
    var h1 = el("h1", "sr-only"); h1.textContent = "GIIIFT box lab editor"; document.body.insertBefore(h1, document.body.firstChild);
  }
  function setZoom(z) { zoom = clamp(+(+z).toFixed(2), .4, 2.5); if (mount) mount.style.transform = "scale(" + zoom + ")"; var l = $("#zlvl"); if (l) l.textContent = Math.round(zoom * 100) + "%"; }
  function buildZoom() {
    mount.style.transformOrigin = "center"; mount.style.transition = "transform .15s";
    var c = el("div", "zoom-ctl"); c.setAttribute("role", "group"); c.setAttribute("aria-label", "Zoom");
    var out = el("button"); out.type = "button"; out.textContent = "−"; out.title = "Zoom out"; out.setAttribute("aria-label", "Zoom out"); out.addEventListener("click", function () { setZoom(zoom - .15); });
    var lvl = el("button", "zlvl"); lvl.type = "button"; lvl.id = "zlvl"; lvl.textContent = "100%"; lvl.title = "Reset zoom"; lvl.setAttribute("aria-label", "Reset zoom to 100 percent"); lvl.addEventListener("click", function () { setZoom(1); });
    var inb = el("button"); inb.type = "button"; inb.textContent = "+"; inb.title = "Zoom in"; inb.setAttribute("aria-label", "Zoom in"); inb.addEventListener("click", function () { setZoom(zoom + .15); });
    c.append(out, lvl, inb); stage.appendChild(c);
  }
  function maybeCoach() {
    try { if (localStorage.getItem("giiift-lab-coached")) return; } catch (e) {}
    // A friendly 3-beat coach (tap a face -> type -> spin), shown one beat at a time
    // instead of one wall of tips. Skip / esc / tapping the veil all mark it seen.
    var BEATS = [
      { em: "👆", t: "Tap a face", d: "Tap any side of the box to start decorating that side." },
      { em: "⌨️", t: "Type your words", d: "Double-tap text on the box to rewrite it, or add new text from the left." },
      { em: "🖐️", t: "Spin it around", d: "Drag the empty space to spin the box and see every side." },
    ];
    var i = 0;
    var veil = el("div", "coach-veil");
    var c = el("div", "coach"); c.setAttribute("role", "dialog"); c.setAttribute("aria-modal", "true"); c.setAttribute("aria-labelledby", "coach-title");
    function done() {
      try { localStorage.setItem("giiift-lab-coached", "1"); } catch (e) {}
      document.removeEventListener("keydown", onKey, true);
      veil.remove(); c.remove(); if (stage) stage.focus();
    }
    function step(n) { if (i + n > BEATS.length - 1) { done(); return; } i = Math.max(0, i + n); render(); }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(); }
      else if (e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); step(1); }
    }
    function render() {
      var b = BEATS[i], last = i === BEATS.length - 1;
      var dots = '<div style="display:flex;gap:7px;margin:18px 0 0" aria-hidden="true">' +
        BEATS.map(function (_x, k) { return '<span style="width:8px;height:8px;border-radius:50%;background:' + (k === i ? "#34d399" : "rgba(255,255,255,.22)") + '"></span>'; }).join("") + '</div>';
      c.innerHTML = '<h4>Quick start · ' + (i + 1) + ' of ' + BEATS.length + '</h4>' +
        '<h3 id="coach-title" style="display:flex;align-items:center;gap:14px"><span class="em" aria-hidden="true" style="font-size:34px;flex:0 0 auto">' + b.em + '</span>' + b.t + '</h3>' +
        '<p style="font-size:17px;color:#e7e9ee;line-height:1.55;margin:0">' + b.d + '</p>' + dots;
      var row = el("div"); row.style.cssText = "display:flex;gap:10px;align-items:center;margin-top:24px";
      if (!last) { var skip = el("button", "btn"); skip.type = "button"; skip.textContent = "Skip"; skip.style.flex = "0 0 auto"; skip.addEventListener("click", done); row.appendChild(skip); }
      var next = el("button", "btn acc"); next.type = "button"; next.style.flex = "1"; next.textContent = last ? "Start designing" : "Next";
      next.addEventListener("click", function () { step(1); });
      row.appendChild(next); c.appendChild(row);
      setTimeout(function () { next.focus(); }, 0);
    }
    veil.addEventListener("pointerdown", function (e) { e.stopPropagation(); done(); });
    document.addEventListener("keydown", onKey, true);
    stage.appendChild(veil); stage.appendChild(c);
    render();
  }

  /* ---------------- admin: in-browser panel authoring (?admin) ---------------- */
  function r2(n) { return Math.round(n * 100) / 100; }
  function dtHasFiles(e) { var dt = e.dataTransfer; if (!dt || !dt.types) return false; for (var i = 0; i < dt.types.length; i++) if (dt.types[i] === "Files") return true; return false; }

  // drop/paste a render -> downscaled JPEG data-URI -> full-bleed art layer on the target face
  // decode a file to a canvas at its natural aspect, capped to the import edge limit
  function fileToCanvas(file, cb, cbErr) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      URL.revokeObjectURL(url);
      var max = 768, scale = Math.min(1, max / Math.max(img.width, img.height));
      var cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(img.width * scale)); cv.height = Math.max(1, Math.round(img.height * scale));
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      cb(cv);
    };
    img.onerror = function () { URL.revokeObjectURL(url); if (cbErr) cbErr(); };
    img.src = url;
  }
  function canvasHasAlpha(cv) {                                // sampled scan: any meaningfully transparent pixel
    var d = cv.getContext("2d").getImageData(0, 0, cv.width, cv.height).data;
    for (var i = 3; i < d.length; i += 16) if (d[i] < 250) return true;
    return false;
  }
  // alpha sources keep their transparency (WebP/PNG); opaque ones take the lighter JPEG path
  function encodeSmart(cv, hasAlpha) {
    return hasAlpha
      ? (encodeUnderCap(cv, "image/webp", [0.8, 0.62]) || encodeUnderCap(cv, "image/png", [1]))
      : encodeUnderCap(cv, "image/jpeg", [0.72, 0.55]);
  }
  function fillCanvasToFace(cv, face) {                        // the classic flow: one full-bleed art layer
    var alpha = canvasHasAlpha(cv);
    var uri = encodeSmart(cv, alpha);
    if (!uri) { toast("Image too large even compressed — crop it first", true); return; }
    if (face !== activeFace) setActiveFace(face);
    var an = analyzeCanvas(cv); if (an) ART_AN_CACHE[artKey(uri)] = an;   // pairing suggestions are ready the moment the art lands
    var L = faceLayers(); L.push({ t: "art", src: uri, fit: "cover", zoom: 1, x: .5, y: .5, w: 1, h: 1, radius: 0, rotate: 0 });
    selectLayer(activeFace, L.length - 1); rerender(); record();
    toast("Art imported (" + Math.round(uri.length / 1024) + " KB) on the " + activeFace + " face" + (ADMIN ? " · Panels → Pair text" : ""));
    announce("Image imported onto the " + activeFace + " face");
  }
  function importImageToFace(file, face) {
    if (!file || !/^image\//.test(file.type || "")) { toast("Not an image", true); return; }
    face = face || activeFace;
    fileToCanvas(file, function (cv) { fillCanvasToFace(cv, face); }, function () { toast("Could not read that image", true); });
  }

  /* ---------------- admin: art analysis -> font + colour pairing ----------------
   * No real font identification happens here (that would need an ML classifier and a
   * service); instead the artwork's measurable character — palette, darkness, neon,
   * sepia, pastel, contrast, edge business — scores the vibe tags every font in
   * GBX.FONT_META carries, and the closest matches surface as live previews. */
  var ART_AN_CACHE = {};
  function artKey(src) { return src.length + ":" + src.slice(48, 88); }
  function analyzeCanvas(source) {
    var W = 48, H = 48, d;
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var cx = cv.getContext("2d", { willReadFrequently: true });
    try { cx.drawImage(source, 0, 0, W, H); d = cx.getImageData(0, 0, W, H).data; } catch (e) { return null; }
    var n = W * H, lum = new Float32Array(n), buckets = {};
    var sumS = 0, dark = 0, light = 0, neon = 0, warm = 0, cool = 0, red = 0, sepia = 0, pastel = 0, i;
    for (i = 0; i < n; i++) {
      var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      var l = (mx + mn) / 510;
      var s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
      lum[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      sumS += s;
      if (l < 0.16) dark++;
      if (l > 0.84) light++;
      if (s > 0.62 && l > 0.32 && l < 0.78) neon++;
      if (s > 0.1 && s < 0.52 && l > 0.62 && l < 0.93) pastel++;
      if (mx !== mn) {
        var h6 = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
        var hue = (h6 * 60 + 360) % 360;
        if (hue < 70 || hue > 330) warm++; else if (hue > 150 && hue < 285) cool++;
        if ((hue < 16 || hue > 344) && s > 0.42) red++;
        if (hue >= 20 && hue <= 52 && s > 0.1 && s < 0.55 && l > 0.28 && l < 0.82) sepia++;
      }
      var q = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      buckets[q] = (buckets[q] || 0) + 1;
    }
    var mean = 0; for (i = 0; i < n; i++) mean += lum[i]; mean /= n;
    var va = 0; for (i = 0; i < n; i++) { var dv = lum[i] - mean; va += dv * dv; }
    var eSum = 0, x, y;
    for (y = 0; y < H - 1; y++) for (x = 0; x < W - 1; x++) { var p = y * W + x; eSum += Math.abs(lum[p] - lum[p + 1]) + Math.abs(lum[p] - lum[p + W]); }
    var sh = {
      dark: dark / n, light: light / n, neon: neon / n, warm: warm / n, cool: cool / n, red: red / n,
      sepia: sepia / n, pastel: pastel / n, sat: sumS / n,
      edge: clamp(eSum / ((W - 1) * (H - 1) * 2) * 5, 0, 1), contrast: clamp(Math.sqrt(va / n) * 3.2, 0, 1),
    };
    // dominant palette (4-bit buckets, near-duplicates merged)
    var order = Object.keys(buckets).sort(function (a, b2) { return buckets[b2] - buckets[a]; });
    var pal = [];
    for (i = 0; i < order.length && pal.length < 6; i++) {
      var q2 = +order[i], rr = ((q2 >> 8) & 15) * 17, gg = ((q2 >> 4) & 15) * 17, bb = (q2 & 15) * 17;
      if (!pal.some(function (c) { return Math.abs(c[0] - rr) + Math.abs(c[1] - gg) + Math.abs(c[2] - bb) < 84; })) pal.push([rr, gg, bb]);
    }
    var hex = function (c) { return "#" + ((1 << 24) + (c[0] << 16) + (c[1] << 8) + c[2]).toString(16).slice(1); };
    var lumOf = function (c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; };
    var satOf = function (c) { var a = Math.max(c[0], c[1], c[2]), z = Math.min(c[0], c[1], c[2]); return a === z ? 0 : (a - z) / (255 - Math.abs(a + z - 255)); };
    // text colours: palette entries that stand off the image's mean luminance, punchiest first
    var textCols = pal.slice().sort(function (a, b2) {
      return (Math.abs(lumOf(b2) - mean) + satOf(b2) * 0.6) - (Math.abs(lumOf(a) - mean) + satOf(a) * 0.6);
    }).filter(function (c) { return Math.abs(lumOf(c) - mean) > 0.22; }).map(hex);
    // near-black (or blown-white) art: the contrast filter can empty the list, leaving every
    // suggestion the same fallback white — rank the art's saturated entries back in as alternates
    if (textCols.length < 3) {
      pal.slice().sort(function (a, b2) { return satOf(b2) - satOf(a); }).forEach(function (c) {
        var h2 = hex(c);
        if (satOf(c) > 0.25 && textCols.length < 4 && textCols.indexOf(h2) < 0) textCols.push(h2);
      });
    }
    textCols.push(mean > 0.5 ? "#16182a" : "#ffffff");
    // vibe scores
    var v = {};
    v.horror = sh.dark * 1.6 + sh.red * 1.5 + sh.contrast * 0.4;
    v.spooky = sh.dark * 1.4 + sh.red * 1.0 + sh.cool * 0.3;
    v.dark = sh.dark * 1.8 + (1 - sh.sat) * 0.3;
    v.blackletter = sh.dark * 1.1 + sh.sepia * 0.6 + sh.contrast * 0.3;
    v.fantasy = sh.cool * 0.6 + sh.dark * 0.5 + sh.sepia * 0.4;
    v.epic = sh.dark * 0.7 + sh.contrast * 0.7;
    v.neon = sh.neon * 2 + sh.dark * 0.7;
    v.scifi = sh.neon * 1.2 + sh.cool * 1.1 + sh.dark * 0.5;
    v.tech = sh.cool * 0.8 + sh.neon * 0.5 + sh.contrast * 0.3;
    v.terminal = sh.dark * 0.9 + sh.cool * 0.5;
    v.pixel = sh.edge * 1.2 + sh.neon * 0.6;
    v.game = sh.edge * 0.7 + sh.sat * 0.8;
    v.retro = sh.sepia * 0.7 + sh.warm * 0.6 + sh.pastel * 0.3;
    v.vintage = sh.sepia * 1.6 + (1 - sh.sat) * 0.4;
    v.paper = sh.sepia * 1.1 + sh.light * 0.6 + (1 - sh.contrast) * 0.3;
    v.western = sh.sepia * 1.5 + sh.warm * 0.8;
    v.elegant = sh.light * 0.8 + (1 - sh.sat) * 0.6 + (1 - sh.edge) * 0.5;
    v.luxury = sh.dark * 0.7 + sh.warm * 0.5 + sh.contrast * 0.5;
    v.classic = (1 - sh.sat) * 0.6 + sh.sepia * 0.4 + (1 - sh.edge) * 0.4;
    v.romantic = sh.pastel * 1.3 + sh.warm * 0.5 + sh.light * 0.4;
    v.comic = sh.sat * 1.2 + sh.edge * 0.6 + sh.warm * 0.4;
    v.fun = sh.sat * 1.0 + sh.light * 0.4 + sh.warm * 0.3;
    v.cute = sh.pastel * 1.5 + sh.light * 0.4;
    v.round = sh.pastel * 0.8 + sh.sat * 0.4;
    v.kids = sh.sat * 0.9 + sh.light * 0.5;
    v.party = sh.neon * 0.9 + sh.sat * 0.8;
    v.summer = sh.warm * 0.8 + sh.sat * 0.6 + sh.light * 0.4;
    v.street = sh.edge * 0.9 + sh.contrast * 0.6 + sh.dark * 0.4;
    v.urban = sh.edge * 0.8 + sh.dark * 0.5 + sh.cool * 0.3;
    v.grunge = sh.edge * 1.0 + sh.dark * 0.6;
    v.marker = sh.sat * 0.6 + sh.edge * 0.4;
    v.hand = sh.pastel * 0.6 + sh.sepia * 0.5 + (1 - sh.edge) * 0.2;
    v.script = sh.pastel * 0.7 + sh.light * 0.4 + (1 - sh.edge) * 0.3;
    v.bold = sh.contrast * 1.0 + sh.sat * 0.5;
    v.poster = sh.contrast * 0.8 + sh.sat * 0.6;
    v.modern = sh.cool * 0.5 + (1 - sh.sepia) * 0.3 + (1 - sh.edge) * 0.3;
    v.clean = (1 - sh.edge) * 0.7 + (1 - sh.sat) * 0.4 + sh.light * 0.3;
    v.sport = sh.sat * 0.7 + sh.contrast * 0.5;
    v.military = sh.dark * 0.5 + (1 - sh.sat) * 0.4 + sh.edge * 0.3;
    v.stencil = sh.dark * 0.5 + sh.contrast * 0.5;
    v.deco = sh.dark * 0.5 + sh.warm * 0.6 + sh.contrast * 0.4;
    // rank the library: mean tag score (sqrt-normalized), max two picks per category for spread
    var scored = FONTS.map(function (k) {
      var m = fontMeta(k), s2 = 0;
      (m.vibe || []).forEach(function (t) { s2 += v[t] || 0; });
      return { k: k, score: m.vibe && m.vibe.length ? s2 / Math.sqrt(m.vibe.length) : 0, cat: m.cat };
    }).sort(function (a, b2) { return b2.score - a.score; });
    var picks = [], perCat = {};
    for (i = 0; i < scored.length && picks.length < 6; i++) {
      if ((perCat[scored[i].cat] || 0) >= 2) continue;
      perCat[scored[i].cat] = (perCat[scored[i].cat] || 0) + 1;
      picks.push(scored[i].k);
    }
    var vibeLine = Object.keys(v).sort(function (a, b2) { return v[b2] - v[a]; }).slice(0, 3).join(" · ");
    return { palette: pal.map(hex), textColors: textCols.slice(0, 5), fonts: picks, vibeLine: vibeLine };
  }
  function artAnalysisFor(src, cb) {
    var key = artKey(src);
    if (ART_AN_CACHE[key]) {
      // microtask, not sync: the caller's holder isn't attached to the inspector yet
      var hit = ART_AN_CACHE[key];
      Promise.resolve().then(function () { cb(hit); });
      return;
    }
    var img = new Image();
    img.onload = function () { var a = analyzeCanvas(img); if (a) ART_AN_CACHE[key] = a; cb(a); };
    img.onerror = function () { cb(null); };
    img.src = src;
  }
  function applyPairing(fontKey, color) {
    var m = fontMeta(fontKey), L = sel && selLayer();
    if (L && (L.t === "text" || L.t === "graffiti")) {
      L.font = fontKey; if (color) L.color = color;
      rerender(); record(); renderInspector();
      toast(m.name + " + " + color + " applied");
    } else {
      var Ls = faceLayers();
      Ls.push(Object.assign({}, LAYER_DEFAULTS.text, { value: "Your text", font: fontKey, color: color || "#ffffff", y: .8, size: .12 }));
      rerender(); record();
      selectLayer(activeFace, Ls.length - 1);
      toast(m.name + " line added — double-click it to type");
    }
  }
  function pairingGroup() {
    var arts = (doc.faces[activeFace].layers || []).filter(function (L) { return L.t === "art" && L.src; });
    if (!arts.length) return null;
    var src = arts[arts.length - 1].src;   // topmost art wins
    var selL = sel && selLayer();
    var forSelected = selL && (selL.t === "text" || selL.t === "graffiti");
    var g = group("Pair text with the art", forSelected
      ? "Fonts and colours scored against this face's artwork — tap one to restyle the selected layer."
      : "Fonts and colours scored against this face's artwork — tap one to drop in a styled line.");
    var holder = el("div", "pair-grid"); g.appendChild(holder);
    artAnalysisFor(src, function (an) {
      if (!holder.isConnected) return;
      if (!an) { var err = el("div", "grp-note"); err.textContent = "Could not analyze this image."; holder.appendChild(err); return; }
      var vl = el("div", "pair-vibe"); vl.textContent = "reads as: " + an.vibeLine; holder.appendChild(vl);
      var sampleText = (forSelected && selL.value) || "Your text";
      an.fonts.forEach(function (k, idx) {
        var m = fontMeta(k), col = an.textColors[idx % an.textColors.length];
        var card = el("button", "pair-card"); card.type = "button"; card.title = m.name + " + " + col;
        card.innerHTML = '<span class="pc-sample" style="font-family:' + GBX.FONTS[k].replace(/"/g, "&quot;") + ';color:' + col + '">' + esc(sampleText) + '</span><span class="pc-meta"><span class="pc-nm">' + esc(m.name) + '</span><span class="pc-dot" style="background:' + col + '"></span></span>';
        card.addEventListener("click", function () { applyPairing(k, col); });
        holder.appendChild(card);
      });
      var sh2 = el("div", "sw-h"); sh2.textContent = "From the art"; holder.appendChild(sh2);
      var row = el("div", "swatches");
      an.textColors.concat(an.palette).filter(function (c, i2, arr) { return arr.indexOf(c) === i2; }).slice(0, 8).forEach(function (c) {
        var ch = el("button", "ch"); ch.type = "button"; ch.style.background = c; ch.title = c;
        ch.setAttribute("aria-label", "Use art colour " + c);
        ch.addEventListener("click", function () {
          var L2 = sel && selLayer();
          if (L2 && L2.color != null) { L2.color = c; rerender(); record(); renderInspector(); toast(c + " applied"); }
          else toast("Select a text layer first — double-click text on the box", true);
        });
        row.appendChild(ch);
      });
      holder.appendChild(row);
    });
    return g;
  }

  // mirrors box-engine's FOILS (CSS gradients there, SVG stops here) — keep the stop lists in lockstep
  var FOIL_STOPS = {
    gold:     [["0", "#8a6a1f"], [".24", "#f6e27a"], [".38", "#fffbe6"], [".55", "#d4a017"], [".72", "#f9df7b"], ["1", "#7c5e16"]],
    silver:   [["0", "#5f6468"], [".24", "#d9dde2"], [".40", "#ffffff"], [".58", "#a6abb1"], [".78", "#e8ebee"], ["1", "#62676c"]],
    rosegold: [["0", "#8a5240"], [".25", "#eebfa6"], [".42", "#ffe9dd"], [".60", "#d18a70"], [".78", "#f3c6ae"], ["1", "#8a5240"]],
    holo:     [["0", "#ff9ad5"], [".18", "#ffd36e"], [".36", "#9dff8a"], [".54", "#7adfff"], [".72", "#a08bff"], [".90", "#ff8bd1"], ["1", "#ffd36e"]],
  };
  // mirrors box-engine's shapeSvgPath (not exported): polygon/path sub-shapes in a 0..100 box
  function shapePathFor(kind, attrs) {
    switch (kind) {
      case "triangle": return '<polygon points="50,6 95,94 5,94"' + attrs + '/>';
      case "diamond": return '<polygon points="50,4 96,50 50,96 4,50"' + attrs + '/>';
      case "star": return '<polygon points="50,3 61.8,37.6 98.2,37.6 68.8,59.2 80.4,94 50,72.4 19.6,94 31.2,59.2 1.8,37.6 38.2,37.6"' + attrs + '/>';
      case "heart": return '<path d="M50,90 C16,64 6,42 18,27 C28,15 45,16 50,30 C55,16 72,15 82,27 C94,42 84,64 50,90 Z"' + attrs + '/>';
      case "hexagon": return '<polygon points="50,2 92,26 92,74 50,98 8,74 8,26"' + attrs + '/>';
      case "blob": return '<path d="M55,7 C75,9 95,25 93,47 C91,68 72,96 49,94 C27,92 6,74 8,50 C10,27 33,5 55,7 Z"' + attrs + '/>';
      case "arrow": return '<polygon points="0,32 58,32 58,12 100,50 58,88 58,68 0,68"' + attrs + '/>';
      case "bubble": return '<path d="M14,8 H86 Q96,8 96,18 V60 Q96,70 86,70 H40 L24,92 L29,70 H14 Q4,70 4,60 V18 Q4,8 14,8 Z"' + attrs + '/>';
      case "burst": return '<polygon points="50,3 59.3,15.2 73.5,9.3 75.5,24.5 90.7,26.5 84.8,40.7 97,50 84.8,59.3 90.7,73.5 75.5,75.5 73.5,90.7 59.3,84.8 50,97 40.7,84.8 26.5,90.7 24.5,75.5 9.3,73.5 15.2,59.3 3,50 15.2,40.7 9.3,26.5 24.5,24.5 26.5,9.3 40.7,15.2"' + attrs + '/>';
      case "ribbon": return '<polygon points="0,25 100,25 88,50 100,75 0,75 12,50"' + attrs + '/>';
      default: return '<rect x="1" y="1" width="98" height="98"' + attrs + '/>';
    }
  }
  // rotate + flip-about-centre transform list, shared by every exported layer kind
  function exportTf(L) {
    var tf = [];
    if (L.rotate) tf.push('rotate(' + r2(L.rotate) + ' ' + r2(L.x * 100) + ' ' + r2(L.y * 100) + ')');
    if (L.flipX || L.flipY) tf.push('translate(' + r2(L.x * 100) + ' ' + r2(L.y * 100) + ') scale(' + (L.flipX ? -1 : 1) + ' ' + (L.flipY ? -1 : 1) + ') translate(' + r2(-L.x * 100) + ' ' + r2(-L.y * 100) + ')');
    return tf;
  }
  // duotone -> a grayscale + per-channel table-transfer SVG filter (smooth ramp a..b); returns the <filter> def string
  function duoFilterDef(id, duo) {
    var ch = function (hexv) { var n = parseInt(String(hexv).slice(1), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
    var a = ch(duo.a), b = ch(duo.b);
    return '<filter id="' + id + '" color-interpolation-filters="sRGB">'
      + '<feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 1 0"/>'
      + '<feComponentTransfer><feFuncR type="table" tableValues="' + r2(a[0]) + ' ' + r2(b[0]) + '"/><feFuncG type="table" tableValues="' + r2(a[1]) + ' ' + r2(b[1]) + '"/><feFuncB type="table" tableValues="' + r2(a[2]) + ' ' + r2(b[2]) + '"/></feComponentTransfer></filter>';
  }
  // doc.faces[face] -> a panel { name, group, fields, svg } (viewBox 0 0 100 100, preserveAspectRatio none)
  // opts.face picks the face (default active); opts.literal bakes wording in verbatim instead of {{field}} tokens (template motifs)
  function exportFaceAsPanel(id, name, group, opts) {
    opts = opts || {};
    var faceKey = opts.face || activeFace;
    id = String(id || ("custom-" + faceKey)).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || ("custom-" + faceKey);
    name = (name || id.replace(/-/g, " ")).trim();
    group = (group === "front") ? "front" : "side";
    var f = doc.faces[faceKey], pal = doc.palette || {}, fil = f.fill || {};
    var c1 = fil.c1 || pal.c1 || "#7c3aed", c2 = fil.c2 || pal.c2 || "#ec4899", bgId = id + "Bg";
    var svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">'
      + '<defs><linearGradient id="' + bgId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs>'
      + '<rect width="100" height="100" fill="url(#' + bgId + ')"/>';
    if (f.panel && GBX.PANELS[f.panel]) svg += GBX.panelSVG(f.panel, f.panelText, f.panelScale).replace('<svg viewBox="0 0 100 100" preserveAspectRatio="none">', '<svg x="0" y="0" width="100" height="100" viewBox="0 0 100 100" preserveAspectRatio="none">');   // panel-wearing face: the worn panel is the base layer (ids already namespaced per panel)
    var fields = [], msgUsed = false, lineN = 0, skipped = 0, usedFonts = {}, extraDefs = "", fadeN = 0, gradN = 0;
    var idSafe = id.replace(/[^a-z0-9]/g, "");
    (f.layers || []).forEach(function (L) {
      var _bStart = svg.length;   // mark, so the per-layer blend wrap below can enclose whatever this layer appends
      if (L.t === "art" && L.src && L.crop) {                  // manual reframe: clip the crop window to the layer box
        var cw100 = L.w * 100, ch100 = L.h * 100, cx0 = L.x * 100 - cw100 / 2, cy0 = L.y * 100 - ch100 / 2;
        var fullW = cw100 / L.crop.w, fullH = ch100 / L.crop.h, imgX = cx0 - L.crop.x * fullW, imgY = cy0 - L.crop.y * fullH;
        var cfb = [];
        if (L.brightness != null && L.brightness !== 1) cfb.push("brightness(" + L.brightness + ")");
        if (L.contrast != null && L.contrast !== 1) cfb.push("contrast(" + L.contrast + ")");
        if (L.saturate != null && L.saturate !== 1) cfb.push("saturate(" + L.saturate + ")");
        if (L.blur) cfb.push("blur(" + r2(L.blur * 100) + "px)");
        if (L.sepia) cfb.push("sepia(" + L.sepia + ")");
        var ccid = idSafe + "Crop" + (gradN++), crr = L.radius ? Math.min(cw100, ch100) * L.radius : 0;
        extraDefs += '<clipPath id="' + ccid + '"><rect x="' + r2(cx0) + '" y="' + r2(cy0) + '" width="' + r2(cw100) + '" height="' + r2(ch100) + '" rx="' + r2(crr) + '"/></clipPath>';
        var cDuo = "";
        if (L.duotone) { var cdid = idSafe + "Duo" + (gradN++); extraDefs += duoFilterDef(cdid, L.duotone); cDuo = ' filter="url(#' + cdid + ')"'; }   // duotone wins; drop the CSS colour filters (it grayscales internally)
        var cimg = '<image href="' + L.src + '" x="' + r2(imgX) + '" y="' + r2(imgY) + '" width="' + r2(fullW) + '" height="' + r2(fullH) + '" preserveAspectRatio="none" clip-path="url(#' + ccid + ')"' + (L.opacity != null && L.opacity < 1 ? ' opacity="' + r2(L.opacity) + '"' : '') + cDuo + (!L.duotone && cfb.length ? ' style="filter:' + cfb.join(" ") + '"' : '') + '/>';
        var ctf = exportTf(L);
        svg += ctf.length ? '<g transform="' + ctf.join(' ') + '">' + cimg + '</g>' : cimg;
      } else if (L.t === "art" && L.src) {
        var z = L.zoom || 1, iw = L.w * 100 * z, ih = L.h * 100 * z;
        var x = L.x * 100 - iw / 2, y = L.y * 100 - ih / 2, par = (L.fit === "contain") ? "xMidYMid meet" : "xMidYMid slice";
        var afb = [];
        if (L.brightness != null && L.brightness !== 1) afb.push("brightness(" + L.brightness + ")");
        if (L.contrast != null && L.contrast !== 1) afb.push("contrast(" + L.contrast + ")");
        if (L.saturate != null && L.saturate !== 1) afb.push("saturate(" + L.saturate + ")");
        if (L.blur) afb.push("blur(" + r2(L.blur * 100) + "px)");
        if (L.sepia) afb.push("sepia(" + L.sepia + ")");
        if (L.outlineW) {                                      // die-cut outline, in viewBox px (×100), mirroring the live 8-shadow dilation
          var oc2 = L.outlineColor || "#ffffff", ow2 = L.outlineW * 100, od2 = ow2 * 0.7071;
          [[ow2, 0], [-ow2, 0], [0, ow2], [0, -ow2], [od2, od2], [-od2, od2], [od2, -od2], [-od2, -od2]].forEach(function (p2) {
            afb.push("drop-shadow(" + r2(p2[0]) + "px " + r2(p2[1]) + "px 0 " + oc2 + ")");
          });
        }
        if (L.softShadow) afb.push("drop-shadow(0 " + r2(1.8 * L.softShadow) + "px " + r2(4.5 * L.softShadow) + "px rgba(0,0,0," + (0.3 + 0.4 * L.softShadow).toFixed(2) + "))");
        var aDuo = "";
        if (L.duotone) { var adid = idSafe + "Duo" + (gradN++); extraDefs += duoFilterDef(adid, L.duotone); aDuo = ' filter="url(#' + adid + ')"'; }   // duotone wins over the CSS colour filters (it grayscales internally)
        var im = '<image href="' + L.src + '" x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(iw) + '" height="' + r2(ih) + '" preserveAspectRatio="' + par + '"' + (L.opacity != null && L.opacity < 1 ? ' opacity="' + r2(L.opacity) + '"' : '') + aDuo + (!L.duotone && afb.length ? ' style="filter:' + afb.join(" ") + '"' : '') + '/>';
        var tf = exportTf(L);
        svg += tf.length ? '<g transform="' + tf.join(' ') + '">' + im + '</g>' : im;
      } else if (L.t === "text" || L.t === "graffiti") {
        var key, label;
        if (!msgUsed) { key = "message"; label = "Message"; msgUsed = true; } else { lineN++; key = "line" + lineN; label = "Line " + lineN; }
        var val = String(L.value == null ? "" : L.value);
        fields.push({ key: key, label: label, value: val, max: Math.max(4, Math.ceil(val.length * 1.6)) });
        if (L.font && GBX.FONTS[L.font]) usedFonts[L.font] = 1;
        var ff = (GBX.FONTS[L.font] || GBX.FONTS.display).replace(/"/g, "'"), size = r2((L.size || .1) * 100);
        var anchor = (L.align === "left") ? "start" : (L.align === "right") ? "end" : "middle";
        var curved = L.curve && Math.abs(L.curve) > 0.5;
        if (curved) anchor = "middle";                         // the live render centres curved text too
        var tx = L.x * 100 + (anchor === "start" ? -(L.w || .7) * 50 : anchor === "end" ? (L.w || .7) * 50 : 0);
        var ty = L.y * 100 + (L.size || .1) * 35;
        var content = opts.literal ? esc(val) : "{{" + key + "}}";
        // fill: solid, or a namespaced gradient (the live render also skips gradients on curved text)
        var fillAttr = L.color || "#ffffff";
        if (!curved && (L.fillKind === "linear" || L.fillKind === "radial")) {
          var tgid = idSafe + "Txt" + (gradN++);
          var tstops = '<stop offset="0" stop-color="' + (L.color || "#ffffff") + '"/><stop offset="1" stop-color="' + (L.fill2 || L.color || "#ffffff") + '"/>';
          extraDefs += L.fillKind === "radial"
            ? '<radialGradient id="' + tgid + '">' + tstops + '</radialGradient>'
            : '<linearGradient id="' + tgid + '" gradientTransform="rotate(' + r2(L.fillAngle != null ? L.fillAngle : 135) + ' .5 .5)">' + tstops + '</linearGradient>';
          fillAttr = "url(#" + tgid + ")";
        }
        if (!curved && L.fillKind === "halftone") {            // halftone-dot fill -> userSpaceOnUse pattern of dots in `color` (mirrors the live background-clip dots)
          var htid = idSafe + "Ht" + (gradN++), hd = Math.max(1.2, r2(size * 0.16));
          extraDefs += '<pattern id="' + htid + '" width="' + hd + '" height="' + hd + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="' + r2(hd / 2) + '" cy="' + r2(hd / 2) + '" r="' + r2(hd * 0.3) + '" fill="' + (L.color || "#111111") + '"/></pattern>';
          fillAttr = "url(#" + htid + ")";
        }
        if (!curved && L.finish && L.finish !== "none" && FOIL_STOPS[L.finish]) {   // metallic foil -> namespaced multi-stop gradient (wins over colour/gradient, like the live render)
          var fgid = idSafe + "Foil" + (gradN++);
          extraDefs += '<linearGradient id="' + fgid + '" gradientTransform="rotate(' + (L.finish === "holo" ? 115 : 105) + ' .5 .5)">'
            + FOIL_STOPS[L.finish].map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join("") + '</linearGradient>';
          fillAttr = "url(#" + fgid + ")";
        }
        if (!curved && L.fillImage) {                          // photo/pattern clipped into the glyphs -> objectBoundingBox pattern (wins, like the live render)
          var pgid = idSafe + "TxtImg" + (gradN++);
          extraDefs += '<pattern id="' + pgid + '" patternContentUnits="objectBoundingBox" width="1" height="1"><image href="' + L.fillImage + '" width="1" height="1" preserveAspectRatio="xMidYMid slice"/></pattern>';
          fillAttr = "url(#" + pgid + ")";
        }
        // sticker style keeps its own outer-edge colour; plain keeps the legacy dark edge.
        // (sticker's inner halo would need a duplicate <text> per token, which breaks per-field A+/A− scaling — single-stroke approximation.)
        var strokeAttr = L.style === "sticker"
          ? ' stroke="' + (L.outline2 || "#111111") + '" stroke-width="' + r2(size * 0.14) + '" paint-order="stroke"'
          : ' stroke="#16182a" stroke-width="' + r2(size * 0.06) + '" paint-order="stroke"';
        // effects ride a CSS style attribute: panels render as inline SVG in HTML, where filter applies to <text> (text-shadow does not)
        var styleBits = [];
        if (L.letterSpacing) styleBits.push("letter-spacing:" + L.letterSpacing + "em");
        if (L.effect === "shadow") styleBits.push("filter:drop-shadow(" + r2(size * 0.045) + "px " + r2(size * 0.07) + "px 0 rgba(0,0,0,0.55))");
        else if (L.effect === "lift") styleBits.push("filter:drop-shadow(0 " + r2(size * 0.085) + "px " + r2(size * 0.16) + "px rgba(0,0,0,0.55))");
        else if (L.effect === "neon") {
          var nc = L.effectColor || "#34f5c5";
          styleBits.push("filter:drop-shadow(0 0 " + r2(size * 0.08) + "px " + nc + ") drop-shadow(0 0 " + r2(size * 0.22) + "px " + nc + ") drop-shadow(0 0 " + r2(size * 0.5) + "px " + nc + ")");
        }
        else if (L.effect === "chromatic") styleBits.push("filter:drop-shadow(-" + r2(size * 0.045) + "px 0 #00e5ff) drop-shadow(" + r2(size * 0.045) + "px 0 #ff00ff)");   // RGB-split: offset cyan/magenta silhouettes (text-shadow doesn't apply to SVG <text>)
        var styleAttr = styleBits.length ? ' style="' + styleBits.join(";") + '"' : "";
        // highlight: an estimated marker plate behind the text (sized from the default copy; token edits won't retrack it)
        var pre = "";
        if (L.effect === "highlight" && !curved) {
          var hw2 = Math.max(val.length, 2) * (L.size || .1) * 100 * 0.6 + size * 0.5, hh2 = size * 1.3;
          var hx2 = anchor === "start" ? tx - size * 0.25 : anchor === "end" ? tx - hw2 + size * 0.25 : tx - hw2 / 2;
          pre = '<rect x="' + r2(hx2) + '" y="' + r2(ty - size * 0.95) + '" width="' + r2(hw2) + '" height="' + r2(hh2) + '" rx="' + r2(size * 0.12) + '" fill="' + (L.effectColor || "#ffe066") + '"/>';
        }
        var t;
        if (curved) {
          // a true arc via textPath (the live render tilts per glyph; the arc is the cleaner SVG analogue, and edits re-centre via startOffset)
          var cn2 = Math.max(val.replace(/\n/g, " ").length, 2);
          var Rc2 = Math.min(24, Math.max(1.4, (cn2 * 0.62) / (Math.abs(L.curve) * Math.PI / 180)));
          var Rr = Rc2 * (L.size || .1) * 100;
          var thm = Math.abs(L.curve) / 2 * Math.PI / 180;
          var up = L.curve > 0, cyc = up ? ty + Rr : ty - Rr;
          var pxa = tx - Rr * Math.sin(thm), pxb = tx + Rr * Math.sin(thm);
          var pya = up ? cyc - Rr * Math.cos(thm) : cyc + Rr * Math.cos(thm);
          var aid = idSafe + "Arc" + (gradN++);
          extraDefs += '<path id="' + aid + '" d="M ' + r2(pxa) + ' ' + r2(pya) + ' A ' + r2(Rr) + ' ' + r2(Rr) + ' 0 0 ' + (up ? 1 : 0) + ' ' + r2(pxb) + ' ' + r2(pya) + '" fill="none"/>';
          t = '<text font-family="' + ff + '" font-size="' + size + '" font-weight="' + (L.weight || 600) + '" fill="' + fillAttr + '"' + (L.italic ? ' font-style="italic"' : '') + strokeAttr + styleAttr + '><textPath href="#' + aid + '" startOffset="50%" text-anchor="middle">' + content + '</textPath></text>';
        } else {
          t = '<text x="' + r2(tx) + '" y="' + r2(ty) + '" font-family="' + ff + '" font-size="' + size + '" font-weight="' + (L.weight || 600) + '" fill="' + fillAttr + '" text-anchor="' + anchor + '"' + (L.italic ? ' font-style="italic"' : '') + strokeAttr + styleAttr + '>' + content + '</text>';
        }
        var tOut = pre + t;
        svg += L.rotate ? '<g transform="rotate(' + r2(L.rotate) + ' ' + r2(L.x * 100) + ' ' + r2(L.y * 100) + ')">' + tOut + '</g>' : tOut;
      } else if (L.t === "fade") {
        // gradient scrim -> namespaced SVG gradient + rect (CSS angle: 0deg = colour at the bottom, fading up)
        var gid = idSafe + "Fade" + (fadeN++);
        var fop = L.opacity != null ? L.opacity : 1;
        if (L.kind === "radial") {
          extraDefs += '<radialGradient id="' + gid + '"><stop offset="0" stop-color="' + (L.color || "#000000") + '" stop-opacity="0"/><stop offset="1" stop-color="' + (L.color || "#000000") + '" stop-opacity="' + fop + '"/></radialGradient>';
        } else {
          var fa = (L.angle || 0) * Math.PI / 180, fsx = Math.sin(fa) / 2, fsy = Math.cos(fa) / 2;
          extraDefs += '<linearGradient id="' + gid + '" x1="' + r2(0.5 - fsx) + '" y1="' + r2(0.5 + fsy) + '" x2="' + r2(0.5 + fsx) + '" y2="' + r2(0.5 - fsy) + '"><stop offset="0" stop-color="' + (L.color || "#000000") + '" stop-opacity="' + fop + '"/><stop offset="1" stop-color="' + (L.color || "#000000") + '" stop-opacity="0"/></linearGradient>';
        }
        var frw = (L.w || 1) * 100, frh = (L.h || 0.6) * 100, frx = L.x * 100 - frw / 2, fry = L.y * 100 - frh / 2;
        var frect = '<rect x="' + r2(frx) + '" y="' + r2(fry) + '" width="' + r2(frw) + '" height="' + r2(frh) + '" fill="url(#' + gid + ')"/>';
        svg += L.rotate ? '<g transform="rotate(' + r2(L.rotate) + ' ' + r2(L.x * 100) + ' ' + r2(L.y * 100) + ')">' + frect + '</g>' : frect;
      } else if (L.t === "shape") {
        var sw2 = (L.w || .5) * 100, sh3 = (L.h || .2) * 100;
        var sx2 = L.x * 100 - sw2 / 2, sy2 = L.y * 100 - sh3 / 2;
        var sFill = L.fill === "none" ? "none" : (L.fill || pal.accent || "#fde68a");
        if (sFill !== "none" && (L.fillKind === "linear" || L.fillKind === "radial")) {
          var sgid = idSafe + "Shp" + (gradN++);
          var send = L.fillFade ? '<stop offset="1" stop-color="' + sFill + '" stop-opacity="0"/>' : '<stop offset="1" stop-color="' + (L.fill2 || sFill) + '"/>';
          extraDefs += L.fillKind === "radial"
            ? '<radialGradient id="' + sgid + '"><stop offset="0" stop-color="' + sFill + '"/>' + send + '</radialGradient>'
            : '<linearGradient id="' + sgid + '" gradientTransform="rotate(' + r2(L.fillAngle != null ? L.fillAngle : 135) + ' .5 .5)"><stop offset="0" stop-color="' + sFill + '"/>' + send + '</linearGradient>';
          sFill = "url(#" + sgid + ")";
        }
        var sStr = L.stroke && L.stroke !== "none" && L.strokeW > 0;
        var sDash2 = L.strokeStyle === "dashed" ? ' stroke-dasharray="7 4"' : L.strokeStyle === "dotted" ? ' stroke-dasharray="0.5 5" stroke-linecap="round"' : '';   // mirrors the live render's border styles
        var sCommon = ' fill="' + sFill + '"' + (sStr ? ' stroke="' + L.stroke + '" stroke-width="' + r2(L.strokeW * 100) + '" stroke-linejoin="round"' + sDash2 : '') + (L.opacity != null && L.opacity < 1 ? ' opacity="' + r2(L.opacity) + '"' : '');
        var sEl;
        if (L.shape === "ellipse") sEl = '<ellipse cx="' + r2(L.x * 100) + '" cy="' + r2(L.y * 100) + '" rx="' + r2(sw2 / 2) + '" ry="' + r2(sh3 / 2) + '"' + sCommon + '/>';
        else if (L.shape === "rect" || L.shape === "line") {
          var srx = L.shape === "line" ? sh3 / 2 : Math.min(sw2, sh3) * (L.radius != null ? L.radius : .12);
          sEl = '<rect x="' + r2(sx2) + '" y="' + r2(sy2) + '" width="' + r2(sw2) + '" height="' + r2(sh3) + '" rx="' + r2(srx) + '"' + sCommon + '/>';
        } else {                                               // triangle / star / diamond / heart: 0..100 path scaled into the element box (stroke stretches like the live render)
          sEl = '<g transform="translate(' + r2(sx2) + ' ' + r2(sy2) + ') scale(' + r2(sw2 / 100) + ' ' + r2(sh3 / 100) + ')">' + shapePathFor(L.shape, sCommon) + '</g>';
        }
        var stf = exportTf(L);
        svg += stf.length ? '<g transform="' + stf.join(' ') + '">' + sEl + '</g>' : sEl;
      } else if (L.t === "frame") {
        if (!L.src) { skipped++; }                             // an empty slot is a placeholder, not panel content
        else if (L.treatment && GBX.FRAMETREATS && GBX.FRAMETREATS[L.treatment]) {   // decorative treatment: reuse the engine generator -> live/export parity by construction
          var ftw = (L.w || .42) * 100, fth = (L.h || .42) * 100, ftx = L.x * 100 - ftw / 2, fty = L.y * 100 - fth / 2, ftg = GBX.frameTreatGeom(L);
          var ftNest = '<svg x="' + r2(ftx) + '" y="' + r2(fty) + '" width="' + r2(ftw) + '" height="' + r2(fth) + '" viewBox="0 0 ' + ftg.W + ' ' + ftg.H + '" preserveAspectRatio="none" overflow="visible">' + GBX.frameTreatSVG(L) + '</svg>';
          svg += L.rotate ? '<g transform="rotate(' + r2(L.rotate) + ' ' + r2(L.x * 100) + ' ' + r2(L.y * 100) + ')">' + ftNest + '</g>' : ftNest;
        }
        else {
          var fw2 = (L.w || .42) * 100, fh2 = (L.h || .42) * 100;
          var fx3 = L.x * 100 - fw2 / 2, fy3 = L.y * 100 - fh2 / 2;
          var fStr = L.stroke && L.stroke !== "none" && L.strokeW > 0;
          var fOp = (L.opacity != null && L.opacity < 1) ? ' opacity="' + r2(L.opacity) + '"' : '';
          var fRx = L.frame === "rounded" ? Math.min(fw2, fh2) * Math.max(L.radius != null ? L.radius : .16, .08) : 0;
          var img2 = '<image href="' + L.src + '" x="' + r2(fx3) + '" y="' + r2(fy3) + '" width="' + r2(fw2) + '" height="' + r2(fh2) + '" preserveAspectRatio="xMidYMid slice"' + fOp;
          var border2 = "", fEl;
          if (L.frame === "rect") {                            // the image box IS the rect: no clip needed
            fEl = img2 + '/>';
            if (fStr) border2 = '<rect x="' + r2(fx3) + '" y="' + r2(fy3) + '" width="' + r2(fw2) + '" height="' + r2(fh2) + '" fill="none" stroke="' + L.stroke + '" stroke-width="' + r2(L.strokeW * 100) + '"/>';
          } else if (L.frame === "rounded" || L.frame === "circle") {
            var cid2 = idSafe + "Clip" + (gradN++);
            extraDefs += L.frame === "circle"
              ? '<clipPath id="' + cid2 + '"><ellipse cx="' + r2(L.x * 100) + '" cy="' + r2(L.y * 100) + '" rx="' + r2(fw2 / 2) + '" ry="' + r2(fh2 / 2) + '"/></clipPath>'
              : '<clipPath id="' + cid2 + '"><rect x="' + r2(fx3) + '" y="' + r2(fy3) + '" width="' + r2(fw2) + '" height="' + r2(fh2) + '" rx="' + r2(fRx) + '"/></clipPath>';
            fEl = img2 + ' clip-path="url(#' + cid2 + ')"/>';
            if (fStr) border2 = L.frame === "circle"
              ? '<ellipse cx="' + r2(L.x * 100) + '" cy="' + r2(L.y * 100) + '" rx="' + r2(fw2 / 2) + '" ry="' + r2(fh2 / 2) + '" fill="none" stroke="' + L.stroke + '" stroke-width="' + r2(L.strokeW * 100) + '"/>'
              : '<rect x="' + r2(fx3) + '" y="' + r2(fy3) + '" width="' + r2(fw2) + '" height="' + r2(fh2) + '" rx="' + r2(fRx) + '" fill="none" stroke="' + L.stroke + '" stroke-width="' + r2(L.strokeW * 100) + '"/>';
          } else {                                             // heart / star / triangle: path clip scaled into the element box
            var cid3 = idSafe + "Clip" + (gradN++);
            var tf3 = 'transform="translate(' + r2(fx3) + ' ' + r2(fy3) + ') scale(' + r2(fw2 / 100) + ' ' + r2(fh2 / 100) + ')"';
            extraDefs += '<clipPath id="' + cid3 + '">' + shapePathFor(L.frame, ' ' + tf3) + '</clipPath>';
            fEl = img2 + ' clip-path="url(#' + cid3 + ')"/>';
            if (fStr) border2 = '<g ' + tf3 + '>' + shapePathFor(L.frame, ' fill="none" stroke="' + L.stroke + '" stroke-width="' + r2(L.strokeW * 100) + '" stroke-linejoin="round"') + '</g>';
          }
          var fOut = fEl + border2;
          svg += L.rotate ? '<g transform="rotate(' + r2(L.rotate) + ' ' + r2(L.x * 100) + ' ' + r2(L.y * 100) + ')">' + fOut + '</g>' : fOut;
        }
      } else if (L.t === "qr") {
        var qm = GBX.qrMatrix && GBX.qrMatrix(L.value, L.ecc);
        if (!qm) { skipped++; }                                // value too big for v10 — nothing to bake
        else {
          var quiet = 4, D = qm.count + quiet * 2, qsz = (L.w || .4) * 100, qx = L.x * 100 - qsz / 2, qy = L.y * 100 - qsz / 2;
          var qd = "", qr2, qc;
          for (qr2 = 0; qr2 < qm.count; qr2++) { qc = 0; while (qc < qm.count) { if (qm.modules[qr2][qc]) { var qs = qc; while (qc < qm.count && qm.modules[qr2][qc]) qc++; var qrun = qc - qs; qd += "M" + (qs + quiet) + " " + (qr2 + quiet) + "h" + qrun + "v1h-" + qrun + "z"; } else qc++; } }
          var qbg = (L.light && L.light !== "none") ? '<rect width="' + D + '" height="' + D + '" fill="' + L.light + '"/>' : '';
          var qsvg = '<svg x="' + r2(qx) + '" y="' + r2(qy) + '" width="' + r2(qsz) + '" height="' + r2(qsz) + '" viewBox="0 0 ' + D + ' ' + D + '" shape-rendering="crispEdges">' + qbg + '<path d="' + qd + '" fill="' + (L.dark || "#11141b") + '"/></svg>';
          var qtf = exportTf(L);
          svg += qtf.length ? '<g transform="' + qtf.join(' ') + '">' + qsvg + '</g>' : qsvg;
        }
      } else if (L.t) { skipped++; }
      // per-layer blend + universal shadow + distress ride the same wrapper <g> (filter units are viewBox px = fraction×100)
      var wrapStyle = "", wrapFilters = [];
      if (L.distress) {   // distress/abrasion: turbulence + displacement, applied FIRST (shadow then sits on the roughened result). Export scale is modest viewBox units (live is element-px); both read distressed.
        var dlev = Math.min(3, Math.max(1, L.distress)), dsid = idSafe + "Ds" + (gradN++);
        var dbf = [0.045, 0.06, 0.085][dlev - 1], dsc = [1, 2, 3][dlev - 1], doc2 = [2, 3, 3][dlev - 1];
        extraDefs += '<filter id="' + dsid + '" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="' + dbf + '" numOctaves="' + doc2 + '" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="' + dsc + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
        wrapFilters.push("url(#" + dsid + ")");
      }
      if (L.blend && /^[a-z-]+$/.test(L.blend)) wrapStyle += "mix-blend-mode:" + L.blend + ";";
      if (L.shadow) { var sn = parseInt(String(L.shadow.color || "#000000").slice(1), 16); wrapFilters.push("drop-shadow(" + r2((L.shadow.x || 0) * 100) + "px " + r2((L.shadow.y || 0) * 100) + "px " + r2((L.shadow.blur || 0) * 100) + "px rgba(" + ((sn >> 16) & 255) + "," + ((sn >> 8) & 255) + "," + (sn & 255) + "," + (L.shadow.opacity != null ? L.shadow.opacity : 0.45) + "))"); }
      if (wrapFilters.length) wrapStyle += "filter:" + wrapFilters.join(" ") + ";";
      if (wrapStyle && svg.length > _bStart) svg = svg.slice(0, _bStart) + '<g style="' + wrapStyle + '">' + svg.slice(_bStart) + '</g>';
    });
    if (extraDefs) svg = svg.replace("</defs>", extraDefs + "</defs>");
    svg += '</svg>';
    var entry = { name: name, group: group, fields: fields, svg: svg };
    var fk = Object.keys(usedFonts);
    if (fk.length) entry.fonts = fk;   // docFonts() reads this so pages lazy-load a custom panel's webfonts
    return { id: id, name: name, group: group, entry: entry, skipped: skipped };
  }

  // register a panel into the live registries so it appears in the Panels tool immediately
  function registerPanelLive(id, entry, setId) {
    setId = setId || "custom";
    entry.family = setId;
    GBX.PANELS[id] = entry;
    if (window.GIIIFTBoxPanels) window.GIIIFTBoxPanels[id] = entry;
    var sets = window.GIIIFTBoxPanelSets = window.GIIIFTBoxPanelSets || [];
    if (!sets.some(function (s) { return s.id === setId; })) sets.push({ id: setId, name: "Session panels", desc: "Session panels (admin)" });
    // (no renderInspector here — we're in the Code tool; re-rendering would wipe the snippet box.
    //  The Panels tool reads GBX.PANELS + GIIIFTBoxPanelSets live, so the new panel/set appears on switch.)
  }

  // build the box-panels.js registration snippet for a panel
  function panelSnippet(res, setId) {
    return '  "' + res.id + '": { name: ' + JSON.stringify(res.name) + ', group: "' + res.group + '",\n'
      + '    fields: ' + JSON.stringify(res.entry.fields) + (res.entry.fonts ? ', fonts: ' + JSON.stringify(res.entry.fonts) : '') + ', svg:\n'
      + '    `' + res.entry.svg + '` },\n\n'
      + '  // fam map:  "' + res.id + '": "' + setId + '",\n'
      + '  // set:      { id: "' + setId + '", name: "Session panels", desc: "Custom" },';
  }

  /* ---------------- admin: template authoring — save the WHOLE box as a TEMPLATES entry ---------------- */
  function tplSlug(id, fb) { return String(id || fb).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || fb; }
  // template-card thumbnail: the front face as it stands — its panel if it wears one,
  // else the literal-text variant of the panel exporter (gradient + art + wording)
  function frontMotifSVG(tplId) {
    var f = doc.faces.front;
    if (f.panel && GBX.PANELS[f.panel]) return GBX.panelSVG(f.panel, f.panelText, f.panelScale);
    return exportFaceAsPanel(tplId + "-motif", "", "side", { face: "front", literal: true }).entry.svg;
  }
  function exportDocAsTemplate(id, name, desc) {
    id = tplSlug(id, "custom-template");
    name = (name || id.replace(/-/g, " ")).trim();
    desc = (desc || "Session template").trim();
    var snap = JSON.stringify(clone(doc));           // frozen snapshot; build() re-parses so every apply gets a fresh doc
    return {
      id: id, snap: snap,
      entry: { id: id, name: name, desc: desc, c1: doc.palette.c1, c2: doc.palette.c2, motif: frontMotifSVG(id), session: true,
        build: function () { return JSON.parse(snap); } }
    };
  }
  function registerTemplateLive(entry) {             // same id saved again replaces in place
    for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === entry.id) { TEMPLATES[i] = entry; return; }
    TEMPLATES.push(entry);
  }
  // paste target is the TEMPLATES array in this file (panels go to box-panels.js, whole boxes live here)
  function templateSnippet(res) {
    return '    { id: "' + res.id + '", name: ' + JSON.stringify(res.entry.name) + ', desc: ' + JSON.stringify(res.entry.desc)
      + ', c1: "' + res.entry.c1 + '", c2: "' + res.entry.c2 + '", motif: ' + JSON.stringify(res.entry.motif) + ',\n'
      + '      build: function () { return JSON.parse(' + JSON.stringify(res.snap) + '); } },';
  }

  /* ---------------- admin: subject / background split (drop -> two movable art layers) ----------------
   * The Canva-"Magic Grab" move, fully in-browser: onnxruntime-web (CDN, lazy-injected) runs the
   * silueta saliency model (u2net arch @320, Apache-2.0, ~42 MB one-time download, kept in the
   * Cache API). Drop a render -> background art layer + the subject cut out onto its own layer
   * (WebP alpha), placed so the composite matches the original until you move it. No server, no keys. */
  var ORT_CDN = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";
  var SEG_MODEL_URL = "https://huggingface.co/jellybox/silueta/resolve/main/silueta_320.onnx";
  var SEG_SIZE = 320, segSessionP = null, segBusy = false;
  function loadOrt() {
    if (window.ort) return Promise.resolve(window.ort);
    if (loadOrt.p) return loadOrt.p;
    loadOrt.p = new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = ORT_CDN + "ort.min.js";
      s.onload = function () { if (window.ort) { window.ort.env.wasm.wasmPaths = ORT_CDN; resolve(window.ort); } else reject(new Error("ort global missing")); };
      s.onerror = function () { loadOrt.p = null; reject(new Error("could not load onnxruntime")); };
      document.head.appendChild(s);
    });
    return loadOrt.p;
  }
  function fetchModelCached(url) {
    var get = function () { return fetch(url, { mode: "cors" }).then(function (r) { if (!r.ok) throw new Error("model fetch " + r.status); return r; }); };
    if (!window.caches) return get().then(function (r) { return r.arrayBuffer(); });
    return caches.open("giiift-lab-models").then(function (c) {
      return c.match(url).then(function (hit) {
        if (hit) return hit.arrayBuffer();
        toast("Downloading cutout model (42 MB, first time only)…");
        return get().then(function (r) { return c.put(url, r.clone()).then(function () { return r.arrayBuffer(); }); });
      });
    }).catch(function () { return get().then(function (r) { return r.arrayBuffer(); }); });   // Cache API hiccup -> plain fetch
  }
  function segSession() {
    if (segSessionP) return segSessionP;
    segSessionP = loadOrt().then(function (ort) {
      return fetchModelCached(SEG_MODEL_URL).then(function (buf) {
        return ort.InferenceSession.create(buf, { executionProviders: ["wasm"] });
      });
    });
    segSessionP.catch(function () { segSessionP = null; });    // a failed load retries on the next attempt
    return segSessionP;
  }
  // square art canvas -> Float32 saliency mask (0..1, SEG_SIZE²) — rembg's u2net preprocessing
  function segmentMask(square) {
    return segSession().then(function (sess) {
      var cv = document.createElement("canvas"); cv.width = SEG_SIZE; cv.height = SEG_SIZE;
      var cx = cv.getContext("2d"); cx.drawImage(square, 0, 0, SEG_SIZE, SEG_SIZE);
      var d = cx.getImageData(0, 0, SEG_SIZE, SEG_SIZE).data, n = SEG_SIZE * SEG_SIZE;
      var mx = 1, i;
      for (i = 0; i < n * 4; i++) { if ((i & 3) !== 3 && d[i] > mx) mx = d[i]; }   // /max over RGB, like rembg
      var t = new Float32Array(n * 3);
      for (i = 0; i < n; i++) {
        t[i] = (d[i * 4] / mx - 0.485) / 0.229;
        t[n + i] = (d[i * 4 + 1] / mx - 0.456) / 0.224;
        t[2 * n + i] = (d[i * 4 + 2] / mx - 0.406) / 0.225;
      }
      var feeds = {}; feeds[sess.inputNames[0]] = new window.ort.Tensor("float32", t, [1, 3, SEG_SIZE, SEG_SIZE]);
      return sess.run(feeds).then(function (out) {
        var m = out[sess.outputNames[0]].data, lo = Infinity, hi = -Infinity, k;
        for (k = 0; k < n; k++) { if (m[k] < lo) lo = m[k]; if (m[k] > hi) hi = m[k]; }
        var rng = (hi - lo) || 1, mask = new Float32Array(n);
        for (k = 0; k < n; k++) mask[k] = (m[k] - lo) / rng;
        return mask;
      });
    });
  }
  function maskToCanvas(mask, W, H) {                          // SEG_SIZE float mask -> W×H smooth grayscale canvas
    var mc = document.createElement("canvas"); mc.width = SEG_SIZE; mc.height = SEG_SIZE;
    var mctx = mc.getContext("2d"), id = mctx.createImageData(SEG_SIZE, SEG_SIZE);
    for (var i = 0; i < mask.length; i++) { var v = Math.round(mask[i] * 255); id.data[i * 4] = v; id.data[i * 4 + 1] = v; id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
    mctx.putImageData(id, 0, 0);
    var up = document.createElement("canvas"); up.width = W; up.height = H;
    var ux = up.getContext("2d"); ux.imageSmoothingEnabled = true; ux.imageSmoothingQuality = "high";
    ux.drawImage(mc, 0, 0, W, H);
    return up;
  }
  function maskBBox(md, W, H) {                                // subject bounds (alpha ≥ 30) + 1.5% pad; null = no subject
    var x0 = W, y0 = H, x1 = -1, y1 = -1, x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (md[(y * W + x) * 4] >= 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    var pad = Math.round(Math.max(W, H) * 0.015);
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
    return { x0: x0, y0: y0, bw: x1 - x0 + 1, bh: y1 - y0 + 1 };
  }
  function cutoutCanvas(srcCv, md, W, bb) {                    // crop to bbox, mask as alpha (min with source alpha), low floor
    var cut = document.createElement("canvas"); cut.width = bb.bw; cut.height = bb.bh;
    var cctx = cut.getContext("2d");
    cctx.drawImage(srcCv, bb.x0, bb.y0, bb.bw, bb.bh, 0, 0, bb.bw, bb.bh);
    var cd = cctx.getImageData(0, 0, bb.bw, bb.bh);
    for (var y = 0; y < bb.bh; y++) for (var x = 0; x < bb.bw; x++) {
      var a = md[((y + bb.y0) * W + (x + bb.x0)) * 4];
      var o = (y * bb.bw + x) * 4 + 3;
      cd.data[o] = Math.min(cd.data[o], a < 24 ? 0 : a);       // floor low alpha: no milky veil over the bg
    }
    cctx.putImageData(cd, 0, 0);
    return cut;
  }
  // crop the FULL source to the subject bbox at full alpha — the touch-up brush's "Restore" source
  // (the encoded cutout loses RGB under alpha=0, so Restore must sample the un-masked original).
  function cropCanvas(srcCv, bb) {
    var c = document.createElement("canvas"); c.width = bb.bw; c.height = bb.bh;
    c.getContext("2d").drawImage(srcCv, bb.x0, bb.y0, bb.bw, bb.bh, 0, 0, bb.bw, bb.bh); return c;
  }
  function tagCutout(L, srcCv, bb) { var id = "cut" + (++cutSeq); L.cutId = id; cutBase[id] = cropCanvas(srcCv, bb); }
  // the centered square "cover" actually shows on a square face, capped to the import edge limit
  function coverSquare(img) {
    var S0 = Math.min(img.width, img.height), S = Math.min(768, S0);
    var cv = document.createElement("canvas"); cv.width = S; cv.height = S;
    cv.getContext("2d").drawImage(img, (img.width - S0) / 2, (img.height - S0) / 2, S0, S0, 0, 0, S, S);
    return cv;
  }
  function encodeUnderCap(cv, mime, qs) {                      // try qualities, then one downscale; null if hopeless
    for (var i = 0; i < qs.length; i++) { var u = cv.toDataURL(mime, qs[i]); if (u.indexOf("data:" + mime) === 0 && u.length <= 160000) return u; }
    var half = document.createElement("canvas");
    half.width = Math.max(64, Math.round(cv.width * 0.66)); half.height = Math.max(64, Math.round(cv.height * 0.66));
    half.getContext("2d").drawImage(cv, 0, 0, half.width, half.height);
    var u2 = half.toDataURL(mime, qs[qs.length - 1]);
    return (u2.indexOf("data:" + mime) === 0 && u2.length <= 160000) ? u2 : null;
  }
  function splitImportToFace(file, face, dim) {
    if (segBusy) { toast("Already cutting one out — hang on", true); return; }
    if (!file || !/^image\//.test(file.type || "")) { toast("Not an image", true); return; }
    segBusy = true;
    var url = URL.createObjectURL(file), img = new Image();
    function fail(msg) { segBusy = false; toast(msg, true); importImageToFace(file, face); }
    img.onload = function () {
      URL.revokeObjectURL(url);
      var square = coverSquare(img), S = square.width;
      toast("Cutting out the subject…"); announce("Cutting out the subject");
      segmentMask(square).then(function (mask) {
        var mcv = maskToCanvas(mask, S, S);
        var md = mcv.getContext("2d").getImageData(0, 0, S, S).data;
        var bb = maskBBox(md, S, S);
        if (!bb) return fail("No clear subject found — imported as one layer");
        if (bb.bw * bb.bh > S * S * 0.94) return fail("Subject fills the whole frame — imported as one layer");
        var x0 = bb.x0, y0 = bb.y0, bw = bb.bw, bh = bb.bh;
        var cut = cutoutCanvas(square, md, S, bb);
        var cutUri = encodeUnderCap(cut, "image/webp", [0.8, 0.62]) || encodeUnderCap(cut, "image/png", [1]);
        if (!cutUri) return fail("Cutout too heavy to embed — imported as one layer");
        var bg = square;
        if (dim) {                                             // baked treatment: the engine has no per-layer filters
          bg = document.createElement("canvas"); bg.width = S; bg.height = S;
          var bx = bg.getContext("2d");
          bx.filter = "blur(6px) brightness(0.55) saturate(0.85)"; bx.drawImage(square, 0, 0); bx.filter = "none";
        }
        var bgUri = encodeUnderCap(bg, "image/jpeg", [0.72, 0.55]);
        if (!bgUri) return fail("Background too heavy to embed — imported as one layer");
        if (face !== activeFace) setActiveFace(face);
        var an = analyzeCanvas(square);                        // pairing should read the whole composition for either layer
        if (an) { ART_AN_CACHE[artKey(bgUri)] = an; ART_AN_CACHE[artKey(cutUri)] = an; }
        var L = faceLayers();
        L.push({ t: "art", src: bgUri, fit: "cover", zoom: 1, x: 0.5, y: 0.5, w: 1, h: 1, radius: 0, rotate: 0 });
        L.push({ t: "art", src: cutUri, fit: "contain", zoom: 1, x: +((x0 + bw / 2) / S).toFixed(4), y: +((y0 + bh / 2) / S).toFixed(4), w: +(bw / S).toFixed(4), h: +(bh / S).toFixed(4), radius: 0, rotate: 0, noShadow: true });
        tagCutout(L[L.length - 1], square, bb);
        segBusy = false;
        selectLayer(activeFace, L.length - 1); rerender(); record();
        toast("Split done — the subject is its own layer (" + Math.round(cutUri.length / 1024) + " KB), drag it anywhere");
        announce("Subject cut out onto its own layer on the " + activeFace + " face");
      }).catch(function (err) {
        console.error("[box lab] split failed", err);
        fail("Cutout failed (" + ((err && err.message) || "error") + ") — imported as one layer");
      });
    };
    img.onerror = function () { URL.revokeObjectURL(url); segBusy = false; toast("Could not read that image", true); };
    img.src = url;
  }
  /* ---------------- admin: place assets as their own layers (multi-asset panel composition) ----------------
   * A drop no longer has to mean "wallpaper the face": a logo / sticker / cutout can land AT the
   * drop point as its own art layer (transparency kept, no shadow box), stack with everything
   * already on the face, and be reordered with the existing Layers depth tools. */
  function placeCanvasAsElement(cv, face, pt, hasAlpha) {
    var uri = encodeSmart(cv, hasAlpha);
    if (!uri) { toast("Asset too large to embed — crop or shrink it first", true); return false; }
    if (face !== activeFace) setActiveFace(face);
    var MAXD = 0.45, ar = cv.width / cv.height;                // ~half the face on its long side, aspect kept
    var w = ar >= 1 ? MAXD : +(MAXD * ar).toFixed(4);
    var h = ar >= 1 ? +(MAXD / ar).toFixed(4) : MAXD;
    var an = analyzeCanvas(cv); if (an) ART_AN_CACHE[artKey(uri)] = an;
    var lay = { t: "art", src: uri, fit: "contain", zoom: 1, x: +clamp01(pt && pt.x != null ? pt.x : 0.5).toFixed(4), y: +clamp01(pt && pt.y != null ? pt.y : 0.5).toFixed(4), w: w, h: h, radius: 0, rotate: 0 };
    if (hasAlpha) lay.noShadow = true;                         // sticker-style assets shouldn't draw their rectangle
    var L = faceLayers(); L.push(lay);
    selectLayer(activeFace, L.length - 1); rerender(); record();
    return true;
  }
  function placeImportToFace(file, face, pt, quiet) {
    fileToCanvas(file, function (cv) {
      var alpha = canvasHasAlpha(cv);
      if (placeCanvasAsElement(cv, face, pt, alpha) && !quiet) {
        toast("Asset placed as its own layer" + (alpha ? " (transparency kept)" : "") + " — drag, resize, reorder");
        announce("Asset placed on the " + activeFace + " face");
      }
    }, function () { toast("Could not read that image", true); });
  }
  // AI cutout of the subject ONLY, placed at the drop point — the source's background never lands
  function cutPlaceCanvas(cv, face, pt) {
    if (segBusy) { toast("Already cutting one out — hang on", true); return; }
    segBusy = true;
    toast("Cutting out the subject…"); announce("Cutting out the subject");
    segmentMask(cv).then(function (mask) {
      var W = cv.width, H = cv.height;
      var mcv = maskToCanvas(mask, W, H);
      var md = mcv.getContext("2d").getImageData(0, 0, W, H).data;
      var bb = maskBBox(md, W, H);
      segBusy = false;
      if (!bb) { toast("No clear subject found — placed whole", true); placeCanvasAsElement(cv, face, pt, canvasHasAlpha(cv)); return; }
      var cut = cutoutCanvas(cv, md, W, bb);
      var cutUri = encodeUnderCap(cut, "image/webp", [0.8, 0.62]) || encodeUnderCap(cut, "image/png", [1]);
      if (!cutUri) { toast("Cutout too heavy to embed — crop or shrink it first", true); return; }
      if (face !== activeFace) setActiveFace(face);
      var an = analyzeCanvas(cv); if (an) ART_AN_CACHE[artKey(cutUri)] = an;
      var MAXD = 0.5, ar = bb.bw / bb.bh;
      var w = ar >= 1 ? MAXD : +(MAXD * ar).toFixed(4);
      var h = ar >= 1 ? +(MAXD / ar).toFixed(4) : MAXD;
      var L = faceLayers();
      L.push({ t: "art", src: cutUri, fit: "contain", zoom: 1, x: +clamp01(pt && pt.x != null ? pt.x : 0.5).toFixed(4), y: +clamp01(pt && pt.y != null ? pt.y : 0.5).toFixed(4), w: w, h: h, radius: 0, rotate: 0, noShadow: true });
      tagCutout(L[L.length - 1], cv, bb);
      selectLayer(activeFace, L.length - 1); rerender(); record();
      toast("Subject cut out and placed (" + Math.round(cutUri.length / 1024) + " KB) — drag, resize, reorder");
      announce("Subject placed on the " + activeFace + " face");
    }).catch(function (err) {
      console.error("[box lab] cut+place failed", err);
      segBusy = false;
      toast("Cutout failed (" + ((err && err.message) || "error") + ") — placed whole", true);
      placeCanvasAsElement(cv, face, pt, canvasHasAlpha(cv));
    });
  }
  function importDialog(file, face, pt) {
    if (!file || !/^image\//.test(file.type || "")) { toast("Not an image", true); return; }
    fileToCanvas(file, function (cv) {
      var alpha = canvasHasAlpha(cv);
      var prev = document.activeElement;
      var back = el("div", "modal-back");
      var m = el("div", "modal"); m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "split-h");
      var h = el("h3"); h.id = "split-h"; h.textContent = "Import art"; m.appendChild(h);
      var p = el("p"); p.textContent = alpha
        ? "Transparent image detected — it can sit on the face as a sticker-style layer."
        : "How should this land on the " + face + " face?";
      m.appendChild(p);
      function close() { back.remove(); document.removeEventListener("keydown", onKey, true); if (prev && prev.focus) prev.focus(); }
      function onKey(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } }
      function opt(label, sub, fn, acc) {
        var b = el("button", "btn" + (acc ? " acc" : "")); b.type = "button";
        b.style.cssText = "display:block;width:100%;text-align:left;margin-top:7px;padding:9px 11px";
        b.innerHTML = '<div style="font-weight:600">' + esc(label) + '</div><div style="font-size:11px;opacity:.65;margin-top:2px;font-weight:400">' + esc(sub) + "</div>";
        b.addEventListener("click", function () { close(); fn(); });
        m.appendChild(b); return b;
      }
      var bPlace = opt("Place here — its own layer",
        alpha ? "Keeps the transparency. Drag, resize and reorder it after." : "Lands at ~half size where you dropped it. Drag, resize, reorder after.",
        function () {
          if (placeCanvasAsElement(cv, face, pt, alpha)) {
            toast("Asset placed as its own layer" + (alpha ? " (transparency kept)" : "") + " — drag, resize, reorder");
            announce("Asset placed on the " + activeFace + " face");
          }
        }, alpha);
      opt("Cut out the subject, place it", "AI cutout of the main subject only — its background never lands.", function () { cutPlaceCanvas(cv, face, pt); });
      opt("Fill the face", "One full-bleed layer (the classic flow).", function () { fillCanvasToFace(cv, face); });
      var bSplit = opt("Split subject / background", "Two layers: full-bleed background + the subject cut out on top.", function () { splitImportToFace(file, face, chk.checked); }, !alpha);
      var lab = el("label"); lab.style.cssText = "display:flex;align-items:center;gap:8px;font-size:12px;margin:6px 0 0 11px;cursor:pointer";
      var chk = el("input"); chk.type = "checkbox"; var st2 = el("span"); st2.textContent = "Dim the background layer on split (baked blur + darken)";
      lab.append(chk, st2); m.appendChild(lab);
      var note = el("p"); note.style.cssText = "font-size:11px;opacity:.6;margin:8px 0 0";
      note.textContent = "AI options download a 42 MB model once (kept locally). Esc / outside click cancels.";
      m.appendChild(note);
      back.appendChild(m); document.body.appendChild(back);
      back.addEventListener("pointerdown", function (e) { if (e.target === back) close(); });
      document.addEventListener("keydown", onKey, true);
      var crowded = !!(doc.faces[face].panel || (doc.faces[face].layers || []).some(function (L2) { return L2.t === "art"; }));
      setTimeout(function () { ((alpha || crowded) ? bPlace : bSplit).focus(); }, 0);   // never bury existing work by default
    }, function () { toast("Could not read that image", true); });
  }

  /* ---------------- cutout touch-up brush ----------------
   * Paint to clean up / restore an art layer's alpha. Edits a fit-resolution copy (snappy, and
   * cutouts ride small on a face anyway), then re-encodes into the layer's src. ERASE removes
   * alpha (destination-out, soft); RESTORE re-draws from the pre-mask original (cutBase[cutId])
   * when we have it, else from the image's open-state snapshot. */
  function touchUp(L) {
    if (!L || L.t !== "art" || typeof L.src !== "string") return;
    var img = new Image();
    img.onload = function () {
      var nat = Math.max(img.width, img.height) || 1, scale = Math.min(1, 720 / nat);
      var W = Math.max(1, Math.round(img.width * scale)), H = Math.max(1, Math.round(img.height * scale));
      var work = document.createElement("canvas"); work.width = W; work.height = H;
      var wx = work.getContext("2d"); wx.drawImage(img, 0, 0, W, H);
      var rest = document.createElement("canvas"); rest.width = W; rest.height = H;     // Restore source, aligned to work
      var rcx = rest.getContext("2d");
      if (L.cutId && cutBase[L.cutId]) rcx.drawImage(cutBase[L.cutId], 0, 0, W, H);      // the un-masked original (best)
      else rcx.drawImage(work, 0, 0);                                                    // fallback: bring back the open-state pixels

      var prev = document.activeElement, mode = "erase", size = Math.max(8, Math.round(Math.max(W, H) * 0.12)), painting = false, lastX = 0, lastY = 0, undo = [];
      var back = el("div", "modal-back"), m = el("div", "modal tu-modal");
      m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Touch up cutout");
      var h = el("h3"); h.textContent = "Touch up cutout"; m.appendChild(h);
      var note = el("p"); note.style.cssText = "font-size:11px;opacity:.65;margin-bottom:8px"; note.textContent = "Drag on the image. Erase removes leftover background; Restore brings back parts the AI over-cut."; m.appendChild(note);
      var stageEl = el("div", "tu-stage"); var view = el("canvas", "tu-view"); view.width = W; view.height = H; stageEl.appendChild(view); m.appendChild(stageEl);
      var vx = view.getContext("2d");
      function blit() { vx.clearRect(0, 0, W, H); vx.drawImage(work, 0, 0); }
      blit();
      var ctrls = el("div", "tu-ctrls");
      ctrls.appendChild(segField("", [{ value: "erase", label: "Erase" }, { value: "restore", label: "Restore" }], function () { return mode; }, function (v) { mode = v; }));
      var sizeWrap = el("label", "tu-size"); var sl = el("span"); sl.textContent = "Brush"; var sr = el("input"); sr.type = "range"; sr.min = "6"; sr.max = String(Math.round(Math.max(W, H) * 0.5)); sr.value = String(size); sr.addEventListener("input", function () { size = +sr.value; });
      sizeWrap.append(sl, sr); ctrls.appendChild(sizeWrap); m.appendChild(ctrls);
      function snap() { try { undo.push(wx.getImageData(0, 0, W, H)); if (undo.length > 24) undo.shift(); } catch (e) {} }
      function paintAt(px, py) {
        if (mode === "erase") {
          wx.save(); wx.globalCompositeOperation = "destination-out";
          var rg = wx.createRadialGradient(px, py, 0, px, py, size);
          rg.addColorStop(0, "rgba(0,0,0,1)"); rg.addColorStop(.65, "rgba(0,0,0,1)"); rg.addColorStop(1, "rgba(0,0,0,0)");
          wx.fillStyle = rg; wx.beginPath(); wx.arc(px, py, size, 0, 6.2832); wx.fill(); wx.restore();
        } else {
          wx.save(); wx.beginPath(); wx.arc(px, py, size, 0, 6.2832); wx.clip(); wx.globalCompositeOperation = "source-over"; wx.drawImage(rest, 0, 0); wx.restore();
        }
        blit();
      }
      function toPx(ev) { var r = view.getBoundingClientRect(); return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height) }; }
      view.addEventListener("pointerdown", function (ev) { ev.preventDefault(); snap(); painting = true; var p = toPx(ev); lastX = p.x; lastY = p.y; paintAt(p.x, p.y); try { view.setPointerCapture(ev.pointerId); } catch (e) {} });
      view.addEventListener("pointermove", function (ev) { if (!painting) return; var p = toPx(ev), d = Math.hypot(p.x - lastX, p.y - lastY), st = Math.max(1, size * .4); for (var t = st; t < d; t += st) paintAt(lastX + (p.x - lastX) * t / d, lastY + (p.y - lastY) * t / d); paintAt(p.x, p.y); lastX = p.x; lastY = p.y; });
      function stop() { painting = false; }
      view.addEventListener("pointerup", stop); view.addEventListener("pointercancel", stop);
      var foot = el("div", "tu-foot");
      var bu = el("button", "btn"); bu.textContent = "Undo"; bu.addEventListener("click", function () { var im = undo.pop(); if (im) { wx.putImageData(im, 0, 0); blit(); } });
      var bc = el("button", "btn"); bc.textContent = "Cancel"; bc.addEventListener("click", close);
      var bd = el("button", "btn acc"); bd.textContent = "Done"; bd.addEventListener("click", commit);
      foot.append(bu, bc, bd); m.appendChild(foot);
      function close() { back.remove(); document.removeEventListener("keydown", onKey, true); if (prev && prev.focus) prev.focus(); }
      function onKey(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } }
      function commit() {
        var uri = encodeUnderCap(work, "image/webp", [0.85, 0.7]) || encodeUnderCap(work, "image/png", [1]);
        if (!uri) { toast("Edited cutout too heavy to embed — erase more or shrink it", true); return; }
        L.src = uri; L.noShadow = true; close(); rerender(); record(); announce("Cutout touched up"); toast("Cutout touched up");
      }
      back.appendChild(m); document.body.appendChild(back);
      back.addEventListener("pointerdown", function (e) { if (e.target === back) close(); });
      document.addEventListener("keydown", onKey, true);
      setTimeout(function () { bd.focus(); }, 0);
    };
    img.onerror = function () { toast("Couldn't load that image to edit", true); };
    img.src = L.src;
  }

  /* ---------------- crop / reframe tool (manual sub-window of a photo) ---------------- */
  function cropTool(L) {
    if (!L || L.t !== "art" || typeof L.src !== "string" || !L.src) return;
    var img = new Image();
    img.onload = function () {
      var nat = Math.max(img.width, img.height) || 1, scale = Math.min(1, 720 / nat);
      var W = Math.max(1, Math.round(img.width * scale)), H = Math.max(1, Math.round(img.height * scale));
      var MIN = Math.max(20, Math.round(Math.min(W, H) * 0.08));
      // crop rect in canvas px — seed from the existing crop, else the whole image
      var rx = L.crop ? L.crop.x * W : 0, ry = L.crop ? L.crop.y * H : 0, rw = L.crop ? L.crop.w * W : W, rh = L.crop ? L.crop.h * H : H;
      var prev = document.activeElement, drag = null;
      var back = el("div", "modal-back"), m = el("div", "modal tu-modal");
      m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-label", "Crop photo");
      var h = el("h3"); h.textContent = "Crop / reframe"; m.appendChild(h);
      var note = el("p"); note.style.cssText = "font-size:11px;opacity:.65;margin-bottom:8px"; note.textContent = "Drag the frame to move it, the handles to resize. The framed area fills the layer."; m.appendChild(note);
      var stageEl = el("div", "tu-stage"); var view = el("canvas", "tu-view"); view.width = W; view.height = H; stageEl.appendChild(view); m.appendChild(stageEl);
      var vx = view.getContext("2d");
      function handles() { return { nw: [rx, ry], n: [rx + rw / 2, ry], ne: [rx + rw, ry], e: [rx + rw, ry + rh / 2], se: [rx + rw, ry + rh], s: [rx + rw / 2, ry + rh], sw: [rx, ry + rh], w: [rx, ry + rh / 2] }; }
      function draw() {
        vx.clearRect(0, 0, W, H); vx.drawImage(img, 0, 0, W, H);
        vx.fillStyle = "rgba(8,11,20,.62)";                    // scrim outside the crop
        vx.fillRect(0, 0, W, ry); vx.fillRect(0, ry + rh, W, H - ry - rh); vx.fillRect(0, ry, rx, rh); vx.fillRect(rx + rw, ry, W - rx - rw, rh);
        vx.strokeStyle = "rgba(255,255,255,.28)"; vx.lineWidth = 1;   // rule-of-thirds
        for (var t = 1; t <= 2; t++) { vx.beginPath(); vx.moveTo(rx + rw * t / 3, ry); vx.lineTo(rx + rw * t / 3, ry + rh); vx.stroke(); vx.beginPath(); vx.moveTo(rx, ry + rh * t / 3); vx.lineTo(rx + rw, ry + rh * t / 3); vx.stroke(); }
        vx.strokeStyle = "#fff"; vx.lineWidth = 2; vx.strokeRect(rx, ry, rw, rh);
        var hs = handles(), hsz = Math.max(7, Math.round(Math.min(W, H) * 0.022));
        vx.fillStyle = "#fff"; Object.keys(hs).forEach(function (k) { vx.fillRect(hs[k][0] - hsz / 2, hs[k][1] - hsz / 2, hsz, hsz); });
      }
      draw();
      function toPx(ev) { var r = view.getBoundingClientRect(); return { x: (ev.clientX - r.left) * (W / r.width), y: (ev.clientY - r.top) * (H / r.height), tol: 14 * (W / r.width) }; }
      function hitHandle(p) { var hs = handles(), best = null, bd = p.tol; Object.keys(hs).forEach(function (k) { var d = Math.hypot(hs[k][0] - p.x, hs[k][1] - p.y); if (d <= bd) { bd = d; best = k; } }); return best; }
      view.addEventListener("pointerdown", function (ev) {
        ev.preventDefault(); var p = toPx(ev), hh = hitHandle(p);
        if (hh) drag = { mode: hh, x: p.x, y: p.y };
        else if (p.x >= rx && p.x <= rx + rw && p.y >= ry && p.y <= ry + rh) drag = { mode: "move", x: p.x, y: p.y, ox: rx, oy: ry };
        else drag = null;
        if (drag) { try { view.setPointerCapture(ev.pointerId); } catch (e) {} }
      });
      view.addEventListener("pointermove", function (ev) {
        if (!drag) return; var p = toPx(ev);
        if (drag.mode === "move") {
          rx = Math.max(0, Math.min(W - rw, drag.ox + (p.x - drag.x))); ry = Math.max(0, Math.min(H - rh, drag.oy + (p.y - drag.y)));
        } else {
          var x2 = rx + rw, y2 = ry + rh, mx = Math.max(0, Math.min(W, p.x)), my = Math.max(0, Math.min(H, p.y)), md = drag.mode;
          if (md.indexOf("w") >= 0) rx = Math.min(mx, x2 - MIN);
          if (md.indexOf("e") >= 0) x2 = Math.max(mx, rx + MIN);
          if (md.indexOf("n") >= 0) ry = Math.min(my, y2 - MIN);
          if (md.indexOf("s") >= 0) y2 = Math.max(my, ry + MIN);
          rw = x2 - rx; rh = y2 - ry;
        }
        draw();
      });
      function stop(ev) { drag = null; try { view.releasePointerCapture(ev.pointerId); } catch (e) {} }
      view.addEventListener("pointerup", stop); view.addEventListener("pointercancel", stop);
      var foot = el("div", "tu-foot");
      var br = el("button", "btn"); br.textContent = "Reset"; br.addEventListener("click", function () { rx = 0; ry = 0; rw = W; rh = H; draw(); });
      var bc = el("button", "btn"); bc.textContent = "Cancel"; bc.addEventListener("click", close);
      var bd2 = el("button", "btn acc"); bd2.textContent = "Apply"; bd2.addEventListener("click", commit);
      foot.append(br, bc, bd2); m.appendChild(foot);
      function close() { back.remove(); document.removeEventListener("keydown", onKey, true); if (prev && prev.focus) prev.focus(); }
      function onKey(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } }
      function commit() {
        if (rx <= 1 && ry <= 1 && rw >= W - 1 && rh >= H - 1) { delete L.crop; announce("Crop cleared"); }
        else L.crop = { x: +(rx / W).toFixed(4), y: +(ry / H).toFixed(4), w: +(rw / W).toFixed(4), h: +(rh / H).toFixed(4) };
        close(); rerender(); record(); renderInspector(); toast(L.crop ? "Photo reframed" : "Crop cleared");
      }
      back.appendChild(m); document.body.appendChild(back);
      back.addEventListener("pointerdown", function (e) { if (e.target === back) close(); });
      document.addEventListener("keydown", onKey, true);
      setTimeout(function () { bd2.focus(); }, 0);
    };
    img.onerror = function () { toast("Couldn't load that image to crop", true); };
    img.src = L.src;
  }

  /* ---------------- AI cut-out on an EXISTING art layer ----------------
   * The import dialog can cut out a subject on drop; this runs the same segmentation on a layer
   * already on the box. Masks the FULL frame in place (no crop) so the subject keeps its exact box,
   * fit and position — just the background goes transparent. Tags a restore base for Touch up. */
  function cutOutLayer(L) {
    if (!L || L.t !== "art" || typeof L.src !== "string") return;
    if (segBusy) { toast("Already cutting one out — hang on", true); return; }
    var img = new Image();
    img.onload = function () {
      segBusy = true; toast("Removing the background…"); announce("Removing the background");
      var S0 = Math.max(img.width, img.height) || 1, sc = Math.min(1, 768 / S0);   // cap at 768 like the import path
      var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(img.width * sc)); cv.height = Math.max(1, Math.round(img.height * sc));
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      var W = cv.width, H = cv.height;
      segmentMask(cv).then(function (mask) {
        var mcv = maskToCanvas(mask, W, H), md = mcv.getContext("2d").getImageData(0, 0, W, H).data, bb = maskBBox(md, W, H);
        segBusy = false;
        if (!bb) { toast("No clear subject found — left as is", true); return; }
        var fullBB = { x0: 0, y0: 0, bw: W, bh: H };
        var cut = cutoutCanvas(cv, md, W, fullBB);                 // mask the whole frame → background transparent, subject in place
        var uri = encodeUnderCap(cut, "image/webp", [0.8, 0.62]) || encodeUnderCap(cut, "image/png", [1]);
        if (!uri) { toast("Cutout too heavy to embed — crop or shrink it first", true); return; }
        tagCutout(L, cv, fullBB);                                  // restore base = the un-masked frame, so Touch up can bring edges back
        L.src = uri; L.noShadow = true;
        rerender(); record(); renderInspector();
        toast("Background removed — Touch up to clean the edges"); announce("Background removed from the selected layer");
      }).catch(function (err) {
        console.error("[box lab] cut-out-layer failed", err); segBusy = false;
        toast("Cutout failed (" + ((err && err.message) || "error") + ")", true);
      });
    };
    img.onerror = function () { toast("Couldn't load that image to cut out", true); };
    img.src = L.src;
  }

  function bindAdmin() {
    var st = document.createElement("style"); st.textContent = "#stage.dropping::after{content:'';position:absolute;inset:10px;border:2px dashed var(--acc,#00ff9d);border-radius:14px;pointer-events:none;z-index:40}"; document.head.appendChild(st);
    stage.addEventListener("dragover", function (e) { if (dtHasFiles(e)) { e.preventDefault(); stage.classList.add("dropping"); } });
    stage.addEventListener("dragleave", function (e) { if (e.target === stage) stage.classList.remove("dropping"); });
    stage.addEventListener("drop", function (e) {
      var files = e.dataTransfer && e.dataTransfer.files; if (!files || !files.length) return;
      e.preventDefault(); stage.classList.remove("dropping");
      var tgt = resolveStageTarget(e.target, e.clientX, e.clientY);
      var faceEl = (tgt && tgt.closest) ? tgt.closest(".gbx-face") : null;
      var face = faceEl ? faceEl.dataset.pos : activeFace;
      var pt = faceEl ? faceLocalXY(faceEl, e) : { x: 0.5, y: 0.5 };
      if (files.length > 1) {                                  // multi-drop: every asset lands as its own layer, cascaded
        var arr = Array.prototype.slice.call(files, 0, 8), i = 0;
        (function next() {
          if (i >= arr.length) { toast(arr.length + " assets placed as layers — reorder them in Layers"); return; }
          var p = { x: clamp01(pt.x + i * 0.05), y: clamp01(pt.y + i * 0.05) };
          placeImportToFace(arr[i], face, p, true); i++;
          setTimeout(next, 240);                               // paced so each decode lands in push order
        })();
        return;
      }
      importDialog(files[0], face, pt);
    });
    document.addEventListener("paste", function (e) {
      if (editingText || isTextEntry(document.activeElement)) return;
      var items = (e.clipboardData && e.clipboardData.items) || [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.indexOf("image/") === 0) { var fl = items[i].getAsFile(); if (fl) { e.preventDefault(); importDialog(fl, activeFace, { x: 0.5, y: 0.5 }); return; } }
      }
    });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    mount = $("#box-mount"); stage = $("#stage");
    if (window.GIIIFTVertical) { try { window.GIIIFTVertical.resolve(); } catch (e) {} }   // re-resolve after the packs registered (the engine's first resolve ran before they loaded)
    if (GBX.ensureFonts) GBX.ensureFonts(FONTS);   // the gallery previews every font, so the lab loads the whole library up front
    setupStageA11y(); buildStatusRegion(); buildZoom(); buildOrbitToggle(); buildUnfoldToggle(); buildPlaceBanner(); buildFaceStrip();
    buildTopbar(); buildRail(); bindStage(); bindKeys();
    if (ADMIN) bindAdmin();
    rerender(); renderInspector(); refreshStageToolbar(); updateCrumb();
    record();
    maybeRestoreDraft();                                       // reads the draft before the boot record's debounced save lands
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
