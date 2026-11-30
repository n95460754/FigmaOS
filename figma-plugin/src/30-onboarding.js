// ============================================================================
// 01 Welcome & Onboarding · 02 Device Selection
// ============================================================================
const STEPS = ['Welcome', 'Device', 'Appearance', 'Accent', 'Wallpaper', 'Profile', 'Finish'];
const ACCENTS = [['Blue', '#3B82F6'], ['Purple', '#8B5CF6'], ['Cyan', '#06B6D4'], ['Pink', '#EC4899'], ['Green', '#22C55E'], ['Orange', '#F97316']];

function progressDots(step) {
  const p = AL('H', { gap: 8, name: 'Progress', align: 'CENTER' });
  for (let i = 0; i < STEPS.length; i++) p.appendChild(RECT(i === step ? 28 : 8, 8, i <= step ? 'accent/primary' : '#FFFFFF', { fo: i <= step ? 1 : 0.22, r: 4, name: 'Step ' + (i + 1) + ' · ' + STEPS[i] }));
  return p;
}

// Shell for one setup step. dev = 'Laptop' | 'Phone'
async function setupShell(name, dev, step, title, subtitle, o = {}) {
  const L = dev === 'Laptop'; const W = L ? 1440 : 390, Hh = L ? 900 : 844;
  const f = F(name, W, Hh, { fill: '#000000' }); reg(f);
  at(f, wallpaper(dev, o.wall || 'Aurora'), 0, 0);
  at(f, RECT(W, Hh, '#05060A', { fo: L ? 0.35 : 0.45, name: 'Dim' }), 0, 0);
  const card = AL('V', { gap: L ? 28 : 22, p: L ? [44, 56] : [70, 22, 30, 22], w: L ? 920 : 390, r: L ? 32 : 0, align: 'CENTER', name: 'Setup Card' });
  if (L) { card.fills = [S('#14161C', 0.72)]; card.strokes = [S('#FFFFFF', 0.12)]; card.strokeWeight = 1; card.effects = [BB(60), SH(40, 120, 0.5)]; }
  if (L) card.appendChild(progressDots(step));
  const head = AL('V', { gap: 10, align: 'CENTER', name: 'Heading' });
  if (o.logo) { const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(L ? 2.4 : 2); head.appendChild(lg); }
  head.appendChild(await T(title, 'Display', '#FFFFFF', { size: o.titleSize || (L ? 44 : 30), align: 'CENTER', w: L ? 760 : 340, name: 'Title' }));
  if (subtitle) head.appendChild(await T(subtitle, 'Body', 'dark/text/secondary', { size: L ? 17 : 15, align: 'CENTER', w: L ? 640 : 330, name: 'Subtitle', lh: L ? 26 : 22 }));
  card.appendChild(head);
  const content = AL(o.contentDir || 'V', { gap: o.gap || 18, align: 'CENTER', name: 'Step Content', justify: 'CENTER' });
  card.appendChild(content);
  if (!L) { SP(card); }
  const actions = AL('H', { gap: 12, align: 'CENTER', name: 'Actions', justify: 'SPACE_BETWEEN' });
  card.appendChild(actions); fillW(actions);
  if (!L) { card.resize(390, Hh); card.layoutSizingVertical = 'FIXED'; card.insertChild(0, progressDots(step)); }
  at(f, card, L ? 260 : 0, 0);
  const finish = async (back, next, nextLabel = 'Continue', nextState = 'Default', extra = {}) => {
    if (back) { const b = button('Back', 'Secondary'); actions.appendChild(b); link(b, back, { tr: TR.pushR }); } else SP(actions);
    const n = button(nextLabel, 'Primary', nextState); actions.appendChild(n); if (!L) fillW(n);
    if (!L && back) { actions.children[0].layoutSizingHorizontal = 'FIXED'; }
    if (next && nextState !== 'Disabled') link(n, next, Object.assign({ tr: TR.pushL }, extra));
    if (L) card.y = Math.round((Hh - card.height) / 2);
    return n;
  };
  return { f, card, content, actions, finish, L };
}

