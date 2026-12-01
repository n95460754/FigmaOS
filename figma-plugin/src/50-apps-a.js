// ============================================================================
// 07 Phone Applications (part A): Files, Browser, Terminal, Calculator,
// Calendar, Notes, Music, Photos
// ============================================================================

async function appFiles() {
  const { f, content, top } = await phoneApp('Phone/Files', 'Files', { actionIcon: 'more' });
  content.appendChild(await segmented(['Recents', 'Browse', 'Shared'], 'Browse'));
  content.appendChild(searchField('Search files'));
  content.appendChild(await sectionHead('Recent', 'See all'));
  const rec = AL('H', { gap: 12, name: 'Recent Files' });
  for (const [n, ext, meta, s] of [['Motion spec', 'fig', 'Today', 2], ['Pitch deck', 'pdf', 'Yesterday', 4], ['Hero shot', 'png', 'Mon', 6]]) {
    const c = AL('V', { gap: 6, w: 108, name: 'File/' + n }); const th = art(108, 84, s, { r: 14 });
    const badge = AL('H', { p: [2, 6], r: 6, fill: fileGlyph(ext)[0], name: 'Ext' }); badge.appendChild(await T(ext.toUpperCase(), 'Small', '#FFFFFF', { size: 9 })); th.appendChild(badge); badge.x = 8; badge.y = 8;
    add(c, th, await T(n, 'Caption Medium', 'dark/text/primary'), await T(meta, 'Small', 'dark/text/tertiary')); rec.appendChild(c);
  }
  content.appendChild(rec);
  content.appendChild(await sectionHead('Locations'));
  fillW(addTo(content, await listGroup([
    { lead: tile('#3B82F6', 'storage'), title: 'FigmaCloud', sub: '128 GB · 41% used', chev: true },
    { lead: tile('#6B7280', 'smartphone'), title: 'On My Phone', sub: '256 GB · 61% used', chev: true },
    { lead: tile('#22C55E', 'download'), title: 'Downloads', sub: '24 items', trail: '3 new', chev: true },
  ])));
  content.appendChild(await sectionHead('Folders'));
  fillW(addTo(content, await listGroup([
    { lead: tile('#3B82F6', 'folder'), title: 'Documents', sub: '38 items', chev: true },
    { lead: tile('#8B5CF6', 'folder'), title: 'Projects', sub: '12 items', chev: true },
    { lead: tile('#F59E0B', 'folder'), title: 'School · PPMG', sub: '57 items', chev: true },
  ])));
  const st = AL('V', { gap: 8, p: 16, r: 18, fill: 'dark/surface/1', name: 'Storage' }); const sr = AL('H'); sr.appendChild(await T('Storage', 'Body Strong', 'dark/text/primary')); SP(sr); sr.appendChild(await T('156 of 256 GB', 'Caption', 'dark/text/secondary'));
  st.appendChild(sr); fillW(sr); const bar = AL('H', { gap: 2, w: 318, h: 8, r: 4, clip: true, name: 'Storage Bar' });
  for (const [c, w] of [['#3B82F6', 90], ['#8B5CF6', 60], ['#F97316', 40], ['#22C55E', 4]]) bar.appendChild(RECT(w, 8, c)); st.appendChild(bar); content.appendChild(st); fillW(st);
  capHeight(content, top); await phoneDone(f); return f;
}

