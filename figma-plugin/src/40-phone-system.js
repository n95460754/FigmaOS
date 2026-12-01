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