function miniLaptop(style = 'Aurora', w = 260) {
  const s = w / 260; const g = F('Laptop Illustration', 260 * s, 172 * s, { clip: false });
  const bez = F('Screen', 220 * s, 140 * s, { r: 10 * s, fill: '#0B0C10', stroke: '#FFFFFF', so: 0.25 }); bez.x = 20 * s; bez.y = 0;
  const wp = wallpaper('Laptop', style); wp.rescale((212 * s) / 1440); bez.appendChild(wp); wp.x = 4 * s; wp.y = 4 * s;
  const scr = F('Glass', 212 * s, 132 * s, { r: 7 * s }); scr.fills = [LG(['#FFFFFF', '#FFFFFF'], 'd', [0.12, 0])]; bez.appendChild(scr); scr.x = 4 * s; scr.y = 4 * s;
  const dockM = RECT(80 * s, 8 * s, '#FFFFFF', { fo: 0.35, r: 4 * s, name: 'Mini Dock' }); bez.appendChild(dockM); dockM.x = 70 * s; dockM.y = 118 * s;
  const base = svg(`<svg width="${260 * s}" height="${16 * s}" viewBox="0 0 260 16" xmlns="http://www.w3.org/2000/svg"><path d="M14 0 H246 L260 12 Q260 16 254 16 H6 Q0 16 0 12 Z" fill="#9CA3AF"/><path d="M110 0 H150 Q150 5 144 5 H116 Q110 5 110 0Z" fill="#6B7280"/></svg>`, 'Base');
  add(g, bez, base); base.x = 0; base.y = 140 * s;
  return g;
}
function miniPhone(style = 'Aurora', h = 180) {
  const s = h / 180; const g = F('Phone Illustration', 90 * s, 180 * s, { r: 18 * s, fill: '#0B0C10', stroke: '#FFFFFF', so: 0.3, sw: 2 });
  const wp = wallpaper('Phone', style); wp.rescale((82 * s) / 390); g.appendChild(wp); wp.x = 4 * s; wp.y = 4 * s;
  const mask = F('Screen Corners', 82 * s, 172 * s, { r: 14 * s }); mask.strokes = [S('#0B0C10')]; mask.strokeWeight = 4 * s; mask.strokeAlign = 'OUTSIDE'; g.appendChild(mask); mask.x = 4 * s; mask.y = 4 * s;
  const isl = RECT(26 * s, 7 * s, '#000000', { r: 4 * s, name: 'Island' }); g.appendChild(isl); isl.x = 32 * s; isl.y = 9 * s;
  for (let i = 0; i < 8; i++) { const a = RECT(13 * s, 13 * s, PAL[i % PAL.length][0], { r: 4 * s, name: 'Mini App' }); g.appendChild(a); a.x = (12 + (i % 4) * 17) * s; a.y = (40 + Math.floor(i / 4) * 20) * s; }
  return g;
}