async function appBrowser() {
  const f = await phone('Phone/Browser');
  const page = AL('V', { gap: 18, p: [70, 20, 20, 20], w: 390, align: 'CENTER', name: 'Start Page' });
  const lg = COMPS['FigmaOS Logo'].createInstance(); lg.rescale(1.6); page.appendChild(lg);
  page.appendChild(await T('Good morning, Alex', 'Heading 2', 'dark/text/primary'));
  page.appendChild(searchField('Search or enter address'));
  const fav = AL('H', { gap: 14, wrap: true, wrapGap: 16, w: 350, name: 'Favorites' });
  for (const [n, c] of [['Figma', '#8B5CF6'], ['GitHub', '#24292F'], ['Wiki', '#6B7280'], ['YouTube', '#EF4444'], ['Steam', '#1E3A8A'], ['Maps', '#22C55E'], ['News', '#F97316'], ['PPMG', '#0EA5E9']]) {
    const it = AL('V', { gap: 6, w: 76, align: 'CENTER', name: 'Favorite/' + n }); const c_ = AL('H', { w: 56, h: 56, r: 16, align: 'CENTER', justify: 'CENTER', fill: c }); c_.appendChild(await T(n[0], 'Heading 3', '#FFFFFF'));
    add(it, c_, await T(n, 'Small', 'dark/text/secondary')); fav.appendChild(it);
  }
  page.appendChild(fav);
  const rl = await sectionHead('Reading List', 'Show all'); page.appendChild(rl); fillW(rl);
  for (const [t, s, sd] of [['How spring animations feel natural', 'design.blog · 6 min', 1], ['Top 10 strategy games of 2026', 'gamesradar · 9 min', 4]]) {
    const r = AL('H', { gap: 12, p: 10, r: 16, fill: 'dark/surface/1', align: 'CENTER', name: 'Article' }); const tx = AL('V', { gap: 2 }); add(tx, await T(t, 'Caption Medium', 'dark/text/primary', { w: 230 }), await T(s, 'Small', 'dark/text/tertiary'));
    add(r, art(64, 64, sd, { r: 10 }), tx); page.appendChild(r); fillW(r);
  }
  at(f, page, 0, 0);
  const bar = AL('V', { gap: 10, p: [10, 16, 34, 16], w: 390, fill: '#14161C', fo: 0.92, name: 'Browser Toolbar' }); bar.effects = [BB(30)];
  const addr = AL('H', { gap: 8, p: [10, 14], r: 14, align: 'CENTER', fill: '#FFFFFF', fo: 0.1, name: 'Address Bar' }); const at_ = await T('figmaos.app/start', 'Body Medium', 'dark/text/primary', { align: 'CENTER' });
  add(addr, icon('lock', 13, '#A3A9B8')); addr.appendChild(at_); fillW(at_); addr.appendChild(icon('refresh', 15, '#A3A9B8')); bar.appendChild(addr); fillW(addr);
  const tools = AL('H', { justify: 'SPACE_BETWEEN', name: 'Tools' });
  for (const ic of ['chevron-left', 'chevron-right', 'send', 'bookmark', 'stack']) tools.appendChild(icon(ic, 22, ic === 'chevron-right' ? '#4B5263' : '#60A5FA'));
  bar.appendChild(tools); fillW(tools); at(f, bar, 0, 844 - 140);
  link(tools.children[0], 'Phone/Home'); link(tools.children[3], 'Phone/Browser — Library', { tr: TR.up }); link(tools.children[4], 'Phone/Browser — Tabs', { tr: TR.spring });
  await phoneDone(f); return f;
}
async function appBrowserTabs() {
  const f = await phone('Phone/Browser — Tabs');
  const grid = AL('H', { gap: 14, wrap: true, wrapGap: 14, w: 350, name: 'Tab Grid' });
  for (const [t, s] of [['FigmaOS — Start', 0], ['Spring animations', 1], ['Strategy games 2026', 4], ['PPMG Vratsa', 3]]) {
    const c = AL('V', { gap: 0, w: 168, r: 18, fill: 'dark/surface/1', clip: true, name: 'Tab/' + t }); const h = AL('H', { gap: 6, p: [8, 10], align: 'CENTER' }); const tt = await T(t, 'Small', 'dark/text/primary'); add(h, icon('globe', 12, '#93C5FD'), tt); fillW(tt); h.appendChild(icon('x', 12, '#6B7283'));
    add(c, h, art(168, 200, s, { r: 0 })); fillW(h); grid.appendChild(c); link(c, 'Phone/Browser', { tr: TR.spring });
  }
  at(f, grid, 20, 70);
  const bar = AL('H', { p: [14, 20, 36, 20], w: 390, align: 'CENTER', fill: '#14161C', fo: 0.92, name: 'Tabs Toolbar' }); add(bar, icon('plus', 24, '#60A5FA')); SP(bar); bar.appendChild(await T('4 Tabs', 'Body Strong', 'dark/text/primary')); SP(bar); const done = await T('Done', 'Body Strong', 'accent/primary'); bar.appendChild(done); link(done, 'Phone/Browser', { tr: TR.spring });
  at(f, bar, 0, 844 - 84); await phoneDone(f); return f;
}

async function appTerminal() {
  const f = await phone('Phone/Terminal', { bg: '#07080B' });
  const hd = AL('H', { gap: 8, p: [6, 16], w: 390, align: 'CENTER', name: 'Terminal Tabs' });
  const back = icon('chevron-left', 22, '#60A5FA'); hd.appendChild(back); link(back, 'Phone/Home');
  for (const [t, a] of [['zsh', true], ['build', false], ['ssh pi', false]]) { const c = AL('H', { gap: 6, p: [6, 12], r: 999, align: 'CENTER', fill: '#FFFFFF', fo: a ? 0.12 : 0.04, name: 'Tab/' + t }); add(c, CIRC(6, a ? '#22C55E' : '#6B7283'), await T(t, 'Caption Medium', a ? '#FFFFFF' : '#8D93A1', { font: ['JetBrains Mono', 'Regular'] })); hd.appendChild(c); }
  SP(hd); hd.appendChild(icon('plus', 20, '#8D93A1')); at(f, hd, 0, 54);
  const out = AL('V', { gap: 3, p: [12, 16], w: 390, name: 'Output' });
  const M = async (txt, col = '#D1D5DB', b) => out.appendChild(await T(txt, 'Mono', col, { size: 12.5, lh: 19, font: b ? ['JetBrains Mono', 'Bold'] : undefined }));
  await M('alex@figmaos ~ % fosfetch', '#4ADE80');
  const nf = AL('H', { gap: 14, p: [6, 0] });
  const logo = AL('V', { gap: 0 }); for (const l of ['   ◆◆◆   ', ' ◆◆   ◆◆ ', '◆◆  ◉  ◆◆', ' ◆◆   ◆◆ ', '   ◆◆◆   ']) logo.appendChild(await T(l, 'Mono', '#A78BFA', { size: 12, lh: 17 }));
  const info = AL('V', { gap: 0 });
  for (const [k, v] of [['os', 'FigmaOS 1.0 Aurora'], ['kernel', 'figma-6.18'], ['uptime', '3h 12m'], ['shell', 'zsh 5.9'], ['theme', 'Dark · Blue'], ['memory', '5.1 / 12 GB']]) { const r = AL('H', { gap: 6 }); add(r, await T(k, 'Mono', '#60A5FA', { size: 12, lh: 17, font: ['JetBrains Mono', 'Bold'] }), await T(v, 'Mono', '#E5E7EB', { size: 12, lh: 17 })); info.appendChild(r); }
  add(nf, logo, info); out.appendChild(nf);
  await M('alex@figmaos ~ % ls projects', '#4ADE80');
  await M('figmaos-prototype/   math-olympiad/   strategy-bot/', '#93C5FD');
  await M('alex@figmaos ~ % cd figmaos-prototype && git status', '#4ADE80');
  await M('On branch main');
  await M('Changes to be committed:');
  await M('    modified:   src/phone/home.ts', '#4ADE80');
  await M('    new file:   src/apps/terminal.ts', '#4ADE80');
  await M('alex@figmaos figmaos-prototype % npm run build', '#4ADE80');
  await M('✓ 128 modules transformed in 1.42s', '#A3E635');
  await M('✓ build complete → dist/', '#A3E635');
  const prompt = AL('H', { gap: 0, align: 'CENTER' }); add(prompt, await T('alex@figmaos figmaos-prototype % ', 'Mono', '#4ADE80', { size: 12.5 }), RECT(8, 16, '#E5E7EB', { name: 'Cursor' })); out.appendChild(prompt);
  at(f, out, 0, 100);
  const acc = AL('H', { gap: 6, p: [8, 10, 36, 10], w: 390, fill: '#14161C', name: 'Key Accessory' });
  for (const k of ['esc', 'tab', 'ctrl', 'alt', '↑', '↓', '←', '→', '|', '~']) { const b = AL('H', { p: [6, 8], r: 7, fill: '#FFFFFF', fo: 0.1, align: 'CENTER', justify: 'CENTER' }); b.appendChild(await T(k, 'Mono', '#E5E7EB', { size: 12 })); acc.appendChild(b); }
  at(f, acc, 0, 844 - 72);
  await phoneDone(f); return f;
}

