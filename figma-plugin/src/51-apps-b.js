// ============================================================================
// 07 Phone Applications (part B): App Store, AI, Clock, Weather, Contacts,
// Messages, Camera
// ============================================================================

async function appStore() {
  const { f, content, top } = await phoneApp('Phone/App Store', 'Today', { actionIcon: 'user', gap: 14 });
  content.appendChild(await T('TUESDAY 1 DECEMBER', 'Small', 'dark/text/tertiary'));
  const hero = F('App of the Day', 350, 330, { r: 24 }); hero.appendChild(art(350, 330, 5, { r: 0, landscape: true })); hero.effects = [SH(12, 30, 0.35)];
  const ov = AL('V', { gap: 4, p: 20, w: 350, name: 'Overlay' }); add(ov, await T('APP OF THE DAY', 'Small', '#FFFFFF', { op: 0.85 }), await T('Lumen Studio', 'Heading 1', '#FFFFFF', { size: 30 }), await T('Paint with light. Pro brushes, layers and live AR.', 'Caption', '#FFFFFF', { op: 0.85, w: 300 }));
  hero.appendChild(ov); ov.y = 0; const bot = AL('H', { gap: 10, p: [12, 16], w: 350, align: 'CENTER', fill: '#000000', fo: 0.35, name: 'App Bar' }); bot.effects = [BB(20)];
  const bt = AL('V', { gap: 0 }); add(bt, await T('Lumen Studio', 'Caption Medium', '#FFFFFF'), await T('Graphics & Design', 'Small', '#FFFFFF', { op: 0.7 })); add(bot, art(40, 40, 2, { r: 10 }), bt); fillW(bt); bot.appendChild(await getBtn()); hero.appendChild(bot); bot.y = 330 - bot.height;
  content.appendChild(hero); link(hero, 'Phone/App Store — Details', { tr: TR.spring });
  content.appendChild(await sectionHead('Top Free Apps', 'See all'));
  const rows = [];
  for (const [n, c, s] of [['Orbit Notes', 'Productivity', 1], ['Pixel Tactics', 'Games · Strategy', 7], ['Mathly', 'Education', 3], ['Pulse', 'Health & Fitness', 4]]) rows.push({ lead: art(52, 52, s, { r: 12 }), title: n, sub: c, trail: await getBtn(), to: 'Phone/App Store — Details' });
  const g = await listGroup(rows); content.appendChild(g); fillW(g);
  const cats = AL('H', { gap: 8, wrap: true, w: 350, name: 'Categories' }); for (const c of ['Games', 'Education', 'Productivity', 'Graphics', 'Music', 'Developer Tools']) cats.appendChild(await chip(c)); content.appendChild(cats);
  const tb = await tabBar(f, [['Today', 'star'], ['Games', 'gamepad'], ['Apps', 'layers'], ['Updates', 'download']], 'Today');
  const bd = COMPS['Badge'].createInstance(); bd.name = 'Updates Badge'; at(f, bd, 316, tb.y + 4);
  capHeight(content, top, 90); await phoneDone(f); return f;
}
async function appStoreDetails() {
  const { f, content, top } = await phoneApp('Phone/App Store — Details', '', { inline: true, back: 'BACK', actionIcon: 'send', gap: 16 });
  const hr = AL('H', { gap: 16, align: 'CENTER', name: 'App Header' }); const tx = AL('V', { gap: 4 });
  add(tx, await T('Pixel Tactics', 'Heading 2', 'dark/text/primary'), await T('Turn-based strategy · 4.8 ★', 'Caption', 'dark/text/secondary'), button('Get', 'Primary'));
  add(hr, art(110, 110, 7, { r: 26 }), tx); content.appendChild(hr);
  const stats = AL('H', { justify: 'SPACE_BETWEEN', w: 350, name: 'Stats' });
  for (const [a, b] of [['4.8 ★', '12K ratings'], ['#3', 'Strategy'], ['9+', 'Age'], ['412 MB', 'Size']]) { const c = AL('V', { gap: 2, align: 'CENTER' }); add(c, await T(a, 'Body Strong', 'dark/text/primary'), await T(b, 'Small', 'dark/text/tertiary')); stats.appendChild(c); }
  content.appendChild(stats);
  const shots = AL('H', { gap: 10, name: 'Screenshots' }); for (let i = 0; i < 3; i++) shots.appendChild(art(150, 280, 7 + i, { r: 18, landscape: true })); content.appendChild(shots);
  content.appendChild(await T('Command tiny armies across floating islands. 60 handcrafted missions, ranked online battles and a level editor.', 'Body', 'dark/text/secondary', { w: 350 }));
  const wn = AL('V', { gap: 4, p: 14, r: 16, fill: 'dark/surface/1', name: "What's New" }); add(wn, await T("What's New · v2.4", 'Body Strong', 'dark/text/primary'), await T('New faction: Sky Pirates. Smarter AI on Hard. Bug fixes.', 'Caption', 'dark/text/secondary', { w: 320 })); content.appendChild(wn); fillW(wn);
  capHeight(content, top); await phoneDone(f); return f;
}

