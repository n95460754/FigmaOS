{
// ============================================================================
// FigmaOS Builder — Figma plugin that builds the complete FigmaOS project.
// Generated from figma-plugin/src/*.js — run `npm run build` (or build.sh).
// ============================================================================
/* eslint-disable no-undef */

const LOG = [];
const ERR = [];
const R = {};          // registry: screen name -> FrameNode
const LINKS = [];      // pending prototype links
const log = (m) => { LOG.push(m); try { figma.notify(m, { timeout: 1200 }); } catch (e) {} };

// ---------- color & paint ----------
const H = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 }; };
const S = (h, o = 1) => ({ type: 'SOLID', color: H(h), opacity: o });
const LG = (cols, dir = 'd', ops) => ({
  type: 'GRADIENT_LINEAR',
  gradientTransform: dir === 'h' ? [[1, 0, 0], [0, 1, 0]] : dir === 'v' ? [[0, 1, 0], [1, 0, 0]] : [[0.5, 0.5, 0], [-0.5, 0.5, 0.5]],
  gradientStops: cols.map((c, i) => ({ position: i / (cols.length - 1), color: Object.assign(H(c), { a: ops ? ops[i] : 1 }) })),
});
const SH = (y, b, o, col) => ({ type: 'DROP_SHADOW', color: Object.assign(col ? H(col) : { r: 0, g: 0, b: 0 }, { a: o }), offset: { x: 0, y }, radius: b, spread: 0, visible: true, blendMode: 'NORMAL' });
const BB = (r = 40) => ({ type: 'BACKGROUND_BLUR', radius: r, visible: true });
// Liquid Glass: real Figma glass (refraction + specular light). Falls back to background blur.
const GLASS = (o = {}) => ({ type: 'GLASS', visible: true, lightIntensity: o.light != null ? o.light : 0.55, lightAngle: o.angle != null ? o.angle : -45, refraction: o.refraction != null ? o.refraction : 0.55, depth: o.depth || 18, dispersion: o.dispersion != null ? o.dispersion : 0.25, radius: o.frost != null ? o.frost : 6 });
let GLASS_OK = true;
function liquid(node, o = {}, extra = []) {
  if (GLASS_OK) { try { node.effects = [GLASS(o), ...extra]; return node; } catch (e) { GLASS_OK = false; } }
  node.effects = [BB(o.blur || 30), ...extra]; return node;
}
const LB = (r = 40) => ({ type: 'LAYER_BLUR', radius: r, visible: true });

// ---------- shared data ----------
const APPS = [
  ['Files', 'folder', '#60A5FA', '#1D4ED8'], ['Browser', 'globe', '#22D3EE', '#2563EB'], ['Settings', 'settings', '#9CA3AF', '#374151'],
  ['Notes', 'notes', '#FDE047', '#F59E0B'], ['Calendar', 'calendar', '#FB7185', '#E11D48'], ['Music', 'music', '#F472B6', '#7C3AED'],
  ['Photos', 'image', '#FDBA74', '#EC4899'], ['Terminal', 'terminal', '#334155', '#0B0C10'], ['AI', 'sparkles', '#A78BFA', '#06B6D4'],
  ['App Store', 'bag', '#60A5FA', '#7C3AED'], ['Calculator', 'calculator', '#FDBA74', '#EA580C'], ['Clock', 'clock', '#4B5563', '#111827'],
  ['Weather', 'weather', '#7DD3FC', '#2563EB'], ['Contacts', 'users', '#D4D4D8', '#52525B'], ['Messages', 'message', '#4ADE80', '#15803D'],
  ['Camera', 'camera', '#6B7280', '#1F2937'], ['Phone', 'phone', '#4ADE80', '#16A34A'],
];
const ACCENTS = [['Blue', '#3B82F6'], ['Purple', '#8B5CF6'], ['Cyan', '#06B6D4'], ['Pink', '#EC4899'], ['Green', '#22C55E'], ['Orange', '#F97316']];

// ---------- registries filled during setup ----------
let V = {};   // variables by name
let TS = {};  // text styles by short name
let ES = {};  // effect styles by short name
let IC = {};  // icon components by short name
let SETS = {}; // component sets by name
let COMPS = {}; // standalone components by name
let PAGES = [];

// Variable-bound paint that keeps opacity.
const VF = (n, o = 1) => {
  if (!V[n]) return S('#FF00FF', o);
  const p = figma.variables.setBoundVariableForPaint(S('#000000', 1), 'color', V[n]);
  return Object.assign({}, p, { opacity: o });
};
// Theme-aware color token: C('dark','text/primary')
const C = (th, k) => `${th}/${k}`;
const paint = (fill, o = 1) => (typeof fill === 'string' ? (fill.includes('/') ? VF(fill, o) : S(fill, o)) : fill);

// ---------- text ----------
const FONT_FALLBACK = {};
const FONT_REPORT = [];
// Resolves every font the design uses to something this machine can actually load
// (Figma for Linux only sees locally installed fonts).
const SANS = ['Inter', 'Geist', 'Roboto', 'Ubuntu', 'Noto Sans', 'Open Sans', 'Cantarell', 'DejaVu Sans', 'Liberation Sans', 'Arial'];
const MONO = ['JetBrains Mono', 'Ubuntu Mono', 'DejaVu Sans Mono', 'Noto Sans Mono', 'Roboto Mono', 'Liberation Mono', 'Courier New'];
const WEIGHT = { thin: 100, extralight: 200, light: 300, regular: 400, book: 400, normal: 400, medium: 500, semibold: 600, demibold: 600, bold: 700, extrabold: 800, black: 900 };
const isItalic = (s) => { const l = s.toLowerCase(); return l.indexOf('italic') >= 0 || l.indexOf('oblique') >= 0; };
const wOf = (style) => { const k = style.toLowerCase().split(' ').join('').split('-').join('').replace('italic', ''); return WEIGHT[k] || (k === '' ? 400 : 400); };
let AVAIL = null;
let LAST_FONT_ERR = '';
async function tryLoad(fn) { try { await figma.loadFontAsync(fn); return true; } catch (e) { LAST_FONT_ERR = (e && e.message) || String(e); return false; } }
async function resolveFont(family, style) {
  if (await tryLoad({ family, style })) return { family, style };
  if (!AVAIL) { try { AVAIL = await figma.listAvailableFontsAsync(); } catch (e) { AVAIL = []; } }
  const want = wOf(style); const list = (family === 'JetBrains Mono' ? MONO : SANS).concat(family === 'JetBrains Mono' ? SANS : []);
  for (const fam of list) {
    const styles = AVAIL.filter((f) => f.fontName.family === fam && !isItalic(f.fontName.style)).map((f) => f.fontName.style);
    if (!styles.length) continue;
    styles.sort((x, y) => Math.abs(wOf(x) - want) - Math.abs(wOf(y) - want));
    for (const st of styles.slice(0, 3)) if (await tryLoad({ family: fam, style: st })) return { family: fam, style: st };
  }
  for (const f of AVAIL.slice(0, 80)) if (!isItalic(f.fontName.style) && await tryLoad(f.fontName)) return f.fontName;
  const sample = AVAIL.slice(0, 4).map((f) => f.fontName.family + ' ' + f.fontName.style).join(', ');
  throw new Error(`No usable fonts. Figma lists ${AVAIL.length} font(s)${sample ? ' (' + sample + ')' : ''}. Last error: ${LAST_FONT_ERR}`);
}
async function loadFonts() {
  const want = [['Inter', 'Regular'], ['Inter', 'Medium'], ['Inter', 'Semi Bold'], ['Inter', 'Bold'], ['Inter', 'Light'],
    ['Geist', 'SemiBold'], ['Geist', 'Bold'], ['Geist', 'Regular'], ['Geist', 'Light'], ['JetBrains Mono', 'Regular'], ['JetBrains Mono', 'Bold']];
  for (const [family, style] of want) {
    const got = await resolveFont(family, style);
    if (got.family !== family || got.style !== style) { FONT_FALLBACK[family + '/' + style] = got; FONT_REPORT.push(`${family} ${style} → ${got.family} ${got.style}`); }
  }
}
const font = (family, style) => FONT_FALLBACK[family + '/' + style] || { family, style };
const fontOk = (fn) => !FONT_FALLBACK[fn.family + '/' + fn.style];
// Make sure every font inside a node (e.g. an instance built earlier with Inter) is loaded
// before its text is changed; if a font is missing, swap it for the fallback.
async function prepText(node) {
  const texts = node.type === 'TEXT' ? [node] : node.findAll((n) => n.type === 'TEXT');
  for (const t of texts) {
    if (t.fontName === figma.mixed) continue;
    const fn = t.fontName;
    if (!(await tryLoad(fn))) { const fb = await resolveFont(fn.family, fn.style); FONT_FALLBACK[fn.family + '/' + fn.style] = fb; try { t.fontName = fb; } catch (e) {} }
  }
  return node;
}
async function T(txt, st = 'Body', col = '#FFFFFF', o = {}) {
  const t = figma.createText();
  const ts = TS[st];
  if (ts && fontOk(ts.fontName)) await t.setTextStyleIdAsync(ts.id);
  else if (ts) { t.fontName = font(ts.fontName.family, ts.fontName.style); t.fontSize = ts.fontSize; t.lineHeight = ts.lineHeight; t.letterSpacing = ts.letterSpacing; }
  else t.fontName = font('Inter', 'Regular');
  t.characters = String(txt);
  t.fills = [paint(col, o.op != null ? o.op : 1)];
  if (o.size) t.fontSize = o.size;
  if (o.font) t.fontName = font(o.font[0], o.font[1]);
  if (o.ls != null) t.letterSpacing = { unit: 'PERCENT', value: o.ls };
  if (o.lh) t.lineHeight = { unit: 'PIXELS', value: o.lh };
  if (o.w) { t.resize(o.w, t.height); t.textAutoResize = 'HEIGHT'; }
  if (o.align) t.textAlignHorizontal = o.align;
  t.name = o.name || String(txt).slice(0, 32);
  return t;
}

// ---------- layout ----------
// Polyfill for older Figma builds without figma.createAutoLayout()
function newAutoLayout(dir) {
  if (typeof figma.createAutoLayout === 'function') return figma.createAutoLayout(dir);
  const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.fills = []; return f;
}
function AL(dir = 'H', o = {}) {
  const f = newAutoLayout(dir === 'V' ? 'VERTICAL' : 'HORIZONTAL');
  f.fills = []; f.name = o.name || 'Group';
  if (o.gap != null) f.itemSpacing = o.gap;
  if (o.p != null) {
    const q = Array.isArray(o.p) ? (o.p.length === 2 ? [o.p[0], o.p[1], o.p[0], o.p[1]] : o.p) : [o.p, o.p, o.p, o.p];
    f.paddingTop = q[0]; f.paddingRight = q[1]; f.paddingBottom = q[2]; f.paddingLeft = q[3];
  }
  if (o.fill) f.fills = [paint(o.fill, o.fo != null ? o.fo : 1)];
  if (o.r != null) f.cornerRadius = o.r;
  if (o.stroke) { f.strokes = [paint(o.stroke, o.so != null ? o.so : 1)]; f.strokeWeight = o.sw || 1; f.strokeAlign = 'INSIDE'; }
  if (o.align) f.counterAxisAlignItems = o.align;
  if (o.justify) f.primaryAxisAlignItems = o.justify;
  if (o.wrap) { f.layoutWrap = 'WRAP'; f.counterAxisSpacing = o.wrapGap != null ? o.wrapGap : (o.gap || 0); }
  if (o.w || o.h) {
    f.resize(o.w || Math.max(1, f.width), o.h || Math.max(1, f.height));
    if (!o.w) f.layoutSizingHorizontal = 'HUG';
    if (!o.h) f.layoutSizingVertical = 'HUG';
  }
  if (o.clip) f.clipsContent = true;
  if (o.effects) f.effects = o.effects;
  return f;
}
function F(name, w, h, o = {}) {
  const f = figma.createFrame(); f.name = name; f.resize(w, h);
  f.fills = o.fill ? [paint(o.fill, o.fo != null ? o.fo : 1)] : [];
  if (o.r != null) f.cornerRadius = o.r;
  f.clipsContent = o.clip !== false;
  if (o.stroke) { f.strokes = [paint(o.stroke, o.so != null ? o.so : 1)]; f.strokeWeight = o.sw || 1; f.strokeAlign = 'INSIDE'; }
  if (o.effects) f.effects = o.effects;
  return f;
}
const addTo = (p, n) => { p.appendChild(n); return n; };
const add = (p, ...cs) => { for (const c of cs) if (c) p.appendChild(c); return p; };
// put node into parent at absolute x,y (works for auto-layout parents too)
function at(p, n, x, y) {
  p.appendChild(n);
  if (p.layoutMode && p.layoutMode !== 'NONE') n.layoutPositioning = 'ABSOLUTE';
  n.x = x; n.y = y; return n;
}
// spacer that fills main axis of an auto-layout parent
function SP(p) {
  const s = figma.createFrame(); s.name = 'Spacer'; s.fills = []; s.resize(1, 1); p.appendChild(s);
  if (p.layoutMode === 'HORIZONTAL') s.layoutSizingHorizontal = 'FILL'; else s.layoutSizingVertical = 'FILL';
  return s;
}
const fillW = (n) => { n.layoutSizingHorizontal = 'FILL'; return n; };
const fillH = (n) => { n.layoutSizingVertical = 'FILL'; return n; };
function RECT(w, h, fill, o = {}) {
  const r = figma.createRectangle(); r.resize(w, h); r.fills = fill ? [paint(fill, o.fo != null ? o.fo : 1)] : [];
  if (o.r != null) r.cornerRadius = o.r; r.name = o.name || 'Rect';
  if (o.stroke) { r.strokes = [paint(o.stroke, o.so != null ? o.so : 1)]; r.strokeWeight = o.sw || 1; }
  return r;
}
function CIRC(d, fill, o = {}) {
  const e = figma.createEllipse(); e.resize(d, d); e.fills = fill ? [paint(fill, o.fo != null ? o.fo : 1)] : [];
  if (o.stroke) { e.strokes = [paint(o.stroke, o.so != null ? o.so : 1)]; e.strokeWeight = o.sw || 1; }
  e.name = o.name || 'Circle'; return e;
}
function DIV(w, col = '#FFFFFF', o = 0.08, vertical = false) { const r = RECT(vertical ? 1 : w, vertical ? w : 1, col, { fo: o, name: 'Divider' }); return r; }
function svg(markup, name = 'Vector') { const n = figma.createNodeFromSvg(markup); n.name = name; n.fills = []; return n; }

// ---------- components ----------
function icon(n, size = 20, col) {
  const c = IC[n] || IC['info'];
  const i = c.createInstance(); i.rescale(size / 24); i.name = 'icon/' + n;
  if (col) for (const v of i.findAll((x) => x.type !== 'INSTANCE' && x.type !== 'GROUP' && 'strokes' in x)) if (v.strokes.length) v.strokes = [paint(col)];
  return i;
}
function appIcon(app, size = 64) {
  const set = SETS['App Icon'];
  const v = set.children.find((c) => c.name === 'App=' + app) || set.children[0];
  const i = v.createInstance(); if (size !== 64) i.rescale(size / 64); i.name = 'App Icon/' + app; return i;
}
// Instance of a component set by variant props + text props (matched by prefix)
function inst(setName, variant = {}, props = {}) {
  const set = SETS[setName];
  if (!set) { const c = COMPS[setName]; if (!c) throw new Error('Missing component ' + setName); return setText(c.createInstance(), props); }
  const want = Object.entries(variant).map(([k, v]) => `${k}=${v}`);
  const comp = set.children.find((c) => want.every((w) => c.name.split(', ').includes(w))) || set.defaultVariant || set.children[0];
  return setText(comp.createInstance(), props);
}
function setText(i, props) {
  if (!props || !Object.keys(props).length) return i;
  if (Object.keys(FONT_FALLBACK).length) fixInstanceFonts(i);
  const defs = i.componentProperties; const upd = {};
  for (const [k, v] of Object.entries(props)) {
    const key = Object.keys(defs).find((d) => d.split('#')[0] === k);
    if (key) upd[key] = v;
  }
  if (Object.keys(upd).length) i.setProperties(upd);
  return i;
}
function wallpaper(device, style) { const i = inst('Wallpaper', { Device: device, Style: style }); i.name = 'Wallpaper'; i.locked = true; return i; }
function button(label, variant = 'Primary', state = 'Default') { const b = inst('Button', { Variant: variant, State: state }, { Label: label }); b.name = 'Button/' + label; return b; }
function toggle(on = true) { const t = inst('Toggle', { State: on ? 'On' : 'Off' }); t.name = 'Toggle'; return t; }

// Synchronous font swap for instances whose texts use fonts that are missing here.
function fixInstanceFonts(node) {
  for (const t of node.findAll((n) => n.type === 'TEXT')) {
    const fn = t.fontName; if (fn === figma.mixed) continue;
    const fb = FONT_FALLBACK[fn.family + '/' + fn.style]; if (fb) { try { t.fontName = fb; } catch (e) {} }
  }
}

// ---------- sections on canvas ----------
const SECTIONS = [];
function Section(name, o = {}) {
  const s = figma.createSection(); s.name = name;
  const cols = o.cols || 6; const gap = o.gap || 120; const pad = 120;
  const st = { node: s, items: [], cols, gap, pad, x: 0, y: 0, rowH: 0, col: 0 };
  st.add = (frame) => {
    s.appendChild(frame);
    if (st.col >= cols) { st.col = 0; st.x = 0; st.y += st.rowH + gap + 60; st.rowH = 0; }
    frame.x = pad + st.x; frame.y = pad + 80 + st.y;
    st.x += frame.width + gap; st.rowH = Math.max(st.rowH, frame.height); st.col++;
    st.items.push(frame); return frame;
  };
  st.newRow = () => { if (st.col) { st.col = cols; } };
  st.finish = async () => {
    let maxX = 0, maxY = 0;
    for (const f of st.items) { maxX = Math.max(maxX, f.x + f.width); maxY = Math.max(maxY, f.y + f.height); }
    const t = await T(name, 'Display', '#FFFFFF', { size: 64, name: 'Section Title' }); s.appendChild(t); t.x = pad; t.y = 40;
    s.resizeWithoutConstraints(Math.max(maxX + pad, 1600), maxY + pad);
    s.fills = [S('#0E0F14')];
  };
  SECTIONS.push(st);
  return st;
}
function stackSections(list, x0 = 0, y0 = 0, gap = 400) {
  let y = y0; for (const st of list) { st.node.x = x0; st.node.y = y; y += st.node.height + gap; }
}

// ---------- prototype links ----------
function inInstance(n) { let p = n.parent; while (p && p.type !== 'PAGE' && p.type !== 'SECTION') { if (p.type === 'INSTANCE') return true; p = p.parent; } return false; }
function screenOf(n) { let p = n; while (p.parent && p.parent.type !== 'SECTION' && p.parent.type !== 'PAGE') p = p.parent; return p; }
// link(node, destName | 'BACK', opts)
function link(node, dest, o = {}) { if (node) LINKS.push({ node, dest, o }); }
const TR = {
  smart: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.35 },
  spring: { type: 'SMART_ANIMATE', easing: { type: 'GENTLE' }, duration: 0.6 },
  dissolve: { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.25 },
  pushL: { type: 'PUSH', direction: 'LEFT', matchLayers: true, easing: { type: 'EASE_IN_AND_OUT' }, duration: 0.35 },
  pushR: { type: 'PUSH', direction: 'RIGHT', matchLayers: true, easing: { type: 'EASE_IN_AND_OUT' }, duration: 0.35 },
  up: { type: 'MOVE_IN', direction: 'TOP', matchLayers: false, easing: { type: 'EASE_OUT' }, duration: 0.35 },
};
async function applyLinks() {
  const byTarget = new Map();
  let ok = 0, miss = 0;
  for (const l of LINKS) {
    try {
      let target = l.node;
      if (inInstance(target) || target.type === 'TEXT' && inInstance(target)) {
        const scr = screenOf(target); const bb = target.absoluteBoundingBox, sb = scr.absoluteBoundingBox;
        const h = figma.createFrame(); h.name = 'Hotspot → ' + (l.dest === 'BACK' ? 'Back' : l.dest); h.fills = [];
        h.resize(Math.max(8, bb.width), Math.max(8, bb.height)); scr.appendChild(h);
        if (scr.layoutMode && scr.layoutMode !== 'NONE') h.layoutPositioning = 'ABSOLUTE';
        h.x = bb.x - sb.x; h.y = bb.y - sb.y; target = h;
      }
      let action;
      const trig0 = l.o.trigger || { type: 'ON_CLICK' };
      if (l.dest === 'BACK' && trig0.type === 'ON_DRAG') continue; // Figma only allows drag → navigate
      if (l.dest !== 'BACK' && R[l.dest] && R[l.dest] === screenOf(l.node) && trig0.type !== 'AFTER_TIMEOUT') continue; // already on that screen
      if (l.dest === 'BACK') action = { type: 'BACK' };
      else {
        const d = R[l.dest]; if (!d) { miss++; ERR.push('Missing link target: ' + l.dest); continue; }
        action = { type: 'NODE', destinationId: d.id, navigation: 'NAVIGATE', transition: l.o.tr || TR.smart, resetScrollPosition: true };
      }
      const trig = l.o.trigger || { type: 'ON_CLICK' };
      const list = byTarget.get(target) || [];
      const acts = [];
      if (l.o.setVar && V[l.o.setVar[0]]) acts.push({ type: 'SET_VARIABLE', variableId: V[l.o.setVar[0]].id, variableValue: { type: l.o.setVar[2] || 'STRING', resolvedType: l.o.setVar[2] || 'STRING', value: l.o.setVar[1] } });
      acts.push(action);
      list.push({ trigger: trig, actions: acts });
      byTarget.set(target, list); ok++;
    } catch (e) { ERR.push('link ' + l.dest + ': ' + e.message); }
  }
  for (const [t, reactions] of byTarget) {
    try { await t.setReactionsAsync(reactions); } catch (e) { ERR.push('setReactions ' + t.name + ': ' + e.message); }
  }
  return { ok, miss };
}

async function step(name, fn) {
  try { log('▸ ' + name); await fn(); }
  catch (e) { ERR.push(name + ': ' + (e && e.message ? e.message : String(e))); }
}
// ============================================================================
// Foundations: pages, variables, styles, icons and the component library.
// Every builder is idempotent: it only creates what is missing, so the plugin
// can run on the already-started FigmaOS file or on a brand-new blank file.
// ============================================================================
const PAGE_NAMES = ['◆ FigmaOS — Experience & Prototype', '◆ Design System · Components · Icons', '◆ Animations · Flows · Responsive'];

async function ensurePages() {
  const root = figma.root;
  if (root.children.length === 1 && root.children[0].name !== PAGE_NAMES[0]) root.children[0].name = PAGE_NAMES[0];
  for (let i = 0; i < 3; i++) {
    if (!root.children[i]) {
      try { const p = figma.createPage(); p.name = PAGE_NAMES[i]; }
      catch (e) { ERR.push('Page limit: ' + e.message + ' — content will share existing pages.'); }
    }
  }
  PAGES = [0, 1, 2].map((i) => root.children[Math.min(i, root.children.length - 1)]);
}

async function ensureVariables() {
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  if (!cols.find((c) => c.name === 'Theme')) {
    const mk = (col, name, type, val, scopes) => { const v = figma.variables.createVariable(name, col, type); v.setValueForMode(col.modes[0].modeId, val); if (scopes) v.scopes = scopes; return v; };
    const theme = figma.variables.createVariableCollection('Theme');
    const cv = {
      'bg/base': ['#0B0C10', '#F4F5F8'], 'bg/elevated': ['#14161C', '#FFFFFF'],
      'surface/1': ['#1B1E26', '#FFFFFF'], 'surface/2': ['#242833', '#EEF0F4'], 'surface/glass': ['#1C1F28', '#FFFFFF'],
      'border/subtle': ['#2C313D', '#E1E4EA'],
      'text/primary': ['#FFFFFF', '#0E1016'], 'text/secondary': ['#A3A9B8', '#5B6272'], 'text/tertiary': ['#6B7283', '#8D93A1'],
    };
    for (const [k, [d, l]] of Object.entries(cv)) {
      const sc = k.startsWith('text') ? ['TEXT_FILL'] : k.startsWith('border') ? ['STROKE_COLOR'] : ['FRAME_FILL', 'SHAPE_FILL'];
      mk(theme, 'dark/' + k, 'COLOR', H(d), sc); mk(theme, 'light/' + k, 'COLOR', H(l), sc);
    }
    const acc = figma.variables.createVariableCollection('Accent');
    const accents = { blue: ['#3B82F6', '#93C5FD'], purple: ['#8B5CF6', '#C4B5FD'], cyan: ['#06B6D4', '#67E8F9'], pink: ['#EC4899', '#F9A8D4'], green: ['#22C55E', '#86EFAC'], orange: ['#F97316', '#FDBA74'] };
    for (const [n, [p, s]] of Object.entries(accents)) { mk(acc, 'accent/' + n, 'COLOR', H(p), ['ALL_FILLS', 'STROKE_COLOR']); mk(acc, 'accent/' + n + '-soft', 'COLOR', H(s), ['ALL_FILLS', 'STROKE_COLOR']); }
    mk(acc, 'accent/primary', 'COLOR', H('#3B82F6'), ['ALL_FILLS', 'STROKE_COLOR']);
    const dims = figma.variables.createVariableCollection('Dimensions');
    for (const s of [0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64]) mk(dims, 'space/' + s, 'FLOAT', s, ['GAP', 'WIDTH_HEIGHT']);
    for (const [n, s] of [['xs', 6], ['sm', 10], ['md', 14], ['lg', 20], ['xl', 28], ['2xl', 40], ['full', 999]]) mk(dims, 'radius/' + n, 'FLOAT', s, ['CORNER_RADIUS']);
    for (const [n, s] of [['fast', 120], ['base', 220], ['slow', 360], ['spring', 480]]) mk(dims, 'motion/' + n, 'FLOAT', s, null);
    for (const [n, s] of [['display', 56], ['h1', 40], ['h2', 28], ['h3', 20], ['body', 15], ['caption', 13], ['small', 11]]) mk(dims, 'type/' + n, 'FLOAT', s, ['FONT_SIZE']);
    const state = figma.variables.createVariableCollection('System State');
    mk(state, 'darkMode', 'BOOLEAN', true, null); mk(state, 'accentName', 'STRING', 'blue', null);
  }
  V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
}

async function ensureStyles() {
  const have = await figma.getLocalTextStylesAsync();
  if (!have.find((s) => s.name.startsWith('FigmaOS/'))) {
    const ts = [['Display', 'Geist', 'Bold', 56, -3, 64], ['Heading 1', 'Geist', 'SemiBold', 40, -2, 48], ['Heading 2', 'Inter', 'Semi Bold', 28, -1.5, 34], ['Heading 3', 'Inter', 'Semi Bold', 20, -1, 26], ['Body', 'Inter', 'Regular', 15, 0, 22], ['Body Strong', 'Inter', 'Semi Bold', 15, 0, 22], ['Body Medium', 'Inter', 'Medium', 15, 0, 22], ['Caption', 'Inter', 'Regular', 13, 0, 18], ['Caption Medium', 'Inter', 'Medium', 13, 0, 18], ['Small', 'Inter', 'Medium', 11, 2, 14], ['Mono', 'JetBrains Mono', 'Regular', 13, 0, 20]];
    for (const [n, f, st, sz, ls, lh] of ts) { const s = figma.createTextStyle(); s.name = 'FigmaOS/' + n; s.fontName = font(f, st); s.fontSize = sz; s.letterSpacing = { unit: 'PERCENT', value: ls }; s.lineHeight = { unit: 'PIXELS', value: lh }; }
  }
  const effs = await figma.getLocalEffectStylesAsync();
  if (!effs.find((s) => s.name.startsWith('FigmaOS/'))) {
    const es = [['Elevation/1', [SH(1, 2, 0.18), SH(4, 12, 0.12)]], ['Elevation/2', [SH(2, 6, 0.2), SH(12, 32, 0.22)]], ['Elevation/3 Window', [SH(4, 12, 0.25), SH(30, 80, 0.45)]], ['Elevation/4 Modal', [SH(8, 24, 0.3), SH(40, 120, 0.55)]], ['Glass/Blur 24', [BB(24)]], ['Glass/Blur 48 + Shadow', [BB(48), SH(20, 60, 0.35)]], ['Glow/Accent', [SH(0, 32, 0.55, '#3B82F6')]]];
    for (const [n, e] of es) { const s = figma.createEffectStyle(); s.name = 'FigmaOS/' + n; s.effects = e; }
  }
  TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name.replace('FigmaOS/', '')] = s;
  ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name.replace('FigmaOS/', '')] = s;
}

const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  notes: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  terminal: '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  calculator: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M16 14v4"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  weather: '<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  wifi: '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
  bluetooth: '<path d="m7 7 10 10-5 5V2l5 5L7 17"/>',
  battery: '<rect width="16" height="10" x="2" y="7" rx="2"/><path d="M22 11v2"/><path d="M6 11v2"/><path d="M10 11v2"/>',
  volume: '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  signal: '<path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 4v16"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  flashlight: '<path d="M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z"/><path d="M6 6h12"/><path d="M12 12v.01"/>',
  record: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>', 'chevron-right': '<path d="m9 18 6-6-6-6"/>', 'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  play: '<path d="M6 3l14 9-14 9z"/>', pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
  'skip-forward': '<path d="M5 4l10 8-10 8z"/><path d="M19 5v14"/>', 'skip-back': '<path d="M19 20 9 12l10-8z"/><path d="M5 19V5"/>',
  shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  smartphone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  storage: '<path d="M22 12H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><path d="M6 16h.01"/><path d="M10 16h.01"/>',
  accessibility: '<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1"/><path d="m5 8 3-3 5.5 3-2.36 3.5"/><path d="M4.24 14.5a5 5 0 0 0 6.88 6"/><path d="M13.76 17.5a5 5 0 0 0-6.88-6"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  video: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  timer: '<path d="M10 2h4"/><path d="M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
  wind: '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  rain: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  edit: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',
  bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8"/>', italic: '<path d="M19 4h-9"/><path d="M14 20H5"/><path d="M15 4 9 20"/>', underline: '<path d="M6 4v6a6 6 0 0 0 12 0V4"/><path d="M4 20h16"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', 'arrow-left': '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', 'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  stack: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>',
  code: '<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>',
  gamepad: '<path d="M6 12h4"/><path d="M8 10v4"/><path d="M15 13h.01"/><path d="M18 11h.01"/><rect width="20" height="12" x="2" y="6" rx="2"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
  sliders: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
  maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
  'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  palette: '<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
};

function findSection(page, name) { return page.children.find((n) => n.type === 'SECTION' && n.name === name); }