async function calcKey(label, kind = 'num', w = 76, h = 76) {
  const fill = kind === 'op' ? 'accent/primary' : kind === 'fn' ? '#A3A9B8' : kind === 'sci' ? '#FFFFFF' : '#FFFFFF';
  const fo = kind === 'op' ? 1 : kind === 'fn' ? 0.35 : kind === 'sci' ? 0.06 : 0.12;
  const k = AL('H', { w, h, r: 999, align: 'CENTER', justify: 'CENTER', fill, fo, name: 'Key/' + label });
  k.appendChild(await T(label, kind === 'sci' ? 'Caption Medium' : 'Heading 2', '#FFFFFF', { size: kind === 'sci' ? 15 : 30 })); return k;
}
async function appCalculator(sci = false) {
  const f = await phone(sci ? 'Phone/Calculator — Scientific' : 'Phone/Calculator', { bg: '#000000' });
  const top = AL('H', { gap: 10, p: [6, 20], w: 390, align: 'CENTER', name: 'Calc Header' });
  const back = icon('chevron-left', 22, '#60A5FA'); top.appendChild(back); link(back, 'Phone/Home');
  SP(top); const modeSeg = await segmented(['Standard', 'Scientific'], sci ? 'Scientific' : 'Standard', { links: { Standard: 'Phone/Calculator', Scientific: 'Phone/Calculator — Scientific' } }); top.appendChild(modeSeg); SP(top);
  top.appendChild(icon('clock', 20, '#A3A9B8')); at(f, top, 0, 54);
  const hist = AL('V', { gap: 4, w: 350, align: 'MAX', name: 'History' });
  for (const h of ['12 × 8 = 96', '√144 = 12']) hist.appendChild(await T(h, 'Caption', 'dark/text/tertiary'));
  hist.appendChild(await T(sci ? 'sin(30°) + 2²' : '1,250 + 34.5', 'Heading 3', 'dark/text/secondary'));
  hist.appendChild(await T(sci ? '4.5' : '1,284.5', 'Display', '#FFFFFF', { size: sci ? 64 : 80, ls: -3, lh: sci ? 70 : 88, font: ['Geist', 'Light'] }));
  at(f, hist, 20, sci ? 140 : 190);
  const pad = AL('V', { gap: sci ? 10 : 14, w: 350, name: 'Keypad' });
  if (sci) {
    for (const row of [['(', ')', 'mc', 'm+', 'm-'], ['2nd', 'x²', 'x³', 'xʸ', 'eˣ'], ['1/x', '√x', '∛x', 'ln', 'log'], ['x!', 'sin', 'cos', 'tan', 'π'], ['Rad', 'sinh', 'cosh', 'tanh', 'e']]) {
      const r = AL('H', { gap: 10, name: 'Sci Row' }); for (const k of row) r.appendChild(await calcKey(k, 'sci', 62, 42)); pad.appendChild(r);
    }
  }
  const s = sci ? 62 : 76;
  for (const row of [[['AC', 'fn'], ['±', 'fn'], ['%', 'fn'], ['÷', 'op']], [['7'], ['8'], ['9'], ['×', 'op']], [['4'], ['5'], ['6'], ['−', 'op']], [['1'], ['2'], ['3'], ['+', 'op']], [['0', 'wide'], [','], ['=', 'op']]]) {
    const r = AL('H', { gap: sci ? 10 : 14, name: 'Row' });
    for (const [k, kind] of row) r.appendChild(await calcKey(k, kind === 'wide' ? 'num' : kind, kind === 'wide' ? s * 2 + (sci ? 10 : 14) : s, s));
    if (sci) { const extra = await calcKey(row[0][0] === 'AC' ? '⌫' : row[0][0] === '7' ? 'EE' : row[0][0] === '4' ? 'Rand' : row[0][0] === '1' ? '%' : '·', 'fn', s, s); if (row.length === 4) r.appendChild(extra); else r.insertChild(2, extra); }
    pad.appendChild(r);
  }
  at(f, pad, 20, sci ? 300 : 404);
  await phoneDone(f); return f;
}

