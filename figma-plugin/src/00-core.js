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