async function ensureIcons() {
  const page = PAGES[1];
  const have = page.findAllWithCriteria({ types: ['COMPONENT'] }).filter((c) => c.name.startsWith('icon/'));
  if (have.length < 20) {
    let sec = findSection(page, '11 — Icons'); if (!sec) { sec = figma.createSection(); sec.name = '11 — Icons'; page.appendChild(sec); }
    let i = 0; const cols = 12;
    const bg = RECT(cols * 72 + 40, Math.ceil(Object.keys(ICON_PATHS).length / cols) * 72 + 48, '#14161C', { r: 24, name: 'Icon board bg' }); sec.appendChild(bg); bg.x = 40; bg.y = 80;
    for (const [n, body] of Object.entries(ICON_PATHS)) {
      const fr = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`);
      const c = figma.createComponentFromNode(fr); c.name = 'icon/' + n; c.fills = [];
      c.description = `FigmaOS line icon "${n}" — 24px grid, 2px stroke.`;
      sec.appendChild(c); c.x = 80 + (i % cols) * 72; c.y = 120 + Math.floor(i / cols) * 72; i++;
    }
    sec.resizeWithoutConstraints(cols * 72 + 120, Math.ceil(i / cols) * 72 + 180);
  }
  IC = {}; for (const c of page.findAllWithCriteria({ types: ['COMPONENT'] })) if (c.name.startsWith('icon/')) IC[c.name.slice(5)] = c;
}

function refreshComponents() {
  SETS = {}; COMPS = {};
  for (const c of PAGES[1].findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
    if (c.type === 'COMPONENT_SET') SETS[c.name] = c;
    else if (c.parent && c.parent.type !== 'COMPONENT_SET' && !c.name.startsWith('icon/')) COMPS[c.name] = c;
  }
}
// ============================================================================
// Component library (page "Design System · Components · Icons", section 10).
// ============================================================================
const WALL_STYLES = {
  Aurora: { base: '#07080D', blobs: [[900, 700, -150, -250, '#3B82F6', 0.55], [800, 800, 700, 50, '#8B5CF6', 0.5], [650, 520, 250, 520, '#06B6D4', 0.35], [520, 520, 1080, -160, '#EC4899', 0.32]] },
  Nebula: { base: '#0A0612', blobs: [[1000, 800, -200, 200, '#7C3AED', 0.55], [700, 700, 800, -200, '#EC4899', 0.45], [600, 600, 500, 450, '#F97316', 0.22], [500, 500, 1100, 500, '#3B82F6', 0.35]] },
  Ocean: { base: '#03121A', blobs: [[1100, 700, -200, -150, '#0EA5E9', 0.5], [800, 700, 800, 350, '#06B6D4', 0.45], [600, 500, 300, 600, '#2563EB', 0.45], [400, 400, 1150, -100, '#22C55E', 0.2]] },
  Sunset: { grad: ['#1E1B4B', '#7C3AED', '#F97316', '#FDBA74'], sun: true, ridges: [['#3B1D5A', [[0, 0.72], [0.15, 0.6], [0.3, 0.7], [0.48, 0.55], [0.65, 0.68], [0.82, 0.58], [1, 0.7]]], ['#1A0F2E', [[0, 0.85], [0.2, 0.74], [0.38, 0.82], [0.6, 0.72], [0.8, 0.84], [1, 0.78]]]] },
  Alpine: { grad: ['#0F172A', '#1E3A8A', '#38BDF8', '#BAE6FD'], ridges: [['#334155', [[0, 0.62], [0.12, 0.45], [0.22, 0.55], [0.36, 0.32], [0.5, 0.52], [0.62, 0.4], [0.78, 0.56], [0.9, 0.42], [1, 0.5]]], ['#1E293B', [[0, 0.78], [0.18, 0.6], [0.32, 0.72], [0.5, 0.58], [0.7, 0.74], [0.86, 0.62], [1, 0.7]]], ['#0B1220', [[0, 0.9], [0.25, 0.8], [0.5, 0.88], [0.75, 0.78], [1, 0.86]]]] },
  Daylight: { base: '#EEF1F8', blobs: [[900, 700, -150, -250, '#93C5FD', 0.7], [800, 800, 700, 50, '#C4B5FD', 0.6], [650, 520, 250, 520, '#67E8F9', 0.45], [520, 520, 1080, -160, '#F9A8D4', 0.5]] },
};

async function ensureComponents() {
  const page = PAGES[1];
  let sec = findSection(page, '10 — Components');
  if (!sec) { sec = figma.createSection(); sec.name = '10 — Components'; page.appendChild(sec); sec.x = 1200; sec.y = 0; sec.resizeWithoutConstraints(4600, 5400); }
  refreshComponents();
  const toComp = (f, name) => { const c = figma.createComponentFromNode(f); c.name = name; const a = c.children.find((n) => n.type === 'INSTANCE' && n.name.startsWith('App Icon')); if (a) a.isExposedInstance = true; return c; };
  const setBox = (s, dir = 'HORIZONTAL', bg = '#0B0C10') => { s.layoutMode = dir; s.itemSpacing = 16; s.counterAxisSpacing = 16; s.paddingTop = s.paddingLeft = s.paddingRight = s.paddingBottom = 20; s.fills = [S(bg)]; s.cornerRadius = 16; };
  const place = (n, x, y) => { sec.appendChild(n); n.x = x; n.y = y; };
  const lbl = (i) => Object.keys(i.componentProperties).find((k) => k.startsWith('Label'));

  if (!SETS['App Icon']) {
    const comps = [];
    for (const [name, ic, c1, c2] of APPS) {
      const c = figma.createComponent(); c.name = 'App=' + name; c.resize(64, 64); c.cornerRadius = 16; c.cornerSmoothing = 0.6; c.clipsContent = true;
      c.fills = [LG([c1, c2])]; c.strokes = [S('#FFFFFF', 0.16)]; c.strokeWeight = 1; c.strokeAlign = 'INSIDE';
      const hl = RECT(64, 32, null, { name: 'Highlight' }); hl.fills = [LG(['#FFFFFF', '#FFFFFF'], 'v', [0.28, 0])]; c.appendChild(hl);
      const i = icon(ic, 32, name === 'Terminal' ? '#4ADE80' : '#FFFFFF'); c.appendChild(i); i.x = 16; i.y = 16; i.name = 'Glyph';
      c.effects = [SH(4, 10, 0.25)]; sec.appendChild(c); comps.push(c);
    }
    const set = figma.combineAsVariants(comps, sec); set.name = 'App Icon';
    set.description = 'FigmaOS application icon. 64px squircle with gradient, glass highlight and line glyph.';
    set.layoutMode = 'HORIZONTAL'; set.layoutWrap = 'WRAP'; set.itemSpacing = 24; set.counterAxisSpacing = 24; set.paddingTop = set.paddingLeft = set.paddingRight = set.paddingBottom = 32;
    set.resize(8 * 88 + 40, 300); set.primaryAxisSizingMode = 'FIXED'; set.counterAxisSizingMode = 'AUTO'; set.fills = [S('#0B0C10')]; set.cornerRadius = 24; place(set, 40, 100);
    refreshComponents();
  }
  if (!SETS['Wallpaper']) {
    const wps = [];
    for (const dev of ['Phone']) {
      const W = dev === 'Laptop' ? 1440 : 390, Hh = dev === 'Laptop' ? 900 : 844;
      for (const [st, cfg] of Object.entries(WALL_STYLES)) {
        const c = figma.createComponent(); c.name = `Device=${dev}, Style=${st}`; c.resize(W, Hh); c.clipsContent = true;
        if (cfg.base) {
          c.fills = [S(cfg.base)];
          const sx = dev === 'Phone' ? 0.55 : 1, sy = dev === 'Phone' ? 1.1 : 1;
          for (const b of cfg.blobs) { const e = figma.createEllipse(); e.resize(b[0] * sx, b[1] * sy); e.x = b[2] * sx; e.y = b[3] * sy; e.fills = [S(b[4], b[5])]; e.effects = [LB(140 * Math.min(sx, sy) + 40)]; c.appendChild(e); }
        } else {
          c.fills = [LG(cfg.grad, 'v')];
          if (cfg.sun) { const r = dev === 'Laptop' ? 260 : 200; const s = CIRC(r, null, { name: 'Sun' }); s.x = W / 2 - r / 2; s.y = Hh * 0.42; s.fills = [LG(['#FEF3C7', '#FB923C'], 'v')]; s.effects = [SH(0, 80, 0.8, '#FB923C')]; c.appendChild(s); }
          for (const [col, pts] of cfg.ridges) {
            const d = 'M' + pts.map(([x, y]) => `${x * W} ${y * Hh}`).join(' L') + ` L${W} ${Hh} L0 ${Hh} Z`;
            const v = svg(`<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="${col}"/></svg>`, 'Ridge'); c.appendChild(v); v.x = 0; v.y = 0;
          }
        }
        const vg = RECT(W, Hh, null, { name: 'Vignette' }); vg.fills = [LG(['#000000', '#000000'], 'v', [0, st === 'Daylight' ? 0.04 : 0.28])]; c.appendChild(vg);
        sec.appendChild(c); wps.push(c);
      }
    }
    const set = figma.combineAsVariants(wps, sec); set.name = 'Wallpaper';
    set.description = 'Dynamic phone wallpapers 390×844: Aurora (default), Nebula, Ocean, Sunset, Alpine, Daylight.';
    let pi = 0; for (const c of set.children) { c.x = 40 + pi * 430; c.y = 40; pi++; }
    set.resizeWithoutConstraints(6 * 430 + 40, 40 + 884); set.fills = [S('#14161C')]; set.cornerRadius = 32; place(set, 40, 420);
    refreshComponents();
  }
  let Y = 3320;
  if (!SETS['Button']) {
    const bv = []; const styleOf = { Primary: { fill: 'accent/primary', txt: '#FFFFFF' }, Secondary: { fill: '#FFFFFF', fo: 0.1, txt: '#FFFFFF', stroke: '#FFFFFF' }, Ghost: { fill: null, txt: 'accent/primary' }, Destructive: { fill: '#EF4444', txt: '#FFFFFF' } };
    for (const variant of ['Primary', 'Secondary', 'Ghost', 'Destructive']) for (const state of ['Default', 'Hover', 'Pressed', 'Disabled']) {
      const s = styleOf[variant];
      const f = AL('H', { name: 'b', gap: 8, p: [0, 20], h: 44, r: 12, align: 'CENTER', justify: 'CENTER', fill: s.fill || undefined, fo: s.fo, stroke: s.stroke, so: 0.14 });
      if (!s.fill) f.fills = [];
      f.appendChild(await T('Continue', 'Body Strong', s.txt));
      if (state === 'Hover') { if (variant === 'Ghost') f.fills = [S('#FFFFFF', 0.06)]; else f.effects = [SH(6, 18, variant === 'Primary' ? 0.45 : 0.15, '#3B82F6')]; }
      if (state === 'Pressed') f.opacity = 0.82; if (state === 'Disabled') f.opacity = 0.38;
      const c = toComp(f, `Variant=${variant}, State=${state}`); bv.push(c); sec.appendChild(c);
    }
    const btn = figma.combineAsVariants(bv, sec); btn.name = 'Button'; const lk = btn.addComponentProperty('Label', 'TEXT', 'Continue');
    for (const c of btn.children) c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: lk };
    btn.layoutMode = 'HORIZONTAL'; btn.layoutWrap = 'WRAP'; btn.itemSpacing = 16; btn.counterAxisSpacing = 16; btn.paddingTop = btn.paddingLeft = btn.paddingRight = btn.paddingBottom = 24; btn.resize(4 * 150 + 72, 100); btn.primaryAxisSizingMode = 'FIXED'; btn.counterAxisSizingMode = 'AUTO'; btn.fills = [S('#0B0C10')]; btn.cornerRadius = 20;
    btn.description = 'Button. Variants: Primary/Secondary/Ghost/Destructive × Default/Hover/Pressed/Disabled.'; place(btn, 40, Y);
  }
  if (!SETS['Toggle']) {
    const tv = [];
    for (const on of [true, false]) {
      const f = F('t', 46, 28, { r: 14 }); f.fills = [on ? VF('accent/primary') : S('#FFFFFF', 0.16)];
      const k = CIRC(22, '#FFFFFF', { name: 'Knob' }); k.x = on ? 21 : 3; k.y = 3; k.effects = [SH(2, 4, 0.3)]; f.appendChild(k);
      const c = toComp(f, `State=${on ? 'On' : 'Off'}`); sec.appendChild(c); tv.push(c);
    }
    const tg = figma.combineAsVariants(tv, sec); tg.name = 'Toggle'; setBox(tg); tg.description = 'Toggle switch. Prototype: click → Change to opposite state.'; place(tg, 740, Y);
  }
  if (!COMPS['Slider']) {
    const f = F('Slider', 260, 28); const tr = RECT(260, 6, '#FFFFFF', { fo: 0.16, r: 3, name: 'Track' }); tr.y = 11;
    const fi = RECT(170, 6, 'accent/primary', { r: 3, name: 'Fill' }); fi.y = 11; const k = CIRC(24, '#FFFFFF', { name: 'Thumb' }); k.x = 158; k.y = 2; k.effects = [SH(2, 6, 0.35)];
    add(f, tr, fi, k); const c = toComp(f, 'Slider'); c.description = 'Range slider. Resize Fill and move Thumb to set value.'; place(c, 920, Y);
  }
  if (!SETS['Search Bar']) {
    const sv = [];
    for (const st of ['Default', 'Focused']) {
      const f = AL('H', { gap: 10, p: [0, 14], h: 40, w: 320, r: 12, align: 'CENTER', fill: '#FFFFFF', fo: st === 'Focused' ? 0.12 : 0.08, stroke: st === 'Focused' ? 'accent/primary' : '#FFFFFF', so: st === 'Focused' ? 1 : 0.1, sw: st === 'Focused' ? 2 : 1 });
      const t = await T('Search apps, files, settings', 'Body', 'dark/text/secondary', { name: 'Placeholder' }); add(f, icon('search', 18, '#A3A9B8'), t); fillW(t);
      const kb = AL('H', { p: [2, 6], r: 6, fill: '#FFFFFF', fo: 0.1, name: 'Shortcut' }); kb.appendChild(await T('⌘ K', 'Small', 'dark/text/secondary')); f.appendChild(kb);
      const c = toComp(f, `State=${st}`); sec.appendChild(c); sv.push(c);
    }
    const sb = figma.combineAsVariants(sv, sec); sb.name = 'Search Bar'; const pk = sb.addComponentProperty('Placeholder', 'TEXT', 'Search apps, files, settings');
    for (const c of sb.children) c.findOne((n) => n.type === 'TEXT' && n.name === 'Placeholder').componentPropertyReferences = { characters: pk };
    setBox(sb, 'VERTICAL'); place(sb, 1220, Y);
  }
  if (!SETS['Input Field']) {
    const iv = [];
    for (const st of ['Default', 'Focused']) {
      const f = AL('V', { gap: 6, w: 320 }); const l = await T('Full name', 'Caption Medium', 'dark/text/secondary', { name: 'Label' });
      const box = AL('H', { p: [0, 14], h: 46, r: 12, align: 'CENTER', fill: '#FFFFFF', fo: 0.06, stroke: st === 'Focused' ? 'accent/primary' : '#FFFFFF', so: st === 'Focused' ? 1 : 0.12, sw: st === 'Focused' ? 2 : 1, name: 'Field' });
      const v = await T('Alex Morgan', 'Body', 'dark/text/primary', { name: 'Value' }); box.appendChild(v); add(f, l, box); fillW(box); fillW(v);
      const c = toComp(f, `State=${st}`); sec.appendChild(c); iv.push(c);
    }
    const inp = figma.combineAsVariants(iv, sec); inp.name = 'Input Field'; const lb = inp.addComponentProperty('Label', 'TEXT', 'Full name'); const vk = inp.addComponentProperty('Value', 'TEXT', 'Alex Morgan');
    for (const c of inp.children) { c.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: lb }; c.findOne((n) => n.name === 'Value').componentPropertyReferences = { characters: vk }; }
    setBox(inp, 'VERTICAL'); place(inp, 1600, Y);
  }
  Y += 260;
  if (!SETS['Segment']) {
    const gv = [];
    for (const sel of [true, false]) {
      const f = AL('H', { p: [7, 16], r: 9, align: 'CENTER', justify: 'CENTER' }); if (sel) { f.fills = [S('#FFFFFF', 0.14)]; f.effects = [SH(1, 3, 0.25)]; }
      f.appendChild(await T('Month', 'Caption Medium', sel ? 'dark/text/primary' : 'dark/text/secondary'));
      const c = toComp(f, `Selected=${sel}`); sec.appendChild(c); gv.push(c);
    }
    const seg = figma.combineAsVariants(gv, sec); seg.name = 'Segment'; const sk = seg.addComponentProperty('Label', 'TEXT', 'Month'); for (const c of seg.children) c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: sk };
    setBox(seg); place(seg, 40, Y);
  }
  if (!SETS['Sidebar Item']) {
    const siv = [];
    for (const sel of [true, false]) {
      const f = AL('H', { gap: 10, p: [8, 12], w: 220, r: 10, align: 'CENTER' }); if (sel) f.fills = [VF('accent/primary', 0.18)];
      const t = await T('Documents', 'Caption Medium', sel ? 'dark/text/primary' : 'dark/text/secondary'); add(f, icon('folder', 18, sel ? '#93C5FD' : '#A3A9B8'), t); fillW(t);
      const c = toComp(f, `Selected=${sel}`); sec.appendChild(c); siv.push(c);
    }
    const si = figma.combineAsVariants(siv, sec); si.name = 'Sidebar Item'; const sik = si.addComponentProperty('Label', 'TEXT', 'Documents'); const swk = si.addComponentProperty('Icon', 'INSTANCE_SWAP', IC['folder'].id);
    for (const c of si.children) { c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: sik }; c.findOne((n) => n.type === 'INSTANCE').componentPropertyReferences = { mainComponent: swk }; }
    setBox(si, 'VERTICAL', '#14161C'); place(si, 280, Y);
  }
  refreshComponents();
  if (!SETS['List Row']) {
    const lv = [];
    for (const acc of ['Chevron', 'Toggle', 'Value']) {
      const f = AL('H', { gap: 12, p: [10, 14], w: 360, align: 'CENTER', name: 'row' });
      const tile = AL('H', { w: 30, h: 30, r: 8, align: 'CENTER', justify: 'CENTER', fill: '#3B82F6', name: 'Icon Tile' }); tile.appendChild(icon('wifi', 17, '#FFFFFF'));
      const t = await T('Wi-Fi', 'Body', 'dark/text/primary', { name: 'Label' }); add(f, tile, t); fillW(t);
      if (acc === 'Chevron') { f.appendChild(await T('FigmaNet 5G', 'Body', 'dark/text/secondary', { name: 'Value' })); f.appendChild(icon('chevron-right', 16, '#6B7283')); }
      if (acc === 'Toggle') f.appendChild(inst('Toggle', { State: 'On' }));
      if (acc === 'Value') f.appendChild(await T('Value', 'Body', 'dark/text/secondary', { name: 'Value' }));
      const c = toComp(f, `Accessory=${acc}`); sec.appendChild(c); lv.push(c);
    }
    const lr = figma.combineAsVariants(lv, sec); lr.name = 'List Row'; const lrk = lr.addComponentProperty('Label', 'TEXT', 'Wi-Fi'); const lrv = lr.addComponentProperty('Value', 'TEXT', 'FigmaNet 5G'); const lrs = lr.addComponentProperty('Icon', 'INSTANCE_SWAP', IC['wifi'].id);
    for (const c of lr.children) { c.findOne((n) => n.name === 'Label').componentPropertyReferences = { characters: lrk }; const vv = c.findOne((n) => n.name === 'Value'); if (vv) vv.componentPropertyReferences = { characters: lrv }; c.findOne((n) => n.type === 'INSTANCE' && n.name.startsWith('icon/')).componentPropertyReferences = { mainComponent: lrs }; }
    setBox(lr, 'VERTICAL', '#1B1E26'); place(lr, 560, Y);
  }
  if (!COMPS['Avatar']) {
    const f = AL('H', { w: 40, h: 40, r: 999, align: 'CENTER', justify: 'CENTER', fill: LG(['#8B5CF6', '#3B82F6']) }); f.appendChild(await T('AM', 'Caption Medium', '#FFFFFF')); f.strokes = [S('#FFFFFF', 0.2)]; f.strokeWeight = 1.5;
    const c = toComp(f, 'Avatar'); const ak = c.addComponentProperty('Initials', 'TEXT', 'AM'); c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: ak }; place(c, 980, Y);
  }
  if (!COMPS['Badge']) {
    const f = AL('H', { p: [2, 7], r: 999, align: 'CENTER', justify: 'CENTER', fill: '#EF4444' }); f.appendChild(await T('3', 'Small', '#FFFFFF'));
    const c = toComp(f, 'Badge'); const bk = c.addComponentProperty('Count', 'TEXT', '3'); c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: bk }; place(c, 1060, Y);
  }
  refreshComponents();
  await ensureChromeComponents(sec, toComp, setBox, place, lbl);
  refreshComponents();
}

async function ensureChromeComponents(sec, toComp, setBox, place, lbl) {
  let Y = 3900;
  if (!COMPS['FigmaOS Logo']) {
    const f = F('logo', 32, 32, { clip: false });
    const d = RECT(22, 22, null, { r: 7, name: 'Diamond' }); d.fills = [LG(['#3B82F6', '#8B5CF6', '#EC4899'])]; d.rotation = -45; d.x = 0.44; d.y = 16; f.appendChild(d);
    const r = CIRC(11, null, { stroke: '#FFFFFF', name: 'Core' }); r.strokeWeight = 2.5; r.x = 10.5; r.y = 10.5; f.appendChild(r);
    const c = toComp(f, 'FigmaOS Logo'); c.description = 'FigmaOS brand mark.'; place(c, 40, Y);
  }
  refreshComponents();
  Y += 140;
  if (!SETS['Status Bar']) {
    const stv = [];
    for (const ct of ['Light', 'Dark']) {
      const col = ct === 'Light' ? '#FFFFFF' : '#0E1016';
      const f = AL('H', { p: [14, 28, 0, 32], w: 390, h: 50, align: 'CENTER' });
      f.appendChild(await T('9:41', 'Body Strong', col, { name: 'Time' })); SP(f);
      f.appendChild(AL('H', { w: 96, h: 28, r: 14, fill: '#000000', name: 'Sensor Island' })); SP(f);
      const ic = AL('H', { gap: 6, align: 'CENTER', name: 'Indicators' }); add(ic, icon('signal', 16, col), icon('wifi', 16, col), icon('battery', 22, col)); f.appendChild(ic);
      const c = toComp(f, `Content=${ct}`); sec.appendChild(c); stv.push(c);
    }
    const sb = figma.combineAsVariants(stv, sec); sb.name = 'Status Bar'; const stk = sb.addComponentProperty('Time', 'TEXT', '9:41'); for (const c of sb.children) c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: stk };
    setBox(sb, 'VERTICAL', '#3B3F4A'); place(sb, 40, Y);
  }
  if (!SETS['Home Indicator']) {
    const hv = [];
    for (const ct of ['Light', 'Dark']) { const f = AL('H', { w: 390, h: 30, align: 'CENTER', justify: 'CENTER' }); f.appendChild(RECT(134, 5, ct === 'Light' ? '#FFFFFF' : '#0E1016', { fo: 0.9, r: 3, name: 'Bar' })); const c = toComp(f, `Content=${ct}`); sec.appendChild(c); hv.push(c); }
    const hi = figma.combineAsVariants(hv, sec); hi.name = 'Home Indicator'; setBox(hi, 'VERTICAL', '#3B3F4A'); place(hi, 500, Y);
  }
  if (!COMPS['Notification']) {
    const f = AL('H', { gap: 12, p: 14, w: 360, r: 20, fill: '#1B1E26', fo: 0.72, stroke: '#FFFFFF', so: 0.1, align: 'MIN' }); f.effects = [BB(40), SH(10, 30, 0.25)];
    const ai = appIcon('Messages', 38); ai.name = 'App Icon';
    const col = AL('V', { gap: 2, name: 'Content' }); const top = AL('H', { gap: 6, name: 'Meta' });
    top.appendChild(await T('Messages', 'Small', 'dark/text/secondary', { name: 'App' })); SP(top); top.appendChild(await T('now', 'Small', 'dark/text/tertiary', { name: 'Time' }));
    const ti = await T('Maya Chen', 'Body Strong', 'dark/text/primary', { name: 'Title' }); const bd = await T('Design review moved to 3 PM — bring the OS prototype!', 'Caption', 'dark/text/secondary', { w: 280, name: 'Body' });
    add(col, top, ti, bd); add(f, ai, col); fillW(col); fillW(top); fillW(bd);
    const c = toComp(f, 'Notification');
    for (const [k, v] of [['App', 'Messages'], ['Time', 'now'], ['Title', 'Maya Chen'], ['Body', 'Design review moved to 3 PM — bring the OS prototype!']]) { const key = c.addComponentProperty(k, 'TEXT', v); c.findOne((x) => x.type === 'TEXT' && x.name === k).componentPropertyReferences = { characters: key }; }
    place(c, 880, Y);
  }
  Y += 200;
  refreshComponents();
  if (!COMPS['Dialog']) {
    const f = AL('V', { gap: 16, p: 28, w: 420, r: 24, fill: '#1B1E26', fo: 0.96, stroke: '#FFFFFF', so: 0.1, align: 'MIN' }); f.effects = [BB(40), SH(30, 90, 0.5)];
    const ib = AL('H', { w: 48, h: 48, r: 14, align: 'CENTER', justify: 'CENTER', fill: 'accent/primary', fo: 0.18, name: 'Icon Badge' }); ib.appendChild(icon('smartphone', 24, '#93C5FD'));
    const ti = await T('Switch to Phone experience?', 'Heading 3', 'dark/text/primary', { w: 364, name: 'Title' });
    const bd = await T('FigmaOS will reload with the Phone interface. Your apps, files and settings stay in sync across devices.', 'Body', 'dark/text/secondary', { w: 364, name: 'Body' });
    const row = AL('H', { gap: 10, justify: 'MAX', name: 'Actions' });
    const b1 = button('Cancel', 'Secondary'); b1.name = 'Cancel'; const b2 = button('Switch', 'Primary'); b2.name = 'Confirm';
    add(row, b1, b2); add(f, ib, ti, bd, row); fillW(row); fillW(ti); fillW(bd);
    const c = toComp(f, 'Dialog');
    const k1 = c.addComponentProperty('Title', 'TEXT', 'Switch to Phone experience?'), k2 = c.addComponentProperty('Body', 'TEXT', 'FigmaOS will reload with the Phone interface. Your apps, files and settings stay in sync across devices.');
    c.findOne((x) => x.type === 'TEXT' && x.name === 'Title').componentPropertyReferences = { characters: k1 }; c.findOne((x) => x.type === 'TEXT' && x.name === 'Body').componentPropertyReferences = { characters: k2 };
    place(c, 40, Y);
  }
  if (!COMPS['Context Menu']) {
    const f = AL('V', { gap: 2, p: 6, w: 230, r: 14, fill: '#1B1E26', fo: 0.9, stroke: '#FFFFFF', so: 0.12 }); f.effects = [BB(30), SH(14, 40, 0.4)];
    for (const it of [['Open', 'arrow-right', '↵'], ['Get Info', 'info', '⌘I'], ['Rename', 'edit', ''], ['Add to Home Screen', 'pin', ''], null, ['Move to Trash', 'trash', '⌘⌫']]) {
      if (!it) { f.appendChild(DIV(218, '#FFFFFF', 0.1)); continue; }
      const r = AL('H', { gap: 10, p: [7, 10], r: 8, align: 'CENTER', name: 'Item/' + it[0] }); if (it[0] === 'Open') r.fills = [VF('accent/primary', 0.9)];
      const red = it[0] === 'Move to Trash'; add(r, icon(it[1], 15, red ? '#F87171' : '#E5E7EB'), await T(it[0], 'Caption Medium', red ? '#F87171' : '#FFFFFF')); SP(r); r.appendChild(await T(it[2] || ' ', 'Caption', '#FFFFFF', { op: 0.5 }));
      f.appendChild(r); fillW(r);
    }
    const c = toComp(f, 'Context Menu'); place(c, 520, Y);
  }
  if (!SETS['Control Tile']) {
    const ctv = [];
    for (const st of ['On', 'Off']) { const f = AL('V', { gap: 6, w: 72, align: 'CENTER' }); const b = AL('H', { w: 62, h: 62, r: 999, align: 'CENTER', justify: 'CENTER', fill: st === 'On' ? 'accent/primary' : '#FFFFFF', fo: st === 'On' ? 1 : 0.14, name: 'Button' }); b.appendChild(icon('wifi', 24, '#FFFFFF')); add(f, b, await T('Wi-Fi', 'Small', '#FFFFFF', { align: 'CENTER', name: 'Label' })); const c = toComp(f, `State=${st}`); sec.appendChild(c); ctv.push(c); }
    const ct = figma.combineAsVariants(ctv, sec); ct.name = 'Control Tile'; const ctk = ct.addComponentProperty('Label', 'TEXT', 'Wi-Fi'); const cts = ct.addComponentProperty('Icon', 'INSTANCE_SWAP', IC['wifi'].id);
    for (const c of ct.children) { c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: ctk }; c.findOne((n) => n.type === 'INSTANCE').componentPropertyReferences = { mainComponent: cts }; }
    setBox(ct, 'HORIZONTAL', '#1B1E26'); place(ct, 800, Y);
  }
  Y += 320;
  if (!SETS['Mobile App Header']) {
    const mhv = [];
    for (const sty of ['Large', 'Inline']) {
      const f = AL('V', { gap: 6, p: [6, 20, 10, 20], w: 390 });
      const row = AL('H', { gap: 8, align: 'CENTER', name: 'Nav Row' }); const back = AL('H', { gap: 2, align: 'CENTER', name: 'Back' }); add(back, icon('chevron-left', 22, '#60A5FA'), await T('Back', 'Body', 'accent/primary'));
      const mid = await T('Title', 'Body Strong', 'dark/text/primary', { name: 'Inline Title', align: 'CENTER' }); if (sty === 'Large') mid.opacity = 0;
      const act = AL('H', { w: 32, h: 32, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', fo: 0.1, name: 'Action' }); act.appendChild(icon('plus', 18, '#FFFFFF'));
      add(row, back, mid, act); fillW(mid); f.appendChild(row); fillW(row);
      const lt = await T('Title', 'Heading 1', 'dark/text/primary', { name: 'Large Title', size: 34 }); if (sty === 'Inline') lt.visible = false; f.appendChild(lt);
      const c = toComp(f, `Style=${sty}`); sec.appendChild(c); mhv.push(c);
    }
    const mh = figma.combineAsVariants(mhv, sec); mh.name = 'Mobile App Header'; const mhk = mh.addComponentProperty('Title', 'TEXT', 'Title'); for (const c of mh.children) for (const t of c.findAll((n) => n.type === 'TEXT' && n.name.includes('Title'))) t.componentPropertyReferences = { characters: mhk };
    setBox(mh, 'VERTICAL'); place(mh, 40, Y);
  }
  if (!COMPS['Mobile Tab Bar']) {
    const f = AL('H', { p: [8, 12, 26, 12], w: 390, justify: 'SPACE_BETWEEN', fill: '#14161C', fo: 0.85, stroke: '#FFFFFF', so: 0.06 }); f.effects = [BB(30)];
    for (const [l, ic, a] of [['Home', 'home', true], ['Search', 'search', false], ['Library', 'layers', false], ['Profile', 'user', false]]) { const t = AL('V', { gap: 3, w: 80, align: 'CENTER', name: 'Tab/' + l }); add(t, icon(ic, 22, a ? '#60A5FA' : '#8D93A1'), await T(l, 'Small', a ? 'accent/primary' : 'dark/text/tertiary')); f.appendChild(t); }
    const c = toComp(f, 'Mobile Tab Bar'); place(c, 500, Y);
  }
  // extra reusable pieces used by the screens
  Y += 300;
  if (!COMPS['Widget']) {
    const f = AL('V', { gap: 8, p: 16, w: 170, h: 170, r: 24, fill: '#FFFFFF', fo: 0.12, stroke: '#FFFFFF', so: 0.16 }); f.effects = [BB(30)];
    f.appendChild(await T('Widget', 'Caption Medium', '#FFFFFF', { op: 0.7, name: 'Label' }));
    const c = toComp(f, 'Widget'); c.description = 'Glass widget container (2×2 home-screen widget). Fill with content.'; place(c, 40, Y);
  }
  if (!COMPS['Card']) {
    const f = AL('V', { gap: 8, p: 20, w: 300, r: 20, fill: 'dark/surface/1', stroke: '#FFFFFF', so: 0.08 }); f.effects = [SH(4, 16, 0.15)];
    add(f, await T('Card title', 'Body Strong', 'dark/text/primary', { name: 'Title' }), await T('Supporting text for the card content.', 'Caption', 'dark/text/secondary', { name: 'Body' }));
    const c = toComp(f, 'Card'); const k1 = c.addComponentProperty('Title', 'TEXT', 'Card title'), k2 = c.addComponentProperty('Body', 'TEXT', 'Supporting text for the card content.');
    c.findOne((n) => n.name === 'Title').componentPropertyReferences = { characters: k1 }; c.findOne((n) => n.name === 'Body').componentPropertyReferences = { characters: k2 }; place(c, 260, Y);
  }
  if (!COMPS['Toolbar Button']) {
    const f = AL('H', { w: 32, h: 32, r: 8, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', fo: 0.06 }); f.appendChild(icon('chevron-left', 18, '#D1D5DB'));
    const c = toComp(f, 'Toolbar Button'); const k = c.addComponentProperty('Icon', 'INSTANCE_SWAP', IC['chevron-left'].id); c.findOne((n) => n.type === 'INSTANCE').componentPropertyReferences = { mainComponent: k }; place(c, 600, Y);
  }
}

// ============================================================================
// Maintenance of the library built in the first MCP pass (phone-only cleanup).
// ============================================================================
// Repairs for the first MCP-built pass (empty spacers that hug to 100px, lost opacities).
async function repairComponents() {
  let n = 0;
  for (const f of PAGES[1].findAllWithCriteria({ types: ['FRAME'] })) {
    if (f.children.length === 0 && f.layoutMode !== 'NONE' && f.parent && f.parent.layoutMode && f.parent.layoutMode !== 'NONE' && f.name !== 'Sensor Island') {
      try {
        if (f.parent.layoutMode === 'HORIZONTAL') { f.resize(f.width, 1); f.layoutSizingHorizontal = 'FILL'; } else { f.resize(1, f.height); f.layoutSizingVertical = 'FILL'; }
        if (f.name === 'Group') f.name = 'Spacer'; n++;
      } catch (e) {}
    }
  }
  const fixOp = (node, o) => { if (!node || !node.fills || !node.fills.length) return; const fl = JSON.parse(JSON.stringify(node.fills)); if (fl[0].opacity === 1) { fl[0].opacity = o; node.fills = fl; n++; } };
  for (const b of PAGES[1].findAll((x) => x.name === 'Icon Badge')) fixOp(b, 0.18);
  const si = SETS['Sidebar Item']; if (si) fixOp(si.children.find((c) => c.name === 'Selected=true'), 0.18);
  const cm = COMPS['Context Menu']; if (cm) fixOp(cm.findOne((x) => x.name === 'Item/Open'), 0.9);
  return n;
}

// FigmaOS is phone-only: remove the desktop OS pieces built in the first MCP pass.
const LAPTOP_ONLY = ['Window Control', 'Window Title Bar', 'Menu Bar', 'Dock Item', 'Dock', 'Browser Tab'];
function removeDesktopOS() {
  let n = 0;
  for (const c of PAGES[1].findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
    if (c.removed) continue;
    if (LAPTOP_ONLY.includes(c.name) && (c.type === 'COMPONENT_SET' || c.parent.type !== 'COMPONENT_SET')) { c.remove(); n++; }
  }
  const wp = PAGES[1].findAllWithCriteria({ types: ['COMPONENT_SET'] }).find((s) => s.name === 'Wallpaper');
  if (wp) {
    for (const v of wp.children.slice()) if (v.name.includes('Device=Laptop')) { v.remove(); n++; }
    let pi = 0; for (const c of wp.children) { c.x = 40 + pi * 430; c.y = 40; pi++; }
    wp.resizeWithoutConstraints(pi * 430 + 40, 40 + 884);
  }
  const ic = IC['laptop']; if (ic) { ic.remove(); delete IC['laptop']; n++; }
  const dv = V['device']; if (dv) { dv.remove(); delete V['device']; n++; }
  refreshComponents();
  return n;
}

// Phone-only copy for the shared Dialog (the first pass said "Switch to Phone experience?").
async function retargetDialog() {
  const d = COMPS['Dialog']; if (!d) return;
  await prepText(d);
  const defs = d.componentPropertyDefinitions; const upd = {};
  for (const k of Object.keys(defs)) {
    if (k.startsWith('Title')) upd[k] = 'Reset network settings?';
    if (k.startsWith('Body')) upd[k] = 'Wi-Fi passwords and Bluetooth pairings will be removed from this phone. This can’t be undone.';
  }
  for (const [k, v] of Object.entries(upd)) d.editComponentProperty(k, { defaultValue: v });
  const t = d.findOne((n) => n.type === 'TEXT' && n.name === 'Title'); if (t) t.characters = upd[Object.keys(upd).find((k) => k.startsWith('Title'))];
  const b = d.findOne((n) => n.type === 'TEXT' && n.name === 'Body'); if (b) b.characters = upd[Object.keys(upd).find((k) => k.startsWith('Body'))];
  const ib = d.findOne((n) => n.name === 'Icon Badge'); const ic = ib && ib.findOne((n) => n.type === 'INSTANCE'); if (ic && IC.wifi) ic.swapComponent(IC.wifi);
  const ok = d.findOne((n) => n.name === 'Confirm'); if (ok) setText(ok, { Label: 'Reset' });
}

// Lay the component library out as a tidy grid on a dark section so it reads well on a phone.
function tidyLibrary() {
  const page = PAGES[1];
  const sec = findSection(page, '10 — Components'); const icons = findSection(page, '11 — Icons');
  if (icons) { icons.fills = [S('#0E0F14')]; icons.x = 0; icons.y = 0; for (const t of icons.findAll((n) => n.type === 'TEXT')) t.fills = [S('#FFFFFF')]; }
  if (!sec) return;
  const items = sec.children.filter((n) => n.type !== 'TEXT').sort((a, b) => (b.width * b.height) - (a.width * a.height));
  const MAXW = 2600, GAP = 80, PAD = 120; let x = PAD, y = PAD + 100, rowH = 0;
  for (const n of items) {
    if (x > PAD && x + n.width > MAXW) { x = PAD; y += rowH + GAP; rowH = 0; }
    n.x = x; n.y = y; x += n.width + GAP; rowH = Math.max(rowH, n.height);
  }
  let title = sec.children.find((n) => n.type === 'TEXT' && n.name === 'Section Title');
  sec.fills = [S('#0E0F14')];
  sec.resizeWithoutConstraints(Math.max(MAXW, ...items.map((n) => n.x + n.width)) + PAD, y + rowH + PAD);
  sec.x = (icons ? icons.x + icons.width : 0) + 200; sec.y = 0;
  return title;
}

// Interactive components: every instance in every screen reacts in the prototype.
async function makeInteractive() {
  const tr = { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.22 };
  const to = (id) => ({ type: 'NODE', destinationId: id, navigation: 'CHANGE_TO', transition: tr });
  const v = (set, name) => set && set.children.find((c) => c.name === name);
  const pair = async (set, a, b, trig = 'ON_CLICK') => { const x = v(set, a), y = v(set, b); if (x && y) await x.setReactionsAsync([{ trigger: { type: trig }, actions: [to(y.id)] }]); };
  let n = 0;
  for (const [set, a, b] of [[SETS['Toggle'], 'State=On', 'State=Off'], [SETS['Control Tile'], 'State=On', 'State=Off']]) { await pair(set, a, b); await pair(set, b, a); n += 2; }
  await pair(SETS['Segment'], 'Selected=false', 'Selected=true'); n++;
  await pair(SETS['Search Bar'], 'State=Default', 'State=Focused'); n++;
  const btn = SETS['Button'];
  if (btn) for (const k of ['Primary', 'Secondary', 'Ghost', 'Destructive']) {
    const d = v(btn, `Variant=${k}, State=Default`), h = v(btn, `Variant=${k}, State=Hover`), p = v(btn, `Variant=${k}, State=Pressed`);
    if (d && h && p) { await d.setReactionsAsync([{ trigger: { type: 'ON_HOVER' }, actions: [to(h.id)] }, { trigger: { type: 'ON_PRESS' }, actions: [to(p.id)] }]); n++; }
  }
  return n;
}

// Adds App Icon variants that are in APPS but missing from the library (e.g. Phone).
function ensureAppIcons() {
  const set = SETS['App Icon']; if (!set) return 0; let n = 0;
  for (const [name, ic, c1, c2] of APPS) {
    if (set.children.find((c) => c.name === 'App=' + name)) continue;
    const c = figma.createComponent(); c.name = 'App=' + name; c.resize(64, 64); c.cornerRadius = 16; c.cornerSmoothing = 0.6; c.clipsContent = true;
    c.fills = [LG([c1, c2])]; c.strokes = [S('#FFFFFF', 0.16)]; c.strokeWeight = 1; c.strokeAlign = 'INSIDE';
    const hl = RECT(64, 32, null, { name: 'Highlight' }); hl.fills = [LG(['#FFFFFF', '#FFFFFF'], 'v', [0.28, 0])]; c.appendChild(hl);
    const i = icon(ic, 32, '#FFFFFF'); c.appendChild(i); i.x = 16; i.y = 16; i.name = 'Glyph';
    c.effects = [SH(4, 10, 0.25)]; set.appendChild(c); n++;
  }
  return n;
}
// ============================================================================
// Screen scaffolds (phone-only FigmaOS).
// ============================================================================
const reg = (f) => { R[f.name] = f; return f; };
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const varName = (p) => { const id = p && p.boundVariables && p.boundVariables.color && p.boundVariables.color.id; if (!id) return null; const v = Object.values(V).find((x) => x.id === id); return v ? v.name : null; };

function recolor(node, col) {
  for (const n of [node, ...(node.findAll ? node.findAll(() => true) : [])]) {
    if (n.type === 'TEXT') n.fills = [paint(col)];
    else if (n.type === 'VECTOR' && n.strokes && n.strokes.length) n.strokes = [paint(col)];
  }
  return node;
}
function skipLightify(n) { let p = n; while (p) { if (p.name && (p.name.startsWith('App Icon') || p.name === 'Wallpaper' || p.name === 'Art' || p.name.startsWith('Keep'))) return true; if (p.type === 'SECTION' || p.type === 'PAGE') return false; p = p.parent; } return false; }
// Convert a dark-built screen into the light theme by remapping tokens & translucent whites.
function lightify(root) {
  const mapPaint = (p, isText) => {
    if (!p || p.type !== 'SOLID') return p;
    const vn = varName(p);
    if (vn && vn.startsWith('dark/')) return VF('light/' + vn.slice(5), p.opacity);
    if (lum(p.color) > 0.85) {
      if (isText) return S('#0E1016', p.opacity);
      if (p.opacity < 0.35) return S('#0E1016', Math.max(0.04, p.opacity * 0.6));
      return p;
    }
    if (!isText && lum(p.color) < 0.18 && p.opacity > 0.3) return S('#FFFFFF', Math.min(1, p.opacity + 0.1));
    return p;
  };
  for (const n of [root, ...root.findAll(() => true)]) {
    if (skipLightify(n)) continue;
    try {
      if (n.type === 'TEXT') { n.fills = n.fills.map((p) => mapPaint(p, true)); continue; }
      if ((n.type === 'VECTOR') && n.strokes && n.strokes.length) { n.strokes = n.strokes.map((p) => (p.type === 'SOLID' && lum(p.color) > 0.8 ? S('#374151', p.opacity) : p)); continue; }
      if ('fills' in n && Array.isArray(n.fills) && n.fills.length && n.type !== 'INSTANCE') n.fills = n.fills.map((p) => mapPaint(p, false));
      if (n.type === 'INSTANCE' && Array.isArray(n.fills) && n.fills.length) n.fills = n.fills.map((p) => mapPaint(p, false));
      if ('strokes' in n && Array.isArray(n.strokes) && n.strokes.length && n.type !== 'VECTOR') n.strokes = n.strokes.map((p) => (p.type === 'SOLID' && lum(p.color) > 0.85 ? S('#0E1016', 0.08) : p));
    } catch (e) {}
  }
  return root;
}

async function segmented(labels, sel, o = {}) {
  const g = AL('H', { gap: 2, p: 3, r: 11, fill: '#FFFFFF', fo: 0.06, name: 'Segmented Control' });
  for (const l of labels) { const s = inst('Segment', { Selected: String(l === sel) }, { Label: l }); s.name = 'Segment/' + l; g.appendChild(s); if (o.links && o.links[l]) link(s, o.links[l]); }
  return g;
}
async function chip(label, o = {}) {
  const c = AL('H', { gap: 6, p: [7, 12], r: 999, align: 'CENTER', fill: o.active ? 'accent/primary' : '#FFFFFF', fo: o.active ? 1 : 0.08, stroke: '#FFFFFF', so: o.active ? 0 : 0.1, name: 'Chip/' + label });
  if (o.icon) c.appendChild(icon(o.icon, 14, '#FFFFFF')); c.appendChild(await T(label, 'Caption Medium', '#FFFFFF')); return c;
}
function avatar(initials, size = 40, cols) {
  const a = inst('Avatar', {}, { Initials: initials }); a.name = 'Avatar/' + initials;
  if (cols) a.fills = [LG(cols)]; if (size !== 40) a.rescale(size / 40); return a;
}
const PAL = [['#F472B6', '#7C3AED'], ['#22D3EE', '#2563EB'], ['#FDBA74', '#EC4899'], ['#4ADE80', '#0EA5E9'], ['#FDE047', '#F97316'], ['#A78BFA', '#1E1B4B'], ['#38BDF8', '#0F172A'], ['#FB7185', '#7F1D1D'], ['#5EEAD4', '#134E4A'], ['#C084FC', '#F472B6']];
// Procedural artwork (album covers, photos, previews)
function art(w, h, seed = 0, o = {}) {
  const [a, b] = PAL[seed % PAL.length];
  const f = F('Art', w, h, { r: o.r != null ? o.r : 12 }); f.fills = [LG([a, b], seed % 2 ? 'v' : 'd')];
  const c1 = CIRC(Math.max(w, h) * 0.7, PAL[(seed + 3) % PAL.length][0], { fo: 0.55 }); c1.x = w * (0.2 + (seed % 3) * 0.2) - c1.width / 2; c1.y = h * (0.3 + (seed % 2) * 0.3) - c1.height / 2; c1.effects = [LB(Math.max(w, h) * 0.18)]; f.appendChild(c1);
  if (o.landscape || seed % 3 === 0) {
    const pts = [[0, 0.75], [0.2, 0.55], [0.38, 0.68], [0.58, 0.45], [0.8, 0.62], [1, 0.5]];
    const d = 'M' + pts.map(([x, y]) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`).join(' L') + ` L${w} ${h} L0 ${h} Z`;
    const v = svg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="#0B0C10" fill-opacity="0.45"/></svg>`, 'Ridge'); f.appendChild(v); v.x = 0; v.y = 0;
  }
  return f;
}
function progress(w, pct, col = 'accent/primary', h = 4) {
  const f = F('Progress', w, h, { r: h / 2, fill: '#FFFFFF', fo: 0.14 }); const fi = RECT(Math.max(2, w * pct), h, col, { r: h / 2, name: 'Fill' }); f.appendChild(fi); return f;
}
function slider(w, pct) {
  // Built as a plain frame: a component instance's inner layers can't be moved or resized.
  const f = F('Slider', w, 28, { clip: false });
  const tr = RECT(w, 6, '#FFFFFF', { fo: 0.16, r: 3, name: 'Track' }); tr.y = 11;
  const fi = RECT(Math.max(4, w * pct), 6, 'accent/primary', { r: 3, name: 'Fill' }); fi.y = 11;
  const k = CIRC(24, '#FFFFFF', { name: 'Thumb' }); k.x = Math.max(0, w * pct - 12); k.y = 2; k.effects = [SH(2, 6, 0.35)];
  add(f, tr, fi, k); return f;
}

// ---------- phone ----------
async function phone(name, o = {}) {
  const th = o.th || 'dark';
  const f = F(name, 390, 844, { fill: o.bg || C(th, 'bg/base') }); reg(f);
  f.cornerRadius = 0;
  if (o.wall) at(f, wallpaper('Phone', o.wall), 0, 0);
  return f;
}
async function phoneDone(f, o = {}) {
  const dark = o.statusDark || o.th === 'light';
  const sb = inst('Status Bar', { Content: dark ? 'Dark' : 'Light' }); sb.name = 'Status Bar'; at(f, sb, 0, 0);
  const hi = inst('Home Indicator', { Content: dark ? 'Dark' : 'Light' }); hi.name = 'Home Indicator'; at(f, hi, 0, 844 - 30);
  if (o.home !== false) { link(hi, 'Phone/Home', { tr: TR.smart }); link(hi, 'Phone/Home', { trigger: { type: 'ON_DRAG' } }); }
  // pull-down zones: left → notifications, right → control center
  if (o.pulls !== false) {
    const zl = F('Hotzone/Notifications', 160, 40); at(f, zl, 0, 0); link(zl, 'Phone/Notifications', { trigger: { type: 'ON_DRAG' }, tr: TR.up });
    const zr = F('Hotzone/Control Center', 160, 40); at(f, zr, 230, 0); link(zr, 'Phone/Control Center', { trigger: { type: 'ON_DRAG' }, tr: TR.up });
  }
  return f;
}
async function phoneApp(name, title, o = {}) {
  const th = o.th || 'dark';
  const f = await phone(name, { th, bg: o.bg });
  const hd = inst('Mobile App Header', { Style: o.inline ? 'Inline' : 'Large' }, { Title: title }); hd.name = 'Header'; at(f, hd, 0, 50);
  if (o.noAction) { const a = hd.findOne((n) => n.name === 'Action'); if (a) a.visible = false; }
  if (o.actionIcon) { const a = hd.findOne((n) => n.name === 'Action'); const ic = a && a.findOne((n) => n.type === 'INSTANCE'); if (ic) ic.swapComponent(IC[o.actionIcon]); }
  link(hd.findOne((n) => n.name === 'Back'), o.back || 'Phone/Home', o.back === 'BACK' ? {} : { tr: TR.smart });
  const top = 50 + (o.inline ? 52 : 100);
  const content = AL('V', { gap: o.gap != null ? o.gap : 14, p: [8, 20, 40, 20], w: 390, name: 'Content' }); at(f, content, 0, top);
  return { f, content, hd, top };
}
// ensure content does not cover bottom chrome
function capHeight(content, top, bottomReserve = 34) { if (content.height > 844 - top - bottomReserve) { content.layoutSizingVertical = 'FIXED'; content.resize(content.width, 844 - top - bottomReserve); content.clipsContent = true; } }
// ============================================================================
// 01 Welcome & Onboarding (phone-only FigmaOS)
// Welcome → Appearance → Accent → Wallpaper → Profile → Finish → Lock Screen
// ============================================================================
const STEPS = ['Welcome', 'Appearance', 'Accent', 'Wallpaper', 'Profile', 'Finish'];
const SETUP = (n) => 'Setup — ' + n;

function progressDots(step) {
  const p = AL('H', { gap: 8, name: 'Progress', align: 'CENTER' });
  for (let i = 0; i < STEPS.length; i++) p.appendChild(RECT(i === step ? 28 : 8, 8, i <= step ? 'accent/primary' : '#FFFFFF', { fo: i <= step ? 1 : 0.22, r: 4, name: 'Step ' + (i + 1) + ' · ' + STEPS[i] }));
  return p;
}

// Full-screen phone setup step (390×844).
async function setupShell(name, step, title, subtitle, o = {}) {
  const f = F(name, 390, 844, { fill: '#000000' }); reg(f);
  at(f, wallpaper('Phone', o.wall || 'Aurora'), 0, 0);
  at(f, RECT(390, 844, '#05060A', { fo: 0.45, name: 'Dim' }), 0, 0);
  const card = AL('V', { gap: 22, p: [70, 22, 40, 22], w: 390, h: 844, align: 'CENTER', name: 'Setup Card' });
  card.appendChild(progressDots(step));
  const head = AL('V', { gap: 10, align: 'CENTER', name: 'Heading' });
  if (o.logo) { const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(2.2); head.appendChild(lg); }
  head.appendChild(await T(title, 'Display', '#FFFFFF', { size: o.titleSize || 30, align: 'CENTER', w: 340, name: 'Title', lh: (o.titleSize || 30) + 6 }));
  if (subtitle) head.appendChild(await T(subtitle, 'Body', 'dark/text/secondary', { align: 'CENTER', w: 330, name: 'Subtitle' }));
  card.appendChild(head);
  const content = AL('V', { gap: o.gap || 14, align: 'CENTER', name: 'Step Content' });
  card.appendChild(content);
  SP(card);
  const actions = AL('H', { gap: 12, align: 'CENTER', name: 'Actions' });
  card.appendChild(actions); fillW(actions);
  at(f, card, 0, 0);
  const finish = async (back, next, nextLabel = 'Continue', extra = {}) => {
    if (back) { const b = button('Back', 'Secondary'); actions.appendChild(b); link(b, back, { tr: TR.pushR }); }
    const n = button(nextLabel, 'Primary'); actions.appendChild(n); fillW(n);
    if (next) link(n, next, Object.assign({ tr: TR.pushL }, extra));
    return n;
  };
  return { f, card, content, actions, finish };
}

function miniPhone(style = 'Aurora', h = 180) {
  const s = h / 180; const g = F('Phone Illustration', 90 * s, 180 * s, { r: 18 * s, fill: '#0B0C10', stroke: '#FFFFFF', so: 0.3, sw: 2 });
  const wp = wallpaper('Phone', style); wp.rescale((82 * s) / 390); g.appendChild(wp); wp.x = 4 * s; wp.y = 4 * s;
  const isl = RECT(26 * s, 7 * s, '#000000', { r: 4 * s, name: 'Island' }); g.appendChild(isl); isl.x = 32 * s; isl.y = 9 * s;
  for (let i = 0; i < 8; i++) { const a = RECT(13 * s, 13 * s, PAL[i % PAL.length][0], { r: 4 * s, name: 'Mini App' }); g.appendChild(a); a.x = (12 + (i % 4) * 17) * s; a.y = (40 + Math.floor(i / 4) * 20) * s; }
  return g;
}

// Start screen: what people see first when they open the shared prototype link.
async function buildStart() {
  const f = F('Start', 390, 844, { fill: LG(['#05070F', '#0A1A3F'], 'v') }); reg(f);
  const g1 = CIRC(420, '#2563EB', { fo: 0.55, name: 'Glow' }); g1.effects = [LB(120)]; at(f, g1, -15, 640);
  const g2 = CIRC(260, '#8B5CF6', { fo: 0.35, name: 'Glow 2' }); g2.effects = [LB(100)]; at(f, g2, 200, -60);
  const restart = AL('H', { w: 40, h: 40, r: 999, align: 'CENTER', justify: 'CENTER', stroke: '#FFFFFF', so: 0.25, name: 'Restart' }); restart.appendChild(icon('refresh', 18, '#FFFFFF')); at(f, restart, 22, 58); link(restart, 'Boot', { tr: TR.dissolve });
  const col = AL('V', { gap: 14, w: 390, p: [0, 26], align: 'CENTER', name: 'Intro' });
  const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(2.6); col.appendChild(lg);
  col.appendChild(await T('FigmaOS', 'Display', '#FFFFFF', { size: 46, ls: -3 }));
  col.appendChild(await T('A next-generation phone OS, built entirely in Figma.', 'Body', '#FFFFFF', { op: 0.72, align: 'CENTER', w: 300 }));
  const tip = AL('H', { gap: 12, p: 14, r: 20, w: 338, align: 'CENTER', fill: '#FFFFFF', fo: 0.08, stroke: '#FFFFFF', so: 0.14, name: 'Open in Figma' }); liquid(tip);
  const tt = AL('V', { gap: 2 }); add(tt, await T('Best in the Figma app', 'Body Strong', '#FFFFFF'), await T('Open this link in Figma on your phone for full-screen gestures.', 'Caption', '#FFFFFF', { op: 0.7, w: 250 }));
  add(tip, tile('#3B82F6', 'smartphone', 40), tt); col.appendChild(tip);
  const how = AL('V', { gap: 10, p: 16, r: 20, w: 338, fill: '#FFFFFF', fo: 0.05, stroke: '#FFFFFF', so: 0.08, name: 'How to use' });
  how.appendChild(await T('How to use', 'Caption Medium', '#93C5FD'));
  for (const [ic, t] of [['grid', 'Tap an app icon to open it'], ['home', 'Drag up on the bottom bar to go Home'], ['sliders', 'Drag down from the top-right for Control Center'], ['bell', 'Drag down from the top-left for notifications']]) { const r = AL('H', { gap: 10, align: 'CENTER' }); add(r, icon(ic, 16, '#FFFFFF'), await T(t, 'Caption', '#FFFFFF', { op: 0.85 })); how.appendChild(r); }
  col.appendChild(how);
  at(f, col, 0, 120);
  const start = AL('H', { w: 338, h: 60, r: 22, align: 'CENTER', justify: 'CENTER', fill: LG(['#1D4ED8', '#2563EB', '#60A5FA'], 'h'), stroke: '#FFFFFF', so: 0.25, name: 'Start Button' });
  liquid(start, { light: 0.8, depth: 14 }, [SH(0, 40, 0.7, '#2563EB')]);
  start.appendChild(await T('Start', 'Heading 3', '#FFFFFF')); at(f, start, 26, 844 - 104);
  link(start, 'Welcome', { tr: TR.pushL });
  at(f, await T('FigmaOS 1.0 · made by Alex', 'Small', '#FFFFFF', { op: 0.4, w: 390, align: 'CENTER' }), 0, 844 - 30);
  return f;
}

// Cinematic boot: 5 frames chained with AFTER_TIMEOUT + Smart Animate. Same layer
// names in every frame (Glow, Glow 2, Logo, Wordmark, Progress) so Figma tweens them.
const BOOT = [
  { logo: 0.4, lo: 0, glow: 0, word: 0, bar: 0, t: 0.5 },
  { logo: 1, lo: 1, glow: 0.25, word: 0, bar: 0, t: 0.7 },
  { logo: 1.15, lo: 1, glow: 0.45, word: 1, bar: 0.25, t: 0.7 },
  { logo: 1.15, lo: 1, glow: 0.55, word: 1, bar: 0.7, t: 0.6 },
  { logo: 1.15, lo: 1, glow: 0.65, word: 1, bar: 1, t: 0.6 },
];
async function buildBoot(i = 0) {
  const k = BOOT[i]; const name = i === 0 ? 'Boot' : 'Boot — ' + (i + 1);
  const f = F(name, 390, 844, { fill: '#000000' }); reg(f);
  const glow = CIRC(340, '#3B82F6', { fo: k.glow, name: 'Glow' }); glow.effects = [LB(100)]; at(f, glow, 25, 230);
  const glow2 = CIRC(230, '#EC4899', { fo: k.glow * 0.6, name: 'Glow 2' }); glow2.effects = [LB(90)]; at(f, glow2, 130, 330);
  const horizon = RECT(390, 220, null, { name: 'Horizon' }); horizon.fills = [LG(['#000000', '#1D4ED8'], 'v', [0, k.glow * 0.9])]; at(f, horizon, 0, 624);
  const lg = COMPS['FigmaOS Logo'].createInstance(); lg.name = 'Logo'; const sc = 3.4 * k.logo; lg.rescale(sc); lg.opacity = k.lo; at(f, lg, 195 - 16 * sc, 360 - 16 * sc);
  const wm = await T('FigmaOS', 'Display', '#FFFFFF', { size: 40, ls: -2, name: 'Wordmark', w: 390, align: 'CENTER' }); wm.opacity = k.word; at(f, wm, 0, 440 + (1 - k.word) * 16);
  const bar = F('Progress', 140, 4, { r: 2, fill: '#FFFFFF', fo: k.bar ? 0.15 : 0 }); const fill = RECT(Math.max(1, 140 * k.bar), 4, '#93C5FD', { r: 2, name: 'Fill' }); bar.appendChild(fill); at(f, bar, 125, 680);
  const ver = await T('1.0 “Aurora”', 'Caption', '#FFFFFF', { op: 0.5, w: 390, align: 'CENTER', name: 'Version' }); ver.opacity = k.word; at(f, ver, 0, 790);
  const next = i < BOOT.length - 1 ? 'Boot — ' + (i + 2) : 'Start';
  link(f, next, { trigger: { type: 'AFTER_TIMEOUT', timeout: k.t }, tr: i < BOOT.length - 1 ? { type: 'SMART_ANIMATE', easing: { type: 'EASE_IN_AND_OUT' }, duration: k.t } : TR.dissolve });
  if (i === BOOT.length - 1) link(f, 'Start', { tr: TR.dissolve });
  return f;
}
async function buildBootAll() { const out = []; for (let i = 0; i < BOOT.length; i++) out.push(await buildBoot(i)); return out; }

// "Getting ready" — checklist that completes itself, then Finish.
const PREP = [['palette', 'Applying your theme'], ['grid', 'Installing 16 apps'], ['refresh', 'Syncing with FigmaCloud'], ['shield', 'Securing your phone']];
async function buildPreparing(i) {
  const name = SETUP('Preparing ' + (i + 1));
  const s = await setupShell(name, 5, 'Getting things ready', 'This only takes a moment.', { gap: 12 });
  const list = AL('V', { gap: 10, w: 346, name: 'Checklist' });
  for (let j = 0; j < PREP.length; j++) {
    const done_ = j < i + 1, active = j === i + 1;
    const r = AL('H', { gap: 12, p: [12, 14], r: 16, align: 'CENTER', fill: '#FFFFFF', fo: active ? 0.12 : 0.05, name: 'Task/' + PREP[j][1] });
    const st = AL('H', { w: 26, h: 26, r: 999, align: 'CENTER', justify: 'CENTER', fill: done_ ? '#22C55E' : '#FFFFFF', fo: done_ ? 1 : 0.1, name: 'Status' });
    st.appendChild(icon(done_ ? 'check' : PREP[j][0], 14, '#FFFFFF'));
    const t = await T(PREP[j][1], 'Body', '#FFFFFF', { op: done_ || active ? 1 : 0.5 }); add(r, st, t); fillW(t);
    if (active) r.appendChild(await T('…', 'Body Strong', '#93C5FD'));
    list.appendChild(r); fillW(r);
  }
  s.content.appendChild(list);
  const pb = progress(346, (i + 1) / PREP.length, '#22C55E', 6); pb.name = 'Overall'; s.content.appendChild(pb);
  s.actions.appendChild(await T(Math.round(((i + 1) / PREP.length) * 100) + '%', 'Caption Medium', '#FFFFFF', { op: 0.6, w: 346, align: 'CENTER' }));
  const next = i < PREP.length - 1 ? SETUP('Preparing ' + (i + 2)) : SETUP('Finish');
  link(s.f, next, { trigger: { type: 'AFTER_TIMEOUT', timeout: 0.9 }, tr: { type: 'SMART_ANIMATE', easing: { type: 'EASE_OUT' }, duration: 0.3 } });
  return s.f;
}

async function buildWelcome() {
  const s = await setupShell('Welcome', 0, 'Welcome to FigmaOS', 'Your device. Your experience.', { logo: true, titleSize: 36 });
  s.content.appendChild(miniPhone('Aurora', 230));
  s.content.appendChild(await T('One ecosystem. Infinite possibilities.', 'Caption Medium', '#93C5FD', { align: 'CENTER' }));
  const feats = AL('V', { gap: 8, w: 346, name: 'Highlights' });
  for (const [ic, t, d] of [['sparkles', 'FigmaOS AI', 'Built into every app'], ['shield', 'Private by design', 'On-device security'], ['palette', 'Yours to shape', 'Themes, accents, wallpapers']]) {
    const c = AL('H', { gap: 12, p: 12, r: 16, fill: '#FFFFFF', fo: 0.06, stroke: '#FFFFFF', so: 0.08, align: 'CENTER', name: 'Highlight/' + t });
    const ib = AL('H', { w: 34, h: 34, r: 10, align: 'CENTER', justify: 'CENTER', fill: 'accent/primary', fo: 0.2 }); ib.appendChild(icon(ic, 17, '#93C5FD'));
    const tx = AL('V', { gap: 0 }); add(tx, await T(t, 'Body Strong', '#FFFFFF'), await T(d, 'Caption', 'dark/text/secondary'));
    add(c, ib, tx); feats.appendChild(c); fillW(c);
  }
  s.content.appendChild(feats);
  await s.finish(null, SETUP('Appearance'), 'Get Started');
  return s.f;
}

async function themePreview(kind, w, h) {
  const p = F('Preview/' + kind, w, h, { r: 14, clip: true });
  const mk = (style, th) => {
    const fr = F('Half', w, h); const wp = wallpaper('Phone', style); wp.rescale(w / 390); fr.appendChild(wp); wp.y = -h * 0.6;
    const card = F('Mini Card', w * 0.7, h * 0.5, { r: 8, fill: th === 'dark' ? '#1B1E26' : '#FFFFFF', fo: 0.95 }); card.x = w * 0.15; card.y = h * 0.25; fr.appendChild(card);
    for (let i = 0; i < 3; i++) { const l = RECT(w * (0.45 - i * 0.1), 5, th === 'dark' ? '#FFFFFF' : '#0E1016', { fo: 0.25, r: 3, name: 'Line' }); card.appendChild(l); l.x = 10; l.y = 10 + i * 12; }
    return fr;
  };
  if (kind === 'Auto') { p.appendChild(mk('Daylight', 'light')); const half = F('Dark Half', w / 2, h); half.x = w / 2; const b = mk('Aurora', 'dark'); half.appendChild(b); b.x = -w / 2; p.appendChild(half); }
  else p.appendChild(mk(kind === 'Light' ? 'Daylight' : 'Aurora', kind === 'Light' ? 'light' : 'dark'));
  return p;
}
async function optionCard(label, sub, previewNode, selected) {
  const c = AL('H', { gap: 12, p: 10, w: 346, r: 18, align: 'CENTER', fill: '#FFFFFF', fo: selected ? 0.1 : 0.04, stroke: selected ? 'accent/primary' : '#FFFFFF', so: selected ? 1 : 0.1, sw: selected ? 2 : 1, name: 'Option/' + label });
  c.appendChild(previewNode);
  const tx = AL('V', { gap: 2 }); add(tx, await T(label, 'Body Strong', '#FFFFFF'), await T(sub, 'Caption', 'dark/text/secondary')); c.appendChild(tx); fillW(tx);
  const dot = AL('H', { w: 22, h: 22, r: 999, align: 'CENTER', justify: 'CENTER', stroke: selected ? 'accent/primary' : '#FFFFFF', so: selected ? 1 : 0.3, sw: 2, name: 'Radio' });
  if (selected) { dot.fills = [VF('accent/primary')]; dot.appendChild(icon('check', 13, '#FFFFFF')); }
  c.appendChild(dot); return c;
}

async function buildSetup() {
  const out = [];
  { const s = await setupShell(SETUP('Appearance'), 1, 'Choose your appearance', 'Pick a look. Auto follows sunrise and sunset.', { gap: 12 });
    for (const [k, sub] of [['Light', 'Bright & airy'], ['Dark', 'Focused & cinematic'], ['Auto', 'Switches at sunset']]) s.content.appendChild(await optionCard(k, sub, await themePreview(k, 120, 96), k === 'Dark'));
    await s.finish('Welcome', SETUP('Accent')); out.push(s.f); }
  { const s = await setupShell(SETUP('Accent'), 2, 'Pick an accent color', 'Used for buttons, selections, toggles and highlights across every app.', { gap: 24 });
    const row = AL('H', { gap: 10, wrap: true, wrapGap: 18, w: 340, justify: 'CENTER', name: 'Swatches' });
    for (const [n, c] of ACCENTS) {
      const sw = AL('V', { gap: 8, align: 'CENTER', name: 'Swatch/' + n, w: 100 });
      const ring = AL('H', { w: 64, h: 64, r: 999, align: 'CENTER', justify: 'CENTER', stroke: '#FFFFFF', so: n === 'Blue' ? 0.9 : 0, sw: 3, name: 'Ring' });
      const dot = AL('H', { w: 52, h: 52, r: 999, fill: c, align: 'CENTER', justify: 'CENTER', name: 'Color' }); dot.effects = [SH(6, 18, 0.45, c)]; if (n === 'Blue') dot.appendChild(icon('check', 22, '#FFFFFF'));
      ring.appendChild(dot); add(sw, ring, await T(n, 'Caption Medium', n === 'Blue' ? '#FFFFFF' : 'dark/text/secondary')); row.appendChild(sw);
    }
    s.content.appendChild(row);
    const prev = AL('H', { gap: 14, p: [14, 16], r: 18, fill: '#FFFFFF', fo: 0.05, stroke: '#FFFFFF', so: 0.08, align: 'CENTER', name: 'Live Preview' });
    add(prev, button('Primary'), toggle(true), slider(110, 0.65)); s.content.appendChild(prev);
    await s.finish(SETUP('Appearance'), SETUP('Wallpaper')); out.push(s.f); }
  { const s = await setupShell(SETUP('Wallpaper'), 3, 'Personalize your wallpaper', 'Dynamic wallpapers shift subtly with the time of day.', { gap: 14 });
    const grid = AL('H', { gap: 10, wrap: true, w: 346, name: 'Wallpaper Grid' });
    for (const st of ['Aurora', 'Nebula', 'Ocean', 'Sunset', 'Alpine', 'Daylight']) {
      const sel = st === 'Aurora'; const tw = 108, thh = 168;
      const t = F('Wallpaper/' + st, tw, thh, { r: 14, stroke: sel ? 'accent/primary' : '#FFFFFF', so: sel ? 1 : 0.12, sw: sel ? 3 : 1 });
      const wp = wallpaper('Phone', st); wp.rescale(thh / 844); t.appendChild(wp); wp.x = (tw - 390 * thh / 844) / 2;
      const lab = AL('H', { p: [3, 7], r: 7, fill: '#000000', fo: 0.45, name: 'Label' }); lab.appendChild(await T(st, 'Small', '#FFFFFF')); t.appendChild(lab); lab.x = 7; lab.y = thh - 26;
      if (sel) { const ck = AL('H', { w: 22, h: 22, r: 999, fill: 'accent/primary', align: 'CENTER', justify: 'CENTER', name: 'Check' }); ck.appendChild(icon('check', 13, '#FFFFFF')); t.appendChild(ck); ck.x = tw - 30; ck.y = 8; }
      grid.appendChild(t);
    }
    s.content.appendChild(grid);
    const custom = AL('H', { gap: 8, p: [10, 16], r: 12, stroke: '#FFFFFF', so: 0.3, align: 'CENTER', name: 'Custom Wallpaper' }); custom.dashPattern = [6, 4]; add(custom, icon('plus', 16, '#FFFFFF'), await T('Choose your own photo…', 'Caption Medium', '#FFFFFF'));
    s.content.appendChild(custom);
    await s.finish(SETUP('Accent'), SETUP('Profile')); out.push(s.f); }
  { const s = await setupShell(SETUP('Profile'), 4, 'Create your profile', 'Your profile keeps settings, files and messages backed up.', { gap: 14 });
    const av = F('Avatar Picker', 104, 104, { clip: false }); const a = avatar('AM', 96); av.appendChild(a); a.x = 4; a.y = 4;
    const ed = AL('H', { w: 32, h: 32, r: 999, align: 'CENTER', justify: 'CENTER', fill: 'accent/primary', stroke: '#14161C', sw: 3, name: 'Edit Photo' }); ed.appendChild(icon('camera', 15, '#FFFFFF')); av.appendChild(ed); ed.x = 72; ed.y = 72;
    s.content.appendChild(av);
    for (const [st, l, v] of [['Focused', 'Full name', 'Alex Morgan'], ['Default', 'FigmaOS ID', 'alex.morgan@figmaos.id']]) { const n = inst('Input Field', { State: st }, { Label: l, Value: v }); s.content.appendChild(n); n.resize(346, n.height); }
    const syn = AL('H', { gap: 12, p: [12, 14], w: 346, r: 14, fill: '#FFFFFF', fo: 0.05, align: 'CENTER', name: 'Backup Option' }); const st = await T('Back up to FigmaCloud', 'Body', '#FFFFFF'); add(syn, icon('refresh', 18, '#93C5FD'), st, toggle(true)); fillW(st);
    s.content.appendChild(syn);
    await s.finish(SETUP('Wallpaper'), SETUP('Preparing 1')); out.push(s.f); }
  for (let i = 0; i < PREP.length; i++) out.push(await buildPreparing(i));
  { const s = await setupShell(SETUP('Finish'), 5, 'You’re all set, Alex', 'FigmaOS is ready. Everything you personalized is saved to your profile.', { gap: 20 });
    const ok = AL('H', { w: 112, h: 112, r: 999, align: 'CENTER', justify: 'CENTER', fill: LG(['#3B82F6', '#8B5CF6']), name: 'Success' }); ok.effects = [SH(0, 60, 0.6, '#3B82F6')]; ok.appendChild(icon('check', 56, '#FFFFFF'));
    s.content.appendChild(ok);
    const sum = AL('H', { gap: 8, wrap: true, w: 340, justify: 'CENTER', name: 'Summary' });
    for (const [i, t] of [['moon', 'Dark'], ['droplet', 'Blue accent'], ['image', 'Aurora'], ['user', 'Alex Morgan']]) sum.appendChild(await chip(t, { icon: i }));
    s.content.appendChild(sum);
    await s.finish(SETUP('Profile'), 'Phone/Lock', 'Start using FigmaOS', { tr: TR.dissolve }); out.push(s.f); }
  return out;
}
// ============================================================================
// 06 Phone Home Screen · 08 Control Center — system UI of FigmaOS (phone)
// ============================================================================
const HOME_APPS = ['Files', 'Notes', 'Calendar', 'Photos', 'Music', 'App Store', 'AI', 'Weather', 'Clock', 'Settings', 'Contacts', 'Terminal', 'Calculator'];
const FOLDER_APPS = ['Calculator', 'Terminal', 'Contacts'];
const PHONE_DOCK = ['Phone', 'Messages', 'Browser', 'Camera'];

// ---------- shared phone UI helpers ----------
function searchField(ph, w = 350) { const s = inst('Search Bar', { State: 'Default' }, { Placeholder: ph }); s.resize(w, 40); const k = s.findOne((n) => n.name === 'Shortcut'); if (k) k.visible = false; s.name = 'Search'; return s; }
function fileGlyph(ext) { const m = { pdf: ['#EF4444', 'file'], fig: ['#8B5CF6', 'layers'], png: ['#06B6D4', 'image'], mp4: ['#F97316', 'film'], doc: ['#3B82F6', 'notes'], zip: ['#6B7280', 'storage'], dir: ['#3B82F6', 'folder'] }; return m[ext] || m.doc; }
async function getBtn(label = 'GET') { const b = AL('H', { p: [6, 16], r: 999, fill: '#FFFFFF', fo: 0.12, align: 'CENTER', name: 'Get Button' }); b.appendChild(await T(label, 'Caption Medium', 'accent/primary')); return b; }

function glass(o = {}) {
  const g = AL(o.dir || 'V', Object.assign({ gap: 8, p: 16, r: o.r != null ? o.r : 24, fill: '#FFFFFF', fo: 0.12, stroke: '#FFFFFF', so: 0.16 }, o));
  liquid(g, { depth: o.depth || 18 }); return g;
}
async function appTile(app, o = {}) {
  const t = AL('V', { gap: 6, w: o.w || 80, align: 'CENTER', name: 'App/' + app });
  t.appendChild(appIcon(app, o.size || 60));
  if (o.label !== false) { const l = await T(app, 'Small', o.labelCol || '#FFFFFF', { align: 'CENTER', size: 11.5 }); l.letterSpacing = { unit: 'PERCENT', value: 0 }; if (!o.labelCol) l.effects = [SH(1, 3, 0.55)]; t.appendChild(l); }
  link(t, o.to || 'Phone/' + app, { tr: TR.spring });
  return t;
}
async function sectionHead(title, action) {
  const r = AL('H', { align: 'CENTER', name: 'Section/' + title, p: [8, 2, 0, 2] });
  r.appendChild(await T(title, 'Heading 3', 'dark/text/primary')); SP(r);
  if (action) r.appendChild(await T(action, 'Caption Medium', 'accent/primary'));
  return r;
}
// rows: [{lead, title, sub, trail, to}]
async function listGroup(rows, o = {}) {
  const g = AL('V', { gap: 0, r: 18, fill: 'dark/surface/1', name: o.name || 'List', clip: true });
  for (let i = 0; i < rows.length; i++) {
    const it = rows[i];
    const r = AL('H', { gap: 12, p: [11, 14], align: 'CENTER', name: 'Row/' + it.title });
    if (it.lead) r.appendChild(it.lead);
    const col = AL('V', { gap: 1, name: 'Text' }); col.appendChild(await T(it.title, it.bold ? 'Body Strong' : 'Body', it.titleCol || 'dark/text/primary'));
    if (it.sub) col.appendChild(await T(it.sub, 'Caption', 'dark/text/secondary', { name: 'Subtitle' }));
    r.appendChild(col); fillW(col);
    if (it.trail) { if (typeof it.trail === 'string') r.appendChild(await T(it.trail, 'Caption', 'dark/text/tertiary')); else r.appendChild(it.trail); }
    if (it.chev) r.appendChild(icon('chevron-right', 16, '#6B7283'));
    g.appendChild(r); fillW(r);
    if (it.to) link(r, it.to, { tr: TR.pushL });
    if (i < rows.length - 1 && o.dividers !== false) { const d = AL('H', { p: [0, 0, 0, it.lead ? 58 : 14], name: 'Divider Row' }); const dv = DIV(300, '#FFFFFF', 0.07); d.appendChild(dv); g.appendChild(d); fillW(d); fillW(dv); }
  }
  return g;
}
function tile(col, ic, size = 30) { const t = AL('H', { w: size, h: size, r: size * 0.27, align: 'CENTER', justify: 'CENTER', fill: col, name: 'Icon Tile' }); t.appendChild(icon(ic, size * 0.57, '#FFFFFF')); return t; }
async function tabBar(f, tabs, active) {
  const tb = COMPS['Mobile Tab Bar'].createInstance(); tb.name = 'Tab Bar'; fixInstanceFonts(tb);
  const slots = tb.children.filter((n) => n.name.startsWith('Tab/'));
  tabs.forEach(([label, ic, to], i) => {
    const s = slots[i]; if (!s) return;
    const on = label === active;
    const ii = s.findOne((n) => n.type === 'INSTANCE'); if (ii) { ii.swapComponent(IC[ic] || IC.home); recolor(ii, on ? '#60A5FA' : '#8D93A1'); }
    const t = s.findOne((n) => n.type === 'TEXT'); if (t) { t.characters = label; t.fills = [on ? VF('accent/primary') : VF('dark/text/tertiary')]; }
    if (to && !on) link(s, to, { tr: TR.dissolve });
  });
  at(f, tb, 0, 844 - tb.height); return tb;
}
async function bigButton(ic, o = {}) {
  const b = AL('H', { w: o.size || 50, h: o.size || 50, r: 999, align: 'CENTER', justify: 'CENTER', fill: o.fill || '#FFFFFF', fo: o.fo != null ? o.fo : 0.16, name: o.name || 'Round Button/' + ic });
  if (o.blur !== false) liquid(b, { depth: 12, frost: 4 }); b.appendChild(icon(ic, (o.size || 50) * 0.42, o.col || '#FFFFFF')); return b;
}

// ---------- Lock screen ----------
async function buildLock(withNew = false) {
  const f = await phone(withNew ? 'Phone/Lock — New Message' : 'Phone/Lock', { wall: 'Aurora' });
  const unlock = F('Hotzone/Unlock', 390, 520); at(f, unlock, 0, 300);
  link(unlock, 'Phone/Home', { tr: TR.spring }); link(unlock, 'Phone/Home', { trigger: { type: 'ON_DRAG' }, tr: TR.spring });
  const top = AL('V', { gap: 0, w: 390, align: 'CENTER', name: 'Clock Block' });
  const lk = AL('H', { gap: 6, align: 'CENTER' }); add(lk, icon('lock', 14, '#FFFFFF')); top.appendChild(lk);
  top.appendChild(await T('Tuesday, 1 December', 'Body Strong', '#FFFFFF', { op: 0.85, size: 17, name: 'Date' }));
  top.appendChild(await T('9:41', 'Display', '#FFFFFF', { size: 104, ls: -4, lh: 110, font: ['Geist', 'Bold'], name: 'Time' }));
  const w = AL('H', { gap: 10, align: 'CENTER', name: 'Lock Widgets' });
  for (const [ic, t] of [['weather', '21° Sunny'], ['calendar', 'Standup 10:00'], ['battery', '87%']]) { const c = glass({ dir: 'H', gap: 6, p: [8, 12], r: 14, align: 'CENTER' }); add(c, icon(ic, 15, '#FFFFFF'), await T(t, 'Caption Medium', '#FFFFFF')); w.appendChild(c); }
  top.appendChild(w); at(f, top, 0, 74);
  const notes = AL('V', { gap: 8, align: 'CENTER', name: 'Notification Previews', w: 390 });
  const n1 = inst('Notification', {}, { App: 'Messages', Time: 'now', Title: 'Maya Chen', Body: 'Design review moved to 3 PM — bring the OS prototype!' });
  const n2 = inst('Notification', {}, { App: 'Calendar', Time: '9:30', Title: 'Standup in 30 minutes', Body: 'Daily sync · Room Nova · 10:00–10:15' });
  const ai2 = n2.findOne((n) => n.name.startsWith('App Icon')); if (ai2) ai2.setProperties({ App: 'Calendar' });
  if (withNew) {
    const n0 = inst('Notification', {}, { App: 'Messages', Time: 'now', Title: 'Ivan Petrov', Body: 'gg wp 🎮 rematch tonight at 8?' }); n0.name = 'Incoming';
    notes.appendChild(n0); link(n0, 'Phone/Messages — Chat', { tr: TR.spring });
    setText(n1, { Time: '2m ago' });
  }
  add(notes, n1, n2); at(f, notes, 0, withNew ? 330 : 400);
  link(n1, 'Phone/Messages — Chat', { tr: TR.spring });
  if (!withNew) link(f, 'Phone/Lock — New Message', { trigger: { type: 'AFTER_TIMEOUT', timeout: 3 }, tr: TR.spring });
  const fl = await bigButton('flashlight', { name: 'Flashlight' }); at(f, fl, 46, 844 - 112);
  const cam = await bigButton('camera', { name: 'Camera Shortcut' }); at(f, cam, 390 - 96, 844 - 112); link(cam, 'Phone/Camera', { tr: TR.spring });
  const hint = await T('Swipe up to unlock', 'Caption Medium', '#FFFFFF', { op: 0.75, align: 'CENTER', w: 200, name: 'Unlock Hint' }); at(f, hint, 95, 844 - 72);
  await phoneDone(f, { home: false });
  const hi = f.findOne((n) => n.name === 'Home Indicator'); link(hi, 'Phone/Home', { tr: TR.spring }); link(hi, 'Phone/Home', { trigger: { type: 'ON_DRAG' }, tr: TR.spring });
  return f;
}

// ---------- Home ----------
function weatherWidget(size = 170) {
  const w = AL('V', { gap: 2, p: 16, w: size, h: size, r: 24, fill: LG(['#38BDF8', '#2563EB']), name: 'Widget/Weather' }); w.effects = [SH(8, 24, 0.3)];
  return (async () => {
    add(w, await T('Sofia', 'Body Strong', '#FFFFFF'), await T('21°', 'Display', '#FFFFFF', { size: 44, lh: 48, ls: -2 })); SP(w);
    add(w, icon('weather', 22, '#FDE68A'), await T('Mostly Sunny', 'Caption Medium', '#FFFFFF'), await T('H:24° L:13°', 'Caption', '#FFFFFF', { op: 0.8 }));
    link(w, 'Phone/Weather', { tr: TR.spring }); return w;
  })();
}
async function calendarWidget(size = 170) {
  const w = AL('V', { gap: 6, p: 16, w: size, h: size, r: 24, fill: '#FFFFFF', fo: 0.92, name: 'Widget/Calendar' }); w.effects = [SH(8, 24, 0.3)];
  add(w, await T('TUESDAY', 'Small', '#E11D48'), await T('1', 'Display', '#0E1016', { size: 40, lh: 42 }));
  for (const [t, c, tm] of [['Standup', '#3B82F6', '10:00'], ['Design review', '#8B5CF6', '15:00']]) {
    const e = AL('H', { gap: 6, align: 'CENTER', name: 'Event' }); const bar = RECT(3, 28, c, { r: 2 }); const tx = AL('V', { gap: 0 });
    add(tx, await T(t, 'Caption Medium', '#0E1016'), await T(tm, 'Small', '#5B6272')); add(e, bar, tx); w.appendChild(e);
  }
  link(w, 'Phone/Calendar', { tr: TR.spring }); return w;
}
async function homeGrid(withFolder = true) {
  const g = AL('H', { gap: 10, wrap: true, wrapGap: 18, w: 350, name: 'App Grid' });
  for (const a of HOME_APPS.filter((x) => !(withFolder && FOLDER_APPS.includes(x)))) g.appendChild(await appTile(a));
  if (withFolder) g.appendChild(await folderTile());
  return g;
}
async function folderTile() {
  const t = AL('V', { gap: 6, w: 80, align: 'CENTER', name: 'Folder/Utilities' });
  const box = AL('H', { w: 60, h: 60, r: 16, p: 8, gap: 4, wrap: true, wrapGap: 4, fill: '#FFFFFF', fo: 0.2, stroke: '#FFFFFF', so: 0.2, name: 'Folder Icon' }); box.effects = [BB(20)];
  for (const a of FOLDER_APPS) box.appendChild(appIcon(a, 20));
  const l = await T('Utilities', 'Small', '#FFFFFF', { align: 'CENTER', size: 11.5 }); l.effects = [SH(1, 3, 0.55)];
  add(t, box, l); link(t, 'Phone/Home — Folder', { tr: TR.spring }); return t;
}
async function phoneDock() {
  const d = glass({ dir: 'H', gap: 22, p: [14, 20], r: 32, w: 362, justify: 'CENTER', name: 'Dock' });
  for (const a of PHONE_DOCK) d.appendChild(await appTile(a, { label: false, w: 60, to: a === 'Messages' ? 'Phone/Messages' : 'Phone/' + a }));
  return d;
}
async function buildHome(name = 'Phone/Home', o = {}) {
  const th = o.th || 'dark';
  const f = await phone(name, { wall: th === 'light' ? 'Daylight' : (o.wall || 'Aurora') });
  const wrow = AL('H', { gap: 14, name: 'Widgets' }); add(wrow, await weatherWidget(), await calendarWidget()); at(f, wrow, 18, 66);
  const grid = await homeGrid(); at(f, grid, 20, 262);
  const search = glass({ dir: 'H', gap: 6, p: [7, 14], r: 999, align: 'CENTER', name: 'Search Pill' }); add(search, icon('search', 13, '#FFFFFF'), await T('Search', 'Caption Medium', '#FFFFFF')); at(f, search, 160, 844 - 168);
  link(search, 'Phone/Search', { tr: TR.up });
  const dots = AL('H', { gap: 6, name: 'Page Dots' }); dots.appendChild(CIRC(7, '#FFFFFF')); dots.appendChild(CIRC(7, '#FFFFFF', { fo: 0.35 })); at(f, dots, 182, 844 - 192);
  const dock = await phoneDock(); at(f, dock, 14, 844 - 122);
  if (th === 'light') { for (const t of f.findAll((n) => n.type === 'TEXT' && n.parent && n.parent.name.startsWith('App/'))) { t.fills = [S('#0E1016')]; t.effects = []; } }
  await phoneDone(f, { th, home: false });
  // app switcher: drag the home indicator
  link(f.findOne((n) => n.name === 'Home Indicator'), 'Phone/App Switcher', { trigger: { type: 'ON_DRAG' }, tr: TR.spring });
  link(f.findOne((n) => n.name === 'Home Indicator'), 'Phone/App Switcher', { tr: TR.spring });
  return f;
}
async function buildFolder() {
  const f = await phone('Phone/Home — Folder', { wall: 'Aurora' });
  const blur = RECT(390, 844, '#05060A', { fo: 0.35, name: 'Backdrop' }); blur.effects = [BB(40)]; at(f, blur, 0, 0);
  const close = F('Hotzone/Close Folder', 390, 844); at(f, close, 0, 0); link(close, 'Phone/Home', { tr: TR.spring });
  const title = await T('Utilities', 'Heading 1', '#FFFFFF', { size: 32, w: 330, align: 'CENTER' }); at(f, title, 30, 190);
  const box = glass({ dir: 'H', gap: 12, p: 20, r: 36, w: 330, wrap: true, wrapGap: 18, name: 'Folder Panel' });
  for (const a of FOLDER_APPS) box.appendChild(await appTile(a, { w: 66, size: 62 }));
  at(f, box, 30, 250);
  await phoneDone(f); return f;
}

// ---------- Control Center ----------
async function ccSquare(ic, label, on, o = {}) {
  const t = AL('V', { gap: 6, p: 12, w: o.w || 80, h: o.h || 80, r: 22, justify: 'SPACE_BETWEEN', fill: on ? (o.onCol || '#FFFFFF') : '#FFFFFF', fo: on ? (o.onCol ? 1 : 0.92) : 0.14, name: 'CC/' + label });
  liquid(t, { depth: 14 });
  t.appendChild(icon(ic, 22, on ? (o.onCol ? '#FFFFFF' : '#0E1016') : '#FFFFFF'));
  t.appendChild(await T(label, 'Small', on ? (o.onCol ? '#FFFFFF' : '#0E1016') : '#FFFFFF', { size: 10.5 }));
  if (o.to) link(t, o.to, { tr: TR.smart });
  return t;
}
async function vSlider(ic, pct, label) {
  const f = F('CC Slider/' + label, 80, 172, { r: 24, fill: '#FFFFFF', fo: 0.14 }); liquid(f, { depth: 16 });
  const fill = RECT(80, 172 * pct, '#FFFFFF', { fo: 0.95, name: 'Level' }); f.appendChild(fill); fill.y = 172 * (1 - pct);
  const i = icon(ic, 24, '#0E1016'); f.appendChild(i); i.x = 28; i.y = 172 - 40;
  return f;
}
async function buildControlCenter() {
  const f = await phone('Phone/Control Center', { wall: 'Aurora' });
  const dim = RECT(390, 844, '#05060A', { fo: 0.45, name: 'Backdrop' }); dim.effects = [BB(50)]; at(f, dim, 0, 0);
  const close = F('Hotzone/Dismiss', 390, 844); at(f, close, 0, 0); link(close, 'BACK'); link(close, 'BACK', { trigger: { type: 'ON_DRAG' } });
  const wrap = AL('V', { gap: 14, w: 350, name: 'Control Grid' });
  const r1 = AL('H', { gap: 14, name: 'Row 1' });
  const conn = glass({ dir: 'H', gap: 14, p: 18, r: 28, w: 168, h: 168, wrap: true, wrapGap: 14, name: 'Connectivity' });
  for (const [ic, on, col, name] of [['plane', false, '#F97316', 'Airplane mode'], ['signal', true, '#22C55E', 'Mobile data'], ['wifi', true, '#3B82F6', 'Wi-Fi'], ['bluetooth', true, '#3B82F6', 'Bluetooth']]) {
    const b = await bigButton(ic, { size: 52, fill: on ? col : '#FFFFFF', fo: on ? 1 : 0.18, name: 'Toggle/' + name, blur: false }); conn.appendChild(b);
  }
  const media = glass({ gap: 6, p: 16, r: 28, w: 168, h: 168, name: 'Now Playing' });
  const art_ = art(44, 44, 0, { r: 10 }); add(media, art_, await T('Neon Drift', 'Caption Medium', '#FFFFFF'), await T('Luma Waves', 'Small', '#FFFFFF', { op: 0.6 })); SP(media);
  const ctl = AL('H', { gap: 18, align: 'CENTER', justify: 'CENTER' }); add(ctl, icon('skip-back', 18, '#FFFFFF'), icon('pause', 24, '#FFFFFF'), icon('skip-forward', 18, '#FFFFFF')); media.appendChild(ctl); fillW(ctl);
  link(media, 'Phone/Music — Now Playing', { tr: TR.spring });
  add(r1, conn, media); wrap.appendChild(r1);
  const r2 = AL('H', { gap: 14, name: 'Row 2' });
  const quad = AL('H', { gap: 14, wrap: true, wrapGap: 14, w: 174, name: 'Quick Toggles' });
  quad.appendChild(await ccSquare('moon', 'Do Not Disturb', true, { onCol: '#8B5CF6' }));
  quad.appendChild(await ccSquare('droplet', 'Dark Mode', true));
  quad.appendChild(await ccSquare('leaf', 'Battery Saver', false));
  quad.appendChild(await ccSquare('record', 'Screen Rec', false));
  add(r2, quad, await vSlider('sun', 0.7, 'Brightness'), await vSlider('volume', 0.45, 'Volume')); wrap.appendChild(r2);
  const r3 = AL('H', { gap: 10, name: 'Row 3' });
  r3.appendChild(await ccSquare('flashlight', 'Flashlight', false));
  r3.appendChild(await ccSquare('calculator', 'Calculator', false, { to: 'Phone/Calculator' }));
  r3.appendChild(await ccSquare('camera', 'Camera', false, { to: 'Phone/Camera' }));
  r3.appendChild(await ccSquare('settings', 'Settings', false, { to: 'Phone/Settings' }));
  wrap.appendChild(r3);
  const batt = glass({ dir: 'H', gap: 10, p: [12, 16], r: 22, w: 350, align: 'CENTER', name: 'Battery & Focus' });
  const bt = await T('Battery 87% · ~14 h left', 'Caption Medium', '#FFFFFF'); add(batt, icon('battery', 20, '#4ADE80'), bt); fillW(bt); batt.appendChild(progress(80, 0.87, '#4ADE80', 6));
  wrap.appendChild(batt);
  at(f, wrap, 20, 92);
  await phoneDone(f, { pulls: false }); return f;
}

// ---------- Notification Center ----------
async function buildNotifications() {
  const f = await phone('Phone/Notifications', { wall: 'Aurora' });
  const dim = RECT(390, 844, '#05060A', { fo: 0.4, name: 'Backdrop' }); dim.effects = [BB(50)]; at(f, dim, 0, 0);
  const col = AL('V', { gap: 12, w: 360, name: 'Notification Center' });
  const hd = AL('H', { align: 'MAX', name: 'Header' }); const tm = AL('V', { gap: 0 });
  add(tm, await T('9:41', 'Display', '#FFFFFF', { size: 52, lh: 56, font: ['Geist', 'Bold'] }), await T('Tuesday, 1 December', 'Body Medium', '#FFFFFF', { op: 0.75 }));
  hd.appendChild(tm); SP(hd); const gear = await bigButton('settings', { size: 38, name: 'Notification Settings' }); hd.appendChild(gear); link(gear, 'Phone/Settings — Notifications', { tr: TR.pushL });
  col.appendChild(hd); fillW(hd);
  const chips = AL('H', { gap: 8, name: 'Categories' }); for (const [c, a] of [['All', true], ['Messages', false], ['Social', false], ['Updates', false]]) chips.appendChild(await chip(c, { active: a })); col.appendChild(chips);
  const groupHead = async (t, clear) => { const r = AL('H', { align: 'CENTER', name: 'Group/' + t }); r.appendChild(await T(t, 'Body Strong', '#FFFFFF')); SP(r); if (clear) { const c = glass({ dir: 'H', p: [5, 12], r: 999 }); c.appendChild(await T('Clear all', 'Caption Medium', '#FFFFFF')); r.appendChild(c); } return r; };
  const gh = await groupHead('Today', true); col.appendChild(gh); fillW(gh);
  const stack = F('Stack/Messages', 360, 130, { clip: false, name: 'Stack' });
  for (let i = 2; i >= 1; i--) { const b = RECT(360 - i * 16, 40, '#1B1E26', { fo: 0.55 - i * 0.12, r: 18, name: 'Stacked ' + i }); b.x = i * 8; b.y = 84 + i * 8; stack.appendChild(b); }
  const n0 = inst('Notification', {}, { App: 'Messages · 3 new', Time: 'now', Title: 'Maya Chen', Body: 'Design review moved to 3 PM — bring the OS prototype!' }); stack.appendChild(n0); n0.x = 0; n0.y = 0;
  col.appendChild(stack); link(n0, 'Phone/Messages', { tr: TR.spring });
  const mk = async (app, title, body, time) => { const n = inst('Notification', {}, { App: app, Time: time, Title: title, Body: body }); const ai = n.findOne((x) => x.name.startsWith('App Icon')); if (ai) ai.setProperties({ App: app }); link(n, 'Phone/' + app, { tr: TR.spring }); return n; };
  col.appendChild(await mk('Calendar', 'Standup in 30 minutes', 'Daily sync · Room Nova · 10:00–10:15', '9:30'));
  col.appendChild(await mk('Weather', 'Sunny afternoon ahead', 'Highs of 24° around 3 PM in Sofia. UV index moderate.', '8:02'));
  const gy = await groupHead('Yesterday', false); col.appendChild(gy); fillW(gy);
  col.appendChild(await mk('App Store', '3 updates available', 'Lumen Studio, Pulse and Orbit Notes were updated.', 'Mon'));
  col.appendChild(await mk('Photos', 'New memory: Alpine Weekend', '42 photos and 3 videos from Bansko.', 'Mon'));
  at(f, col, 15, 64);
  const close = F('Hotzone/Dismiss', 390, 60); at(f, close, 0, 844 - 70); link(close, 'BACK'); link(close, 'BACK', { trigger: { type: 'ON_DRAG' } });
  await phoneDone(f, { pulls: false }); return f;
}

// ---------- App Switcher (built after apps: clones real app screens) ----------
async function buildSwitcher(closed = false) {
  const f = await phone(closed ? 'Phone/App Switcher — Closed' : 'Phone/App Switcher', { wall: 'Aurora' });
  const dim = RECT(390, 844, '#05060A', { fo: 0.5, name: 'Backdrop' }); dim.effects = [BB(50)]; at(f, dim, 0, 0);
  const apps = closed ? [['Music', -38], ['Messages', 186]] : [['Notes', -150], ['Music', 74], ['Messages', 298]];
  const s = 0.6;
  for (const [a, x] of apps) {
    const src = R['Phone/' + a]; if (!src) continue;
    const card = AL('V', { gap: 8, name: 'Card/' + a });
    const head = AL('H', { gap: 8, align: 'CENTER' }); add(head, appIcon(a, 26), await T(a, 'Caption Medium', '#FFFFFF')); card.appendChild(head);
    const shot = F('Preview', 390 * s, 844 * s, { r: 30, fill: '#000000' }); shot.effects = [SH(20, 50, 0.5)];
    const cl = src.clone(); cl.name = 'Snapshot/' + a; shot.appendChild(cl); cl.rescale(s); cl.x = 0; cl.y = 0;
    card.appendChild(shot); at(f, card, x, 150);
    link(card, 'Phone/' + a, { tr: TR.spring });
    if (!closed && a === 'Notes') link(card, 'Phone/App Switcher — Closed', { trigger: { type: 'ON_DRAG' }, tr: TR.smart });
  }
  const hint = await T('Swipe a card up to close it', 'Caption Medium', '#FFFFFF', { op: 0.7, w: 390, align: 'CENTER' }); at(f, hint, 0, 844 - 110);
  const bg = F('Hotzone/Home', 390, 90); at(f, bg, 0, 60); link(bg, 'Phone/Home', { tr: TR.spring });
  await phoneDone(f); return f;
}

// Global search (pull down on Home)
async function buildSearch() {
  const f = await phone('Phone/Search', { wall: 'Aurora' });
  const dim = RECT(390, 844, '#05060A', { fo: 0.55, name: 'Backdrop' }); dim.effects = [BB(50)]; at(f, dim, 0, 0);
  const col = AL('V', { gap: 14, w: 350, name: 'Search Results' });
  const sb = inst('Search Bar', { State: 'Focused' }, { Placeholder: 'not' }); sb.resize(350, 40); col.appendChild(sb);
  const k = sb.findOne((n) => n.name === 'Shortcut'); if (k) k.visible = false;
  col.appendChild(await sectionHead('Applications'));
  const apps = AL('H', { gap: 10 }); apps.appendChild(await appTile('Notes')); col.appendChild(apps);
  for (const [h, rows] of [['Files', [['file', '#EF4444', 'Notes export.pdf', 'Documents · 2.4 MB', 'Phone/Files']]], ['Settings', [['bell', '#EF4444', 'Notifications', 'Settings', 'Phone/Settings — Notifications']]], ['Notes', [['notes', '#F59E0B', 'Notes on FigmaOS motion', 'Edited today', 'Phone/Notes — Editor']]], ['Contacts', [['user', '#6B7280', 'Noah Kim', 'Mobile · +359 88 123 4567', 'Phone/Contacts — Detail']]]]) {
    col.appendChild(await sectionHead(h));
    const g = await listGroup(rows.map(([ic, c, t, s2, to]) => ({ lead: tile(c, ic), title: t, sub: s2, to, chev: true }))); col.appendChild(g); fillW(g);
  }
  at(f, col, 20, 62);
  await phoneDone(f); return f;
}
// ============================================================================
// 07 Phone Applications (part A): Files, Browser, Terminal, Calculator,
// Calendar, Notes, Music, Photos
// ============================================================================

async function appFiles() {
  const { f, content, top } = await phoneApp('Phone/Files', 'Files', { actionIcon: 'more' });
  content.appendChild(await segmented(['Recents', 'Browse', 'Shared'], 'Browse'));
  content.appendChild(searchField('Search files'));
  content.appendChild(await sectionHead('Recent', 'See all'));
  const rec = AL('H', { gap: 12, name: 'Recent Files' });
  for (const [n, ext, meta, s] of [['Motion spec', 'fig', 'Today', 2], ['Pitch deck', 'pdf', 'Yesterday', 4], ['Hero shot', 'png', 'Mon', 6]]) {
    const c = AL('V', { gap: 6, w: 108, name: 'File/' + n }); const th = art(108, 84, s, { r: 14 });
    const badge = AL('H', { p: [2, 6], r: 6, fill: fileGlyph(ext)[0], name: 'Ext' }); badge.appendChild(await T(ext.toUpperCase(), 'Small', '#FFFFFF', { size: 9 })); th.appendChild(badge); badge.x = 8; badge.y = 8;
    add(c, th, await T(n, 'Caption Medium', 'dark/text/primary'), await T(meta, 'Small', 'dark/text/tertiary')); rec.appendChild(c);
  }
  content.appendChild(rec);
  content.appendChild(await sectionHead('Locations'));
  fillW(addTo(content, await listGroup([
    { lead: tile('#3B82F6', 'storage'), title: 'FigmaCloud', sub: '128 GB · 41% used', chev: true },
    { lead: tile('#6B7280', 'smartphone'), title: 'On My Phone', sub: '256 GB · 61% used', chev: true },
    { lead: tile('#22C55E', 'download'), title: 'Downloads', sub: '24 items', trail: '3 new', chev: true },
  ])));
  content.appendChild(await sectionHead('Folders'));
  fillW(addTo(content, await listGroup([
    { lead: tile('#3B82F6', 'folder'), title: 'Documents', sub: '38 items', chev: true },
    { lead: tile('#8B5CF6', 'folder'), title: 'Projects', sub: '12 items', chev: true },
    { lead: tile('#F59E0B', 'folder'), title: 'School · PPMG', sub: '57 items', chev: true },
  ])));
  const st = AL('V', { gap: 8, p: 16, r: 18, fill: 'dark/surface/1', name: 'Storage' }); const sr = AL('H'); sr.appendChild(await T('Storage', 'Body Strong', 'dark/text/primary')); SP(sr); sr.appendChild(await T('156 of 256 GB', 'Caption', 'dark/text/secondary'));
  st.appendChild(sr); fillW(sr); const bar = AL('H', { gap: 2, w: 318, h: 8, r: 4, clip: true, name: 'Storage Bar' });
  for (const [c, w] of [['#3B82F6', 90], ['#8B5CF6', 60], ['#F97316', 40], ['#22C55E', 4]]) bar.appendChild(RECT(w, 8, c)); st.appendChild(bar); content.appendChild(st); fillW(st);
  capHeight(content, top); await phoneDone(f); return f;
}

async function appBrowser() {
  const f = await phone('Phone/Browser');
  const page = AL('V', { gap: 18, p: [70, 20, 20, 20], w: 390, align: 'CENTER', name: 'Start Page' });
  const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(1.6); page.appendChild(lg);
  page.appendChild(await T('Good morning, Alex', 'Heading 2', 'dark/text/primary'));
  page.appendChild(searchField('Search or enter address'));
  const fav = AL('H', { gap: 14, wrap: true, wrapGap: 16, w: 350, name: 'Favorites' });
  for (const [n, c] of [['Figma', '#8B5CF6'], ['GitHub', '#24292F'], ['Wiki', '#6B7280'], ['YouTube', '#EF4444'], ['Steam', '#1E3A8A'], ['Maps', '#22C55E'], ['News', '#F97316'], ['PPMG', '#0EA5E9']]) {
    const it = AL('V', { gap: 6, w: 76, align: 'CENTER', name: 'Favorite/' + n }); const c_ = AL('H', { w: 56, h: 56, r: 16, align: 'CENTER', justify: 'CENTER', fill: c }); c_.appendChild(await T(n[0], 'Heading 3', '#FFFFFF'));
    add(it, c_, await T(n, 'Small', 'dark/text/secondary')); fav.appendChild(it);
  }
  page.appendChild(fav);
  const rl = await sectionHead('Reading List', 'Show all'); page.appendChild(rl); fillW(rl);
  for (const [t, s, sd] of [['How spring animations feel natural', 'design.blog · 6 min', 1], ['Top 10 strategy games of 2026', 'gamesradar · 9 min', 4]]) {
    const r = AL('H', { gap: 12, p: 10, r: 16, fill: 'dark/surface/1', align: 'CENTER', name: 'Article' }); const tx = AL('V', { gap: 2 }); add(tx, await T(t, 'Caption Medium', 'dark/text/primary', { w: 230 }), await T(s, 'Small', 'dark/text/tertiary'));
    add(r, art(64, 64, sd, { r: 10 }), tx); page.appendChild(r); fillW(r);
  }
  at(f, page, 0, 0);
  const bar = AL('V', { gap: 10, p: [10, 16, 34, 16], w: 390, fill: '#14161C', fo: 0.92, name: 'Browser Toolbar' }); bar.effects = [BB(30)];
  const addr = AL('H', { gap: 8, p: [10, 14], r: 14, align: 'CENTER', fill: '#FFFFFF', fo: 0.1, name: 'Address Bar' }); const at_ = await T('figmaos.app/start', 'Body Medium', 'dark/text/primary', { align: 'CENTER' });
  add(addr, icon('lock', 13, '#A3A9B8')); addr.appendChild(at_); fillW(at_); addr.appendChild(icon('refresh', 15, '#A3A9B8')); bar.appendChild(addr); fillW(addr);
  const tools = AL('H', { justify: 'SPACE_BETWEEN', name: 'Tools' });
  for (const ic of ['chevron-left', 'chevron-right', 'send', 'bookmark', 'stack']) tools.appendChild(icon(ic, 22, ic === 'chevron-right' ? '#4B5263' : '#60A5FA'));
  bar.appendChild(tools); fillW(tools); at(f, bar, 0, 844 - 140);
  link(tools.children[0], 'Phone/Home'); link(tools.children[3], 'Phone/Browser — Library', { tr: TR.up }); link(tools.children[4], 'Phone/Browser — Tabs', { tr: TR.spring });
  await phoneDone(f); return f;
}
async function appBrowserTabs() {
  const f = await phone('Phone/Browser — Tabs');
  const grid = AL('H', { gap: 14, wrap: true, wrapGap: 14, w: 350, name: 'Tab Grid' });
  for (const [t, s] of [['FigmaOS — Start', 0], ['Spring animations', 1], ['Strategy games 2026', 4], ['PPMG Vratsa', 3]]) {
    const c = AL('V', { gap: 0, w: 168, r: 18, fill: 'dark/surface/1', clip: true, name: 'Tab/' + t }); const h = AL('H', { gap: 6, p: [8, 10], align: 'CENTER' }); const tt = await T(t, 'Small', 'dark/text/primary'); add(h, icon('globe', 12, '#93C5FD'), tt); fillW(tt); h.appendChild(icon('x', 12, '#6B7283'));
    add(c, h, art(168, 200, s, { r: 0 })); fillW(h); grid.appendChild(c); link(c, 'Phone/Browser', { tr: TR.spring });
  }
  at(f, grid, 20, 70);
  const bar = AL('H', { p: [14, 20, 36, 20], w: 390, align: 'CENTER', fill: '#14161C', fo: 0.92, name: 'Tabs Toolbar' }); add(bar, icon('plus', 24, '#60A5FA')); SP(bar); bar.appendChild(await T('4 Tabs', 'Body Strong', 'dark/text/primary')); SP(bar); const done = await T('Done', 'Body Strong', 'accent/primary'); bar.appendChild(done); link(done, 'Phone/Browser', { tr: TR.spring });
  at(f, bar, 0, 844 - 84); await phoneDone(f); return f;
}

async function appTerminal() {
  const f = await phone('Phone/Terminal', { bg: '#07080B' });
  const hd = AL('H', { gap: 8, p: [6, 16], w: 390, align: 'CENTER', name: 'Terminal Tabs' });
  const back = icon('chevron-left', 22, '#60A5FA'); hd.appendChild(back); link(back, 'Phone/Home');
  for (const [t, a] of [['zsh', true], ['build', false], ['ssh pi', false]]) { const c = AL('H', { gap: 6, p: [6, 12], r: 999, align: 'CENTER', fill: '#FFFFFF', fo: a ? 0.12 : 0.04, name: 'Tab/' + t }); add(c, CIRC(6, a ? '#22C55E' : '#6B7283'), await T(t, 'Caption Medium', a ? '#FFFFFF' : '#8D93A1', { font: ['JetBrains Mono', 'Regular'] })); hd.appendChild(c); }
  SP(hd); hd.appendChild(icon('plus', 20, '#8D93A1')); at(f, hd, 0, 54);
  const out = AL('V', { gap: 3, p: [12, 16], w: 390, name: 'Output' });
  const M = async (txt, col = '#D1D5DB', b) => out.appendChild(await T(txt, 'Mono', col, { size: 12.5, lh: 19, font: b ? ['JetBrains Mono', 'Bold'] : undefined }));
  await M('alex@figmaos ~ % fosfetch', '#4ADE80');
  const nf = AL('H', { gap: 14, p: [6, 0] });
  const logo = AL('V', { gap: 0 }); for (const l of ['   ◆◆◆   ', ' ◆◆   ◆◆ ', '◆◆  ◉  ◆◆', ' ◆◆   ◆◆ ', '   ◆◆◆   ']) logo.appendChild(await T(l, 'Mono', '#A78BFA', { size: 12, lh: 17 }));
  const info = AL('V', { gap: 0 });
  for (const [k, v] of [['os', 'FigmaOS 1.0 Aurora'], ['kernel', 'figma-6.18'], ['uptime', '3h 12m'], ['shell', 'zsh 5.9'], ['theme', 'Dark · Blue'], ['memory', '5.1 / 12 GB']]) { const r = AL('H', { gap: 6 }); add(r, await T(k, 'Mono', '#60A5FA', { size: 12, lh: 17, font: ['JetBrains Mono', 'Bold'] }), await T(v, 'Mono', '#E5E7EB', { size: 12, lh: 17 })); info.appendChild(r); }
  add(nf, logo, info); out.appendChild(nf);
  await M('alex@figmaos ~ % ls projects', '#4ADE80');
  await M('figmaos-prototype/   math-olympiad/   strategy-bot/', '#93C5FD');
  await M('alex@figmaos ~ % cd figmaos-prototype && git status', '#4ADE80');
  await M('On branch main');
  await M('Changes to be committed:');
  await M('    modified:   src/phone/home.ts', '#4ADE80');
  await M('    new file:   src/apps/terminal.ts', '#4ADE80');
  await M('alex@figmaos figmaos-prototype % npm run build', '#4ADE80');
  await M('✓ 128 modules transformed in 1.42s', '#A3E635');
  await M('✓ build complete → dist/', '#A3E635');
  const prompt = AL('H', { gap: 0, align: 'CENTER' }); add(prompt, await T('alex@figmaos figmaos-prototype % ', 'Mono', '#4ADE80', { size: 12.5 }), RECT(8, 16, '#E5E7EB', { name: 'Cursor' })); out.appendChild(prompt);
  at(f, out, 0, 100);
  const acc = AL('H', { gap: 6, p: [8, 10, 36, 10], w: 390, fill: '#14161C', name: 'Key Accessory' });
  for (const k of ['esc', 'tab', 'ctrl', 'alt', '↑', '↓', '←', '→', '|', '~']) { const b = AL('H', { p: [6, 8], r: 7, fill: '#FFFFFF', fo: 0.1, align: 'CENTER', justify: 'CENTER' }); b.appendChild(await T(k, 'Mono', '#E5E7EB', { size: 12 })); acc.appendChild(b); }
  at(f, acc, 0, 844 - 72);
  await phoneDone(f); return f;
}

async function calcKey(label, kind = 'num', w = 76, h = 76) {
  const fill = kind === 'op' ? 'accent/primary' : kind === 'fn' ? '#A3A9B8' : kind === 'sci' ? '#FFFFFF' : '#FFFFFF';
  const fo = kind === 'op' ? 1 : kind === 'fn' ? 0.35 : kind === 'sci' ? 0.06 : 0.12;
  const k = AL('H', { w, h, r: 999, align: 'CENTER', justify: 'CENTER', fill, fo, name: 'Key/' + label });
  k.appendChild(await T(label, kind === 'sci' ? 'Caption Medium' : 'Heading 2', '#FFFFFF', { size: kind === 'sci' ? 15 : 30 })); return k;
}
async function appCalculator(sci = false) {
  const f = await phone(sci ? 'Phone/Calculator — Scientific' : 'Phone/Calculator', { bg: '#000000' });
  const top = AL('H', { gap: 10, p: [6, 20], w: 390, align: 'CENTER', name: 'Calc Header' });
  const back = icon('chevron-left', 22, '#60A5FA'); top.appendChild(back); link(back, 'Phone/Home');
  SP(top); const modeSeg = await segmented(['Standard', 'Scientific'], sci ? 'Scientific' : 'Standard', { links: { Standard: 'Phone/Calculator', Scientific: 'Phone/Calculator — Scientific' } }); top.appendChild(modeSeg); SP(top);
  top.appendChild(icon('clock', 20, '#A3A9B8')); at(f, top, 0, 54);
  const hist = AL('V', { gap: 4, w: 350, align: 'MAX', name: 'History' });
  for (const h of ['12 × 8 = 96', '√144 = 12']) hist.appendChild(await T(h, 'Caption', 'dark/text/tertiary'));
  hist.appendChild(await T(sci ? 'sin(30°) + 2²' : '1,250 + 34.5', 'Heading 3', 'dark/text/secondary'));
  hist.appendChild(await T(sci ? '4.5' : '1,284.5', 'Display', '#FFFFFF', { size: sci ? 64 : 80, ls: -3, lh: sci ? 70 : 88, font: ['Geist', 'Light'] }));
  at(f, hist, 20, sci ? 140 : 190);
  const pad = AL('V', { gap: sci ? 10 : 14, w: 350, name: 'Keypad' });
  if (sci) {
    for (const row of [['(', ')', 'mc', 'm+', 'm-'], ['2nd', 'x²', 'x³', 'xʸ', 'eˣ'], ['1/x', '√x', '∛x', 'ln', 'log'], ['x!', 'sin', 'cos', 'tan', 'π'], ['Rad', 'sinh', 'cosh', 'tanh', 'e']]) {
      const r = AL('H', { gap: 10, name: 'Sci Row' }); for (const k of row) r.appendChild(await calcKey(k, 'sci', 62, 42)); pad.appendChild(r);
    }
  }
  const s = sci ? 62 : 76;
  for (const row of [[['AC', 'fn'], ['±', 'fn'], ['%', 'fn'], ['÷', 'op']], [['7'], ['8'], ['9'], ['×', 'op']], [['4'], ['5'], ['6'], ['−', 'op']], [['1'], ['2'], ['3'], ['+', 'op']], [['0', 'wide'], [','], ['=', 'op']]]) {
    const r = AL('H', { gap: sci ? 10 : 14, name: 'Row' });
    for (const [k, kind] of row) r.appendChild(await calcKey(k, kind === 'wide' ? 'num' : kind, kind === 'wide' ? s * 2 + (sci ? 10 : 14) : s, s));
    if (sci) { const extra = await calcKey(row[0][0] === 'AC' ? '⌫' : row[0][0] === '7' ? 'EE' : row[0][0] === '4' ? 'Rand' : row[0][0] === '1' ? '%' : '·', 'fn', s, s); if (row.length === 4) r.appendChild(extra); else r.insertChild(2, extra); }
    pad.appendChild(r);
  }
  at(f, pad, 20, sci ? 300 : 404);
  await phoneDone(f); return f;
}

async function appCalendar() {
  const { f, content, top, hd } = await phoneApp('Phone/Calendar', 'December 2026', { gap: 14 });
  link(hd.findOne((n) => n.name === 'Action'), 'Phone/Calendar — New Event', { tr: TR.up });
  content.appendChild(await segmented(['Day', 'Week', 'Month', 'Year'], 'Month', { links: { Day: 'Phone/Calendar — Day', Week: 'Phone/Calendar — Week' } }));
  const grid = AL('V', { gap: 6, w: 350, name: 'Month Grid' });
  const wk = AL('H', { name: 'Weekdays' }); for (const d of ['M', 'T', 'W', 'T', 'F', 'S', 'S']) { const c = AL('H', { w: 50, justify: 'CENTER' }); c.appendChild(await T(d, 'Small', 'dark/text/tertiary')); wk.appendChild(c); } grid.appendChild(wk);
  const ev = { 1: '#3B82F6', 3: '#8B5CF6', 8: '#22C55E', 12: '#F97316', 16: '#3B82F6', 18: '#EC4899', 24: '#EF4444', 31: '#F59E0B' };
  let day = 1; for (let w = 0; w < 5; w++) {
    const r = AL('H', { name: 'Week ' + (w + 1) });
    for (let i = 0; i < 7; i++) {
      const c = AL('V', { w: 50, h: 46, gap: 3, align: 'CENTER', p: [4, 0], name: 'Day' });
      const dnum = w * 7 + i - 0; const d = dnum + 1 - 1; const val = d >= 0 && d < 31 ? d + 1 : null;
      if (val) {
        const isToday = val === 1; const n = AL('H', { w: 32, h: 32, r: 999, align: 'CENTER', justify: 'CENTER', fill: isToday ? 'accent/primary' : undefined });
        if (!isToday) n.fills = []; n.appendChild(await T(String(val), isToday ? 'Body Strong' : 'Body', i > 4 ? 'dark/text/secondary' : 'dark/text/primary')); c.appendChild(n);
        if (ev[val]) c.appendChild(CIRC(5, ev[val], { name: 'Event Dot' }));
        if (val === 1) link(c, 'Phone/Calendar — Day', { tr: TR.smart });
      }
      r.appendChild(c); day++;
    }
    grid.appendChild(r);
  }
  content.appendChild(grid);
  content.appendChild(await sectionHead('Today · Tue 1 Dec'));
  const evs = AL('V', { gap: 8, w: 350, name: 'Agenda' });
  for (const [t, tm, c, loc] of [['Standup', '10:00 – 10:15', '#3B82F6', 'Room Nova'], ['Math olympiad prep', '13:30 – 15:00', '#22C55E', 'PPMG · Room 204'], ['Design review', '15:00 – 16:00', '#8B5CF6', 'FigmaOS HQ'], ['Reminder: update Steam library', '19:00', '#F97316', 'Reminder']]) {
    const r = AL('H', { gap: 12, p: [10, 12], r: 14, fill: c, fo: 0.14, align: 'CENTER', name: 'Event/' + t }); const b = RECT(4, 36, c, { r: 2 }); const tx = AL('V', { gap: 1 });
    add(tx, await T(t, 'Body Strong', 'dark/text/primary'), await T(tm + ' · ' + loc, 'Caption', 'dark/text/secondary')); add(r, b, tx); evs.appendChild(r); fillW(r);
  }
  content.appendChild(evs);
  capHeight(content, top); await phoneDone(f); return f;
}
async function appCalendarDay() {
  const { f, content, top } = await phoneApp('Phone/Calendar — Day', 'Tuesday, 1 Dec', { inline: true, back: 'BACK', gap: 0 });
  const strip = AL('H', { justify: 'SPACE_BETWEEN', w: 350, p: [0, 0, 12, 0], name: 'Week Strip' });
  for (const [d, n] of [['M', 30], ['T', 1], ['W', 2], ['T', 3], ['F', 4], ['S', 5], ['S', 6]]) { const c = AL('V', { gap: 4, w: 44, align: 'CENTER', p: [6, 0], r: 12, fill: n === 1 ? 'accent/primary' : undefined }); if (n !== 1) c.fills = []; add(c, await T(d, 'Small', '#FFFFFF', { op: 0.7 }), await T(String(n), 'Body Strong', '#FFFFFF')); strip.appendChild(c); }
  content.appendChild(strip);
  const tl = F('Timeline', 350, 560); const hourH = 60;
  for (let h = 8; h <= 17; h++) { const y = (h - 8) * hourH; const t = await T(`${h}:00`, 'Small', 'dark/text/tertiary'); tl.appendChild(t); t.x = 0; t.y = y; const l = DIV(300, '#FFFFFF', 0.07); tl.appendChild(l); l.x = 48; l.y = y + 7; }
  for (const [t, s, e, c] of [['Standup · Room Nova', 10, 10.25, '#3B82F6'], ['Math olympiad prep', 13.5, 15, '#22C55E'], ['Design review', 15, 16, '#8B5CF6'], ['Lunch with Noah', 12, 13, '#F97316']]) {
    const b = AL('V', { gap: 2, p: [6, 10], w: 296, h: Math.max(26, (e - s) * hourH - 4), r: 10, fill: c, fo: 0.22, name: 'Event/' + t }); b.strokes = [S(c)]; b.strokeLeftWeight = 3; b.strokeRightWeight = 0; b.strokeTopWeight = 0; b.strokeBottomWeight = 0;
    b.appendChild(await T(t, 'Caption Medium', '#FFFFFF')); tl.appendChild(b); b.x = 52; b.y = (s - 8) * hourH + 8;
  }
  const now = RECT(302, 2, '#EF4444', { name: 'Now Line' }); tl.appendChild(now); now.x = 48; now.y = 1.7 * hourH + 7; const nd = CIRC(8, '#EF4444'); tl.appendChild(nd); nd.x = 44; nd.y = 1.7 * hourH + 4;
  content.appendChild(tl);
  capHeight(content, top); await phoneDone(f); return f;
}
async function appCalendarNew() {
  const f = await phone('Phone/Calendar — New Event', { bg: '#05060A' });
  const sheet = AL('V', { gap: 14, p: [14, 20, 40, 20], w: 390, h: 780, r: 28, fill: 'dark/bg/elevated', name: 'Sheet' });
  const grab = RECT(40, 5, '#FFFFFF', { fo: 0.3, r: 3, name: 'Grabber' }); sheet.appendChild(grab); grab.layoutAlign = 'CENTER';
  const hr = AL('H', { align: 'CENTER', name: 'Sheet Header' }); const cancel = await T('Cancel', 'Body', 'accent/primary'); hr.appendChild(cancel); SP(hr); hr.appendChild(await T('New Event', 'Body Strong', 'dark/text/primary')); SP(hr); const addB = await T('Add', 'Body Strong', 'accent/primary'); hr.appendChild(addB); sheet.appendChild(hr); fillW(hr);
  link(cancel, 'BACK'); link(addB, 'Phone/Calendar', { tr: TR.smart });
  for (const [l, v] of [['Title', 'Robotics club'], ['Location', 'PPMG · Lab 3']]) { const i = inst('Input Field', { State: l === 'Title' ? 'Focused' : 'Default' }, { Label: l, Value: v }); sheet.appendChild(i); fillW(i); }
  const g = await listGroup([
    { title: 'All-day', trail: toggle(false) },
    { title: 'Starts', trail: 'Thu 3 Dec · 16:00' },
    { title: 'Ends', trail: 'Thu 3 Dec · 17:30' },
    { title: 'Repeat', trail: 'Every week', chev: true },
    { title: 'Alert', trail: '15 min before', chev: true },
    { title: 'Calendar', trail: CIRC(12, '#22C55E', { name: 'School' }), chev: true },
  ]); sheet.appendChild(g); fillW(g);
  const notes = AL('V', { gap: 6, p: 14, r: 18, fill: 'dark/surface/1', name: 'Notes Field' }); add(notes, await T('Notes', 'Caption Medium', 'dark/text/secondary'), await T('Bring the Arduino kit and the line-follower code.', 'Body', 'dark/text/primary', { w: 310 })); sheet.appendChild(notes); fillW(notes);
  at(f, sheet, 0, 64); await phoneDone(f, { pulls: false }); return f;
}

async function appNotes() {
  const { f, content, top, hd } = await phoneApp('Phone/Notes', 'Notes', { actionIcon: 'edit' });
  link(hd.findOne((n) => n.name === 'Action'), 'Phone/Notes — Editor', { tr: TR.pushL });
  content.appendChild(searchField('Search notes'));
  const cats = AL('H', { gap: 8, name: 'Categories' }); for (const [c, a] of [['All', true], ['School', false], ['Ideas', false], ['Games', false]]) cats.appendChild(await chip(c, { active: a })); content.appendChild(cats);
  content.appendChild(await sectionHead('Pinned'));
  const pins = AL('H', { gap: 12, name: 'Pinned Notes' });
  for (const [t, b, c] of [['FigmaOS motion', 'Springs, not linear. Windows scale 0.94 → 1…', '#F59E0B'], ['Olympiad list', 'Geometry: inscribed angles, power of a point…', '#22C55E']]) {
    const card = AL('V', { gap: 6, p: 14, w: 169, h: 130, r: 18, fill: c, fo: 0.16, stroke: c, so: 0.4, name: 'Pinned/' + t }); add(card, icon('pin', 14, c), await T(t, 'Body Strong', 'dark/text/primary'), await T(b, 'Caption', 'dark/text/secondary', { w: 140 })); pins.appendChild(card); link(card, 'Phone/Notes — Editor', { tr: TR.pushL });
  }
  content.appendChild(pins);
  content.appendChild(await sectionHead('Recent'));
  const g = await listGroup([
    { title: 'Strategy guide: early game', sub: 'Yesterday · Scout first, expand at 3 workers…', bold: true, to: 'Phone/Notes — Editor' },
    { title: 'Anime watchlist', sub: 'Mon · Frieren S2, Dandadan, Solo Leveling…', bold: true, to: 'Phone/Notes — Editor' },
    { title: 'Python: prime sieve', sub: '28 Nov · for i in range(2, int(n**0.5)+1)…', bold: true, to: 'Phone/Notes — Editor' },
    { title: 'Gift ideas', sub: '25 Nov · Mechanical keyboard, Lego Technic…', bold: true, to: 'Phone/Notes — Editor' },
  ]); content.appendChild(g); fillW(g);
  content.appendChild(await T('24 notes', 'Caption', 'dark/text/tertiary', { align: 'CENTER', w: 350 }));
  capHeight(content, top); await phoneDone(f); return f;
}
async function appNotesEditor() {
  const { f, content, top } = await phoneApp('Phone/Notes — Editor', 'FigmaOS motion', { inline: true, back: 'BACK', actionIcon: 'more', gap: 12 });
  content.appendChild(await T('Edited today at 9:12 · School / Ideas', 'Caption', 'dark/text/tertiary'));
  content.appendChild(await T('FigmaOS Motion Principles', 'Heading 1', 'dark/text/primary', { size: 28, w: 350, lh: 34 }));
  content.appendChild(await T('Motion should explain where things come from and where they go. Every transition in FigmaOS uses a spring, so it can be interrupted at any moment.', 'Body', 'dark/text/secondary', { w: 350 }));
  content.appendChild(await T('Checklist', 'Heading 3', 'dark/text/primary'));
  for (const [t, d] of [['App open: icon → card zoom, 480 ms spring', true], ['Control Center: slide + blur 50', true], ['Toggle knob: 220 ms ease-out', false], ['Haptic tick on long-press', false]]) {
    const r = AL('H', { gap: 10, align: 'CENTER', name: 'Check/' + t });
    const box = AL('H', { w: 22, h: 22, r: 999, align: 'CENTER', justify: 'CENTER', stroke: d ? 'accent/primary' : '#FFFFFF', so: d ? 1 : 0.35, sw: 2, fill: d ? 'accent/primary' : undefined }); if (!d) box.fills = []; if (d) box.appendChild(icon('check', 13, '#FFFFFF'));
    const tx = await T(t, 'Body', d ? 'dark/text/tertiary' : 'dark/text/primary', { w: 310 }); if (d) tx.textDecoration = 'STRIKETHROUGH'; add(r, box, tx); content.appendChild(r);
  }
  content.appendChild(await T('Timing tokens', 'Heading 3', 'dark/text/primary'));
  for (const b of ['fast — 120 ms (hover, press)', 'base — 220 ms (toggles, chips)', 'slow — 360 ms (sheets, modals)', 'spring — 480 ms (app launch)']) { const r = AL('H', { gap: 10 }); add(r, await T('•', 'Body', 'accent/primary'), await T(b, 'Body', 'dark/text/primary')); content.appendChild(r); }
  const tb = AL('H', { gap: 0, p: [10, 16, 34, 16], w: 390, justify: 'SPACE_BETWEEN', fill: '#14161C', fo: 0.95, name: 'Format Toolbar' }); tb.effects = [BB(30)];
  for (const ic of ['bold', 'italic', 'underline', 'list', 'check', 'image', 'paperclip', 'sparkles']) tb.appendChild(icon(ic, 20, ic === 'sparkles' ? '#A78BFA' : '#E5E7EB'));
  at(f, tb, 0, 844 - 70);
  capHeight(content, top, 80); await phoneDone(f); return f;
}

async function appMusic() {
  const { f, content, top } = await phoneApp('Phone/Music', 'Listen Now', { actionIcon: 'user', gap: 14 });
  const hero = F('Featured', 350, 190, { r: 22 }); const a = art(350, 190, 5, { r: 0, landscape: true }); hero.appendChild(a);
  const ov = AL('V', { gap: 2, p: 16, name: 'Overlay' }); add(ov, await T('NEW ALBUM', 'Small', '#FFFFFF', { op: 0.8 }), await T('Starfall Arcade', 'Heading 2', '#FFFFFF'), await T('Pixel Hearts · Synthwave', 'Caption', '#FFFFFF', { op: 0.8 })); hero.appendChild(ov); ov.x = 0; ov.y = 92;
  content.appendChild(hero); link(hero, 'Phone/Music — Now Playing', { tr: TR.spring });
  content.appendChild(await sectionHead('Recently Played', 'See all'));
  const row = AL('H', { gap: 12, name: 'Albums' });
  for (const [t, s, sd] of [['Neon Drift', 'Luma Waves', 0], ['Boss Fight OST', 'Kenji Arata', 7], ['Lo-fi Study', 'Various', 3]]) { const c = AL('V', { gap: 4, w: 108, name: 'Album/' + t }); add(c, art(108, 108, sd, { r: 14 }), await T(t, 'Caption Medium', 'dark/text/primary'), await T(s, 'Small', 'dark/text/tertiary')); row.appendChild(c); link(c, 'Phone/Music — Now Playing', { tr: TR.spring }); }
  content.appendChild(row);
  content.appendChild(await sectionHead('Your Playlists'));
  const g = await listGroup([
    { lead: art(44, 44, 1, { r: 8 }), title: 'Focus Mode', sub: '42 songs · 2 h 51 min', chev: true },
    { lead: art(44, 44, 9, { r: 8 }), title: 'Gaming Hype', sub: '68 songs · 4 h 10 min', chev: true },
  ]); content.appendChild(g); fillW(g);
  const mini = AL('H', { gap: 10, p: [8, 12], w: 370, r: 18, align: 'CENTER', fill: '#242833', fo: 0.95, name: 'Mini Player' }); mini.effects = [BB(30), SH(8, 20, 0.35)];
  const mt = AL('V', { gap: 0 }); add(mt, await T('Neon Drift', 'Caption Medium', '#FFFFFF'), await T('Luma Waves', 'Small', '#FFFFFF', { op: 0.6 }));
  add(mini, art(40, 40, 0, { r: 8 }), mt); fillW(mt); add(mini, icon('pause', 22, '#FFFFFF'), icon('skip-forward', 20, '#FFFFFF'));
  at(f, mini, 10, 844 - 160); link(mini, 'Phone/Music — Now Playing', { tr: TR.spring });
  await tabBar(f, [['Listen Now', 'play'], ['Browse', 'grid'], ['Radio', 'signal'], ['Library', 'layers']], 'Listen Now');
  capHeight(content, top, 170); await phoneDone(f, { home: true }); return f;
}
async function appNowPlaying() {
  const f = await phone('Phone/Music — Now Playing', { bg: '#1E1033' });
  const bgArt = art(390, 844, 0, { r: 0 }); bgArt.effects = [LB(80)]; bgArt.opacity = 0.6; at(f, bgArt, 0, 0);
  const col = AL('V', { gap: 18, p: [70, 30, 0, 30], w: 390, align: 'CENTER', name: 'Now Playing' });
  const grab = RECT(40, 5, '#FFFFFF', { fo: 0.4, r: 3, name: 'Grabber' }); col.appendChild(grab); link(grab, 'BACK');
  const cover = art(310, 310, 0, { r: 24 }); cover.effects = [SH(24, 60, 0.5)]; col.appendChild(cover);
  const meta = AL('H', { align: 'CENTER', w: 330 }); const mt = AL('V', { gap: 2 }); add(mt, await T('Neon Drift', 'Heading 2', '#FFFFFF'), await T('Luma Waves — Starfall Arcade', 'Body', '#FFFFFF', { op: 0.7 })); meta.appendChild(mt); SP(meta); meta.appendChild(icon('heart', 22, '#F472B6')); col.appendChild(meta);
  const pr = AL('V', { gap: 6, w: 330, name: 'Progress' }); pr.appendChild(progress(330, 0.42, '#FFFFFF', 5)); const tr = AL('H'); tr.appendChild(await T('1:38', 'Small', '#FFFFFF', { op: 0.6 })); SP(tr); tr.appendChild(await T('-2:14', 'Small', '#FFFFFF', { op: 0.6 })); pr.appendChild(tr); fillW(tr); col.appendChild(pr);
  const ctl = AL('H', { gap: 0, w: 330, align: 'CENTER', justify: 'SPACE_BETWEEN', name: 'Playback Controls' });
  ctl.appendChild(icon('shuffle', 20, '#FFFFFF')); ctl.appendChild(icon('skip-back', 30, '#FFFFFF'));
  const play = AL('H', { w: 74, h: 74, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', name: 'Play/Pause' }); play.appendChild(icon('pause', 30, '#1E1033')); ctl.appendChild(play);
  ctl.appendChild(icon('skip-forward', 30, '#FFFFFF')); ctl.appendChild(icon('repeat', 20, '#FFFFFF')); col.appendChild(ctl);
  const vol = AL('H', { gap: 10, align: 'CENTER', w: 330, name: 'Volume' }); vol.appendChild(icon('volume', 16, '#FFFFFF')); const sl = slider(280, 0.55); vol.appendChild(sl); col.appendChild(vol);
  const q = AL('V', { gap: 8, w: 330, name: 'Queue' }); q.appendChild(await T('Up Next', 'Body Strong', '#FFFFFF'));
  for (const [t, a, s] of [['Pixel Hearts', 'Starfall Arcade', 3], ['Midnight Respawn', 'Kenji Arata', 7]]) { const r = AL('H', { gap: 10, align: 'CENTER' }); const tx = AL('V', { gap: 0 }); add(tx, await T(t, 'Caption Medium', '#FFFFFF'), await T(a, 'Small', '#FFFFFF', { op: 0.6 })); add(r, art(36, 36, s, { r: 7 }), tx); q.appendChild(r); }
  col.appendChild(q);
  at(f, col, 0, 0); await phoneDone(f); return f;
}

async function appPhotos() {
  const { f, content, top } = await phoneApp('Phone/Photos', 'Library', { actionIcon: 'search', gap: 12 });
  content.appendChild(await segmented(['Years', 'Months', 'Days', 'All'], 'All'));
  content.appendChild(await T('Alpine Weekend · 28 Nov', 'Body Strong', 'dark/text/primary'));
  const grid = AL('H', { gap: 3, wrap: true, wrapGap: 3, w: 350, name: 'Photo Grid' });
  for (let i = 0; i < 15; i++) { const p = art(114.6, 114.6, i, { r: 0, landscape: i % 2 === 0 }); p.name = 'Photo ' + (i + 1); grid.appendChild(p); if (i === 0 || i === 4) link(p, 'Phone/Photos — Preview', { tr: TR.spring }); }
  content.appendChild(grid);
  content.appendChild(await sectionHead('Albums', 'See all'));
  const al = AL('H', { gap: 12, name: 'Albums' });
  for (const [t, n, s] of [['Favorites', '214', 2], ['Screenshots', '1,032', 6], ['Collections', '18', 8]]) { const c = AL('V', { gap: 3, w: 108 }); add(c, art(108, 108, s, { r: 14 }), await T(t, 'Caption Medium', 'dark/text/primary'), await T(n, 'Small', 'dark/text/tertiary')); al.appendChild(c); }
  content.appendChild(al);
  await tabBar(f, [['Library', 'image'], ['For You', 'heart'], ['Albums', 'layers'], ['Search', 'search']], 'Library');
  capHeight(content, top, 90); await phoneDone(f); return f;
}
async function appPhotoPreview() {
  const f = await phone('Phone/Photos — Preview', { bg: '#000000' });
  const p = art(390, 520, 0, { r: 0, landscape: true }); at(f, p, 0, 150);
  const topb = AL('H', { p: [6, 16], w: 390, align: 'CENTER', name: 'Preview Header' }); const b = icon('chevron-left', 24, '#60A5FA'); topb.appendChild(b); link(b, 'BACK');
  SP(topb); const tt = AL('V', { gap: 0, align: 'CENTER' }); add(tt, await T('28 November', 'Body Strong', '#FFFFFF'), await T('Bansko · 16:42', 'Small', '#FFFFFF', { op: 0.6 })); topb.appendChild(tt); SP(topb); topb.appendChild(await T('Edit', 'Body', 'accent/primary')); at(f, topb, 0, 54);
  const strip = AL('H', { gap: 2, name: 'Filmstrip' }); for (let i = 0; i < 12; i++) strip.appendChild(art(30, 40, i, { r: 3 })); at(f, strip, 15, 700);
  const tools = AL('H', { p: [12, 30, 36, 30], w: 390, justify: 'SPACE_BETWEEN', name: 'Photo Tools' }); for (const ic of ['send', 'heart', 'info', 'sliders', 'trash']) tools.appendChild(icon(ic, 22, ic === 'heart' ? '#F472B6' : '#60A5FA')); at(f, tools, 0, 844 - 76);
  await phoneDone(f); return f;
}

async function appBrowserLibrary() {
  const f = await phone('Phone/Browser — Library', { bg: '#05060A' });
  const sheet = AL('V', { gap: 14, p: [14, 20, 40, 20], w: 390, h: 780, r: 28, fill: 'dark/bg/elevated', name: 'Sheet' });
  const grab = RECT(40, 5, '#FFFFFF', { fo: 0.3, r: 3, name: 'Grabber' }); sheet.appendChild(grab); grab.layoutAlign = 'CENTER';
  const hr = AL('H', { align: 'CENTER', name: 'Sheet Header' }); hr.appendChild(await T('Library', 'Heading 3', 'dark/text/primary')); SP(hr); const done_ = await T('Done', 'Body Strong', 'accent/primary'); hr.appendChild(done_); sheet.appendChild(hr); fillW(hr); link(done_, 'BACK');
  sheet.appendChild(await segmented(['Bookmarks', 'History', 'Downloads'], 'History'));
  const hist = await listGroup([
    { lead: tile('#8B5CF6', 'globe', 30), title: 'FigmaOS — Start', sub: 'figmaos.app · 9:40', to: 'Phone/Browser' },
    { lead: tile('#EF4444', 'video', 30), title: 'Spring animations explained', sub: 'video.site · 9:12' },
    { lead: tile('#1E3A8A', 'gamepad', 30), title: 'Top strategy games of 2026', sub: 'gamesradar · Yesterday' },
    { lead: tile('#0EA5E9', 'book', 30), title: 'PPMG Vratsa — schedule', sub: 'pmgvr.bg · Mon' },
  ]); sheet.appendChild(hist); fillW(hist);
  sheet.appendChild(await sectionHead('Downloads'));
  const dl = AL('V', { gap: 0, r: 18, fill: 'dark/surface/1', name: 'Downloads' });
  for (const [n, s, p] of [['olympiad-2025.pdf', '2.4 MB · done', 1], ['pixel-tactics-mod.zip', '38 of 112 MB', 0.34]]) {
    const r = AL('H', { gap: 12, p: [11, 14], align: 'CENTER' }); const tx = AL('V', { gap: 4 }); add(tx, await T(n, 'Body', 'dark/text/primary'), await T(s, 'Caption', 'dark/text/secondary')); if (p < 1) tx.appendChild(progress(220, p));
    add(r, tile(p < 1 ? '#6B7280' : '#EF4444', p < 1 ? 'download' : 'file', 30), tx); fillW(tx); dl.appendChild(r); fillW(r);
  }
  sheet.appendChild(dl); fillW(dl);
  sheet.appendChild(await sectionHead('Browser settings'));
  const st = await listGroup([{ title: 'Search engine', trail: 'FigmaSearch', chev: true }, { title: 'Block pop-ups', trail: toggle(true) }, { title: 'Clear history and data', titleCol: '#F87171' }]);
  sheet.appendChild(st); fillW(st);
  at(f, sheet, 0, 64); await phoneDone(f, { pulls: false }); return f;
}

async function appCalendarWeek() {
  const { f, content, top } = await phoneApp('Phone/Calendar — Week', 'Week 49', { inline: true, back: 'Phone/Calendar', gap: 10 });
  content.appendChild(await segmented(['Day', 'Week', 'Month', 'Year'], 'Week', { links: { Day: 'Phone/Calendar — Day', Month: 'Phone/Calendar' } }));
  const g = F('Week Grid', 350, 600); const colW = 44, left = 42, hourH = 52;
  const days = [['M', 30], ['T', 1], ['W', 2], ['T', 3], ['F', 4], ['S', 5], ['S', 6]];
  for (let i = 0; i < 7; i++) {
    const [d, n] = days[i]; const h = AL('V', { gap: 2, w: colW, align: 'CENTER', p: [4, 0], r: 10, fill: n === 1 ? 'accent/primary' : undefined, name: 'Day ' + n }); if (n !== 1) h.fills = [];
    add(h, await T(d, 'Small', '#FFFFFF', { op: 0.7 }), await T(String(n), 'Caption Medium', '#FFFFFF')); g.appendChild(h); h.x = left + i * colW; h.y = 0;
  }
  for (let hr = 8; hr <= 17; hr++) { const y = 56 + (hr - 8) * hourH; const t = await T(String(hr), 'Small', 'dark/text/tertiary'); g.appendChild(t); t.x = 8; t.y = y - 6; const l = DIV(colW * 7, '#FFFFFF', 0.07); g.appendChild(l); l.x = left; l.y = y; }
  const ev = [[1, 10, 10.5, '#3B82F6', 'Stand'], [1, 13.5, 15, '#22C55E', 'Olymp'], [1, 15, 16, '#8B5CF6', 'Review'], [0, 9, 11, '#F97316', 'Math'], [2, 14, 16, '#EC4899', 'Art'], [3, 16, 17.5, '#22C55E', 'Robot'], [4, 8.5, 10, '#06B6D4', 'Swim'], [5, 11, 13, '#F59E0B', 'Game'], [6, 10, 12, '#EF4444', 'Family']];
  for (const [d, s, e, c, t] of ev) { const b = AL('V', { p: [4, 4], w: colW - 4, h: (e - s) * hourH - 3, r: 7, fill: c, fo: 0.3, name: 'Event/' + t }); b.appendChild(await T(t, 'Small', '#FFFFFF', { size: 9.5 })); g.appendChild(b); b.x = left + d * colW + 2; b.y = 56 + (s - 8) * hourH + 1; }
  content.appendChild(g);
  capHeight(content, top); await phoneDone(f); return f;
}
// ============================================================================
// 07 Phone Applications (part B): App Store, AI, Clock, Weather, Contacts,
// Messages, Camera
// ============================================================================

async function appStore() {
  const { f, content, top } = await phoneApp('Phone/App Store', 'Today', { actionIcon: 'user', gap: 14 });
  content.appendChild(await T('TUESDAY 1 DECEMBER', 'Small', 'dark/text/tertiary'));
  const hero = F('App of the Day', 350, 330, { r: 24 }); hero.appendChild(art(350, 330, 5, { r: 0, landscape: true })); hero.effects = [SH(12, 30, 0.35)];
  const ov = AL('V', { gap: 4, p: 20, w: 350, name: 'Overlay' }); add(ov, await T('APP OF THE DAY', 'Small', '#FFFFFF', { op: 0.85 }), await T('Lumen Studio', 'Heading 1', '#FFFFFF', { size: 30 }), await T('Paint with light. Pro brushes, layers and live AR.', 'Caption', '#FFFFFF', { op: 0.85, w: 300 }));
  hero.appendChild(ov); ov.y = 0; const bot = AL('H', { gap: 10, p: [12, 16], w: 350, align: 'CENTER', fill: '#000000', fo: 0.35, name: 'App Bar' }); bot.effects = [BB(20)];
  const bt = AL('V', { gap: 0 }); add(bt, await T('Lumen Studio', 'Caption Medium', '#FFFFFF'), await T('Graphics & Design', 'Small', '#FFFFFF', { op: 0.7 })); add(bot, art(40, 40, 2, { r: 10 }), bt); fillW(bt); bot.appendChild(await getBtn()); hero.appendChild(bot); bot.y = 330 - bot.height;
  content.appendChild(hero); link(hero, 'Phone/App Store — Details', { tr: TR.spring });
  content.appendChild(await sectionHead('Top Free Apps', 'See all'));
  const rows = [];
  for (const [n, c, s] of [['Orbit Notes', 'Productivity', 1], ['Pixel Tactics', 'Games · Strategy', 7], ['Mathly', 'Education', 3], ['Pulse', 'Health & Fitness', 4]]) rows.push({ lead: art(52, 52, s, { r: 12 }), title: n, sub: c, trail: await getBtn(), to: 'Phone/App Store — Details' });
  const g = await listGroup(rows); content.appendChild(g); fillW(g);
  const cats = AL('H', { gap: 8, wrap: true, w: 350, name: 'Categories' }); for (const c of ['Games', 'Education', 'Productivity', 'Graphics', 'Music', 'Developer Tools']) cats.appendChild(await chip(c)); content.appendChild(cats);
  const tb = await tabBar(f, [['Today', 'star'], ['Games', 'gamepad'], ['Apps', 'layers'], ['Updates', 'download']], 'Today');
  const bd = COMPS['Badge'].createInstance(); bd.name = 'Updates Badge'; at(f, bd, 316, tb.y + 4);
  capHeight(content, top, 90); await phoneDone(f); return f;
}
async function appStoreDetails() {
  const { f, content, top } = await phoneApp('Phone/App Store — Details', '', { inline: true, back: 'BACK', actionIcon: 'send', gap: 16 });
  const hr = AL('H', { gap: 16, align: 'CENTER', name: 'App Header' }); const tx = AL('V', { gap: 4 });
  add(tx, await T('Pixel Tactics', 'Heading 2', 'dark/text/primary'), await T('Turn-based strategy · 4.8 ★', 'Caption', 'dark/text/secondary'), button('Get', 'Primary'));
  add(hr, art(110, 110, 7, { r: 26 }), tx); content.appendChild(hr);
  const stats = AL('H', { justify: 'SPACE_BETWEEN', w: 350, name: 'Stats' });
  for (const [a, b] of [['4.8 ★', '12K ratings'], ['#3', 'Strategy'], ['9+', 'Age'], ['412 MB', 'Size']]) { const c = AL('V', { gap: 2, align: 'CENTER' }); add(c, await T(a, 'Body Strong', 'dark/text/primary'), await T(b, 'Small', 'dark/text/tertiary')); stats.appendChild(c); }
  content.appendChild(stats);
  const shots = AL('H', { gap: 10, name: 'Screenshots' }); for (let i = 0; i < 3; i++) shots.appendChild(art(150, 280, 7 + i, { r: 18, landscape: true })); content.appendChild(shots);
  content.appendChild(await T('Command tiny armies across floating islands. 60 handcrafted missions, ranked online battles and a level editor.', 'Body', 'dark/text/secondary', { w: 350 }));
  const wn = AL('V', { gap: 4, p: 14, r: 16, fill: 'dark/surface/1', name: "What's New" }); add(wn, await T("What's New · v2.4", 'Body Strong', 'dark/text/primary'), await T('New faction: Sky Pirates. Smarter AI on Hard. Bug fixes.', 'Caption', 'dark/text/secondary', { w: 320 })); content.appendChild(wn); fillW(wn);
  capHeight(content, top); await phoneDone(f); return f;
}

async function bubble(text, me, o = {}) {
  const row = AL('H', { w: 350, justify: me ? 'MAX' : 'MIN', name: me ? 'Bubble/Me' : 'Bubble/Them' });
  const b = AL('V', { gap: 6, p: [10, 14], r: 20, fill: me ? 'accent/primary' : 'dark/surface/2', name: 'Bubble' });
  b.appendChild(await T(text, 'Body', '#FFFFFF', { w: Math.min(o.w || 250, 270) }));
  if (o.extra) for (const e of o.extra) b.appendChild(e);
  row.appendChild(b); return row;
}

async function appAI() {
  const f = await phone('Phone/AI');
  const hd = AL('H', { gap: 10, p: [6, 16], w: 390, align: 'CENTER', name: 'AI Header' });
  const back = icon('chevron-left', 22, '#60A5FA'); hd.appendChild(back); link(back, 'Phone/Home');
  const hist = icon('list', 20, '#E5E7EB'); hd.appendChild(hist); link(hist, 'Phone/AI — History', { tr: TR.pushR }); SP(hd);
  const model = AL('H', { gap: 6, p: [6, 12], r: 999, align: 'CENTER', fill: '#FFFFFF', fo: 0.08, stroke: '#FFFFFF', so: 0.12, name: 'Model Selector' });
  add(model, icon('sparkles', 14, '#A78BFA'), await T('FigmaOS AI · Pro', 'Caption Medium', '#FFFFFF'), icon('chevron-down', 14, '#A3A9B8')); hd.appendChild(model); SP(hd); hd.appendChild(icon('edit', 20, '#E5E7EB'));
  at(f, hd, 0, 54);
  const chat = AL('V', { gap: 12, p: [12, 20], w: 390, name: 'Conversation' });
  chat.appendChild(await bubble('Explain why the sum of angles in a triangle is 180°, but like a strategy game 🎮', true));
  const code = AL('V', { gap: 2, p: 12, r: 12, fill: '#07080B', name: 'Code Block' });
  for (const l of ['# quick check in Python', 'A, B = 62, 71', 'C = 180 - A - B', 'print(C)  # → 47']) code.appendChild(await T(l, 'Mono', l.startsWith('#') ? '#6B7283' : '#A3E635', { size: 12 }));
  const ai = AL('H', { gap: 10, w: 350, align: 'MIN', name: 'AI Message' });
  const av = AL('H', { w: 28, h: 28, r: 999, align: 'CENTER', justify: 'CENTER', fill: LG(['#8B5CF6', '#06B6D4']) }); av.appendChild(icon('sparkles', 14, '#FFFFFF'));
  const msg = AL('V', { gap: 8, w: 312 });
  msg.appendChild(await T('Think of a straight line as a 180° “map”. Draw a line through one corner parallel to the opposite side:', 'Body', 'dark/text/primary', { w: 312 }));
  for (const b of ['1. The two new angles copy the base angles (alternate angles).', '2. Together with the top angle they fill the straight line.', '3. So A + B + C = 180° — a perfect territory capture.']) msg.appendChild(await T(b, 'Body', 'dark/text/secondary', { w: 312 }));
  msg.appendChild(code); fillW(code);
  const acts = AL('H', { gap: 14 }); for (const ic of ['stack', 'refresh', 'heart', 'volume']) acts.appendChild(icon(ic, 16, '#6B7283')); msg.appendChild(acts);
  add(ai, av, msg); chat.appendChild(ai);
  const att = AL('H', { gap: 8, p: [8, 10], r: 12, fill: '#FFFFFF', fo: 0.06, stroke: '#FFFFFF', so: 0.1, align: 'CENTER', name: 'Attachment' }); add(att, tile('#EF4444', 'file', 28), await T('geometry_hw.pdf · 312 KB', 'Caption Medium', 'dark/text/primary'));
  chat.appendChild(await bubble('Now check my homework, please', true, { extra: [att] }));
  at(f, chat, 0, 98);
  const sugg = AL('H', { gap: 8, p: [0, 16], name: 'Suggested Prompts' });
  for (const s of ['Make a study plan', 'Explain in Bulgarian', 'Quiz me 🧠']) sugg.appendChild(await chip(s, { icon: 'sparkles' }));
  at(f, sugg, 0, 844 - 152);
  const bar = AL('H', { gap: 10, p: [10, 12, 36, 12], w: 390, align: 'CENTER', fill: '#14161C', fo: 0.95, name: 'Prompt Bar' }); bar.effects = [BB(30)];
  const plus = await bigButton('paperclip', { size: 38, blur: false, name: 'Attach' });
  const inp = AL('H', { gap: 8, p: [10, 14], r: 999, fill: '#FFFFFF', fo: 0.08, stroke: '#FFFFFF', so: 0.1, align: 'CENTER', name: 'Prompt Input' }); const ph = await T('Ask FigmaOS AI…', 'Body', 'dark/text/tertiary'); inp.appendChild(ph); fillW(ph); inp.appendChild(icon('mic', 18, '#A3A9B8'));
  const send = await bigButton('send', { size: 38, fill: 'accent/primary', fo: 1, blur: false, name: 'Send' });
  add(bar, plus, inp); fillW(inp); bar.appendChild(send); at(f, bar, 0, 844 - 96);
  await phoneDone(f); return f;
}
async function appAIHistory() {
  const { f, content, top } = await phoneApp('Phone/AI — History', 'Chats', { back: 'BACK', actionIcon: 'edit' });
  content.appendChild(searchField('Search conversations'));
  for (const [h, items] of [['Today', [['Triangle angles as a strategy game', 'Geometry · 4 messages'], ['Homework check', 'PDF · 2 messages']]], ['Yesterday', [['Python prime sieve explained', 'Code · 9 messages'], ['Best anime openings ranking', '6 messages']]], ['Previous 7 days', [['Build a Minecraft redstone clock', '12 messages'], ['English essay: my hobby', '7 messages']]]]) {
    content.appendChild(await sectionHead(h));
    const g = await listGroup(items.map(([t, s]) => ({ lead: tile('#7C3AED', 'message', 30), title: t, sub: s, to: 'Phone/AI' }))); content.appendChild(g); fillW(g);
  }
  capHeight(content, top); await phoneDone(f); return f;
}

function analogClock(size, h, m, light) {
  const c = size / 2, r = c - 4; let ticks = '';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const x1 = c + Math.sin(a) * (r - 4), y1 = c - Math.cos(a) * (r - 4), x2 = c + Math.sin(a) * (r - (i % 3 ? 9 : 14)), y2 = c - Math.cos(a) * (r - (i % 3 ? 9 : 14)); ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${light ? '#0E1016' : '#FFFFFF'}" stroke-opacity="${i % 3 ? 0.4 : 0.9}" stroke-width="${i % 3 ? 1.5 : 2.5}" stroke-linecap="round"/>`; }
  const ha = ((h % 12) + m / 60) / 12 * Math.PI * 2, ma = m / 60 * Math.PI * 2;
  const hand = (a, len, w, col) => `<line x1="${c}" y1="${c}" x2="${(c + Math.sin(a) * len).toFixed(1)}" y2="${(c - Math.cos(a) * len).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  return svg(`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${c}" cy="${c}" r="${r}" fill="${light ? '#FFFFFF' : '#1B1E26'}"/>${ticks}${hand(ha, r * 0.5, 4, light ? '#0E1016' : '#FFFFFF')}${hand(ma, r * 0.75, 3, light ? '#0E1016' : '#FFFFFF')}${hand(ma + 1.2, r * 0.8, 1.5, '#F97316')}<circle cx="${c}" cy="${c}" r="4" fill="#F97316"/></svg>`, 'Analog Clock');
}
async function appClock() {
  const { f, content, top } = await phoneApp('Phone/Clock', 'World Clock', { gap: 12 });
  content.appendChild(await segmented(['World', 'Alarm', 'Stopwatch', 'Timer'], 'World', { links: { Stopwatch: 'Phone/Clock — Timer', Timer: 'Phone/Clock — Timer' } }));
  const clocks = AL('H', { gap: 14, justify: 'CENTER', w: 350, name: 'Analog Clocks' });
  for (const [city, h, m, l] of [['Sofia', 9, 41, false], ['Tokyo', 16, 41, true], ['New York', 2, 41, false]]) { const c = AL('V', { gap: 6, align: 'CENTER' }); add(c, analogClock(100, h, m, l), await T(city, 'Caption Medium', 'dark/text/primary')); clocks.appendChild(c); }
  content.appendChild(clocks);
  const g = await listGroup([
    { title: 'Sofia', sub: 'Today, +0 h', trail: await T('9:41', 'Heading 2', 'dark/text/primary', { font: ['Geist', 'Light'], size: 32 }) },
    { title: 'Tokyo', sub: 'Today, +7 h', trail: await T('16:41', 'Heading 2', 'dark/text/primary', { font: ['Geist', 'Light'], size: 32 }) },
    { title: 'New York', sub: 'Today, −7 h', trail: await T('2:41', 'Heading 2', 'dark/text/primary', { font: ['Geist', 'Light'], size: 32 }) },
  ]); content.appendChild(g); fillW(g);
  content.appendChild(await sectionHead('Alarms', 'Edit'));
  const al = await listGroup([
    { title: '6:45', sub: 'School days · Mon–Fri', trail: toggle(true), bold: true },
    { title: '9:00', sub: 'Weekend · Sat, Sun', trail: toggle(false), bold: true },
    { title: '21:30', sub: 'Pack the school bag', trail: toggle(true), bold: true },
  ]); content.appendChild(al); fillW(al);
  for (const t of al.findAll((n) => n.type === 'TEXT' && n.parent.name === 'Text' && '0123456789'.indexOf(n.characters.charAt(0)) >= 0)) { t.fontSize = 30; }
  capHeight(content, top); await phoneDone(f); return f;
}
async function appClockTimer() {
  const { f, content, top } = await phoneApp('Phone/Clock — Timer', 'Timer', { gap: 18, back: 'Phone/Clock' });
  content.appendChild(await segmented(['World', 'Alarm', 'Stopwatch', 'Timer'], 'Timer', { links: { World: 'Phone/Clock', Alarm: 'Phone/Clock' } }));
  const size = 260, c = size / 2, r = 116, pct = 0.68; const circ = 2 * Math.PI * r;
  const ring = svg(`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="12"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#F97316" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(circ * pct).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/></svg>`, 'Timer Ring');
  const wrap = F('Timer', size, size, { clip: false }); wrap.appendChild(ring);
  const tt = AL('V', { gap: 2, align: 'CENTER', w: size }); add(tt, await T('10:12', 'Display', '#FFFFFF', { size: 58, font: ['Geist', 'Light'] }), await T('🔔 16:05 · Pasta', 'Caption', 'dark/text/secondary')); wrap.appendChild(tt); tt.y = 84;
  const hold = AL('H', { w: 350, justify: 'CENTER' }); hold.appendChild(wrap); content.appendChild(hold);
  const btns = AL('H', { w: 350, justify: 'SPACE_BETWEEN', name: 'Timer Buttons' });
  btns.appendChild(await bigButton('x', { size: 76, fo: 0.14, blur: false, name: 'Cancel' })); btns.appendChild(await bigButton('pause', { size: 76, fill: '#F97316', fo: 0.3, col: '#FDBA74', blur: false, name: 'Pause' })); content.appendChild(btns);
  content.appendChild(await sectionHead('Stopwatch laps'));
  const g = await listGroup([{ title: 'Lap 3', trail: '01:12.48' }, { title: 'Lap 2', trail: '01:09.91', titleCol: '#4ADE80' }, { title: 'Lap 1', trail: '01:15.02', titleCol: '#F87171' }]); content.appendChild(g); fillW(g);
  capHeight(content, top); await phoneDone(f); return f;
}

