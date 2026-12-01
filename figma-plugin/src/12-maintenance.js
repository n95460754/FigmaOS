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