async function deviceCard(kind, selected) {
  const c = AL('V', { gap: 16, p: [28, 28, 26, 28], w: 360, r: 28, fill: '#FFFFFF', fo: selected ? 0.1 : 0.05, stroke: selected ? 'accent/primary' : '#FFFFFF', so: selected ? 1 : 0.12, sw: selected ? 2 : 1, align: 'CENTER', name: 'Device Card/' + kind });
  if (selected) c.effects = [SH(0, 40, 0.45, '#3B82F6')];
  const ill = AL('H', { w: 300, h: 200, align: 'CENTER', justify: 'CENTER', name: 'Illustration', r: 20, fill: LG(['#FFFFFF', '#FFFFFF'], 'v', [0.06, 0.01]) });
  ill.appendChild(kind === 'Laptop' ? miniLaptop('Aurora', 250) : miniPhone('Nebula', 176));
  const t = await T(kind, 'Heading 2', '#FFFFFF', { name: 'Title' });
  const d = await T(kind === 'Laptop' ? 'Experience the full desktop environment.' : 'Experience FigmaOS, optimized for mobile.', 'Body', 'dark/text/secondary', { w: 290, align: 'CENTER', name: 'Description' });
  const meta = AL('H', { gap: 8, name: 'Meta' });
  for (const m of kind === 'Laptop' ? ['Windows', 'Dock', 'Multitasking'] : ['Gestures', 'Widgets', 'Control Center']) meta.appendChild(await chip(m));
  const radio = AL('H', { gap: 8, align: 'CENTER', name: 'Selection Indicator' });
  const dot = AL('H', { w: 22, h: 22, r: 999, align: 'CENTER', justify: 'CENTER', stroke: selected ? 'accent/primary' : '#FFFFFF', so: selected ? 1 : 0.3, sw: 2, fill: selected ? 'accent/primary' : undefined, name: 'Radio' });
  if (!selected) dot.fills = []; if (selected) dot.appendChild(icon('check', 14, '#FFFFFF'));
  radio.appendChild(dot); radio.appendChild(await T(selected ? 'Selected' : 'Select', 'Caption Medium', selected ? '#93C5FD' : 'dark/text/secondary'));
  add(c, ill, t, d, meta, radio);
  if (selected) { const b = AL('H', { w: 30, h: 30, r: 999, align: 'CENTER', justify: 'CENTER', fill: 'accent/primary', name: 'Selected Badge' }); b.appendChild(icon('check', 18, '#FFFFFF')); at(c, b, 360 - 46, 16); }
  return c;
}

async function buildDeviceSelection(state) { // state: null | 'Laptop' | 'Phone'
  const name = state ? 'Device Selection — ' + state : 'Device Selection';
  const s = await setupShell(name, 'Laptop', 1, 'Which device are you using?', 'FigmaOS adapts its interface, navigation and apps to the device you choose. You can change this later in Settings → Device Experience.', { gap: 28, contentDir: 'H' });
  const cl = await deviceCard('Laptop', state === 'Laptop'); const cp = await deviceCard('Phone', state === 'Phone');
  add(s.content, cl, cp);
  link(cl, 'Device Selection — Laptop', { setVar: ['device', 'laptop'], tr: TR.spring });
  link(cp, 'Device Selection — Phone', { setVar: ['device', 'phone'], tr: TR.spring });
  const next = state === 'Laptop' ? 'Setup/Laptop — Appearance' : state === 'Phone' ? 'Setup/Phone — Appearance' : null;
  await s.finish('Welcome', next, 'Continue', state ? 'Default' : 'Disabled');
  return s.f;
}

async function buildWelcome() {
  const s = await setupShell('Welcome', 'Laptop', 0, 'Welcome to FigmaOS', 'Your device. Your experience.', { logo: true, titleSize: 56 });
  s.content.appendChild(await T('One ecosystem. Two experiences. Infinite possibilities.', 'Caption Medium', '#93C5FD', { align: 'CENTER' }));
  const feats = AL('H', { gap: 14, name: 'Highlights' });
  for (const [ic, t, d] of [['laptop', 'Laptop & Phone', 'Two native layouts'], ['sparkles', 'FigmaOS AI', 'Built into every app'], ['shield', 'Private by design', 'On-device security'], ['palette', 'Yours to shape', 'Themes, accents, walls']]) {
    const c = AL('V', { gap: 8, p: 18, w: 190, r: 18, fill: '#FFFFFF', fo: 0.05, stroke: '#FFFFFF', so: 0.08, name: 'Highlight/' + t });
    const ib = AL('H', { w: 36, h: 36, r: 10, align: 'CENTER', justify: 'CENTER', fill: 'accent/primary', fo: 0.2 }); ib.appendChild(icon(ic, 18, '#93C5FD'));
    add(c, ib, await T(t, 'Body Strong', '#FFFFFF'), await T(d, 'Caption', 'dark/text/secondary')); feats.appendChild(c);
  }
  s.content.appendChild(feats);
  const lang = AL('H', { gap: 6, align: 'CENTER', name: 'Language' }); add(lang, icon('globe', 14, '#A3A9B8'), await T('English (US)', 'Caption', 'dark/text/secondary'), icon('chevron-down', 14, '#A3A9B8'));
  s.actions.appendChild(lang); SP(s.actions);
  const n = button('Get Started', 'Primary'); s.actions.appendChild(n); link(n, 'Device Selection', { tr: TR.pushL });
  s.card.y = Math.round((900 - s.card.height) / 2);
  // boot loader decoration
  const boot = AL('H', { gap: 8, align: 'CENTER', name: 'Boot Status' }); add(boot, CIRC(8, '#22C55E', { name: 'Online' }), await T('FigmaOS 1.0 “Aurora” · Ready', 'Caption', '#FFFFFF', { op: 0.6 }));
  at(s.f, boot, 40, 900 - 44);
  return s.f;
}