async function appWeather() {
  const f = await phone('Phone/Weather', { bg: LG(['#1D4ED8', '#38BDF8'], 'v') });
  const sun = CIRC(220, '#FDE68A', { fo: 0.35 }); sun.effects = [LB(60)]; at(f, sun, 220, -40);
  const back = icon('chevron-left', 24, '#FFFFFF'); at(f, back, 14, 58); link(back, 'Phone/Home');
  const col = AL('V', { gap: 14, p: [70, 20, 40, 20], w: 390, align: 'CENTER', name: 'Weather' });
  const hero = AL('V', { gap: 0, align: 'CENTER' }); add(hero, await T('Sofia', 'Heading 1', '#FFFFFF', { size: 34 }), await T('21°', 'Display', '#FFFFFF', { size: 96, lh: 100, font: ['Geist', 'Light'] }), await T('Mostly Sunny', 'Body Strong', '#FFFFFF', { op: 0.9 }), await T('H:24°  L:13°', 'Body', '#FFFFFF', { op: 0.85 }));
  col.appendChild(hero);
  const hourly = glass({ gap: 10, p: 14, r: 22, w: 350, name: 'Hourly Forecast', fill: '#FFFFFF', fo: 0.16 });
  hourly.appendChild(await T('Sunny conditions until 18:00. Wind gusts up to 14 km/h.', 'Caption', '#FFFFFF', { w: 320 })); const dv = DIV(320, '#FFFFFF', 0.25); hourly.appendChild(dv);
  const hr = AL('H', { justify: 'SPACE_BETWEEN', w: 322 });
  for (const [t, ic, d] of [['Now', 'sun', '21°'], ['11', 'sun', '22°'], ['12', 'weather', '23°'], ['13', 'weather', '24°'], ['14', 'cloud', '23°'], ['15', 'rain', '19°']]) { const c = AL('V', { gap: 8, align: 'CENTER' }); add(c, await T(t, 'Caption Medium', '#FFFFFF'), icon(ic, 22, ic === 'sun' ? '#FDE68A' : '#FFFFFF'), await T(d, 'Body Strong', '#FFFFFF')); hr.appendChild(c); }
  hourly.appendChild(hr); col.appendChild(hourly);
  const daily = glass({ gap: 6, p: 14, r: 22, w: 350, name: '10-Day Forecast', fill: '#FFFFFF', fo: 0.16 });
  daily.appendChild(await T('10-DAY FORECAST', 'Small', '#FFFFFF', { op: 0.7 }));
  for (const [d, ic, lo, hi, a, b] of [['Today', 'sun', 13, 24, 0.3, 0.85], ['Wed', 'weather', 12, 22, 0.25, 0.75], ['Thu', 'rain', 9, 16, 0.1, 0.5], ['Fri', 'cloud', 8, 15, 0.05, 0.45]]) {
    const r = AL('H', { gap: 12, align: 'CENTER', w: 322, name: 'Day/' + d }); const dn = await T(d, 'Body Strong', '#FFFFFF'); dn.resize(56, dn.height);
    const bar = F('Range', 140, 5, { r: 3, fill: '#FFFFFF', fo: 0.2 }); const fi = RECT(140 * (b - a), 5, LG(['#FDE68A', '#F97316'], 'h'), { r: 3 }); fi.x = 140 * a; bar.appendChild(fi);
    add(r, dn, icon(ic, 20, '#FFFFFF'), await T(lo + '°', 'Body', '#FFFFFF', { op: 0.7 }), bar, await T(hi + '°', 'Body Strong', '#FFFFFF')); daily.appendChild(r);
  }
  col.appendChild(daily);
  const det = AL('H', { gap: 12, wrap: true, wrapGap: 12, w: 350, name: 'Details' });
  for (const [ic, k, v, s] of [['sun', 'UV INDEX', '4', 'Moderate'], ['wind', 'WIND', '11 km/h', 'NW gusts 14'], ['droplet', 'HUMIDITY', '48%', 'Dew point 9°'], ['weather', 'FEELS LIKE', '20°', 'Similar to actual']]) {
    const c = glass({ gap: 4, p: 14, r: 20, w: 169, fill: '#FFFFFF', fo: 0.16, name: 'Detail/' + k }); const h_ = AL('H', { gap: 6, align: 'CENTER' }); add(h_, icon(ic, 14, '#FFFFFF'), await T(k, 'Small', '#FFFFFF', { op: 0.7 }));
    add(c, h_, await T(v, 'Heading 2', '#FFFFFF'), await T(s, 'Caption', '#FFFFFF', { op: 0.8 })); det.appendChild(c);
  }
  col.appendChild(det);
  at(f, col, 0, 0); capHeight(col, 0, 0); await phoneDone(f); return f;
}

