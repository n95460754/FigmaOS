// ============================================================================
// Component library (page "Design System · Components · Icons", section 10).
// ============================================================================
const APPS = [
  ['Files', 'folder', '#60A5FA', '#1D4ED8'], ['Browser', 'globe', '#22D3EE', '#2563EB'], ['Settings', 'settings', '#9CA3AF', '#374151'],
  ['Notes', 'notes', '#FDE047', '#F59E0B'], ['Calendar', 'calendar', '#FB7185', '#E11D48'], ['Music', 'music', '#F472B6', '#7C3AED'],
  ['Photos', 'image', '#FDBA74', '#EC4899'], ['Terminal', 'terminal', '#334155', '#0B0C10'], ['AI', 'sparkles', '#A78BFA', '#06B6D4'],
  ['App Store', 'bag', '#60A5FA', '#7C3AED'], ['Calculator', 'calculator', '#FDBA74', '#EA580C'], ['Clock', 'clock', '#4B5563', '#111827'],
  ['Weather', 'weather', '#7DD3FC', '#2563EB'], ['Contacts', 'users', '#D4D4D8', '#52525B'], ['Messages', 'message', '#4ADE80', '#15803D'],
  ['Camera', 'camera', '#6B7280', '#1F2937'],
];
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
    for (const dev of ['Laptop', 'Phone']) {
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
    set.description = 'Dynamic wallpapers: Aurora (default), Nebula, Ocean, Sunset, Alpine, Daylight. Laptop 1440×900, Phone 390×844.';
    let li = 0, pi = 0; for (const c of set.children) { if (c.name.includes('Laptop')) { c.x = 40 + (li % 3) * 1480; c.y = 40 + Math.floor(li / 3) * 940; li++; } else { c.x = 40 + pi * 430; c.y = 1940; pi++; } }
    set.resizeWithoutConstraints(3 * 1480 + 40, 1940 + 884); set.fills = [S('#14161C')]; set.cornerRadius = 32; place(set, 40, 420);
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
  if (!SETS['Window Control']) {
    const wcv = [];
    for (const ctl of ['Minimize', 'Maximize', 'Close']) for (const st of ['Default', 'Hover']) {
      const f = AL('H', { w: 30, h: 26, r: 8, align: 'CENTER', justify: 'CENTER' }); if (st === 'Hover') f.fills = [ctl === 'Close' ? S('#EF4444') : S('#FFFFFF', 0.12)];
      f.appendChild(ctl === 'Minimize' ? svg('<svg width="14" height="14" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M5 12h14" fill="none" stroke="#D1D5DB" stroke-width="2" stroke-linecap="round"/></svg>', 'Icon') : ctl === 'Maximize' ? icon('maximize', 13, '#D1D5DB') : icon('x', 14, '#D1D5DB'));
      const c = toComp(f, `Control=${ctl}, State=${st}`); sec.appendChild(c); wcv.push(c);
    }
    const wc = figma.combineAsVariants(wcv, sec); wc.name = 'Window Control'; setBox(wc); wc.layoutWrap = 'WRAP'; wc.resize(260, 100); wc.primaryAxisSizingMode = 'FIXED'; wc.counterAxisSizingMode = 'AUTO'; place(wc, 120, Y);
  }
  refreshComponents();
  if (!SETS['Window Title Bar']) {
    const tbv = [];
    for (const st of ['Active', 'Inactive']) {
      const f = AL('H', { gap: 10, p: [0, 8, 0, 16], w: 960, h: 44, align: 'CENTER', fill: 'dark/surface/1', fo: st === 'Active' ? 0.92 : 0.8 });
      const ai = appIcon('Files', 20); ai.name = 'App Icon'; const t = await T('Files', 'Caption Medium', st === 'Active' ? 'dark/text/primary' : 'dark/text/tertiary', { name: 'Title' });
      add(f, ai, t); SP(f); const ctr = AL('H', { gap: 2, name: 'Controls' });
      for (const ctl of ['Minimize', 'Maximize', 'Close']) { const ci = inst('Window Control', { Control: ctl, State: 'Default' }); ci.name = ctl; ctr.appendChild(ci); }
      f.appendChild(ctr); if (st === 'Inactive') ai.opacity = 0.5;
      const c = toComp(f, `State=${st}`); sec.appendChild(c); tbv.push(c);
    }
    const tb = figma.combineAsVariants(tbv, sec); tb.name = 'Window Title Bar'; const tbk = tb.addComponentProperty('Title', 'TEXT', 'Files'); for (const c of tb.children) c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: tbk };
    setBox(tb, 'VERTICAL'); place(tb, 420, Y);
  }
  Y += 180;
  refreshComponents();
  if (!COMPS['Menu Bar']) {
    const f = AL('H', { gap: 18, p: [0, 14], w: 1440, h: 34, align: 'CENTER', fill: '#0B0C10', fo: 0.42 }); f.effects = [BB(30)];
    const logo = COMPS['FigmaOS Logo'].createInstance(); logo.rescale(0.6);
    const an = await T('Finder', 'Body Strong', '#FFFFFF', { name: 'App Name', size: 13 });
    add(f, logo, an); for (const m of ['File', 'Edit', 'View', 'Go', 'Window', 'Help']) f.appendChild(await T(m, 'Caption', '#FFFFFF', { op: 0.85 }));
    SP(f); const tray = AL('H', { gap: 10, align: 'CENTER', name: 'System Tray' });
    const mk = (name, kids) => { const b = AL('H', { gap: 6, p: [4, 6], r: 6, align: 'CENTER', name }); for (const k of kids) b.appendChild(k); return b; };
    tray.appendChild(mk('Tray/Search', [icon('search', 15, '#FFFFFF')])); tray.appendChild(mk('Tray/Wi-Fi', [icon('wifi', 15, '#FFFFFF')])); tray.appendChild(mk('Tray/Volume', [icon('volume', 15, '#FFFFFF')]));
    tray.appendChild(mk('Tray/Battery', [icon('battery', 17, '#FFFFFF'), await T('87%', 'Caption', '#FFFFFF')])); tray.appendChild(mk('Tray/Quick Settings', [icon('sliders', 15, '#FFFFFF')]));
    tray.appendChild(mk('Tray/Notifications', [icon('bell', 15, '#FFFFFF')])); tray.appendChild(mk('Tray/Clock', [await T('Mon 30 Nov   9:41', 'Caption Medium', '#FFFFFF', { name: 'Clock' })]));
    f.appendChild(tray);
    const c = toComp(f, 'Menu Bar'); const ak = c.addComponentProperty('App Name', 'TEXT', 'Finder'); c.findOne((n) => n.name === 'App Name').componentPropertyReferences = { characters: ak }; place(c, 40, Y);
  }
  Y += 80;
  refreshComponents();
  if (!SETS['Dock Item']) {
    const dv = [];
    for (const st of ['Default', 'Active', 'Hover']) {
      const f = AL('V', { gap: 4, p: [st === 'Hover' ? 0 : 6, 2, 4, 2], align: 'CENTER' });
      if (st === 'Hover') { const tip = AL('H', { p: [4, 10], r: 8, fill: '#1B1E26', fo: 0.95, name: 'Tooltip' }); tip.appendChild(await T('Files', 'Small', '#FFFFFF', { name: 'Tooltip Label' })); f.appendChild(tip); }
      const ai = appIcon('Files', st === 'Hover' ? 64 : 52); ai.name = 'App Icon'; f.appendChild(ai);
      const dot = CIRC(5, '#FFFFFF', { fo: st === 'Active' ? 0.95 : 0, name: 'Running Indicator' }); f.appendChild(dot);
      const c = toComp(f, `State=${st}`); sec.appendChild(c); dv.push(c);
    }
    const di = figma.combineAsVariants(dv, sec); di.name = 'Dock Item'; setBox(di); di.counterAxisAlignItems = 'MAX'; place(di, 40, Y);
  }
  refreshComponents();
  if (!COMPS['Dock']) {
    const f = buildDockFrame(['Files', 'Browser', 'Settings', 'Notes', 'Calendar', 'Music', 'Photos', 'Terminal', 'AI', 'App Store'], []);
    const c = toComp(f, 'Dock'); c.description = 'Floating translucent dock with launcher + pinned apps.'; place(c, 520, Y);
  }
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
    for (const it of [['Open', 'arrow-right', '↵'], ['Get Info', 'info', '⌘I'], ['Rename', 'edit', ''], ['Pin to Dock', 'pin', ''], null, ['Move to Trash', 'trash', '⌘⌫']]) {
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
  if (!SETS['Browser Tab']) {
    const btv = [];
    for (const act of [true, false]) { const f = AL('H', { gap: 8, p: [0, 10], w: 200, h: 34, r: 10, align: 'CENTER' }); if (act) f.fills = [S('#FFFFFF', 0.1)]; const t = await T('FigmaOS — Home', 'Caption Medium', act ? 'dark/text/primary' : 'dark/text/secondary', { name: 'Title' }); add(f, icon('globe', 14, act ? '#93C5FD' : '#A3A9B8'), t, icon('x', 12, '#6B7283')); fillW(t); const c = toComp(f, `Active=${act}`); sec.appendChild(c); btv.push(c); }
    const bt = figma.combineAsVariants(btv, sec); bt.name = 'Browser Tab'; const btk = bt.addComponentProperty('Title', 'TEXT', 'FigmaOS — Home'); for (const c of bt.children) c.findOne((n) => n.type === 'TEXT').componentPropertyReferences = { characters: btk }; setBox(bt, 'VERTICAL', '#14161C'); place(bt, 1040, Y);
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
    const c = toComp(f, 'Widget'); c.description = 'Glass widget container (2×2 phone / desktop widget). Fill with content.'; place(c, 40, Y);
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

// Dock frame (not a component) so each dock item stays individually clickable in prototypes.
function buildDockFrame(appsD, active) {
  const f = AL('H', { gap: 6, p: [8, 12, 6, 12], r: 26, align: 'MAX', fill: '#FFFFFF', fo: 0.12, stroke: '#FFFFFF', so: 0.18, name: 'Dock' }); f.effects = [BB(40), SH(20, 50, 0.35)];
  const launcher = AL('V', { gap: 4, p: [6, 2, 4, 2], align: 'CENTER', name: 'Dock/Launcher' });
  const lt = AL('H', { w: 52, h: 52, r: 14, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', fo: 0.14, stroke: '#FFFFFF', so: 0.2, name: 'Launcher Tile' }); lt.appendChild(icon('grid', 26, '#FFFFFF'));
  launcher.appendChild(lt); launcher.appendChild(CIRC(5, '#FFFFFF', { fo: 0, name: 'Running Indicator' })); f.appendChild(launcher);
  const div = RECT(1, 44, '#FFFFFF', { fo: 0.2, name: 'Divider' }); f.appendChild(div); div.layoutAlign = 'CENTER';
  for (const a of appsD) {
    const i = inst('Dock Item', { State: active.includes(a) ? 'Active' : 'Default' }); i.name = 'Dock/' + a;
    const ai = i.findOne((n) => n.type === 'INSTANCE' && n.name.startsWith('App Icon')); if (ai) ai.setProperties({ App: a });
    f.appendChild(i);
  }
  return f;
}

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