async function themePreview(kind, w, h) {
  const p = F('Preview/' + kind, w, h, { r: 14, clip: true });
  const mk = (style, th) => { const fr = F('Half', w, h); const wp = wallpaper('Laptop', style); wp.rescale(w / 1440 * 1.0); fr.appendChild(wp);
    const win_ = F('Mini Window', w * 0.62, h * 0.55, { r: 6, fill: th === 'dark' ? '#1B1E26' : '#FFFFFF', fo: 0.95 }); win_.x = w * 0.19; win_.y = h * 0.2; fr.appendChild(win_);
    const bar = RECT(w * 0.62, 10, th === 'dark' ? '#242833' : '#EEF0F4', { name: 'Bar' }); win_.appendChild(bar);
    for (let i = 0; i < 3; i++) { const l = RECT(w * (0.4 - i * 0.08), 5, th === 'dark' ? '#FFFFFF' : '#0E1016', { fo: 0.25, r: 3, name: 'Line' }); win_.appendChild(l); l.x = 10; l.y = 20 + i * 12; }
    return fr; };
  if (kind === 'Auto') { const a = mk('Daylight', 'light'); const b = mk('Aurora', 'dark'); p.appendChild(a); const clipB = F('Dark Half', w / 2, h); clipB.x = w / 2; clipB.appendChild(b); b.x = -w / 2; p.appendChild(clipB); }
  else p.appendChild(mk(kind === 'Light' ? 'Daylight' : 'Aurora', kind === 'Light' ? 'light' : 'dark'));
  return p;
}
async function optionCard(label, sub, previewNode, selected, w) {
  const c = AL('V', { gap: 12, p: 12, w, r: 20, fill: '#FFFFFF', fo: selected ? 0.1 : 0.04, stroke: selected ? 'accent/primary' : '#FFFFFF', so: selected ? 1 : 0.1, sw: selected ? 2 : 1, name: 'Option/' + label });
  c.appendChild(previewNode);
  const row = AL('H', { gap: 8, align: 'CENTER', p: [0, 4, 4, 4] });
  const dot = AL('H', { w: 18, h: 18, r: 999, align: 'CENTER', justify: 'CENTER', stroke: selected ? 'accent/primary' : '#FFFFFF', so: selected ? 1 : 0.3, sw: 2, fill: selected ? 'accent/primary' : undefined }); if (!selected) dot.fills = []; if (selected) dot.appendChild(icon('check', 11, '#FFFFFF'));
  const tx = AL('V', { gap: 0 }); add(tx, await T(label, 'Body Strong', '#FFFFFF'), await T(sub, 'Caption', 'dark/text/secondary'));
  add(row, dot, tx); c.appendChild(row); return c;
}