const PEOPLE = [['Maya Chen', 'MC', 0], ['Noah Kim', 'NK', 1], ['Ivan Petrov', 'IP', 3], ['Elena Georgieva', 'EG', 2], ['Sam Rivera', 'SR', 4], ['Lina Hristova', 'LH', 9]];
async function appContacts() {
  const { f, content, top } = await phoneApp('Phone/Contacts', 'Contacts', { gap: 12 });
  content.appendChild(searchField('Search contacts'));
  const me = AL('H', { gap: 12, p: 12, r: 18, fill: 'dark/surface/1', align: 'CENTER', name: 'My Card' }); const mt = AL('V', { gap: 0 }); add(mt, await T('Alex Morgan', 'Body Strong', 'dark/text/primary'), await T('My Card', 'Caption', 'dark/text/secondary')); add(me, avatar('AM', 52), mt); content.appendChild(me); fillW(me);
  content.appendChild(await sectionHead('Favorites'));
  const fav = AL('H', { gap: 14, name: 'Favorites' }); for (const [n, i, s] of PEOPLE.slice(0, 4)) { const c = AL('V', { gap: 4, align: 'CENTER', w: 74 }); add(c, avatar(i, 58, PAL[s]), await T(n.split(' ')[0], 'Caption Medium', 'dark/text/primary')); fav.appendChild(c); link(c, 'Phone/Contacts — Detail', { tr: TR.pushL }); } content.appendChild(fav);
  for (const [letter, ppl] of [['E', [PEOPLE[3]]], ['I', [PEOPLE[2]]], ['L', [PEOPLE[5]]], ['M', [PEOPLE[0]]], ['N', [PEOPLE[1]]]]) {
    content.appendChild(await T(letter, 'Caption Medium', 'accent/primary'));
    const g = await listGroup(ppl.map(([n, i, s]) => ({ lead: avatar(i, 36, PAL[s]), title: n, to: 'Phone/Contacts — Detail' }))); content.appendChild(g); fillW(g);
  }
  const idx = AL('V', { gap: 1, align: 'CENTER', name: 'Index' }); for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#') idx.appendChild(await T(l, 'Small', 'accent/primary', { size: 9 })); at(f, idx, 376, 250);
  capHeight(content, top); await phoneDone(f); return f;
}
async function appContactDetail() {
  const f = await phone('Phone/Contacts — Detail');
  const hd = AL('H', { p: [6, 16], w: 390, align: 'CENTER' }); const b = AL('H', { gap: 2, align: 'CENTER' }); add(b, icon('chevron-left', 22, '#60A5FA'), await T('Contacts', 'Body', 'accent/primary')); hd.appendChild(b); SP(hd); hd.appendChild(await T('Edit', 'Body', 'accent/primary')); at(f, hd, 0, 54); link(b, 'BACK');
  const col = AL('V', { gap: 14, p: [0, 20], w: 390, align: 'CENTER', name: 'Contact' });
  add(col, avatar('NK', 110, PAL[1]), await T('Noah Kim', 'Heading 1', 'dark/text/primary', { size: 30 }), await T('Robotics club · PPMG Vratsa', 'Caption', 'dark/text/secondary'));
  const acts = AL('H', { gap: 10, name: 'Actions' });
  for (const [ic, l, to] of [['message', 'message', 'Phone/Messages — Chat'], ['phone', 'call', 'Phone/Phone — Call'], ['video', 'video'], ['mail', 'mail']]) { const a = AL('V', { gap: 4, p: [10, 0], w: 80, r: 14, fill: 'dark/surface/1', align: 'CENTER', name: 'Action/' + l }); add(a, icon(ic, 20, '#60A5FA'), await T(l, 'Small', 'accent/primary')); acts.appendChild(a); if (to) link(a, to, { tr: TR.pushL }); }
  col.appendChild(acts);
  for (const rows of [[['mobile', '+359 88 123 4567'], ['home', '+359 92 61 23 45']], [['email', 'noah.kim@figmaos.id'], ['birthday', '14 March 2015']], [['address', 'ul. Botev 12, Vratsa 3000']]]) {
    const g = AL('V', { gap: 0, r: 16, fill: 'dark/surface/1', name: 'Info' });
    for (const [k, v] of rows) { const r = AL('V', { gap: 2, p: [10, 14] }); add(r, await T(k, 'Caption', 'dark/text/secondary'), await T(v, 'Body', k === 'email' || k === 'mobile' ? 'accent/primary' : 'dark/text/primary')); g.appendChild(r); fillW(r); }
    col.appendChild(g); fillW(g);
  }
  at(f, col, 0, 100); await phoneDone(f); return f;
}

