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
    ['Flow 1 — First boot', ['Start', 'Boot', 'Welcome', 'Appearance', 'Accent', 'Wallpaper', 'Profile', 'Finish', 'Lock Screen']],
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