async function bubble(text, me, o = {}) {
  const row = AL('H', { w: 350, justify: me ? 'MAX' : 'MIN', name: me ? 'Bubble/Me' : 'Bubble/Them' });
  const b = AL('V', { gap: 6, p: [10, 14], r: 20, fill: me ? 'accent/primary' : 'dark/surface/2', name: 'Bubble' });
  b.appendChild(await T(text, 'Body', '#FFFFFF', { w: Math.min(o.w || 250, 270) }));
  if (o.extra) for (const e of o.extra) b.appendChild(e);
  row.appendChild(b); return row;
}

async function appAI() {
  const f = await phone('Phone/AI');
  const hd = AL('H', { gap: 10, p: [6, 16], w: 390, align: 'CENTER', name: 'AI Header' });
  const back = icon('chevron-left', 22, '#60A5FA'); hd.appendChild(back); link(back, 'Phone/Home');
  const hist = icon('list', 20, '#E5E7EB'); hd.appendChild(hist); link(hist, 'Phone/AI — History', { tr: TR.pushR }); SP(hd);
  const model = AL('H', { gap: 6, p: [6, 12], r: 999, align: 'CENTER', fill: '#FFFFFF', fo: 0.08, stroke: '#FFFFFF', so: 0.12, name: 'Model Selector' });
  add(model, icon('sparkles', 14, '#A78BFA'), await T('FigmaOS AI · Pro', 'Caption Medium', '#FFFFFF'), icon('chevron-down', 14, '#A3A9B8')); hd.appendChild(model); SP(hd); hd.appendChild(icon('edit', 20, '#E5E7EB'));
  at(f, hd, 0, 54);
  const chat = AL('V', { gap: 12, p: [12, 20], w: 390, name: 'Conversation' });
  chat.appendChild(await bubble('Explain why the sum of angles in a triangle is 180°, but like a strategy game 🎮', true));
  const code = AL('V', { gap: 2, p: 12, r: 12, fill: '#07080B', name: 'Code Block' });
  for (const l of ['# quick check in Python', 'A, B = 62, 71', 'C = 180 - A - B', 'print(C)  # → 47']) code.appendChild(await T(l, 'Mono', l.startsWith('#') ? '#6B7283' : '#A3E635', { size: 12 }));
  const ai = AL('H', { gap: 10, w: 350, align: 'MIN', name: 'AI Message' });
  const av = AL('H', { w: 28, h: 28, r: 999, align: 'CENTER', justify: 'CENTER', fill: LG(['#8B5CF6', '#06B6D4']) }); av.appendChild(icon('sparkles', 14, '#FFFFFF'));
  const msg = AL('V', { gap: 8, w: 312 });
  msg.appendChild(await T('Think of a straight line as a 180° “map”. Draw a line through one corner parallel to the opposite side:', 'Body', 'dark/text/primary', { w: 312 }));
  for (const b of ['1. The two new angles copy the base angles (alternate angles).', '2. Together with the top angle they fill the straight line.', '3. So A + B + C = 180° — a perfect territory capture.']) msg.appendChild(await T(b, 'Body', 'dark/text/secondary', { w: 312 }));
  msg.appendChild(code); fillW(code);
  const acts = AL('H', { gap: 14 }); for (const ic of ['stack', 'refresh', 'heart', 'volume']) acts.appendChild(icon(ic, 16, '#6B7283')); msg.appendChild(acts);
  add(ai, av, msg); chat.appendChild(ai);
  const att = AL('H', { gap: 8, p: [8, 10], r: 12, fill: '#FFFFFF', fo: 0.06, stroke: '#FFFFFF', so: 0.1, align: 'CENTER', name: 'Attachment' }); add(att, tile('#EF4444', 'file', 28), await T('geometry_hw.pdf · 312 KB', 'Caption Medium', 'dark/text/primary'));
  chat.appendChild(await bubble('Now check my homework, please', true, { extra: [att] }));
  at(f, chat, 0, 98);
  const sugg = AL('H', { gap: 8, p: [0, 16], name: 'Suggested Prompts' });
  for (const s of ['Make a study plan', 'Explain in Bulgarian', 'Quiz me 🧠']) sugg.appendChild(await chip(s, { icon: 'sparkles' }));
  at(f, sugg, 0, 844 - 152);
  const bar = AL('H', { gap: 10, p: [10, 12, 36, 12], w: 390, align: 'CENTER', fill: '#14161C', fo: 0.95, name: 'Prompt Bar' }); bar.effects = [BB(30)];
  const plus = await bigButton('paperclip', { size: 38, blur: false, name: 'Attach' });
  const inp = AL('H', { gap: 8, p: [10, 14], r: 999, fill: '#FFFFFF', fo: 0.08, stroke: '#FFFFFF', so: 0.1, align: 'CENTER', name: 'Prompt Input' }); const ph = await T('Ask FigmaOS AI…', 'Body', 'dark/text/tertiary'); inp.appendChild(ph); fillW(ph); inp.appendChild(icon('mic', 18, '#A3A9B8'));
  const send = await bigButton('send', { size: 38, fill: 'accent/primary', fo: 1, blur: false, name: 'Send' });
  add(bar, plus, inp); fillW(inp); bar.appendChild(send); at(f, bar, 0, 844 - 96);
  await phoneDone(f); return f;
}
async function appAIHistory() {
  const { f, content, top } = await phoneApp('Phone/AI — History', 'Chats', { back: 'BACK', actionIcon: 'edit' });
  content.appendChild(searchField('Search conversations'));
  for (const [h, items] of [['Today', [['Triangle angles as a strategy game', 'Geometry · 4 messages'], ['Homework check', 'PDF · 2 messages']]], ['Yesterday', [['Python prime sieve explained', 'Code · 9 messages'], ['Best anime openings ranking', '6 messages']]], ['Previous 7 days', [['Build a Minecraft redstone clock', '12 messages'], ['English essay: my hobby', '7 messages']]]]) {
    content.appendChild(await sectionHead(h));
    const g = await listGroup(items.map(([t, s]) => ({ lead: tile('#7C3AED', 'message', 30), title: t, sub: s, to: 'Phone/AI' }))); content.appendChild(g); fillW(g);
  }
  capHeight(content, top); await phoneDone(f); return f;
}