async function appCalendar() {
  const { f, content, top, hd } = await phoneApp('Phone/Calendar', 'December 2026', { gap: 14 });
  link(hd.findOne((n) => n.name === 'Action'), 'Phone/Calendar — New Event', { tr: TR.up });
  content.appendChild(await segmented(['Day', 'Week', 'Month', 'Year'], 'Month', { links: { Day: 'Phone/Calendar — Day', Week: 'Phone/Calendar — Week' } }));
  const grid = AL('V', { gap: 6, w: 350, name: 'Month Grid' });
  const wk = AL('H', { name: 'Weekdays' }); for (const d of ['M', 'T', 'W', 'T', 'F', 'S', 'S']) { const c = AL('H', { w: 50, justify: 'CENTER' }); c.appendChild(await T(d, 'Small', 'dark/text/tertiary')); wk.appendChild(c); } grid.appendChild(wk);
  const ev = { 1: '#3B82F6', 3: '#8B5CF6', 8: '#22C55E', 12: '#F97316', 16: '#3B82F6', 18: '#EC4899', 24: '#EF4444', 31: '#F59E0B' };
  let day = 1; for (let w = 0; w < 5; w++) {
    const r = AL('H', { name: 'Week ' + (w + 1) });
    for (let i = 0; i < 7; i++) {
      const c = AL('V', { w: 50, h: 46, gap: 3, align: 'CENTER', p: [4, 0], name: 'Day' });
      const dnum = w * 7 + i - 0; const d = dnum + 1 - 1; const val = d >= 0 && d < 31 ? d + 1 : null;
      if (val) {
        const isToday = val === 1; const n = AL('H', { w: 32, h: 32, r: 999, align: 'CENTER', justify: 'CENTER', fill: isToday ? 'accent/primary' : undefined });
        if (!isToday) n.fills = []; n.appendChild(await T(String(val), isToday ? 'Body Strong' : 'Body', i > 4 ? 'dark/text/secondary' : 'dark/text/primary')); c.appendChild(n);
        if (ev[val]) c.appendChild(CIRC(5, ev[val], { name: 'Event Dot' }));
        if (val === 1) link(c, 'Phone/Calendar — Day', { tr: TR.smart });
      }
      r.appendChild(c); day++;
    }
    grid.appendChild(r);
  }
  content.appendChild(grid);
  content.appendChild(await sectionHead('Today · Tue 1 Dec'));
  const evs = AL('V', { gap: 8, w: 350, name: 'Agenda' });
  for (const [t, tm, c, loc] of [['Standup', '10:00 – 10:15', '#3B82F6', 'Room Nova'], ['Math olympiad prep', '13:30 – 15:00', '#22C55E', 'PPMG · Room 204'], ['Design review', '15:00 – 16:00', '#8B5CF6', 'FigmaOS HQ'], ['Reminder: update Steam library', '19:00', '#F97316', 'Reminder']]) {
    const r = AL('H', { gap: 12, p: [10, 12], r: 14, fill: c, fo: 0.14, align: 'CENTER', name: 'Event/' + t }); const b = RECT(4, 36, c, { r: 2 }); const tx = AL('V', { gap: 1 });
    add(tx, await T(t, 'Body Strong', 'dark/text/primary'), await T(tm + ' · ' + loc, 'Caption', 'dark/text/secondary')); add(r, b, tx); evs.appendChild(r); fillW(r);
  }
  content.appendChild(evs);
  capHeight(content, top); await phoneDone(f); return f;
}
async function appCalendarDay() {
  const { f, content, top } = await phoneApp('Phone/Calendar — Day', 'Tuesday, 1 Dec', { inline: true, back: 'BACK', gap: 0 });
  const strip = AL('H', { justify: 'SPACE_BETWEEN', w: 350, p: [0, 0, 12, 0], name: 'Week Strip' });
  for (const [d, n] of [['M', 30], ['T', 1], ['W', 2], ['T', 3], ['F', 4], ['S', 5], ['S', 6]]) { const c = AL('V', { gap: 4, w: 44, align: 'CENTER', p: [6, 0], r: 12, fill: n === 1 ? 'accent/primary' : undefined }); if (n !== 1) c.fills = []; add(c, await T(d, 'Small', '#FFFFFF', { op: 0.7 }), await T(String(n), 'Body Strong', '#FFFFFF')); strip.appendChild(c); }
  content.appendChild(strip);
  const tl = F('Timeline', 350, 560); const hourH = 60;
  for (let h = 8; h <= 17; h++) { const y = (h - 8) * hourH; const t = await T(`${h}:00`, 'Small', 'dark/text/tertiary'); tl.appendChild(t); t.x = 0; t.y = y; const l = DIV(300, '#FFFFFF', 0.07); tl.appendChild(l); l.x = 48; l.y = y + 7; }
  for (const [t, s, e, c] of [['Standup · Room Nova', 10, 10.25, '#3B82F6'], ['Math olympiad prep', 13.5, 15, '#22C55E'], ['Design review', 15, 16, '#8B5CF6'], ['Lunch with Noah', 12, 13, '#F97316']]) {
    const b = AL('V', { gap: 2, p: [6, 10], w: 296, h: Math.max(26, (e - s) * hourH - 4), r: 10, fill: c, fo: 0.22, name: 'Event/' + t }); b.strokes = [S(c)]; b.strokeLeftWeight = 3; b.strokeRightWeight = 0; b.strokeTopWeight = 0; b.strokeBottomWeight = 0;
    b.appendChild(await T(t, 'Caption Medium', '#FFFFFF')); tl.appendChild(b); b.x = 52; b.y = (s - 8) * hourH + 8;
  }
  const now = RECT(302, 2, '#EF4444', { name: 'Now Line' }); tl.appendChild(now); now.x = 48; now.y = 1.7 * hourH + 7; const nd = CIRC(8, '#EF4444'); tl.appendChild(nd); nd.x = 44; nd.y = 1.7 * hourH + 4;
  content.appendChild(tl);
  capHeight(content, top); await phoneDone(f); return f;
}
async function appCalendarNew() {
  const f = await phone('Phone/Calendar — New Event', { bg: '#05060A' });
  const sheet = AL('V', { gap: 14, p: [14, 20, 40, 20], w: 390, h: 780, r: 28, fill: 'dark/bg/elevated', name: 'Sheet' });
  const grab = RECT(40, 5, '#FFFFFF', { fo: 0.3, r: 3, name: 'Grabber' }); sheet.appendChild(grab); grab.layoutAlign = 'CENTER';
  const hr = AL('H', { align: 'CENTER', name: 'Sheet Header' }); const cancel = await T('Cancel', 'Body', 'accent/primary'); hr.appendChild(cancel); SP(hr); hr.appendChild(await T('New Event', 'Body Strong', 'dark/text/primary')); SP(hr); const addB = await T('Add', 'Body Strong', 'accent/primary'); hr.appendChild(addB); sheet.appendChild(hr); fillW(hr);
  link(cancel, 'BACK'); link(addB, 'Phone/Calendar', { tr: TR.smart });
  for (const [l, v] of [['Title', 'Robotics club'], ['Location', 'PPMG · Lab 3']]) { const i = inst('Input Field', { State: l === 'Title' ? 'Focused' : 'Default' }, { Label: l, Value: v }); sheet.appendChild(i); fillW(i); }
  const g = await listGroup([
    { title: 'All-day', trail: toggle(false) },
    { title: 'Starts', trail: 'Thu 3 Dec · 16:00' },
    { title: 'Ends', trail: 'Thu 3 Dec · 17:30' },
    { title: 'Repeat', trail: 'Every week', chev: true },
    { title: 'Alert', trail: '15 min before', chev: true },
    { title: 'Calendar', trail: CIRC(12, '#22C55E', { name: 'School' }), chev: true },
  ]); sheet.appendChild(g); fillW(g);
  const notes = AL('V', { gap: 6, p: 14, r: 18, fill: 'dark/surface/1', name: 'Notes Field' }); add(notes, await T('Notes', 'Caption Medium', 'dark/text/secondary'), await T('Bring the Arduino kit and the line-follower code.', 'Body', 'dark/text/primary', { w: 310 })); sheet.appendChild(notes); fillW(notes);
  at(f, sheet, 0, 64); await phoneDone(f, { pulls: false }); return f;
}

