// Minimal-but-strict mock of the Figma Plugin API used to smoke-test code.js in Node.
// It enforces the rules that most often break real plugin runs:
//  - FILL/HUG sizing validity, ABSOLUTE positioning only in auto-layout parents
//  - no appendChild into instances (or their descendants)
//  - setProperties only with existing property keys / existing variant values
//  - prototype reactions shape & destination ids
//  - texts require a loaded font before characters are set
'use strict';
let ID = 1;
const nid = () => `${ID++}:1`;
const ALL = new Map();
const loadedFonts = new Set();
const fk = (f) => f.family + '/' + f.style;
const strict = [];
const fail = (m) => { throw new Error(m); };

function inInstance(n) { let p = n; while (p) { if (p.type === 'INSTANCE') return true; p = p.parent; } return false; }

class Node {
  constructor(type, props = {}) {
    this.id = nid(); this.type = type; this.name = type; this.parent = null; this.children = [];
    this._x = 0; this._y = 0; this._w = 100; this._h = 100; this.visible = true; this.opacity = 1; this.removed = false;
    this.fills = []; this.strokes = []; this.effects = []; this.reactions = [];
    this.layoutMode = 'NONE'; this._lsh = 'FIXED'; this._lsv = 'FIXED'; this._lp = 'AUTO';
    Object.assign(this, props); ALL.set(this.id, this);
  }
  get width() { return this._w; } get height() { return this._h; }
  get x() { return this._x || 0; } set x(v) { if (this.parent && inInstance(this.parent)) fail('in set_x: This property cannot be overridden in an instance'); this._x = v; }
  get y() { return this._y || 0; } set y(v) { if (this.parent && inInstance(this.parent)) fail('in set_y: This property cannot be overridden in an instance'); this._y = v; }
  resize(w, h) { if (!(w > 0) || !(h > 0)) fail(`resize(${w},${h}) invalid on ${this.name}`); if (this.parent && inInstance(this.parent) && this.type !== 'INSTANCE') fail('in resize: This property cannot be overridden in an instance'); this._w = w; this._h = h; if (this.layoutMode !== 'NONE') { this.primaryAxisSizingMode = 'FIXED'; this.counterAxisSizingMode = 'FIXED'; } this._lsh = 'FIXED'; this._lsv = 'FIXED'; }
  resizeWithoutConstraints(w, h) { this._w = w; this._h = h; }
  rescale(s) { if (!(s > 0)) fail('rescale ' + s); this._w *= s; this._h *= s; }
  get layoutSizingHorizontal() { return this._lsh; } set layoutSizingHorizontal(v) { this._checkSizing(v); this._lsh = v; }
  get layoutSizingVertical() { return this._lsv; } set layoutSizingVertical(v) { this._checkSizing(v); this._lsv = v; }
  _checkSizing(v) {
    if (!['FIXED', 'HUG', 'FILL'].includes(v)) fail('bad sizing ' + v);
    const pAL = this.parent && this.parent.layoutMode && this.parent.layoutMode !== 'NONE';
    if (v === 'FILL' && (!pAL || this._lp === 'ABSOLUTE')) fail(`FILL can only be set on children of auto-layout frames (${this.name})`);
    if (v === 'HUG' && !(this.layoutMode !== 'NONE' || (this.type === 'TEXT' && pAL))) fail(`HUG invalid on ${this.type} ${this.name}`);
  }
  get layoutPositioning() { return this._lp; } set layoutPositioning(v) { if (v === 'ABSOLUTE' && !(this.parent && this.parent.layoutMode !== 'NONE')) fail('ABSOLUTE needs auto-layout parent'); this._lp = v; }
  appendChild(n) { this.insertChild(this.children.length, n); }
  insertChild(i, n) {
    if (!n || !(n instanceof Node)) fail('appendChild of non-node');
    if (inInstance(this)) fail(`Cannot add children to instance or instance sublayer (${this.name})`);
    if (['TEXT', 'RECTANGLE', 'ELLIPSE', 'VECTOR'].includes(this.type)) fail('cannot append into ' + this.type);
    if (n.parent) { const a = n.parent.children; a.splice(a.indexOf(n), 1); }
    n.parent = this; this.children.splice(i, 0, n);
  }
  remove() { if (this.parent) { const a = this.parent.children; a.splice(a.indexOf(this), 1); } this.parent = null; this.removed = true; }
  findAll(fn = () => true) { const out = []; const walk = (n) => { for (const c of n.children) { if (fn(c)) out.push(c); walk(c); } }; walk(this); return out; }
  findOne(fn) { return this.findAll(fn)[0] || null; }
  findChild(fn) { return this.children.find(fn) || null; }
  findAllWithCriteria({ types }) { return this.findAll((n) => types.includes(n.type)); }
  get absoluteBoundingBox() { let x = 0, y = 0, p = this; while (p && p.type !== 'PAGE') { x += p.x || 0; y += p.y || 0; p = p.parent; } return { x, y, width: this.width, height: this.height }; }
  clone() { const c = cloneDeep(this); if (this.parent) this.parent.appendChild(c); return c; }
  async setReactionsAsync(rs) {
    if (!Array.isArray(rs)) fail('reactions must be array');
    for (const r of rs) {
      if (!r.trigger || !r.trigger.type) fail('reaction without trigger');
      if (!Array.isArray(r.actions) || !r.actions.length) fail('reaction without actions');
      for (const a of r.actions) {
        if (r.trigger.type === 'ON_DRAG' && a.type === 'BACK') fail('drag cannot go back');
        if (a.type === 'NODE') { const d = ALL.get(a.destinationId); if (!d || d.removed) fail('destination missing ' + a.destinationId); if (!['NAVIGATE', 'OVERLAY', 'SWAP', 'CHANGE_TO', 'SCROLL_TO'].includes(a.navigation)) fail('bad nav'); if (a.transition && !['DISSOLVE', 'SMART_ANIMATE', 'MOVE_IN', 'MOVE_OUT', 'PUSH', 'SLIDE_IN', 'SLIDE_OUT', 'SCROLL_ANIMATE'].includes(a.transition.type)) fail('bad transition'); }
        else if (a.type === 'SET_VARIABLE') { if (!a.variableId) fail('SET_VARIABLE without id'); }
        else if (a.type !== 'BACK' && a.type !== 'CLOSE') fail('bad action ' + a.type);
      }
    }
    if (inInstance(this.parent || {})) fail('reactions on instance sublayer ' + this.name);
    this.reactions = rs;
  }
  async setEffectStyleIdAsync(id) { this.effectStyleId = id; }
  // component property mechanics
  addComponentProperty(name, type, def) { if (!['COMPONENT', 'COMPONENT_SET'].includes(this.type)) fail('addComponentProperty on ' + this.type); const key = name + '#' + ID + ':0'; this._defs = this._defs || {}; this._defs[key] = { type, defaultValue: def }; return key; }
  get componentPropertyDefinitions() { return this._defs || {}; }
  editComponentProperty(k, v) { if (!this._defs || !this._defs[k]) fail('editComponentProperty unknown ' + k); Object.assign(this._defs[k], v); return k; }
  createInstance() {
    if (this.type !== 'COMPONENT') fail('createInstance on ' + this.type);
    const i = cloneDeep(this); i.type = 'INSTANCE'; i.mainComponent = this; i.name = this.name;
    const own = this.parent && this.parent.type === 'COMPONENT_SET' ? this.parent : this;
    const props = {};
    for (const [k, d] of Object.entries(own._defs || {})) props[k] = { type: d.type, value: d.defaultValue };
    if (own.type === 'COMPONENT_SET') for (const part of this.name.split(', ')) { const [k, v] = part.split('='); props[k] = { type: 'VARIANT', value: v }; }
    i._props = props; delete i._defs;
    page().appendChild(i); return i;
  }
  get componentProperties() { if (this.type !== 'INSTANCE') fail('componentProperties on ' + this.type); return this._props; }
  setProperties(obj) {
    if (this.type !== 'INSTANCE') fail('setProperties on ' + this.type);
    for (const [k, v] of Object.entries(obj)) {
      if (!(k in this._props)) fail(`setProperties: unknown property "${k}" on ${this.name}`);
      if (this._props[k].type === 'VARIANT') {
        const set = this.mainComponent.parent; const want = this.mainComponent.name.split(', ').map((p) => (p.startsWith(k + '=') ? k + '=' + v : p));
        const target = set.children.find((c) => { const parts = c.name.split(', '); return want.every((w) => parts.includes(w)); });
        if (!target) fail(`setProperties: no variant ${k}=${v} in ${set.name}`);
        this.mainComponent = target;
      }
      if (this._props[k].type === 'INSTANCE_SWAP' && !ALL.get(v)) fail('INSTANCE_SWAP id not found ' + v);
      this._props[k].value = v;
    }
  }
  swapComponent(c) { if (!c || c.type !== 'COMPONENT') fail('swapComponent needs component'); this.mainComponent = c; }
  set isExposedInstance(v) { if (this.type !== 'INSTANCE') fail('expose non-instance'); let p = this.parent; let comp = false; while (p) { if (p.type === 'INSTANCE') fail('Can only expose primary instances.'); if (p.type === 'COMPONENT') comp = true; p = p.parent; } if (!comp) fail('expose outside component'); this._exp = v; }
  get isExposedInstance() { return !!this._exp; }
  async loadAsync() {}
}
class TextNode extends Node {
  constructor() { super('TEXT'); this._chars = ''; this.fontName = { family: 'Inter', style: 'Regular' }; this.fontSize = 12; this.textAutoResize = 'WIDTH_AND_HEIGHT'; }
  get characters() { return this._chars; }
  set characters(v) { if (!loadedFonts.has(fk(this.fontName))) fail('unloaded font ' + fk(this.fontName)); if (typeof v !== 'string') fail('characters must be string'); this._chars = v; this._w = Math.max(1, v.length * this.fontSize * 0.55); this._h = this.fontSize * 1.3; }
  async setTextStyleIdAsync(id) { const s = STYLES.text.find((x) => x.id === id); if (!s) fail('text style missing'); if (!loadedFonts.has(fk(s.fontName))) fail('style font not loaded ' + fk(s.fontName)); this.fontName = s.fontName; this.fontSize = s.fontSize; }
}
function cloneDeep(n) {
  const c = n instanceof TextNode ? new TextNode() : new Node(n.type);
  for (const [k, v] of Object.entries(n)) { if (['id', 'parent', 'children'].includes(k)) continue; c[k] = v && typeof v === 'object' && !(v instanceof Node) ? JSON.parse(JSON.stringify(v)) : v; }
  if (n._props) c._props = JSON.parse(JSON.stringify(n._props));
  c.mainComponent = n.mainComponent; c.id = nid(); ALL.set(c.id, c);
  for (const ch of n.children) { const cc = cloneDeep(ch); cc.parent = c; c.children.push(cc); }
  return c;
}