async function appMessages() {
  const { f, content, top } = await phoneApp('Phone/Messages', 'Messages', { actionIcon: 'edit', gap: 12 });
  content.appendChild(searchField('Search'));
  const pins = AL('H', { gap: 14, name: 'Pinned' }); for (const [n, i, s] of PEOPLE.slice(0, 4)) { const c = AL('V', { gap: 4, align: 'CENTER', w: 74 }); add(c, avatar(i, 64, PAL[s]), await T(n.split(' ')[0], 'Caption Medium', 'dark/text/primary')); pins.appendChild(c); link(c, 'Phone/Messages — Chat', { tr: TR.pushL }); }
  content.appendChild(pins);
  const rows = [];
  for (const [n, i, s, msg, t, unread] of [['Maya Chen', 'MC', 0, 'Design review moved to 3 PM — bring the OS prototype!', '9:41', true], ['Robotics Club', 'RC', 5, 'Noah: the line follower works!! 🤖', '9:12', true], ['Mom', 'M', 2, "Don't forget your lunch 🥪", '7:30', false], ['Ivan Petrov', 'IP', 3, 'gg wp, rematch tonight?', 'Mon', false], ['Elena Georgieva', 'EG', 2, 'Sent the math problems 📎', 'Sun', false]]) {
    const tr = AL('V', { gap: 4, align: 'MAX' }); tr.appendChild(await T(t, 'Small', 'dark/text/tertiary')); if (unread) tr.appendChild(CIRC(9, 'accent/primary', { name: 'Unread' }));
    rows.push({ lead: avatar(i, 46, PAL[s]), title: n, sub: msg, trail: tr, bold: unread, to: 'Phone/Messages — Chat' });
  }
  const g = await listGroup(rows); content.appendChild(g); fillW(g);
  for (const t of g.findAll((n) => n.name === 'Subtitle')) { t.resize(220, t.height); t.textAutoResize = 'TRUNCATE'; }
  capHeight(content, top); await phoneDone(f); return f;
}
async function appChat() {
  const f = await phone('Phone/Messages — Chat');
  const hd = AL('V', { gap: 4, p: [6, 16, 10, 16], w: 390, align: 'CENTER', fill: '#14161C', fo: 0.9, name: 'Chat Header' }); hd.effects = [BB(30)];
  const row = AL('H', { w: 358, align: 'CENTER' }); const b = icon('chevron-left', 24, '#60A5FA'); row.appendChild(b); link(b, 'BACK'); SP(row); const v = icon('video', 22, '#60A5FA'); row.appendChild(v); hd.appendChild(row);
  const who = AL('V', { gap: 2, align: 'CENTER', name: 'Contact' }); add(who, avatar('MC', 44, PAL[0]), await T('Maya Chen ›', 'Caption Medium', 'dark/text/primary')); hd.appendChild(who); link(who, 'Phone/Contacts — Detail', { tr: TR.pushL });
  at(f, hd, 0, 50);
  const chat = AL('V', { gap: 8, p: [12, 20], w: 390, name: 'Thread' });
  chat.appendChild(await T('Today 9:20', 'Small', 'dark/text/tertiary', { w: 350, align: 'CENTER' }));
  chat.appendChild(await bubble('Hey! How is the FigmaOS project going?', false));
  chat.appendChild(await bubble('Phone version is almost done 📱 lock screen, home, control center, 16 apps!', true));
  chat.appendChild(await bubble('No way 🤯 is there a dark mode?', false));
  chat.appendChild(await bubble('Dark + light, 6 accent colors and dynamic wallpapers 🎨', true, { extra: [art(220, 130, 0, { r: 12 })] }));
  chat.appendChild(await bubble('Design review moved to 3 PM — bring the OS prototype!', false));
  chat.appendChild(await T('Delivered', 'Small', 'dark/text/tertiary', { w: 350, align: 'RIGHT' }));
  const typing = AL('H', { gap: 4, p: [12, 14], r: 20, fill: 'dark/surface/2', name: 'Typing Indicator' }); for (let i = 0; i < 3; i++) typing.appendChild(CIRC(8, '#FFFFFF', { fo: 0.3 + i * 0.2 })); chat.appendChild(typing);
  at(f, chat, 0, 160);
  const bar = AL('H', { gap: 10, p: [8, 12, 36, 12], w: 390, align: 'CENTER', fill: '#0B0C10', fo: 0.95, name: 'Composer' });
  const plus = await bigButton('plus', { size: 34, blur: false }); const inp = AL('H', { gap: 8, p: [9, 14], r: 999, stroke: '#FFFFFF', so: 0.15, align: 'CENTER', name: 'Message Input' }); const ph = await T('Message', 'Body', 'dark/text/tertiary'); inp.appendChild(ph); fillW(ph); inp.appendChild(icon('mic', 18, '#A3A9B8'));
  add(bar, plus, inp); fillW(inp); at(f, bar, 0, 844 - 86);
  await phoneDone(f); return f;
}