async function appNotes() {
  const { f, content, top, hd } = await phoneApp('Phone/Notes', 'Notes', { actionIcon: 'edit' });
  link(hd.findOne((n) => n.name === 'Action'), 'Phone/Notes — Editor', { tr: TR.pushL });
  content.appendChild(searchField('Search notes'));
  const cats = AL('H', { gap: 8, name: 'Categories' }); for (const [c, a] of [['All', true], ['School', false], ['Ideas', false], ['Games', false]]) cats.appendChild(await chip(c, { active: a })); content.appendChild(cats);
  content.appendChild(await sectionHead('Pinned'));
  const pins = AL('H', { gap: 12, name: 'Pinned Notes' });
  for (const [t, b, c] of [['FigmaOS motion', 'Springs, not linear. Windows scale 0.94 → 1…', '#F59E0B'], ['Olympiad list', 'Geometry: inscribed angles, power of a point…', '#22C55E']]) {
    const card = AL('V', { gap: 6, p: 14, w: 169, h: 130, r: 18, fill: c, fo: 0.16, stroke: c, so: 0.4, name: 'Pinned/' + t }); add(card, icon('pin', 14, c), await T(t, 'Body Strong', 'dark/text/primary'), await T(b, 'Caption', 'dark/text/secondary', { w: 140 })); pins.appendChild(card); link(card, 'Phone/Notes — Editor', { tr: TR.pushL });
  }
  content.appendChild(pins);
  content.appendChild(await sectionHead('Recent'));
  const g = await listGroup([
    { title: 'Strategy guide: early game', sub: 'Yesterday · Scout first, expand at 3 workers…', bold: true, to: 'Phone/Notes — Editor' },
    { title: 'Anime watchlist', sub: 'Mon · Frieren S2, Dandadan, Solo Leveling…', bold: true, to: 'Phone/Notes — Editor' },
    { title: 'Python: prime sieve', sub: '28 Nov · for i in range(2, int(n**0.5)+1)…', bold: true, to: 'Phone/Notes — Editor' },
    { title: 'Gift ideas', sub: '25 Nov · Mechanical keyboard, Lego Technic…', bold: true, to: 'Phone/Notes — Editor' },
  ]); content.appendChild(g); fillW(g);
  content.appendChild(await T('24 notes', 'Caption', 'dark/text/tertiary', { align: 'CENTER', w: 350 }));
  capHeight(content, top); await phoneDone(f); return f;
}
async function appNotesEditor() {
  const { f, content, top } = await phoneApp('Phone/Notes — Editor', 'FigmaOS motion', { inline: true, back: 'BACK', actionIcon: 'more', gap: 12 });
  content.appendChild(await T('Edited today at 9:12 · School / Ideas', 'Caption', 'dark/text/tertiary'));
  content.appendChild(await T('FigmaOS Motion Principles', 'Heading 1', 'dark/text/primary', { size: 28, w: 350, lh: 34 }));
  content.appendChild(await T('Motion should explain where things come from and where they go. Every transition in FigmaOS uses a spring, so it can be interrupted at any moment.', 'Body', 'dark/text/secondary', { w: 350 }));
  content.appendChild(await T('Checklist', 'Heading 3', 'dark/text/primary'));
  for (const [t, d] of [['App open: icon → card zoom, 480 ms spring', true], ['Control Center: slide + blur 50', true], ['Toggle knob: 220 ms ease-out', false], ['Haptic tick on long-press', false]]) {
    const r = AL('H', { gap: 10, align: 'CENTER', name: 'Check/' + t });
    const box = AL('H', { w: 22, h: 22, r: 999, align: 'CENTER', justify: 'CENTER', stroke: d ? 'accent/primary' : '#FFFFFF', so: d ? 1 : 0.35, sw: 2, fill: d ? 'accent/primary' : undefined }); if (!d) box.fills = []; if (d) box.appendChild(icon('check', 13, '#FFFFFF'));
    const tx = await T(t, 'Body', d ? 'dark/text/tertiary' : 'dark/text/primary', { w: 310 }); if (d) tx.textDecoration = 'STRIKETHROUGH'; add(r, box, tx); content.appendChild(r);
  }
  content.appendChild(await T('Timing tokens', 'Heading 3', 'dark/text/primary'));
  for (const b of ['fast — 120 ms (hover, press)', 'base — 220 ms (toggles, chips)', 'slow — 360 ms (sheets, modals)', 'spring — 480 ms (app launch)']) { const r = AL('H', { gap: 10 }); add(r, await T('•', 'Body', 'accent/primary'), await T(b, 'Body', 'dark/text/primary')); content.appendChild(r); }
  const tb = AL('H', { gap: 0, p: [10, 16, 34, 16], w: 390, justify: 'SPACE_BETWEEN', fill: '#14161C', fo: 0.95, name: 'Format Toolbar' }); tb.effects = [BB(30)];
  for (const ic of ['bold', 'italic', 'underline', 'list', 'check', 'image', 'paperclip', 'sparkles']) tb.appendChild(icon(ic, 20, ic === 'sparkles' ? '#A78BFA' : '#E5E7EB'));
  at(f, tb, 0, 844 - 70);
  capHeight(content, top, 80); await phoneDone(f); return f;
}