const doc = new Node('DOCUMENT'); doc.children = [];
const p1 = new Node('PAGE', { name: 'Page 1' }); p1.parent = doc; doc.children.push(p1);
let current = p1; const page = () => current;
const STYLES = { text: [], effect: [] };
const VARS = []; const COLS = [];
let closed = null; const notes = [];

function mk(type, props) { const n = type === 'TEXT' ? new TextNode() : new Node(type, props); current.appendChild(n); return n; }
global.figma = {
  root: doc,
  get currentPage() { return current; }, set currentPage(v) { fail('Setting figma.currentPage is not supported'); },
  async setCurrentPageAsync(p) { current = p; },
  createPage() { if (doc.children.length >= 3) fail('The Starter plan only comes with 3 pages.'); const p = new Node('PAGE'); p.parent = doc; doc.children.push(p); return p; },
  createFrame() { return mk('FRAME'); },
  createAutoLayout(dir = 'HORIZONTAL') { const f = mk('FRAME'); f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f._lsh = 'HUG'; f._lsv = 'HUG'; return f; },
  createText() { return mk('TEXT'); },
  createRectangle() { return mk('RECTANGLE'); },
  createEllipse() { return mk('ELLIPSE'); },
  createComponent() { return mk('COMPONENT'); },
  createSection() { return mk('SECTION'); },
  createComponentFromNode(n) { if (n.type !== 'FRAME') fail('createComponentFromNode expects frame got ' + n.type); if (inInstance(n)) fail('component from instance child'); n.type = 'COMPONENT'; return n; },
  combineAsVariants(comps, parent) { if (!comps.length) fail('no comps'); for (const c of comps) { if (c.type !== 'COMPONENT') fail('combine non-component'); if (!c.name.includes('=')) fail('variant name needs prop=value: ' + c.name); } const s = new Node('COMPONENT_SET'); parent.appendChild(s); for (const c of comps) s.appendChild(c); s.defaultVariant = comps[0]; return s; },
  createNodeFromSvg(svg) { if (!/<svg[^>]*width=/.test(svg)) strict.push('svg without width'); const f = mk('FRAME'); const v = new Node('VECTOR'); v.strokes = /stroke="/.test(svg) ? [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 1 }] : []; v.fills = /fill="#/.test(svg) ? [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 1 }] : []; f.appendChild(v); return f; },
  createTextStyle() { const s = { id: 'S:' + nid(), name: '', fontName: { family: 'Inter', style: 'Regular' }, fontSize: 12 }; STYLES.text.push(s); return s; },
  createEffectStyle() { const s = { id: 'S:' + nid(), name: '', effects: [] }; STYLES.effect.push(s); return s; },
  async getLocalTextStylesAsync() { return STYLES.text.slice(); }, async getLocalEffectStylesAsync() { return STYLES.effect.slice(); },
  async loadFontAsync(f) { if (process.env.FONTS_MISSING && /^(Inter|Geist|JetBrains Mono)$/.test(f.family)) fail(`The font "${f.family} ${f.style}" could not be loaded`); if (!f || !f.family || !f.style) fail('bad font'); if (f.style === 'SemiBold' && f.family === 'Inter') fail('Inter uses "Semi Bold"'); loadedFonts.add(fk(f)); },
  async listAvailableFontsAsync() { return process.env.FONTS_MISSING ? ['Regular', 'Medium', 'Bold', 'Light', 'Italic'].map((s) => ({ fontName: { family: 'Ubuntu', style: s } })).concat([{ fontName: { family: 'Ubuntu Mono', style: 'Regular' } }]) : []; },
  async getNodeByIdAsync(id) { return ALL.get(id) || null; },
  notify(m) { notes.push(m); },
  closePlugin(m) { closed = m; },
  viewport: { scrollAndZoomIntoView() {} },
  variables: {
    createVariableCollection(name) { const c = { id: 'VC:' + nid(), name, modes: [{ modeId: 'm1', name: 'Mode 1' }], variableIds: [], remove() { COLS.splice(COLS.indexOf(c), 1); } }; COLS.push(c); return c; },
    createVariable(name, col, type) { const v = { id: 'V:' + nid(), name, resolvedType: type, values: {}, _scopes: ['ALL_SCOPES'], setValueForMode(m, val) { this.values[m] = val; }, remove() { VARS.splice(VARS.indexOf(v), 1); } };
      Object.defineProperty(v, 'scopes', { get() { return this._scopes; }, set(s) { if (!Array.isArray(s) || !s.length) fail('Invalid scope'); if (type !== 'COLOR' && type !== 'FLOAT' && s.length) fail('Invalid scope for this variable type'); this._scopes = s; } });
      VARS.push(v); col.variableIds.push(v.id); return v; },
    async getLocalVariablesAsync() { return VARS.slice(); }, async getLocalVariableCollectionsAsync() { return COLS.slice(); },
    setBoundVariableForPaint(p, field, v) { if (!v) fail('bind missing var'); return Object.assign({}, p, { boundVariables: { color: { type: 'VARIABLE_ALIAS', id: v.id } } }); },
  },
};
Object.defineProperty(Node.prototype, 'flowStartingPoints', { get() { return this._fsp || []; }, set(v) { for (const f of v) if (!ALL.get(f.nodeId)) fail('flow start missing'); this._fsp = v; } });

if (process.env.NO_AUTOLAYOUT) { delete figma.createAutoLayout; const cf = figma.createFrame; figma.createFrame = function () { const f = cf(); Object.defineProperty(f, 'layoutMode', { get() { return this._lm || 'NONE'; }, set(v) { this._lm = v; if (v !== 'NONE') { this._lsh = 'HUG'; this._lsv = 'HUG'; } }, configurable: true }); return f; }; }
module.exports = { getClosed: () => closed, notes, strict, doc, ALL };
