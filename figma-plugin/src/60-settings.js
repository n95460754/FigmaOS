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