async function appCamera() {
  const f = await phone('Phone/Camera', { bg: '#000000' });
  const vf = F('Viewfinder', 390, 560, { r: 0 }); vf.appendChild(art(390, 560, 6, { r: 0, landscape: true }));
  const grid = svg(`<svg width="390" height="560" viewBox="0 0 390 560" xmlns="http://www.w3.org/2000/svg"><g stroke="#FFFFFF" stroke-opacity="0.25"><path d="M130 0V560M260 0V560M0 186.7H390M0 373.3H390"/></g></svg>`, 'Grid'); vf.appendChild(grid);
  const focus = F('Focus', 80, 80, { stroke: '#FDE047', sw: 1.5, r: 4 }); vf.appendChild(focus); focus.x = 155; focus.y = 230;
  at(f, vf, 0, 110);
  const topb = AL('H', { p: [8, 20], w: 390, justify: 'SPACE_BETWEEN', align: 'CENTER', name: 'Camera Settings' });
  const close = icon('x', 22, '#FFFFFF'); topb.appendChild(close); link(close, 'Phone/Home');
  for (const ic of ['zap', 'timer', 'sliders']) topb.appendChild(icon(ic, 22, ic === 'zap' ? '#FDE047' : '#FFFFFF'));
  const hdr = AL('H', { p: [3, 8], r: 6, stroke: '#FFFFFF', so: 0.8 }); hdr.appendChild(await T('HDR', 'Small', '#FFFFFF')); topb.appendChild(hdr); at(f, topb, 0, 56);
  const zoom = AL('H', { gap: 6, p: 4, r: 999, fill: '#000000', fo: 0.4, name: 'Zoom' }); for (const [z, a] of [['.5', false], ['1×', true], ['2', false], ['5', false]]) { const c = AL('H', { w: 34, h: 34, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', fo: a ? 0.2 : 0.06 }); c.appendChild(await T(z, 'Caption Medium', a ? '#FDE047' : '#FFFFFF')); zoom.appendChild(c); } at(f, zoom, 120, 610);
  const modes = AL('H', { gap: 22, name: 'Modes' }); for (const [m, a] of [['TIME-LAPSE', false], ['VIDEO', false], ['PHOTO', true], ['PORTRAIT', false], ['PANO', false]]) modes.appendChild(await T(m, 'Caption Medium', a ? '#FDE047' : '#FFFFFF', { op: a ? 1 : 0.75 })); at(f, modes, -10, 690);
  const thumb = art(52, 52, 0, { r: 12 }); thumb.name = 'Gallery Shortcut'; at(f, thumb, 34, 738); link(thumb, 'Phone/Photos', { tr: TR.spring });
  const sh = F('Shutter', 78, 78, { r: 999, stroke: '#FFFFFF', sw: 4 }); const inner = CIRC(64, '#FFFFFF', { name: 'Shutter Button' }); sh.appendChild(inner); inner.x = 7; inner.y = 7; at(f, sh, 156, 726);
  const flip = await bigButton('refresh', { size: 52, fo: 0.15, blur: false, name: 'Flip Camera' }); at(f, flip, 304, 738);
  await phoneDone(f, { pulls: false }); return f;
}

async function dialKey(n, sub) {
  const k = AL('V', { w: 78, h: 78, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', fo: 0.1, name: 'Key/' + n });
  k.appendChild(await T(n, 'Heading 1', '#FFFFFF', { size: 32, lh: 36, font: ['Geist', 'Regular'] })); if (sub) k.appendChild(await T(sub, 'Small', '#FFFFFF', { op: 0.7, size: 9 })); return k;
}
async function appPhone() {
  const f = await phone('Phone/Phone', { bg: '#000000' });
  const back = icon('chevron-left', 24, '#60A5FA'); at(f, back, 14, 58); link(back, 'Phone/Home');
  const num = AL('V', { gap: 4, w: 390, align: 'CENTER', name: 'Number' });
  add(num, await T('+359 88 123 4567', 'Display', '#FFFFFF', { size: 34, font: ['Geist', 'Regular'] }), await T('Noah Kim · mobile', 'Caption Medium', 'accent/primary'));
  at(f, num, 0, 150);
  const pad = AL('V', { gap: 16, w: 290, name: 'Dial Pad' });
  for (const row of [[['1', ''], ['2', 'ABC'], ['3', 'DEF']], [['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO']], [['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']], [['*', ''], ['0', '+'], ['#', '']]]) {
    const r = AL('H', { gap: 28, name: 'Row' }); for (const [n, sub] of row) r.appendChild(await dialKey(n, sub)); pad.appendChild(r);
  }
  at(f, pad, 50, 250);
  const call = AL('H', { w: 78, h: 78, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#22C55E', name: 'Call' }); call.appendChild(icon('phone', 32, '#FFFFFF')); at(f, call, 156, 640);
  link(call, 'Phone/Phone — Call', { tr: TR.spring });
  await tabBar(f, [['Favorites', 'star'], ['Recents', 'clock'], ['Contacts', 'users', 'Phone/Contacts'], ['Keypad', 'grid']], 'Keypad');
  await phoneDone(f); return f;
}
async function appCall() {
  const f = await phone('Phone/Phone — Call', { bg: LG(['#0B1F4B', '#05060A'], 'v') });
  const g = CIRC(300, '#3B82F6', { fo: 0.3, name: 'Glow' }); g.effects = [LB(100)]; at(f, g, 45, 90);
  const who = AL('V', { gap: 8, w: 390, align: 'CENTER', name: 'Caller' });
  add(who, avatar('NK', 120, PAL[1]), await T('Noah Kim', 'Heading 1', '#FFFFFF', { size: 32 }), await T('00:42', 'Body Medium', '#FFFFFF', { op: 0.7 }));
  at(f, who, 0, 130);
  const grid = AL('H', { gap: 26, wrap: true, wrapGap: 26, w: 300, name: 'Call Controls' });
  for (const [ic, l, on] of [['mic', 'mute', false], ['grid', 'keypad', false], ['volume', 'speaker', true], ['plus', 'add call', false], ['video', 'FaceTime', false], ['users', 'contacts', false]]) {
    const c = AL('V', { gap: 6, w: 82, align: 'CENTER', name: 'Control/' + l }); c.appendChild(await bigButton(ic, { size: 72, fill: on ? '#FFFFFF' : '#FFFFFF', fo: on ? 0.9 : 0.15, col: on ? '#0B1F4B' : '#FFFFFF', name: 'Button' }));
    c.appendChild(await T(l, 'Caption', '#FFFFFF', { op: 0.85 })); grid.appendChild(c);
  }
  at(f, grid, 45, 420);
  const end = AL('H', { w: 78, h: 78, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#EF4444', name: 'End Call' }); const ic = icon('phone', 32, '#FFFFFF'); ic.rotation = 135; end.appendChild(ic); at(f, end, 156, 700);
  link(end, 'BACK');
  await phoneDone(f); return f;
}
// ============================================================================
// 09 Settings & Personalization (phone)
// Flow 5: Settings → Appearance → Light → updated interface (Home — Light)
// ============================================================================
const ST = (n) => 'Phone/Settings — ' + n;
function row(ic, col, title, o = {}) { return Object.assign({ lead: tile(col, ic), title, chev: !o.trail || typeof o.trail === 'string' }, o); }

async function settingsMain() {
  const { f, content, top } = await phoneApp('Phone/Settings', 'Settings', { noAction: true, gap: 14 });
  content.appendChild(searchField('Search settings'));
  const prof = AL('H', { gap: 12, p: 14, r: 18, fill: 'dark/surface/1', align: 'CENTER', name: 'Account' }); const pt = AL('V', { gap: 1 });
  add(pt, await T('Alex Morgan', 'Body Strong', 'dark/text/primary'), await T('FigmaOS ID, FigmaCloud & Family', 'Caption', 'dark/text/secondary')); add(prof, avatar('AM', 56), pt); fillW(pt); prof.appendChild(icon('chevron-right', 16, '#6B7283'));
  content.appendChild(prof); fillW(prof);
  const groups = [
    [row('wifi', '#3B82F6', 'Wi-Fi', { trail: 'FigmaNet 5G' }), row('bluetooth', '#3B82F6', 'Bluetooth', { trail: 'On' }), row('signal', '#22C55E', 'Mobile Data'), row('battery', '#22C55E', 'Battery', { trail: '87%' })],
    [row('bell', '#EF4444', 'Notifications', { to: ST('Notifications') }), row('volume', '#EC4899', 'Sound & Haptics'), row('moon', '#8B5CF6', 'Focus')],
    [row('palette', '#3B82F6', 'Appearance & Themes', { to: ST('Appearance') }), row('image', '#06B6D4', 'Wallpapers', { to: ST('Wallpapers') }), row('sun', '#3B82F6', 'Display & Brightness', { to: ST('Display') }), row('accessibility', '#3B82F6', 'Accessibility')],
    [row('shield', '#3B82F6', 'Privacy'), row('lock', '#6B7280', 'Security'), row('user', '#6B7280', 'Accounts'), row('storage', '#6B7280', 'Storage', { trail: '156 GB' }), row('grid', '#8B5CF6', 'Applications')],
    [row('info', '#6B7280', 'About FigmaOS', { to: ST('About') })],
  ];
  for (const g of groups) { const lg = await listGroup(g); content.appendChild(lg); fillW(lg); }
  capHeight(content, top); await phoneDone(f); return f;
}

async function settingsAppearance(th = 'dark') {
  const name = th === 'light' ? ST('Appearance (Light)') : ST('Appearance');
  const { f, content, top } = await phoneApp(name, 'Appearance', { inline: true, back: 'Phone/Settings', noAction: true, gap: 14, th });
  const modes = AL('H', { gap: 12, w: 350, justify: 'CENTER', name: 'Theme Picker' });
  for (const [k, wall] of [['Light', 'Daylight'], ['Dark', 'Aurora'], ['Auto', 'Sunset']]) {
    const sel = (th === 'light' && k === 'Light') || (th === 'dark' && k === 'Dark');
    const c = AL('V', { gap: 8, align: 'CENTER', w: 108, name: 'Mode/' + k });
    const pv = F('Preview', 86, 170, { r: 16, stroke: sel ? 'accent/primary' : '#FFFFFF', so: sel ? 1 : 0.15, sw: sel ? 3 : 1 }); const wp = wallpaper('Phone', wall); wp.rescale(170 / 844); pv.appendChild(wp); wp.x = (86 - 390 * 170 / 844) / 2;
    for (let i = 0; i < 8; i++) { const a = RECT(13, 13, k === 'Light' ? '#FFFFFF' : '#1B1E26', { r: 4, fo: 0.9 }); pv.appendChild(a); a.x = 10 + (i % 4) * 18; a.y = 46 + Math.floor(i / 4) * 20; }
    const dot = AL('H', { w: 22, h: 22, r: 999, align: 'CENTER', justify: 'CENTER', stroke: sel ? 'accent/primary' : '#FFFFFF', so: sel ? 1 : 0.3, sw: 2 }); if (sel) { dot.fills = [VF('accent/primary')]; dot.appendChild(icon('check', 13, '#FFFFFF')); }
    add(c, pv, await T(k, 'Caption Medium', 'dark/text/primary'), dot); modes.appendChild(c);
    if (k === 'Light' && th === 'dark') link(c, ST('Appearance (Light)'), { tr: TR.dissolve, setVar: ['darkMode', false, 'BOOLEAN'] });
    if (k === 'Dark' && th === 'light') link(c, ST('Appearance'), { tr: TR.dissolve, setVar: ['darkMode', true, 'BOOLEAN'] });
  }
  const card = AL('V', { gap: 12, p: 16, r: 18, fill: 'dark/surface/1', name: 'Theme Card' }); card.appendChild(modes); content.appendChild(card); fillW(card);
  const g1 = await listGroup([{ title: 'Automatic', sub: 'Light until sunset', trail: toggle(false) }, { title: 'Dim wallpaper in Dark Mode', trail: toggle(true) }]); content.appendChild(g1); fillW(g1);
  content.appendChild(await sectionHead('Accent color'));
  const acc = AL('H', { gap: 0, p: [14, 16], r: 18, fill: 'dark/surface/1', justify: 'SPACE_BETWEEN', name: 'Accent Picker' });
  for (const [n, c] of ACCENTS) { const ring = AL('H', { w: 40, h: 40, r: 999, align: 'CENTER', justify: 'CENTER', stroke: '#FFFFFF', so: n === 'Blue' ? 0.9 : 0, sw: 2, name: 'Accent/' + n }); const d = AL('H', { w: 30, h: 30, r: 999, fill: c, align: 'CENTER', justify: 'CENTER' }); if (n === 'Blue') d.appendChild(icon('check', 15, '#FFFFFF')); ring.appendChild(d); acc.appendChild(ring); }
  content.appendChild(acc); fillW(acc);
  content.appendChild(await sectionHead('Text & icons'));
  const ts = AL('V', { gap: 10, p: 16, r: 18, fill: 'dark/surface/1', name: 'Text Size' }); const tr = AL('H', { gap: 10, align: 'CENTER' }); add(tr, await T('A', 'Caption', 'dark/text/primary')); const sl = slider(250, 0.5); tr.appendChild(sl); tr.appendChild(await T('A', 'Heading 3', 'dark/text/primary')); ts.appendChild(tr);
  const g2 = await listGroup([{ title: 'Bold text', trail: toggle(false) }, { title: 'Large app icons', trail: toggle(false) }, { title: 'Wallpapers', sub: 'Aurora · Dynamic', chev: true, to: ST('Wallpapers') }]);
  content.appendChild(ts); fillW(ts); content.appendChild(g2); fillW(g2);
  if (th === 'light') {
    const done = button('See it on Home', 'Primary'); content.appendChild(done); fillW(done); link(done, 'Phone/Home — Light', { tr: TR.dissolve });
  }
  capHeight(content, top);
  if (th === 'light') lightify(f);
  await phoneDone(f, { th }); return f;
}

async function settingsWallpapers() {
  const { f, content, top } = await phoneApp(ST('Wallpapers'), 'Wallpapers', { inline: true, back: 'BACK', noAction: true, gap: 14 });
  const cur = AL('H', { gap: 12, justify: 'CENTER', w: 350, name: 'Current' });
  for (const k of ['Lock Screen', 'Home Screen']) { const c = AL('V', { gap: 6, align: 'CENTER' }); const pv = F('Preview', 140, 280, { r: 22, stroke: '#FFFFFF', so: 0.2 }); const wp = wallpaper('Phone', 'Aurora'); wp.rescale(280 / 844); pv.appendChild(wp); wp.x = (140 - 390 * 280 / 844) / 2; const t = await T(k === 'Lock Screen' ? '9:41' : '', 'Display', '#FFFFFF', { size: 34, w: 140, align: 'CENTER' }); pv.appendChild(t); t.y = 40; add(c, pv, await T(k, 'Caption Medium', 'dark/text/primary')); cur.appendChild(c); }
  content.appendChild(cur);
  for (const [h, list] of [['Abstract', ['Aurora', 'Nebula', 'Ocean']], ['Nature', ['Sunset', 'Alpine']], ['Light', ['Daylight']]]) {
    content.appendChild(await sectionHead(h));
    const r = AL('H', { gap: 10, name: 'Wallpapers/' + h });
    for (const st of list) { const t = F('Wallpaper/' + st, 108, 160, { r: 14, stroke: st === 'Aurora' ? 'accent/primary' : '#FFFFFF', so: st === 'Aurora' ? 1 : 0.12, sw: st === 'Aurora' ? 3 : 1 }); const wp = wallpaper('Phone', st); wp.rescale(160 / 844); t.appendChild(wp); wp.x = (108 - 390 * 160 / 844) / 2; r.appendChild(t); }
    if (h === 'Light') { const add_ = AL('V', { gap: 6, w: 108, h: 160, r: 14, stroke: '#FFFFFF', so: 0.3, align: 'CENTER', justify: 'CENTER', name: 'Custom Wallpaper' }); add_.dashPattern = [6, 4]; add(add_, icon('plus', 22, '#FFFFFF'), await T('Add photo', 'Caption Medium', '#FFFFFF')); r.appendChild(add_); }
    content.appendChild(r);
  }
  capHeight(content, top); await phoneDone(f); return f;
}

async function settingsDisplay() {
  const { f, content, top } = await phoneApp(ST('Display'), 'Display', { inline: true, back: 'BACK', noAction: true, gap: 14 });
  content.appendChild(await sectionHead('Brightness'));
  const br = AL('H', { gap: 12, p: 16, r: 18, fill: 'dark/surface/1', align: 'CENTER', name: 'Brightness' }); add(br, icon('sun', 16, '#A3A9B8'), slider(250, 0.72), icon('sun', 24, '#FFFFFF')); content.appendChild(br); fillW(br);
  const g = await listGroup([
    { title: 'True Color', sub: 'Adapts to ambient light', trail: toggle(true) },
    { title: 'Night Shift', sub: '22:00 – 7:00', trail: 'Scheduled', chev: true },
    { title: 'Auto-Lock', trail: '1 minute', chev: true },
  ]); content.appendChild(g); fillW(g);
  content.appendChild(await sectionHead('Display'));
  const g2 = await listGroup([
    { title: 'Display Zoom', sub: 'Choose a view for the whole system', trail: 'Default', chev: true },
    { title: 'Resolution', trail: '1179 × 2556', },
    { title: 'Refresh rate', sub: 'ProMotion adaptive', trail: 'Up to 120 Hz' },
    { title: 'Always-On Display', trail: toggle(true) },
  ]); content.appendChild(g2); fillW(g2);
  content.appendChild(await sectionHead('Display scaling'));
  const sc = AL('H', { gap: 10, p: 14, r: 18, fill: 'dark/surface/1', justify: 'SPACE_BETWEEN', name: 'Scaling' });
  for (const [k, s, sel] of [['Larger text', 1.15, false], ['Default', 1, true], ['More space', 0.85, false]]) { const c = AL('V', { gap: 6, align: 'CENTER', p: 8, r: 12, stroke: sel ? 'accent/primary' : '#FFFFFF', so: sel ? 1 : 0.1, sw: sel ? 2 : 1, name: 'Scale/' + k }); c.appendChild(await T('Aa', 'Heading 2', 'dark/text/primary', { size: 24 * s })); c.appendChild(await T(k, 'Small', 'dark/text/secondary')); sc.appendChild(c); }
  content.appendChild(sc); fillW(sc);
  capHeight(content, top); await phoneDone(f); return f;
}

async function settingsNotifications() {
  const { f, content, top } = await phoneApp(ST('Notifications'), 'Notifications', { inline: true, back: 'BACK', noAction: true, gap: 14 });
  const g = await listGroup([{ title: 'Show previews', trail: 'When unlocked', chev: true }, { title: 'Group by app', trail: toggle(true) }, { title: 'Scheduled summary', sub: '8:00 and 18:00', trail: toggle(false) }]); content.appendChild(g); fillW(g);
  content.appendChild(await sectionHead('Apps'));
  const rows = [];
  for (const [a, s, on] of [['Messages', 'Banners, Sounds, Badges', true], ['Calendar', 'Banners, Sounds', true], ['Weather', 'Banners', true], ['App Store', 'Badges', false], ['Photos', 'Off', false]]) rows.push({ lead: appIcon(a, 30), title: a, sub: s, trail: toggle(on) });
  const g2 = await listGroup(rows); content.appendChild(g2); fillW(g2);
  capHeight(content, top); await phoneDone(f); return f;
}

async function settingsAbout() {
  const { f, content, top } = await phoneApp(ST('About'), 'About', { inline: true, back: 'BACK', noAction: true, gap: 14 });
  const hero = AL('V', { gap: 8, p: 20, r: 22, align: 'CENTER', fill: LG(['#1E1B4B', '#0B0C10'], 'v'), stroke: '#FFFFFF', so: 0.08, name: 'Version Card' });
  const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(2); add(hero, lg, await T('FigmaOS 1.0', 'Heading 1', '#FFFFFF', { size: 28 }), await T('“Aurora” · Build 26A101', 'Caption', 'dark/text/secondary'));
  content.appendChild(hero); fillW(hero);
  const up = AL('H', { gap: 12, p: 14, r: 18, fill: 'accent/primary', fo: 0.14, align: 'CENTER', name: 'Software Update' }); const ut = AL('V', { gap: 1 }); add(ut, await T('Software Update', 'Body Strong', 'dark/text/primary'), await T('FigmaOS 1.0.1 is ready · 412 MB', 'Caption', 'dark/text/secondary')); add(up, tile('#3B82F6', 'download', 34), ut); fillW(ut); up.appendChild(await getBtn('UPDATE')); content.appendChild(up); fillW(up);
  const g = await listGroup([{ title: 'Name', trail: 'Alex’s Phone' }, { title: 'Model', trail: 'FigmaPhone 1 Pro' }, { title: 'Serial number', trail: 'FOS-26-0941' }, { title: 'Processor', trail: 'F1 Neural · 8-core' }]); content.appendChild(g); fillW(g);
  const stor = AL('V', { gap: 8, p: 16, r: 18, fill: 'dark/surface/1', name: 'Storage' }); const sr = AL('H'); sr.appendChild(await T('Storage', 'Body Strong', 'dark/text/primary')); SP(sr); sr.appendChild(await T('156 of 256 GB used', 'Caption', 'dark/text/secondary')); stor.appendChild(sr); fillW(sr);
  const bar = AL('H', { gap: 2, w: 318, h: 10, r: 5, clip: true }); for (const [c, w] of [['#3B82F6', 80], ['#8B5CF6', 60], ['#F97316', 40], ['#22C55E', 14]]) bar.appendChild(RECT(w, 10, c)); stor.appendChild(bar);
  const lg2 = AL('H', { gap: 12 }); for (const [c, l] of [['#3B82F6', 'Apps'], ['#8B5CF6', 'Photos'], ['#F97316', 'Games'], ['#22C55E', 'System']]) { const r = AL('H', { gap: 4, align: 'CENTER' }); add(r, CIRC(8, c), await T(l, 'Small', 'dark/text/secondary')); lg2.appendChild(r); } stor.appendChild(lg2);
  content.appendChild(stor); fillW(stor);
  const bat = await listGroup([{ title: 'Battery health', trail: '100%' }, { title: 'Charge cycles', trail: '42' }]); content.appendChild(bat); fillW(bat);
  capHeight(content, top); await phoneDone(f); return f;
}

async function buildSettings() {
  return [await settingsMain(), await settingsAppearance('dark'), await settingsAppearance('light'), await settingsWallpapers(), await settingsDisplay(), await settingsNotifications(), await settingsAbout()];
}
// ============================================================================
// 00 Cover · 03 Design System board · 12 Animations · 13 Prototypes · 14 Responsive
// ============================================================================
async function docCard(title, w, o = {}) {
  const c = AL('V', { gap: o.gap || 16, p: 32, w, r: 28, fill: '#14161C', stroke: '#FFFFFF', so: 0.06, name: title });
  c.appendChild(await T(title, 'Heading 2', '#FFFFFF')); if (o.sub) c.appendChild(await T(o.sub, 'Body', '#A3A9B8', { w: w - 64 }));
  return c;
}

async function buildDesignSystemBoard() {
  const page = PAGES[1];
  const old = findSection(page, '03 — Design System'); if (old) old.remove();
  const sec = figma.createSection(); sec.name = '03 — Design System'; page.appendChild(sec);
  const board = AL('V', { gap: 32, p: 64, w: 2400, fill: '#0B0C10', r: 40, name: 'Design System Board' });
  const hero = AL('H', { gap: 20, align: 'CENTER' }); const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(3); add(hero, lg, await T('FigmaOS Design System', 'Display', '#FFFFFF', { size: 72 })); board.appendChild(hero);
  board.appendChild(await T('Glassmorphism · floating surfaces · springs. Every value below is a Figma Variable or Style used by the screens.', 'Body', '#A3A9B8', { size: 20 }));
  // colors
  const cc = await docCard('Color tokens', 2272, { sub: 'Theme collection holds dark/* and light/* tokens; Accent collection holds six accents (+ soft tints).' });
  const sw = AL('H', { gap: 16, wrap: true, wrapGap: 20, w: 2208 });
  for (const v of Object.values(V).filter((x) => x.resolvedType === 'COLOR')) {
    const it = AL('V', { gap: 8, w: 160, name: 'Swatch/' + v.name }); const box = RECT(160, 90, null, { r: 16, stroke: '#FFFFFF', so: 0.1 }); box.fills = [VF(v.name)]; add(it, box, await T(v.name, 'Caption Medium', '#FFFFFF')); sw.appendChild(it);
  }
  cc.appendChild(sw); board.appendChild(cc);
  // type
  const tc = await docCard('Typography', 1100, { sub: 'Geist for display, Inter for UI, JetBrains Mono for Terminal & code.' });
  for (const [n, s] of Object.entries(TS)) { const r = AL('H', { gap: 24, align: 'CENTER' }); const l = await T(n, 'Caption', '#6B7283'); l.resize(140, l.height); const t = await T('Your device. Your experience.', n, '#FFFFFF'); add(r, l, t); tc.appendChild(r); }
  const row2 = AL('H', { gap: 72, align: 'MIN' }); row2.appendChild(tc);
  // spacing & radius & elevation
  const sc = await docCard('Spacing · Radius · Elevation', 1100);
  const sp = AL('H', { gap: 14, align: 'MAX' }); for (const s of [2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64]) { const c = AL('V', { gap: 6, align: 'CENTER' }); add(c, RECT(24, s, '#3B82F6', { r: 3 }), await T(String(s), 'Small', '#A3A9B8')); sp.appendChild(c); } sc.appendChild(sp);
  const rr = AL('H', { gap: 16 }); for (const [n, r] of [['xs', 6], ['sm', 10], ['md', 14], ['lg', 20], ['xl', 28], ['2xl', 40]]) { const c = AL('V', { gap: 6, align: 'CENTER' }); add(c, RECT(80, 80, '#242833', { r, stroke: '#FFFFFF', so: 0.15 }), await T(n + ' · ' + r, 'Small', '#A3A9B8')); rr.appendChild(c); } sc.appendChild(rr);
  const el = AL('H', { gap: 28, p: [20, 0] }); for (const [n, s] of Object.entries(ES)) { const c = AL('V', { gap: 10, align: 'CENTER' }); const b = RECT(140, 90, '#1B1E26', { r: 18 }); await b.setEffectStyleIdAsync(s.id); add(c, b, await T(n, 'Small', '#A3A9B8')); el.appendChild(c); } sc.appendChild(el);
  row2.appendChild(sc); board.appendChild(row2);
  sec.appendChild(board); board.x = 80; board.y = 80;
  sec.resizeWithoutConstraints(board.width + 160, board.height + 160); sec.x = -(board.width + 400); sec.y = 0;
}

async function buildDocsPage3() {
  const page = PAGES[2];
  for (const n of page.children.filter((x) => x.type === 'SECTION')) n.remove();
  const sA = figma.createSection(); sA.name = '12 — Animations'; page.appendChild(sA);
  const anim = AL('H', { gap: 32, wrap: true, wrapGap: 32, w: 2240, name: 'Motion Specs' });
  const specs = [
    ['App launch', 'Icon → full screen', 'Smart Animate · Gentle spring · 480 ms', 'scale 0.2 → 1, radius 16 → 0, opacity 0 → 1'],
    ['Unlock', 'Lock → Home', 'Smart Animate · Gentle spring · 600 ms', 'clock fades & lifts 40 px, icons scale 0.9 → 1'],
    ['Control Center', 'Pull down top-right', 'Move in from top · 350 ms ease-out', 'backdrop blur 0 → 50, tiles stagger 20 ms'],
    ['Notification Center', 'Pull down top-left', 'Move in from top · 350 ms ease-out', 'cards stack with 8 px offset, Clear all fades'],
    ['App Switcher', 'Drag home indicator', 'Smart Animate · spring · 480 ms', 'app scales to 0.6 card, neighbours slide in'],
    ['Sheets & dialogs', 'New Event, confirmations', 'Move in from bottom · 360 ms', 'dim 0 → 40%, sheet radius 28'],
    ['Toggle', 'On ↔ Off', 'Change to · Smart Animate · 220 ms', 'knob x 3 → 21, track tint to accent'],
    ['Press state', 'Buttons, tiles', '120 ms ease-out', 'scale 0.96, opacity 0.82'],
    ['Loading', 'Boot / sync', 'Rotation loop · 900 ms linear', 'arc 270°, accent gradient'],
  ];
  for (const [t, trig, timing, props] of specs) {
    const c = await docCard(t, 720, { gap: 12 });
    const demo = AL('H', { gap: 18, align: 'CENTER', p: [8, 0] });
    for (let i = 0; i < 3; i++) { const fr = F('Keyframe ' + (i + 1), 120, 120, { r: 20, fill: '#1B1E26' }); const blob = RECT(30 + i * 30, 30 + i * 30, 'accent/primary', { r: 12 - i * 2, fo: 0.4 + i * 0.3 }); fr.appendChild(blob); blob.x = (120 - blob.width) / 2; blob.y = (120 - blob.height) / 2; demo.appendChild(fr); if (i < 2) demo.appendChild(icon('arrow-right', 20, '#6B7283')); }
    c.appendChild(demo);
    for (const [k, v] of [['Trigger', trig], ['Timing', timing], ['Properties', props]]) { const r = AL('H', { gap: 12 }); const kk = await T(k, 'Caption Medium', '#6B7283'); kk.resize(90, kk.height); add(r, kk, await T(v, 'Caption', '#E5E7EB', { w: 560 })); c.appendChild(r); }
    anim.appendChild(c);
  }
  sA.appendChild(anim); anim.x = 120; anim.y = 200; const ta = await T('12 — Animations', 'Display', '#FFFFFF', { size: 64 }); sA.appendChild(ta); ta.x = 120; ta.y = 60;
  sA.resizeWithoutConstraints(anim.width + 240, anim.height + 320); sA.fills = [S('#0E0F14')];

  const sF = figma.createSection(); sF.name = '13 — Prototypes'; page.appendChild(sF);
  const flows = AL('V', { gap: 40, name: 'Flow Map' });
  const fl = [
    ['Flow 1 — First boot', ['Boot', 'Start', 'Welcome', 'Appearance', 'Accent', 'Wallpaper', 'Profile', 'Finish', 'Lock Screen']],
    ['Flow 2 — Phone', ['Lock Screen', 'Home', 'App (e.g. Notes)', 'Notes Editor', 'Control Center', 'Notifications', 'App Switcher']],
    ['Flow 3 — Personalization', ['Settings', 'Appearance', 'Light', 'Appearance (Light)', 'Home — Light']],
    ['Flow 4 — Everyday apps', ['Home', 'Messages', 'Chat', 'Contact', 'Back']],
  ];
  for (const [t, steps] of fl) {
    const r = AL('V', { gap: 16 }); r.appendChild(await T(t, 'Heading 2', '#FFFFFF'));
    const line = AL('H', { gap: 14, align: 'CENTER' });
    for (let i = 0; i < steps.length; i++) { const n = AL('H', { p: [14, 20], r: 16, fill: i === 0 ? 'accent/primary' : '#1B1E26', stroke: '#FFFFFF', so: 0.08 }); n.appendChild(await T(steps[i], 'Body Strong', '#FFFFFF')); line.appendChild(n); if (i < steps.length - 1) line.appendChild(icon('arrow-right', 22, '#6B7283')); }
    r.appendChild(line); flows.appendChild(r);
  }
  flows.appendChild(await T('Gestures: drag the Home Indicator → Home / App Switcher · drag top-left → Notifications · drag top-right → Control Center · Back buttons use “Navigate back”.', 'Body', '#A3A9B8', { w: 1600 }));
  sF.appendChild(flows); flows.x = 120; flows.y = 200; const tf = await T('13 — Prototypes', 'Display', '#FFFFFF', { size: 64 }); sF.appendChild(tf); tf.x = 120; tf.y = 60;
  sF.resizeWithoutConstraints(Math.max(1900, flows.width + 240), flows.height + 320); sF.fills = [S('#0E0F14')];

  const sR = figma.createSection(); sR.name = '14 — Responsive Design'; page.appendChild(sR);
  const resp = AL('H', { gap: 60, align: 'MAX', name: 'Phone Sizes' });
  for (const [n, w, h] of [['Compact · 360 × 780', 360, 780], ['Standard · 390 × 844', 390, 844], ['Large · 430 × 932', 430, 932]]) {
    const c = AL('V', { gap: 14, align: 'CENTER' }); const fr = F(n, w, h, { r: 44, stroke: '#FFFFFF', so: 0.2, sw: 2 }); const wp = wallpaper('Phone', 'Aurora'); wp.rescale(Math.max(w / 390, h / 844)); fr.appendChild(wp);
    const grid = AL('H', { gap: (w - 40 - 4 * 60) / 3, wrap: true, wrapGap: 22, w: w - 40 }); for (let i = 0; i < 12; i++) grid.appendChild(appIcon(APPS[i][0], 60)); fr.appendChild(grid); grid.x = 20; grid.y = 260;
    add(c, fr, await T(n, 'Body Strong', '#FFFFFF'), await T('4-column grid · 20 px margins · gutters flex', 'Caption', '#A3A9B8')); resp.appendChild(c);
  }
  sR.appendChild(resp); resp.x = 120; resp.y = 200; const tr = await T('14 — Responsive Design', 'Display', '#FFFFFF', { size: 64 }); sR.appendChild(tr); tr.x = 120; tr.y = 60;
  sR.resizeWithoutConstraints(resp.width + 240, resp.height + 320); sR.fills = [S('#0E0F14')];
  let y = 0; for (const s of [sA, sF, sR]) { s.x = 0; s.y = y; y += s.height + 300; }
}

async function buildCover() {
  const f = F('FigmaOS — Cover', 1920, 1080, { fill: '#05060A' }); reg(f);
  const wp = wallpaper('Phone', 'Aurora'); wp.rescale(1920 / 390); wp.opacity = 0.9; at(f, wp, 0, -1300);
  const ov = RECT(1920, 1080, null, { name: 'Shade' }); ov.fills = [LG(['#05060A', '#05060A'], 'h', [0.85, 0])]; at(f, ov, 0, 0);
  const txt = AL('V', { gap: 20, name: 'Title Block' });
  const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(3.4);
  add(txt, lg, await T('FigmaOS', 'Display', '#FFFFFF', { size: 150, lh: 150, ls: -5 }), await T('The next-generation phone operating system.', 'Heading 2', '#FFFFFF', { size: 36, op: 0.85 }), await T('Design system · 6 system screens · 16 apps · Settings · Interactive prototype', 'Body', '#A3A9B8', { size: 20 }));
  const chips = AL('H', { gap: 10 }); for (const c of ['Dark & Light', '6 accents', 'Dynamic wallpapers', 'Glassmorphism', 'Springs']) chips.appendChild(await chip(c)); txt.appendChild(chips);
  at(f, txt, 140, 300);
  const shots = [['Phone/Lock', 1060, 150, -6], ['Phone/Home', 1420, 110, 4]];
  for (const [n, x, y, rot] of shots) {
    const src = R[n]; if (!src) continue;
    const shell = F('Device/' + n, 390 + 24, 844 + 24, { r: 60, fill: '#0B0C10', stroke: '#FFFFFF', so: 0.25, sw: 2 }); shell.effects = [SH(40, 120, 0.6)];
    const scr = F('Screen', 390, 844, { r: 48 }); const cl = src.clone(); scr.appendChild(cl); cl.x = 0; cl.y = 0; shell.appendChild(scr); scr.x = 12; scr.y = 12;
    at(f, shell, x, y); shell.rotation = rot;
  }
  return f;
}
// ============================================================================
// Main — builds everything in order, wires the prototype, reports results.
// ============================================================================
async function main() {
  await loadFonts();
  await ensurePages();
  await figma.setCurrentPageAsync(PAGES[1]);
  await step('Variables', ensureVariables);
  await step('Text & effect styles', ensureStyles);
  await step('Icons', ensureIcons);
  await step('Components', ensureComponents);
  await step('Repair components', async () => { await repairComponents(); });
  await step('Remove desktop OS', async () => { removeDesktopOS(); });
  refreshComponents();
  await step('Phone dialog copy', retargetDialog);
  await step('Tidy library', async () => { tidyLibrary(); });
  await step('App icons', async () => { ensureAppIcons(); });
  await step('Interactive components', async () => { await makeInteractive(); });
  await step('Design system board', buildDesignSystemBoard);

  await figma.setCurrentPageAsync(PAGES[0]);
  // Clean previous runs: our sections plus any half-built screens left at page level.
  for (const n of PAGES[0].children.slice()) if (n.type !== 'SECTION' || n.name.indexOf(' — ') === 2) n.remove();

  const sCover = Section('00 — Cover', { cols: 1 });
  const sOnb = Section('01 — Welcome & Onboarding', { cols: 8 });
  const sHome = Section('06 — Phone Home Screen', { cols: 8 });
  const sCC = Section('08 — Control Center & Notifications', { cols: 4 });
  const sApps = Section('07 — Phone Applications', { cols: 8 });
  const sSet = Section('09 — Settings & Personalization', { cols: 7 });

  await step('Onboarding', async () => { for (const f of await buildBootAll()) sOnb.add(f); sOnb.add(await buildStart()); sOnb.add(await buildWelcome()); for (const f of await buildSetup()) sOnb.add(f); });
  await step('Lock & Home', async () => { sHome.add(await buildLock()); sHome.add(await buildLock(true)); sHome.add(await buildHome()); sHome.add(await buildFolder()); sHome.add(await buildSearch()); sHome.add(await buildHome('Phone/Home — Light', { th: 'light' })); });
  await step('Control Center', async () => { sCC.add(await buildControlCenter()); sCC.add(await buildNotifications()); });
  const apps = [
    ['Files', appFiles], ['Browser', appBrowser], ['Browser Tabs', appBrowserTabs], ['Browser Library', appBrowserLibrary], ['Terminal', appTerminal],
    ['Calculator', () => appCalculator(false)], ['Calculator Scientific', () => appCalculator(true)],
    ['Calendar', appCalendar], ['Calendar Day', appCalendarDay], ['Calendar Week', appCalendarWeek], ['Calendar New Event', appCalendarNew],
    ['Notes', appNotes], ['Notes Editor', appNotesEditor], ['Music', appMusic], ['Now Playing', appNowPlaying],
    ['Photos', appPhotos], ['Photo Preview', appPhotoPreview], ['App Store', appStore], ['App Details', appStoreDetails],
    ['AI', appAI], ['AI History', appAIHistory], ['Clock', appClock], ['Clock Timer', appClockTimer], ['Weather', appWeather],
    ['Contacts', appContacts], ['Contact Detail', appContactDetail], ['Messages', appMessages], ['Chat', appChat], ['Camera', appCamera], ['Phone', appPhone], ['Call', appCall],
  ];
  for (const [n, fn] of apps) await step('App: ' + n, async () => { sApps.add(await fn()); });
  await step('Settings', async () => { for (const f of await buildSettings()) sSet.add(f); });
  await step('App Switcher', async () => { sHome.add(await buildSwitcher()); sHome.add(await buildSwitcher(true)); });
  await step('Cover', async () => { sCover.add(await buildCover()); });

  for (const st of SECTIONS) await st.finish();
  stackSections([sCover, sOnb, sHome, sCC, sApps, sSet], 0, 0, 400);

  let linkStats = { ok: 0, miss: 0 };
  await step('Prototype links', async () => { linkStats = await applyLinks(); });
  await step('Flow starting points', async () => {
    const fp = [['1 · Boot', 'Boot'], ['2 · Phone', 'Phone/Lock'], ['3 · Personalization', 'Phone/Settings'], ['4 · Apps', 'Phone/Home']].filter(([, k]) => R[k]);
    PAGES[0].flowStartingPoints = fp.map(([name, k]) => ({ nodeId: R[k].id, name }));
  });

  await figma.setCurrentPageAsync(PAGES[2]);
  await step('Animations · Flows · Responsive', buildDocsPage3);

  await figma.setCurrentPageAsync(PAGES[0]);
  if (ERR.length) {
    const lg = AL('V', { gap: 6, p: 32, w: 900, fill: '#2A0E12', r: 24, name: 'Build Log (errors)' });
    lg.appendChild(await T('Build log — ' + ERR.length + ' issue(s)', 'Heading 3', '#FCA5A5'));
    for (const e of ERR.slice(0, 60)) lg.appendChild(await T('• ' + e, 'Caption', '#FFFFFF', { w: 836 }));
    PAGES[0].appendChild(lg); lg.x = -1200; lg.y = 0;
  }
  if (R['Welcome']) figma.viewport.scrollAndZoomIntoView([R['Welcome']]);
  return { screens: Object.keys(R).length, links: linkStats.ok, missing: linkStats.miss, errors: ERR.length };
}

main().then((r) => { const m = 'FigmaOS built ✓ ' + r.screens + ' screens · ' + r.links + ' links' + (FONT_REPORT.length ? ' · ' + FONT_REPORT.length + ' font(s) substituted' : '') + (r.errors ? ' · ' + r.errors + ' issue(s), see Build Log' : ''); try { figma.notify(m, { timeout: 10000 }); } catch (e) {} if (typeof print === 'function') print(m); }).catch((e) => { const m = 'FigmaOS build failed: ' + (e && e.message ? e.message : e); try { figma.notify(m, { timeout: 15000 }); } catch (x) {} if (typeof print === 'function') print(m); });

}