function analogClock(size, h, m, light) {
  const c = size / 2, r = c - 4; let ticks = '';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const x1 = c + Math.sin(a) * (r - 4), y1 = c - Math.cos(a) * (r - 4), x2 = c + Math.sin(a) * (r - (i % 3 ? 9 : 14)), y2 = c - Math.cos(a) * (r - (i % 3 ? 9 : 14)); ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${light ? '#0E1016' : '#FFFFFF'}" stroke-opacity="${i % 3 ? 0.4 : 0.9}" stroke-width="${i % 3 ? 1.5 : 2.5}" stroke-linecap="round"/>`; }
  const ha = ((h % 12) + m / 60) / 12 * Math.PI * 2, ma = m / 60 * Math.PI * 2;
  const hand = (a, len, w, col) => `<line x1="${c}" y1="${c}" x2="${(c + Math.sin(a) * len).toFixed(1)}" y2="${(c - Math.cos(a) * len).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  return svg(`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${c}" cy="${c}" r="${r}" fill="${light ? '#FFFFFF' : '#1B1E26'}"/>${ticks}${hand(ha, r * 0.5, 4, light ? '#0E1016' : '#FFFFFF')}${hand(ma, r * 0.75, 3, light ? '#0E1016' : '#FFFFFF')}${hand(ma + 1.2, r * 0.8, 1.5, '#F97316')}<circle cx="${c}" cy="${c}" r="4" fill="#F97316"/></svg>`, 'Analog Clock');
}
async function appClock() {
  const { f, content, top } = await phoneApp('Phone/Clock', 'World Clock', { gap: 12 });
  content.appendChild(await segmented(['World', 'Alarm', 'Stopwatch', 'Timer'], 'World', { links: { Stopwatch: 'Phone/Clock — Timer', Timer: 'Phone/Clock — Timer' } }));
  const clocks = AL('H', { gap: 14, justify: 'CENTER', w: 350, name: 'Analog Clocks' });
  for (const [city, h, m, l] of [['Sofia', 9, 41, false], ['Tokyo', 16, 41, true], ['New York', 2, 41, false]]) { const c = AL('V', { gap: 6, align: 'CENTER' }); add(c, analogClock(100, h, m, l), await T(city, 'Caption Medium', 'dark/text/primary')); clocks.appendChild(c); }
  content.appendChild(clocks);
  const g = await listGroup([
    { title: 'Sofia', sub: 'Today, +0 h', trail: await T('9:41', 'Heading 2', 'dark/text/primary', { font: ['Geist', 'Light'], size: 32 }) },
    { title: 'Tokyo', sub: 'Today, +7 h', trail: await T('16:41', 'Heading 2', 'dark/text/primary', { font: ['Geist', 'Light'], size: 32 }) },
    { title: 'New York', sub: 'Today, −7 h', trail: await T('2:41', 'Heading 2', 'dark/text/primary', { font: ['Geist', 'Light'], size: 32 }) },
  ]); content.appendChild(g); fillW(g);
  content.appendChild(await sectionHead('Alarms', 'Edit'));
  const al = await listGroup([
    { title: '6:45', sub: 'School days · Mon–Fri', trail: toggle(true), bold: true },
    { title: '9:00', sub: 'Weekend · Sat, Sun', trail: toggle(false), bold: true },
    { title: '21:30', sub: 'Pack the school bag', trail: toggle(true), bold: true },
  ]); content.appendChild(al); fillW(al);
  for (const t of al.findAll((n) => n.type === 'TEXT' && n.parent.name === 'Text' && '0123456789'.indexOf(n.characters.charAt(0)) >= 0)) { t.fontSize = 30; }
  capHeight(content, top); await phoneDone(f); return f;
}
async function appClockTimer() {
  const { f, content, top } = await phoneApp('Phone/Clock — Timer', 'Timer', { gap: 18, back: 'Phone/Clock' });
  content.appendChild(await segmented(['World', 'Alarm', 'Stopwatch', 'Timer'], 'Timer', { links: { World: 'Phone/Clock', Alarm: 'Phone/Clock' } }));
  const size = 260, c = size / 2, r = 116, pct = 0.68; const circ = 2 * Math.PI * r;
  const ring = svg(`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#FFFFFF" stroke-opacity="0.1" stroke-width="12"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#F97316" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(circ * pct).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 ${c} ${c})"/></svg>`, 'Timer Ring');
  const wrap = F('Timer', size, size, { clip: false }); wrap.appendChild(ring);
  const tt = AL('V', { gap: 2, align: 'CENTER', w: size }); add(tt, await T('10:12', 'Display', '#FFFFFF', { size: 58, font: ['Geist', 'Light'] }), await T('🔔 16:05 · Pasta', 'Caption', 'dark/text/secondary')); wrap.appendChild(tt); tt.y = 84;
  const hold = AL('H', { w: 350, justify: 'CENTER' }); hold.appendChild(wrap); content.appendChild(hold);
  const btns = AL('H', { w: 350, justify: 'SPACE_BETWEEN', name: 'Timer Buttons' });
  btns.appendChild(await bigButton('x', { size: 76, fo: 0.14, blur: false, name: 'Cancel' })); btns.appendChild(await bigButton('pause', { size: 76, fill: '#F97316', fo: 0.3, col: '#FDBA74', blur: false, name: 'Pause' })); content.appendChild(btns);
  content.appendChild(await sectionHead('Stopwatch laps'));
  const g = await listGroup([{ title: 'Lap 3', trail: '01:12.48' }, { title: 'Lap 2', trail: '01:09.91', titleCol: '#4ADE80' }, { title: 'Lap 1', trail: '01:15.02', titleCol: '#F87171' }]); content.appendChild(g); fillW(g);
  capHeight(content, top); await phoneDone(f); return f;
}

