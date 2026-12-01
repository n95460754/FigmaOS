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
  const restart = AL('H', { w: 40, h: 40, r: 999, align: 'CENTER', justify: 'CENTER', stroke: '#FFFFFF', so: 0.25, name: 'Restart' }); restart.appendChild(icon('refresh', 18, '#FFFFFF')); at(f, restart, 22, 58); link(restart, 'Start', { tr: TR.dissolve });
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
  link(start, 'Boot', { tr: TR.dissolve });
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
  const next = i < BOOT.length - 1 ? 'Boot — ' + (i + 2) : 'Welcome';
  link(f, next, { trigger: { type: 'AFTER_TIMEOUT', timeout: k.t }, tr: i < BOOT.length - 1 ? { type: 'SMART_ANIMATE', easing: { type: 'EASE_IN_AND_OUT' }, duration: k.t } : TR.dissolve });
  if (i === BOOT.length - 1) link(f, 'Welcome', { tr: TR.dissolve });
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