async function appMusic() {
  const { f, content, top } = await phoneApp('Phone/Music', 'Listen Now', { actionIcon: 'user', gap: 14 });
  const hero = F('Featured', 350, 190, { r: 22 }); const a = art(350, 190, 5, { r: 0, landscape: true }); hero.appendChild(a);
  const ov = AL('V', { gap: 2, p: 16, name: 'Overlay' }); add(ov, await T('NEW ALBUM', 'Small', '#FFFFFF', { op: 0.8 }), await T('Starfall Arcade', 'Heading 2', '#FFFFFF'), await T('Pixel Hearts · Synthwave', 'Caption', '#FFFFFF', { op: 0.8 })); hero.appendChild(ov); ov.x = 0; ov.y = 92;
  content.appendChild(hero); link(hero, 'Phone/Music — Now Playing', { tr: TR.spring });
  content.appendChild(await sectionHead('Recently Played', 'See all'));
  const row = AL('H', { gap: 12, name: 'Albums' });
  for (const [t, s, sd] of [['Neon Drift', 'Luma Waves', 0], ['Boss Fight OST', 'Kenji Arata', 7], ['Lo-fi Study', 'Various', 3]]) { const c = AL('V', { gap: 4, w: 108, name: 'Album/' + t }); add(c, art(108, 108, sd, { r: 14 }), await T(t, 'Caption Medium', 'dark/text/primary'), await T(s, 'Small', 'dark/text/tertiary')); row.appendChild(c); link(c, 'Phone/Music — Now Playing', { tr: TR.spring }); }
  content.appendChild(row);
  content.appendChild(await sectionHead('Your Playlists'));
  const g = await listGroup([
    { lead: art(44, 44, 1, { r: 8 }), title: 'Focus Mode', sub: '42 songs · 2 h 51 min', chev: true },
    { lead: art(44, 44, 9, { r: 8 }), title: 'Gaming Hype', sub: '68 songs · 4 h 10 min', chev: true },
  ]); content.appendChild(g); fillW(g);
  const mini = AL('H', { gap: 10, p: [8, 12], w: 370, r: 18, align: 'CENTER', fill: '#242833', fo: 0.95, name: 'Mini Player' }); mini.effects = [BB(30), SH(8, 20, 0.35)];
  const mt = AL('V', { gap: 0 }); add(mt, await T('Neon Drift', 'Caption Medium', '#FFFFFF'), await T('Luma Waves', 'Small', '#FFFFFF', { op: 0.6 }));
  add(mini, art(40, 40, 0, { r: 8 }), mt); fillW(mt); add(mini, icon('pause', 22, '#FFFFFF'), icon('skip-forward', 20, '#FFFFFF'));
  at(f, mini, 10, 844 - 160); link(mini, 'Phone/Music — Now Playing', { tr: TR.spring });
  await tabBar(f, [['Listen Now', 'play'], ['Browse', 'grid'], ['Radio', 'signal'], ['Library', 'layers']], 'Listen Now');
  capHeight(content, top, 170); await phoneDone(f, { home: true }); return f;
}
async function appNowPlaying() {
  const f = await phone('Phone/Music — Now Playing', { bg: '#1E1033' });
  const bgArt = art(390, 844, 0, { r: 0 }); bgArt.effects = [LB(80)]; bgArt.opacity = 0.6; at(f, bgArt, 0, 0);
  const col = AL('V', { gap: 18, p: [70, 30, 0, 30], w: 390, align: 'CENTER', name: 'Now Playing' });
  const grab = RECT(40, 5, '#FFFFFF', { fo: 0.4, r: 3, name: 'Grabber' }); col.appendChild(grab); link(grab, 'BACK');
  const cover = art(310, 310, 0, { r: 24 }); cover.effects = [SH(24, 60, 0.5)]; col.appendChild(cover);
  const meta = AL('H', { align: 'CENTER', w: 330 }); const mt = AL('V', { gap: 2 }); add(mt, await T('Neon Drift', 'Heading 2', '#FFFFFF'), await T('Luma Waves — Starfall Arcade', 'Body', '#FFFFFF', { op: 0.7 })); meta.appendChild(mt); SP(meta); meta.appendChild(icon('heart', 22, '#F472B6')); col.appendChild(meta);
  const pr = AL('V', { gap: 6, w: 330, name: 'Progress' }); pr.appendChild(progress(330, 0.42, '#FFFFFF', 5)); const tr = AL('H'); tr.appendChild(await T('1:38', 'Small', '#FFFFFF', { op: 0.6 })); SP(tr); tr.appendChild(await T('-2:14', 'Small', '#FFFFFF', { op: 0.6 })); pr.appendChild(tr); fillW(tr); col.appendChild(pr);
  const ctl = AL('H', { gap: 0, w: 330, align: 'CENTER', justify: 'SPACE_BETWEEN', name: 'Playback Controls' });
  ctl.appendChild(icon('shuffle', 20, '#FFFFFF')); ctl.appendChild(icon('skip-back', 30, '#FFFFFF'));
  const play = AL('H', { w: 74, h: 74, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', name: 'Play/Pause' }); play.appendChild(icon('pause', 30, '#1E1033')); ctl.appendChild(play);
  ctl.appendChild(icon('skip-forward', 30, '#FFFFFF')); ctl.appendChild(icon('repeat', 20, '#FFFFFF')); col.appendChild(ctl);
  const vol = AL('H', { gap: 10, align: 'CENTER', w: 330, name: 'Volume' }); vol.appendChild(icon('volume', 16, '#FFFFFF')); const sl = slider(280, 0.55); vol.appendChild(sl); col.appendChild(vol);
  const q = AL('V', { gap: 8, w: 330, name: 'Queue' }); q.appendChild(await T('Up Next', 'Body Strong', '#FFFFFF'));
  for (const [t, a, s] of [['Pixel Hearts', 'Starfall Arcade', 3], ['Midnight Respawn', 'Kenji Arata', 7]]) { const r = AL('H', { gap: 10, align: 'CENTER' }); const tx = AL('V', { gap: 0 }); add(tx, await T(t, 'Caption Medium', '#FFFFFF'), await T(a, 'Small', '#FFFFFF', { op: 0.6 })); add(r, art(36, 36, s, { r: 7 }), tx); q.appendChild(r); }
  col.appendChild(q);
  at(f, col, 0, 0); await phoneDone(f); return f;
}

async function appPhotos() {
  const { f, content, top } = await phoneApp('Phone/Photos', 'Library', { actionIcon: 'search', gap: 12 });
  content.appendChild(await segmented(['Years', 'Months', 'Days', 'All'], 'All'));
  content.appendChild(await T('Alpine Weekend · 28 Nov', 'Body Strong', 'dark/text/primary'));
  const grid = AL('H', { gap: 3, wrap: true, wrapGap: 3, w: 350, name: 'Photo Grid' });
  for (let i = 0; i < 15; i++) { const p = art(114.6, 114.6, i, { r: 0, landscape: i % 2 === 0 }); p.name = 'Photo ' + (i + 1); grid.appendChild(p); if (i === 0 || i === 4) link(p, 'Phone/Photos — Preview', { tr: TR.spring }); }
  content.appendChild(grid);
  content.appendChild(await sectionHead('Albums', 'See all'));
  const al = AL('H', { gap: 12, name: 'Albums' });
  for (const [t, n, s] of [['Favorites', '214', 2], ['Screenshots', '1,032', 6], ['Collections', '18', 8]]) { const c = AL('V', { gap: 3, w: 108 }); add(c, art(108, 108, s, { r: 14 }), await T(t, 'Caption Medium', 'dark/text/primary'), await T(n, 'Small', 'dark/text/tertiary')); al.appendChild(c); }
  content.appendChild(al);
  await tabBar(f, [['Library', 'image'], ['For You', 'heart'], ['Albums', 'layers'], ['Search', 'search']], 'Library');
  capHeight(content, top, 90); await phoneDone(f); return f;
}
async function appPhotoPreview() {
  const f = await phone('Phone/Photos — Preview', { bg: '#000000' });
  const p = art(390, 520, 0, { r: 0, landscape: true }); at(f, p, 0, 150);
  const topb = AL('H', { p: [6, 16], w: 390, align: 'CENTER', name: 'Preview Header' }); const b = icon('chevron-left', 24, '#60A5FA'); topb.appendChild(b); link(b, 'BACK');
  SP(topb); const tt = AL('V', { gap: 0, align: 'CENTER' }); add(tt, await T('28 November', 'Body Strong', '#FFFFFF'), await T('Bansko · 16:42', 'Small', '#FFFFFF', { op: 0.6 })); topb.appendChild(tt); SP(topb); topb.appendChild(await T('Edit', 'Body', 'accent/primary')); at(f, topb, 0, 54);
  const strip = AL('H', { gap: 2, name: 'Filmstrip' }); for (let i = 0; i < 12; i++) strip.appendChild(art(30, 40, i, { r: 3 })); at(f, strip, 15, 700);
  const tools = AL('H', { p: [12, 30, 36, 30], w: 390, justify: 'SPACE_BETWEEN', name: 'Photo Tools' }); for (const ic of ['send', 'heart', 'info', 'sliders', 'trash']) tools.appendChild(icon(ic, 22, ic === 'heart' ? '#F472B6' : '#60A5FA')); at(f, tools, 0, 844 - 76);
  await phoneDone(f); return f;
}

async function appBrowserLibrary() {
  const f = await phone('Phone/Browser — Library', { bg: '#05060A' });
  const sheet = AL('V', { gap: 14, p: [14, 20, 40, 20], w: 390, h: 780, r: 28, fill: 'dark/bg/elevated', name: 'Sheet' });
  const grab = RECT(40, 5, '#FFFFFF', { fo: 0.3, r: 3, name: 'Grabber' }); sheet.appendChild(grab); grab.layoutAlign = 'CENTER';
  const hr = AL('H', { align: 'CENTER', name: 'Sheet Header' }); hr.appendChild(await T('Library', 'Heading 3', 'dark/text/primary')); SP(hr); const done_ = await T('Done', 'Body Strong', 'accent/primary'); hr.appendChild(done_); sheet.appendChild(hr); fillW(hr); link(done_, 'BACK');
  sheet.appendChild(await segmented(['Bookmarks', 'History', 'Downloads'], 'History'));
  const hist = await listGroup([
    { lead: tile('#8B5CF6', 'globe', 30), title: 'FigmaOS — Start', sub: 'figmaos.app · 9:40', to: 'Phone/Browser' },
    { lead: tile('#EF4444', 'video', 30), title: 'Spring animations explained', sub: 'video.site · 9:12' },
    { lead: tile('#1E3A8A', 'gamepad', 30), title: 'Top strategy games of 2026', sub: 'gamesradar · Yesterday' },
    { lead: tile('#0EA5E9', 'book', 30), title: 'PPMG Vratsa — schedule', sub: 'pmgvr.bg · Mon' },
  ]); sheet.appendChild(hist); fillW(hist);
  sheet.appendChild(await sectionHead('Downloads'));
  const dl = AL('V', { gap: 0, r: 18, fill: 'dark/surface/1', name: 'Downloads' });
  for (const [n, s, p] of [['olympiad-2025.pdf', '2.4 MB · done', 1], ['pixel-tactics-mod.zip', '38 of 112 MB', 0.34]]) {
    const r = AL('H', { gap: 12, p: [11, 14], align: 'CENTER' }); const tx = AL('V', { gap: 4 }); add(tx, await T(n, 'Body', 'dark/text/primary'), await T(s, 'Caption', 'dark/text/secondary')); if (p < 1) tx.appendChild(progress(220, p));
    add(r, tile(p < 1 ? '#6B7280' : '#EF4444', p < 1 ? 'download' : 'file', 30), tx); fillW(tx); dl.appendChild(r); fillW(r);
  }
  sheet.appendChild(dl); fillW(dl);
  sheet.appendChild(await sectionHead('Browser settings'));
  const st = await listGroup([{ title: 'Search engine', trail: 'FigmaSearch', chev: true }, { title: 'Block pop-ups', trail: toggle(true) }, { title: 'Clear history and data', titleCol: '#F87171' }]);
  sheet.appendChild(st); fillW(st);
  at(f, sheet, 0, 64); await phoneDone(f, { pulls: false }); return f;
}

async function appCalendarWeek() {
  const { f, content, top } = await phoneApp('Phone/Calendar — Week', 'Week 49', { inline: true, back: 'Phone/Calendar', gap: 10 });
  content.appendChild(await segmented(['Day', 'Week', 'Month', 'Year'], 'Week', { links: { Day: 'Phone/Calendar — Day', Month: 'Phone/Calendar' } }));
  const g = F('Week Grid', 350, 600); const colW = 44, left = 42, hourH = 52;
  const days = [['M', 30], ['T', 1], ['W', 2], ['T', 3], ['F', 4], ['S', 5], ['S', 6]];
  for (let i = 0; i < 7; i++) {
    const [d, n] = days[i]; const h = AL('V', { gap: 2, w: colW, align: 'CENTER', p: [4, 0], r: 10, fill: n === 1 ? 'accent/primary' : undefined, name: 'Day ' + n }); if (n !== 1) h.fills = [];
    add(h, await T(d, 'Small', '#FFFFFF', { op: 0.7 }), await T(String(n), 'Caption Medium', '#FFFFFF')); g.appendChild(h); h.x = left + i * colW; h.y = 0;
  }
  for (let hr = 8; hr <= 17; hr++) { const y = 56 + (hr - 8) * hourH; const t = await T(String(hr), 'Small', 'dark/text/tertiary'); g.appendChild(t); t.x = 8; t.y = y - 6; const l = DIV(colW * 7, '#FFFFFF', 0.07); g.appendChild(l); l.x = left; l.y = y; }
  const ev = [[1, 10, 10.5, '#3B82F6', 'Stand'], [1, 13.5, 15, '#22C55E', 'Olymp'], [1, 15, 16, '#8B5CF6', 'Review'], [0, 9, 11, '#F97316', 'Math'], [2, 14, 16, '#EC4899', 'Art'], [3, 16, 17.5, '#22C55E', 'Robot'], [4, 8.5, 10, '#06B6D4', 'Swim'], [5, 11, 13, '#F59E0B', 'Game'], [6, 10, 12, '#EF4444', 'Family']];
  for (const [d, s, e, c, t] of ev) { const b = AL('V', { p: [4, 4], w: colW - 4, h: (e - s) * hourH - 3, r: 7, fill: c, fo: 0.3, name: 'Event/' + t }); b.appendChild(await T(t, 'Small', '#FFFFFF', { size: 9.5 })); g.appendChild(b); b.x = left + d * colW + 2; b.y = 56 + (s - 8) * hourH + 1; }
  content.appendChild(g);
  capHeight(content, top); await phoneDone(f); return f;
}