async function appWeather() {
  const f = await phone('Phone/Weather', { bg: LG(['#1D4ED8', '#38BDF8'], 'v') });
  const sun = CIRC(220, '#FDE68A', { fo: 0.35 }); sun.effects = [LB(60)]; at(f, sun, 220, -40);
  const back = icon('chevron-left', 24, '#FFFFFF'); at(f, back, 14, 58); link(back, 'Phone/Home');
  const col = AL('V', { gap: 14, p: [70, 20, 40, 20], w: 390, align: 'CENTER', name: 'Weather' });
  const hero = AL('V', { gap: 0, align: 'CENTER' }); add(hero, await T('Sofia', 'Heading 1', '#FFFFFF', { size: 34 }), await T('21°', 'Display', '#FFFFFF', { size: 96, lh: 100, font: ['Geist', 'Light'] }), await T('Mostly Sunny', 'Body Strong', '#FFFFFF', { op: 0.9 }), await T('H:24°  L:13°', 'Body', '#FFFFFF', { op: 0.85 }));
  col.appendChild(hero);
  const hourly = glass({ gap: 10, p: 14, r: 22, w: 350, name: 'Hourly Forecast', fill: '#FFFFFF', fo: 0.16 });
  hourly.appendChild(await T('Sunny conditions until 18:00. Wind gusts up to 14 km/h.', 'Caption', '#FFFFFF', { w: 320 })); const dv = DIV(320, '#FFFFFF', 0.25); hourly.appendChild(dv);
  const hr = AL('H', { justify: 'SPACE_BETWEEN', w: 322 });
  for (const [t, ic, d] of [['Now', 'sun', '21°'], ['11', 'sun', '22°'], ['12', 'weather', '23°'], ['13', 'weather', '24°'], ['14', 'cloud', '23°'], ['15', 'rain', '19°']]) { const c = AL('V', { gap: 8, align: 'CENTER' }); add(c, await T(t, 'Caption Medium', '#FFFFFF'), icon(ic, 22, ic === 'sun' ? '#FDE68A' : '#FFFFFF'), await T(d, 'Body Strong', '#FFFFFF')); hr.appendChild(c); }
  hourly.appendChild(hr); col.appendChild(hourly);
  const daily = glass({ gap: 6, p: 14, r: 22, w: 350, name: '10-Day Forecast', fill: '#FFFFFF', fo: 0.16 });
  daily.appendChild(await T('10-DAY FORECAST', 'Small', '#FFFFFF', { op: 0.7 }));
  for (const [d, ic, lo, hi, a, b] of [['Today', 'sun', 13, 24, 0.3, 0.85], ['Wed', 'weather', 12, 22, 0.25, 0.75], ['Thu', 'rain', 9, 16, 0.1, 0.5], ['Fri', 'cloud', 8, 15, 0.05, 0.45]]) {
    const r = AL('H', { gap: 12, align: 'CENTER', w: 322, name: 'Day/' + d }); const dn = await T(d, 'Body Strong', '#FFFFFF'); dn.resize(56, dn.height);
    const bar = F('Range', 140, 5, { r: 3, fill: '#FFFFFF', fo: 0.2 }); const fi = RECT(140 * (b - a), 5, LG(['#FDE68A', '#F97316'], 'h'), { r: 3 }); fi.x = 140 * a; bar.appendChild(fi);
    add(r, dn, icon(ic, 20, '#FFFFFF'), await T(lo + '°', 'Body', '#FFFFFF', { op: 0.7 }), bar, await T(hi + '°', 'Body Strong', '#FFFFFF')); daily.appendChild(r);
  }
  col.appendChild(daily);
  const det = AL('H', { gap: 12, wrap: true, wrapGap: 12, w: 350, name: 'Details' });
  for (const [ic, k, v, s] of [['sun', 'UV INDEX', '4', 'Moderate'], ['wind', 'WIND', '11 km/h', 'NW gusts 14'], ['droplet', 'HUMIDITY', '48%', 'Dew point 9°'], ['weather', 'FEELS LIKE', '20°', 'Similar to actual']]) {
    const c = glass({ gap: 4, p: 14, r: 20, w: 169, fill: '#FFFFFF', fo: 0.16, name: 'Detail/' + k }); const h_ = AL('H', { gap: 6, align: 'CENTER' }); add(h_, icon(ic, 14, '#FFFFFF'), await T(k, 'Small', '#FFFFFF', { op: 0.7 }));
    add(c, h_, await T(v, 'Heading 2', '#FFFFFF'), await T(s, 'Caption', '#FFFFFF', { op: 0.8 })); det.appendChild(c);
  }
  col.appendChild(det);
  at(f, col, 0, 0); capHeight(col, 0, 0); await phoneDone(f); return f;
}