async function buildSetup(dev) {
  const L = dev === 'Laptop'; const P = (n) => `Setup/${dev} — ${n}`;
  const out = [];
  // Appearance
  { const s = await setupShell(P('Appearance'), dev, 2, 'Choose your appearance', 'Pick a look. Auto follows sunrise and sunset.', { contentDir: L ? 'H' : 'V', gap: L ? 18 : 12 });
    for (const [k, sub] of [['Light', 'Bright & airy'], ['Dark', 'Focused & cinematic'], ['Auto', 'Switches at sunset']]) {
      const pv = await themePreview(k, L ? 236 : 322, L ? 150 : 96); const oc = await optionCard(k, sub, pv, k === 'Dark', L ? 260 : 346); s.content.appendChild(oc);
    }
    await s.finish(L ? 'Device Selection — Laptop' : 'Device Selection — Phone', P('Accent')); out.push(s.f); }
  // Accent
  { const s = await setupShell(P('Accent'), dev, 3, 'Pick an accent color', 'Used for buttons, selections, toggles and highlights across every app.', { gap: 26 });
    const row = AL('H', { gap: L ? 22 : 10, name: 'Swatches', wrap: !L, w: L ? undefined : 340, justify: 'CENTER' });
    for (const [n, c] of ACCENTS) {
      const sw = AL('V', { gap: 8, align: 'CENTER', name: 'Swatch/' + n, w: L ? 80 : 100 });
      const ring = AL('H', { w: 64, h: 64, r: 999, align: 'CENTER', justify: 'CENTER', stroke: n === 'Blue' ? '#FFFFFF' : '#FFFFFF', so: n === 'Blue' ? 0.9 : 0, sw: 3 });
      const dot = AL('H', { w: 52, h: 52, r: 999, fill: LG([c, c], 'd'), align: 'CENTER', justify: 'CENTER', name: 'Color' }); dot.effects = [SH(6, 18, 0.45, c)]; if (n === 'Blue') dot.appendChild(icon('check', 22, '#FFFFFF'));
      ring.appendChild(dot); add(sw, ring, await T(n, 'Caption Medium', n === 'Blue' ? '#FFFFFF' : 'dark/text/secondary')); row.appendChild(sw);
    }
    s.content.appendChild(row);
    const prev = AL('H', { gap: 16, p: [16, 20], r: 18, fill: '#FFFFFF', fo: 0.05, stroke: '#FFFFFF', so: 0.08, align: 'CENTER', name: 'Live Preview' });
    add(prev, await T('Preview', 'Caption Medium', 'dark/text/secondary'), button('Primary'), toggle(true), slider(L ? 200 : 90, 0.65));
    s.content.appendChild(prev);
    await s.finish(P('Appearance'), P('Wallpaper')); out.push(s.f); }
  // Wallpaper
  { const s = await setupShell(P('Wallpaper'), dev, 4, 'Personalize your wallpaper', 'Dynamic wallpapers shift subtly with the time of day.', { gap: 16 });
    const grid = AL('H', { gap: L ? 16 : 10, wrap: true, w: L ? 3 * 236 + 32 : 346, name: 'Wallpaper Grid' });
    const styles = ['Aurora', 'Nebula', 'Ocean', 'Sunset', 'Alpine', 'Daylight'];
    for (const st of styles) {
      const tw = L ? 236 : 108, thh = L ? 132 : 168;
      const t = F('Wallpaper/' + st, tw, thh, { r: 14, stroke: st === 'Aurora' ? 'accent/primary' : '#FFFFFF', so: st === 'Aurora' ? 1 : 0.12, sw: st === 'Aurora' ? 3 : 1 });
      const wp = wallpaper(dev === 'Laptop' ? 'Laptop' : 'Phone', st); wp.rescale(L ? tw / 1440 : thh / 844); t.appendChild(wp);
      const lab = AL('H', { p: [4, 8], r: 8, fill: '#000000', fo: 0.45, name: 'Label' }); lab.appendChild(await T(st + (['Sunset', 'Alpine'].includes(st) ? ' · Nature' : st === 'Daylight' ? ' · Light' : ' · Abstract'), 'Small', '#FFFFFF')); t.appendChild(lab); lab.x = 8; lab.y = thh - 30;
      if (st === 'Aurora') { const ck = AL('H', { w: 24, h: 24, r: 999, fill: 'accent/primary', align: 'CENTER', justify: 'CENTER', name: 'Check' }); ck.appendChild(icon('check', 14, '#FFFFFF')); t.appendChild(ck); ck.x = tw - 32; ck.y = 8; }
      grid.appendChild(t);
    }
    s.content.appendChild(grid);
    const custom = AL('H', { gap: 8, p: [10, 16], r: 12, stroke: '#FFFFFF', so: 0.3, align: 'CENTER', name: 'Custom Wallpaper' }); custom.dashPattern = [6, 4]; add(custom, icon('plus', 16, '#FFFFFF'), await T('Choose your own photo…', 'Caption Medium', '#FFFFFF'));
    s.content.appendChild(custom);
    await s.finish(P('Accent'), P('Profile')); out.push(s.f); }
  // Profile
  { const s = await setupShell(P('Profile'), dev, 5, 'Create your profile', 'Your profile syncs settings, files and messages across Laptop and Phone.', { gap: 16 });
    const av = F('Avatar Picker', 104, 104, { clip: false }); const a = avatar('AM', 96); av.appendChild(a); a.x = 4; a.y = 4;
    const ed = AL('H', { w: 32, h: 32, r: 999, align: 'CENTER', justify: 'CENTER', fill: 'accent/primary', stroke: '#14161C', sw: 3, name: 'Edit Photo' }); ed.appendChild(icon('camera', 15, '#FFFFFF')); av.appendChild(ed); ed.x = 72; ed.y = 72;
    s.content.appendChild(av);
    const n1 = inst('Input Field', { State: 'Focused' }, { Label: 'Full name', Value: 'Alex Morgan' }); const n2 = inst('Input Field', { State: 'Default' }, { Label: 'FigmaOS ID', Value: 'alex.morgan@figmaos.id' });
    for (const n of [n1, n2]) { s.content.appendChild(n); if (!L) { n.resize(346, n.height); } }
    const syn = AL('H', { gap: 12, p: [12, 14], w: L ? 320 : 346, r: 14, fill: '#FFFFFF', fo: 0.05, align: 'CENTER', name: 'Sync Option' }); const st = await T('Sync across my devices', 'Body', '#FFFFFF'); add(syn, icon('refresh', 18, '#93C5FD'), st, toggle(true)); fillW(st);
    s.content.appendChild(syn);
    await s.finish(P('Wallpaper'), P('Finish')); out.push(s.f); }
  // Finish
  { const s = await setupShell(P('Finish'), dev, 6, 'You’re all set, Alex', `FigmaOS is ready on your ${dev.toLowerCase()}. Everything you personalized is saved to your profile.`, { gap: 20 });
    const ok = AL('H', { w: 112, h: 112, r: 999, align: 'CENTER', justify: 'CENTER', fill: LG(['#3B82F6', '#8B5CF6']), name: 'Success' }); ok.effects = [SH(0, 60, 0.6, '#3B82F6')]; ok.appendChild(icon('check', 56, '#FFFFFF'));
    s.content.insertChild(0, ok);
    const sum = AL('H', { gap: 8, wrap: !L, w: L ? undefined : 340, justify: 'CENTER', name: 'Summary' });
    for (const [i, t] of [[dev === 'Laptop' ? 'laptop' : 'smartphone', dev], ['moon', 'Dark'], ['droplet', 'Blue accent'], ['image', 'Aurora'], ['user', 'Alex Morgan']]) sum.appendChild(await chip(t, { icon: i }));
    s.content.appendChild(sum);
    await s.finish(P('Profile'), L ? 'Desktop' : 'Phone/Lock', 'Start using FigmaOS', 'Default', { tr: TR.dissolve }); out.push(s.f); }
  return out;
}
