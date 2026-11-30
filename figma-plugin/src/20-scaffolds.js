// ============================================================================
// Screen scaffolds shared by all screens.
// ============================================================================
const DOCK_APPS = ['Files', 'Browser', 'Settings', 'Notes', 'Calendar', 'Music', 'Photos', 'Terminal', 'AI', 'App Store'];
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

function desktopIcons(f) {
  const items = [['Projects', 'folder', '#3B82F6'], ['Design Assets', 'folder', '#8B5CF6'], ['FigmaOS Brief.pdf', 'file', '#EF4444'], ['Screenshots', 'image', '#06B6D4']];
  const col = AL('V', { gap: 18, name: 'Desktop Icons', align: 'CENTER' });
  return (async () => {
    for (const [n, ic, c] of items) {
      const it = AL('V', { gap: 6, w: 92, align: 'CENTER', name: 'Desktop Icon/' + n });
      const tile = AL('H', { w: 56, h: 56, r: 14, align: 'CENTER', justify: 'CENTER', fill: LG([c, '#0B0C10'], 'd', [1, 0.6]), name: 'Keep Icon' }); tile.appendChild(icon(ic, 28, '#FFFFFF'));
      const t = await T(n, 'Caption Medium', '#FFFFFF', { w: 92, align: 'CENTER' }); t.effects = [SH(1, 3, 0.6)];
      add(it, tile, t); col.appendChild(it);
    }
    at(f, col, 1440 - 130, 70); return col;
  })();
}

async function desktop(name, o = {}) {
  const th = o.th || 'dark';
  const f = F(name, 1440, 900, { fill: '#000000' }); reg(f);
  at(f, wallpaper('Laptop', o.wall || (th === 'light' ? 'Daylight' : 'Aurora')), 0, 0);
  if (o.icons !== false) await desktopIcons(f);
  const mb = inst('Menu Bar', {}, { 'App Name': o.app || 'Finder' }); mb.name = 'Menu Bar'; at(f, mb, 0, 0);
  const dock = buildDockFrame(DOCK_APPS, o.running || []); f.appendChild(dock); dock.x = Math.round((1440 - dock.width) / 2); dock.y = 900 - dock.height - 10;
  if (th === 'light') { mb.fills = [S('#FFFFFF', 0.55)]; recolor(mb, '#0E1016'); dock.fills = [S('#FFFFFF', 0.55)]; }
  // standard dock links
  for (const a of DOCK_APPS) { const di = dock.findOne((n) => n.name === 'Dock/' + a); link(di, a === 'Settings' ? 'Laptop/Settings — Appearance' : 'Laptop/' + a); }
  link(dock.findOne((n) => n.name === 'Dock/Launcher'), 'Desktop — Launcher');
  const tray = (k) => mb.findOne((n) => n.name === 'Tray/' + k);
  link(tray('Search'), 'Desktop — Search'); link(tray('Clock'), 'Desktop — Calendar'); link(tray('Notifications'), 'Desktop — Notifications');
  link(tray('Quick Settings'), 'Desktop — Quick Settings'); link(tray('Wi-Fi'), 'Desktop — Quick Settings'); link(tray('Battery'), 'Laptop/Settings — Display');
  return { f, dock, mb };
}

async function win(parent, o) {
  const th = o.th || 'dark'; const w = o.w || 1100, h = o.h || 700;
  const wf = F('Window/' + o.app, w, h, { r: 14, fill: C(th, 'surface/1'), fo: 0.97, stroke: '#FFFFFF', so: 0.1 });
  wf.effects = [BB(40), SH(4, 12, 0.25), SH(30, 80, 0.45)];
  const tb = inst('Window Title Bar', { State: o.active === false ? 'Inactive' : 'Active' }, { Title: o.title || o.app }); tb.name = 'Title Bar';
  wf.appendChild(tb); tb.x = 0; tb.y = 0; tb.resize(w, 44);
  const ai = tb.findOne((n) => n.type === 'INSTANCE' && n.name.startsWith('App Icon')); if (ai) { try { ai.setProperties({ App: o.app }); } catch (e) {} }
  const body = AL(o.dir || 'H', { w, h: h - 44, name: 'Body', clip: true }); wf.appendChild(body); body.x = 0; body.y = 44;
  at(parent, wf, o.x != null ? o.x : Math.round((1440 - w) / 2), o.y != null ? o.y : 70);
  const ctl = (k) => tb.findOne((n) => n.name === k);
  link(ctl('Close'), o.closeTo || 'Desktop'); link(ctl('Minimize'), 'Desktop');
  if (o.maxTo) link(ctl('Maximize'), o.maxTo);
  return { wf, body, tb };
}

async function sidebar(items, sel, o = {}) {
  const s = AL('V', { gap: 2, p: [14, 10], w: o.w || 220, name: 'Sidebar', fill: '#FFFFFF', fo: 0.03 });
  s.strokes = [S('#FFFFFF', 0.06)]; s.strokeRightWeight = 1; s.strokeTopWeight = 0; s.strokeBottomWeight = 0; s.strokeLeftWeight = 0;
  if (o.top) for (const n of o.top) s.appendChild(n);
  for (const it of items) {
    if (it.length === 1) { const t = await T(it[0].toUpperCase(), 'Small', 'dark/text/tertiary', { name: 'Group Label' }); const w = AL('H', { p: [12, 10, 4, 10] }); w.appendChild(t); s.appendChild(w); continue; }
    const si = inst('Sidebar Item', { Selected: String(it[0] === sel) }, { Label: it[0], Icon: (IC[it[1]] || IC.folder).id }); si.name = 'Item/' + it[0];
    s.appendChild(si); fillW(si);
    if (it[2]) link(si, it[2]);
  }
  if (o.bottom) { SP(s); for (const n of o.bottom) { s.appendChild(n); fillW(n); } }
  return s;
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
  const s = COMPS['Slider'].createInstance(); s.resize(w, 28);
  const fill = s.findOne((n) => n.name === 'Fill'); const th = s.findOne((n) => n.name === 'Thumb');
  if (fill) fill.resize(Math.max(4, w * pct), 6); if (th) th.x = Math.max(0, w * pct - 12); return s;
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