const PEOPLE = [['Maya Chen', 'MC', 0], ['Noah Kim', 'NK', 1], ['Ivan Petrov', 'IP', 3], ['Elena Georgieva', 'EG', 2], ['Sam Rivera', 'SR', 4], ['Lina Hristova', 'LH', 9]];
async function appContacts() {
  const { f, content, top } = await phoneApp('Phone/Contacts', 'Contacts', { gap: 12 });
  content.appendChild(searchField('Search contacts'));
  const me = AL('H', { gap: 12, p: 12, r: 18, fill: 'dark/surface/1', align: 'CENTER', name: 'My Card' }); const mt = AL('V', { gap: 0 }); add(mt, await T('Alex Morgan', 'Body Strong', 'dark/text/primary'), await T('My Card', 'Caption', 'dark/text/secondary')); add(me, avatar('AM', 52), mt); content.appendChild(me); fillW(me);
  content.appendChild(await sectionHead('Favorites'));
  const fav = AL('H', { gap: 14, name: 'Favorites' }); for (const [n, i, s] of PEOPLE.slice(0, 4)) { const c = AL('V', { gap: 4, align: 'CENTER', w: 74 }); add(c, avatar(i, 58, PAL[s]), await T(n.split(' ')[0], 'Caption Medium', 'dark/text/primary')); fav.appendChild(c); link(c, 'Phone/Contacts — Detail', { tr: TR.pushL }); } content.appendChild(fav);
  for (const [letter, ppl] of [['E', [PEOPLE[3]]], ['I', [PEOPLE[2]]], ['L', [PEOPLE[5]]], ['M', [PEOPLE[0]]], ['N', [PEOPLE[1]]]]) {
    content.appendChild(await T(letter, 'Caption Medium', 'accent/primary'));
    const g = await listGroup(ppl.map(([n, i, s]) => ({ lead: avatar(i, 36, PAL[s]), title: n, to: 'Phone/Contacts — Detail' }))); content.appendChild(g); fillW(g);
  }
  const idx = AL('V', { gap: 1, align: 'CENTER', name: 'Index' }); for (const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#') idx.appendChild(await T(l, 'Small', 'accent/primary', { size: 9 })); at(f, idx, 376, 250);
  capHeight(content, top); await phoneDone(f); return f;
}
async function appContactDetail() {
  const f = await phone('Phone/Contacts — Detail');
  const hd = AL('H', { p: [6, 16], w: 390, align: 'CENTER' }); const b = AL('H', { gap: 2, align: 'CENTER' }); add(b, icon('chevron-left', 22, '#60A5FA'), await T('Contacts', 'Body', 'accent/primary')); hd.appendChild(b); SP(hd); hd.appendChild(await T('Edit', 'Body', 'accent/primary')); at(f, hd, 0, 54); link(b, 'BACK');
  const col = AL('V', { gap: 14, p: [0, 20], w: 390, align: 'CENTER', name: 'Contact' });
  add(col, avatar('NK', 110, PAL[1]), await T('Noah Kim', 'Heading 1', 'dark/text/primary', { size: 30 }), await T('Robotics club · PPMG Vratsa', 'Caption', 'dark/text/secondary'));
  const acts = AL('H', { gap: 10, name: 'Actions' });
  for (const [ic, l, to] of [['message', 'message', 'Phone/Messages — Chat'], ['phone', 'call', 'Phone/Phone — Call'], ['video', 'video'], ['mail', 'mail']]) { const a = AL('V', { gap: 4, p: [10, 0], w: 80, r: 14, fill: 'dark/surface/1', align: 'CENTER', name: 'Action/' + l }); add(a, icon(ic, 20, '#60A5FA'), await T(l, 'Small', 'accent/primary')); acts.appendChild(a); if (to) link(a, to, { tr: TR.pushL }); }
  col.appendChild(acts);
  for (const rows of [[['mobile', '+359 88 123 4567'], ['home', '+359 92 61 23 45']], [['email', 'noah.kim@figmaos.id'], ['birthday', '14 March 2015']], [['address', 'ul. Botev 12, Vratsa 3000']]]) {
    const g = AL('V', { gap: 0, r: 16, fill: 'dark/surface/1', name: 'Info' });
    for (const [k, v] of rows) { const r = AL('V', { gap: 2, p: [10, 14] }); add(r, await T(k, 'Caption', 'dark/text/secondary'), await T(v, 'Body', k === 'email' || k === 'mobile' ? 'accent/primary' : 'dark/text/primary')); g.appendChild(r); fillW(r); }
    col.appendChild(g); fillW(g);
  }
  at(f, col, 0, 100); await phoneDone(f); return f;
}

async function appMessages() {
  const { f, content, top } = await phoneApp('Phone/Messages', 'Messages', { actionIcon: 'edit', gap: 12 });
  content.appendChild(searchField('Search'));
  const pins = AL('H', { gap: 14, name: 'Pinned' }); for (const [n, i, s] of PEOPLE.slice(0, 4)) { const c = AL('V', { gap: 4, align: 'CENTER', w: 74 }); add(c, avatar(i, 64, PAL[s]), await T(n.split(' ')[0], 'Caption Medium', 'dark/text/primary')); pins.appendChild(c); link(c, 'Phone/Messages — Chat', { tr: TR.pushL }); }
  content.appendChild(pins);
  const rows = [];
  for (const [n, i, s, msg, t, unread] of [['Maya Chen', 'MC', 0, 'Design review moved to 3 PM — bring the OS prototype!', '9:41', true], ['Robotics Club', 'RC', 5, 'Noah: the line follower works!! 🤖', '9:12', true], ['Mom', 'M', 2, "Don't forget your lunch 🥪", '7:30', false], ['Ivan Petrov', 'IP', 3, 'gg wp, rematch tonight?', 'Mon', false], ['Elena Georgieva', 'EG', 2, 'Sent the math problems 📎', 'Sun', false]]) {
    const tr = AL('V', { gap: 4, align: 'MAX' }); tr.appendChild(await T(t, 'Small', 'dark/text/tertiary')); if (unread) tr.appendChild(CIRC(9, 'accent/primary', { name: 'Unread' }));
    rows.push({ lead: avatar(i, 46, PAL[s]), title: n, sub: msg, trail: tr, bold: unread, to: 'Phone/Messages — Chat' });
  }
  const g = await listGroup(rows); content.appendChild(g); fillW(g);
  for (const t of g.findAll((n) => n.name === 'Subtitle')) { t.resize(220, t.height); t.textAutoResize = 'TRUNCATE'; }
  capHeight(content, top); await phoneDone(f); return f;
}
async function appChat() {
  const f = await phone('Phone/Messages — Chat');
  const hd = AL('V', { gap: 4, p: [6, 16, 10, 16], w: 390, align: 'CENTER', fill: '#14161C', fo: 0.9, name: 'Chat Header' }); hd.effects = [BB(30)];
  const row = AL('H', { w: 358, align: 'CENTER' }); const b = icon('chevron-left', 24, '#60A5FA'); row.appendChild(b); link(b, 'BACK'); SP(row); const v = icon('video', 22, '#60A5FA'); row.appendChild(v); hd.appendChild(row);
  const who = AL('V', { gap: 2, align: 'CENTER', name: 'Contact' }); add(who, avatar('MC', 44, PAL[0]), await T('Maya Chen ›', 'Caption Medium', 'dark/text/primary')); hd.appendChild(who); link(who, 'Phone/Contacts — Detail', { tr: TR.pushL });
  at(f, hd, 0, 50);
  const chat = AL('V', { gap: 8, p: [12, 20], w: 390, name: 'Thread' });
  chat.appendChild(await T('Today 9:20', 'Small', 'dark/text/tertiary', { w: 350, align: 'CENTER' }));
  chat.appendChild(await bubble('Hey! How is the FigmaOS project going?', false));
  chat.appendChild(await bubble('Phone version is almost done 📱 lock screen, home, control center, 16 apps!', true));
  chat.appendChild(await bubble('No way 🤯 is there a dark mode?', false));
  chat.appendChild(await bubble('Dark + light, 6 accent colors and dynamic wallpapers 🎨', true, { extra: [art(220, 130, 0, { r: 12 })] }));
  chat.appendChild(await bubble('Design review moved to 3 PM — bring the OS prototype!', false));
  chat.appendChild(await T('Delivered', 'Small', 'dark/text/tertiary', { w: 350, align: 'RIGHT' }));
  const typing = AL('H', { gap: 4, p: [12, 14], r: 20, fill: 'dark/surface/2', name: 'Typing Indicator' }); for (let i = 0; i < 3; i++) typing.appendChild(CIRC(8, '#FFFFFF', { fo: 0.3 + i * 0.2 })); chat.appendChild(typing);
  at(f, chat, 0, 160);
  const bar = AL('H', { gap: 10, p: [8, 12, 36, 12], w: 390, align: 'CENTER', fill: '#0B0C10', fo: 0.95, name: 'Composer' });
  const plus = await bigButton('plus', { size: 34, blur: false }); const inp = AL('H', { gap: 8, p: [9, 14], r: 999, stroke: '#FFFFFF', so: 0.15, align: 'CENTER', name: 'Message Input' }); const ph = await T('Message', 'Body', 'dark/text/tertiary'); inp.appendChild(ph); fillW(ph); inp.appendChild(icon('mic', 18, '#A3A9B8'));
  add(bar, plus, inp); fillW(inp); at(f, bar, 0, 844 - 86);
  await phoneDone(f); return f;
}

async function appCamera() {
  const f = await phone('Phone/Camera', { bg: '#000000' });
  const vf = F('Viewfinder', 390, 560, { r: 0 }); vf.appendChild(art(390, 560, 6, { r: 0, landscape: true }));
  const grid = svg(`<svg width="390" height="560" viewBox="0 0 390 560" xmlns="http://www.w3.org/2000/svg"><g stroke="#FFFFFF" stroke-opacity="0.25"><path d="M130 0V560M260 0V560M0 186.7H390M0 373.3H390"/></g></svg>`, 'Grid'); vf.appendChild(grid);
  const focus = F('Focus', 80, 80, { stroke: '#FDE047', sw: 1.5, r: 4 }); vf.appendChild(focus); focus.x = 155; focus.y = 230;
  at(f, vf, 0, 110);
  const topb = AL('H', { p: [8, 20], w: 390, justify: 'SPACE_BETWEEN', align: 'CENTER', name: 'Camera Settings' });
  const close = icon('x', 22, '#FFFFFF'); topb.appendChild(close); link(close, 'Phone/Home');
  for (const ic of ['zap', 'timer', 'sliders']) topb.appendChild(icon(ic, 22, ic === 'zap' ? '#FDE047' : '#FFFFFF'));
  const hdr = AL('H', { p: [3, 8], r: 6, stroke: '#FFFFFF', so: 0.8 }); hdr.appendChild(await T('HDR', 'Small', '#FFFFFF')); topb.appendChild(hdr); at(f, topb, 0, 56);
  const zoom = AL('H', { gap: 6, p: 4, r: 999, fill: '#000000', fo: 0.4, name: 'Zoom' }); for (const [z, a] of [['.5', false], ['1×', true], ['2', false], ['5', false]]) { const c = AL('H', { w: 34, h: 34, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', fo: a ? 0.2 : 0.06 }); c.appendChild(await T(z, 'Caption Medium', a ? '#FDE047' : '#FFFFFF')); zoom.appendChild(c); } at(f, zoom, 120, 610);
  const modes = AL('H', { gap: 22, name: 'Modes' }); for (const [m, a] of [['TIME-LAPSE', false], ['VIDEO', false], ['PHOTO', true], ['PORTRAIT', false], ['PANO', false]]) modes.appendChild(await T(m, 'Caption Medium', a ? '#FDE047' : '#FFFFFF', { op: a ? 1 : 0.75 })); at(f, modes, -10, 690);
  const thumb = art(52, 52, 0, { r: 12 }); thumb.name = 'Gallery Shortcut'; at(f, thumb, 34, 738); link(thumb, 'Phone/Photos', { tr: TR.spring });
  const sh = F('Shutter', 78, 78, { r: 999, stroke: '#FFFFFF', sw: 4 }); const inner = CIRC(64, '#FFFFFF', { name: 'Shutter Button' }); sh.appendChild(inner); inner.x = 7; inner.y = 7; at(f, sh, 156, 726);
  const flip = await bigButton('refresh', { size: 52, fo: 0.15, blur: false, name: 'Flip Camera' }); at(f, flip, 304, 738);
  await phoneDone(f, { pulls: false }); return f;
}

async function dialKey(n, sub) {
  const k = AL('V', { w: 78, h: 78, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#FFFFFF', fo: 0.1, name: 'Key/' + n });
  k.appendChild(await T(n, 'Heading 1', '#FFFFFF', { size: 32, lh: 36, font: ['Geist', 'Regular'] })); if (sub) k.appendChild(await T(sub, 'Small', '#FFFFFF', { op: 0.7, size: 9 })); return k;
}
async function appPhone() {
  const f = await phone('Phone/Phone', { bg: '#000000' });
  const back = icon('chevron-left', 24, '#60A5FA'); at(f, back, 14, 58); link(back, 'Phone/Home');
  const num = AL('V', { gap: 4, w: 390, align: 'CENTER', name: 'Number' });
  add(num, await T('+359 88 123 4567', 'Display', '#FFFFFF', { size: 34, font: ['Geist', 'Regular'] }), await T('Noah Kim · mobile', 'Caption Medium', 'accent/primary'));
  at(f, num, 0, 150);
  const pad = AL('V', { gap: 16, w: 290, name: 'Dial Pad' });
  for (const row of [[['1', ''], ['2', 'ABC'], ['3', 'DEF']], [['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO']], [['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']], [['*', ''], ['0', '+'], ['#', '']]]) {
    const r = AL('H', { gap: 28, name: 'Row' }); for (const [n, sub] of row) r.appendChild(await dialKey(n, sub)); pad.appendChild(r);
  }
  at(f, pad, 50, 250);
  const call = AL('H', { w: 78, h: 78, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#22C55E', name: 'Call' }); call.appendChild(icon('phone', 32, '#FFFFFF')); at(f, call, 156, 640);
  link(call, 'Phone/Phone — Call', { tr: TR.spring });
  await tabBar(f, [['Favorites', 'star'], ['Recents', 'clock'], ['Contacts', 'users', 'Phone/Contacts'], ['Keypad', 'grid']], 'Keypad');
  await phoneDone(f); return f;
}
async function appCall() {
  const f = await phone('Phone/Phone — Call', { bg: LG(['#0B1F4B', '#05060A'], 'v') });
  const g = CIRC(300, '#3B82F6', { fo: 0.3, name: 'Glow' }); g.effects = [LB(100)]; at(f, g, 45, 90);
  const who = AL('V', { gap: 8, w: 390, align: 'CENTER', name: 'Caller' });
  add(who, avatar('NK', 120, PAL[1]), await T('Noah Kim', 'Heading 1', '#FFFFFF', { size: 32 }), await T('00:42', 'Body Medium', '#FFFFFF', { op: 0.7 }));
  at(f, who, 0, 130);
  const grid = AL('H', { gap: 26, wrap: true, wrapGap: 26, w: 300, name: 'Call Controls' });
  for (const [ic, l, on] of [['mic', 'mute', false], ['grid', 'keypad', false], ['volume', 'speaker', true], ['plus', 'add call', false], ['video', 'FaceTime', false], ['users', 'contacts', false]]) {
    const c = AL('V', { gap: 6, w: 82, align: 'CENTER', name: 'Control/' + l }); c.appendChild(await bigButton(ic, { size: 72, fill: on ? '#FFFFFF' : '#FFFFFF', fo: on ? 0.9 : 0.15, col: on ? '#0B1F4B' : '#FFFFFF', name: 'Button' }));
    c.appendChild(await T(l, 'Caption', '#FFFFFF', { op: 0.85 })); grid.appendChild(c);
  }
  at(f, grid, 45, 420);
  const end = AL('H', { w: 78, h: 78, r: 999, align: 'CENTER', justify: 'CENTER', fill: '#EF4444', name: 'End Call' }); const ic = icon('phone', 32, '#FFFFFF'); ic.rotation = 135; end.appendChild(ic); at(f, end, 156, 700);
  link(end, 'BACK');
  await phoneDone(f); return f;
}
