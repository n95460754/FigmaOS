// ============================================================================
// Main — builds everything in order, wires the prototype, reports results.
// ============================================================================
async function main() {
  await loadFonts();
  await ensurePages();
  await figma.setCurrentPageAsync(PAGES[1]);
  await step('Variables', ensureVariables);
  await step('Text & effect styles', ensureStyles);
  await step('Icons', ensureIcons);
  await step('Components', ensureComponents);
  await step('Repair components', async () => { await repairComponents(); });
  await step('Remove desktop OS', async () => { removeDesktopOS(); });
  refreshComponents();
  await step('Phone dialog copy', retargetDialog);
  await step('Tidy library', async () => { tidyLibrary(); });
  await step('App icons', async () => { ensureAppIcons(); });
  await step('Interactive components', async () => { await makeInteractive(); });
  await step('Design system board', buildDesignSystemBoard);

  await figma.setCurrentPageAsync(PAGES[0]);
  // Clean previous runs: our sections plus any half-built screens left at page level.
  for (const n of PAGES[0].children.slice()) if (n.type !== 'SECTION' || n.name.indexOf(' — ') === 2) n.remove();

  const sCover = Section('00 — Cover', { cols: 1 });
  const sOnb = Section('01 — Welcome & Onboarding', { cols: 8 });
  const sHome = Section('06 — Phone Home Screen', { cols: 8 });
  const sCC = Section('08 — Control Center & Notifications', { cols: 4 });
  const sApps = Section('07 — Phone Applications', { cols: 8 });
  const sSet = Section('09 — Settings & Personalization', { cols: 7 });

  await step('Onboarding', async () => { for (const f of await buildBootAll()) sOnb.add(f); sOnb.add(await buildStart()); sOnb.add(await buildWelcome()); for (const f of await buildSetup()) sOnb.add(f); });
  await step('Lock & Home', async () => { sHome.add(await buildLock()); sHome.add(await buildLock(true)); sHome.add(await buildHome()); sHome.add(await buildFolder()); sHome.add(await buildSearch()); sHome.add(await buildHome('Phone/Home — Light', { th: 'light' })); });
  await step('Control Center', async () => { sCC.add(await buildControlCenter()); sCC.add(await buildNotifications()); });
  const apps = [
    ['Files', appFiles], ['Browser', appBrowser], ['Browser Tabs', appBrowserTabs], ['Browser Library', appBrowserLibrary], ['Terminal', appTerminal],
    ['Calculator', () => appCalculator(false)], ['Calculator Scientific', () => appCalculator(true)],
    ['Calendar', appCalendar], ['Calendar Day', appCalendarDay], ['Calendar Week', appCalendarWeek], ['Calendar New Event', appCalendarNew],
    ['Notes', appNotes], ['Notes Editor', appNotesEditor], ['Music', appMusic], ['Now Playing', appNowPlaying],
    ['Photos', appPhotos], ['Photo Preview', appPhotoPreview], ['App Store', appStore], ['App Details', appStoreDetails],
    ['AI', appAI], ['AI History', appAIHistory], ['Clock', appClock], ['Clock Timer', appClockTimer], ['Weather', appWeather],
    ['Contacts', appContacts], ['Contact Detail', appContactDetail], ['Messages', appMessages], ['Chat', appChat], ['Camera', appCamera], ['Phone', appPhone], ['Call', appCall],
  ];
  for (const [n, fn] of apps) await step('App: ' + n, async () => { sApps.add(await fn()); });
  await step('Settings', async () => { for (const f of await buildSettings()) sSet.add(f); });
  await step('App Switcher', async () => { sHome.add(await buildSwitcher()); sHome.add(await buildSwitcher(true)); });
  await step('Cover', async () => { sCover.add(await buildCover()); });

  for (const st of SECTIONS) await st.finish();
  stackSections([sCover, sOnb, sHome, sCC, sApps, sSet], 0, 0, 400);

  let linkStats = { ok: 0, miss: 0 };
  await step('Prototype links', async () => { linkStats = await applyLinks(); });
  await step('Flow starting points', async () => {
    const fp = [['1 · Boot', 'Boot'], ['2 · Phone', 'Phone/Lock'], ['3 · Personalization', 'Phone/Settings'], ['4 · Apps', 'Phone/Home']].filter(([, k]) => R[k]);
    PAGES[0].flowStartingPoints = fp.map(([name, k]) => ({ nodeId: R[k].id, name }));
  });

  await figma.setCurrentPageAsync(PAGES[2]);
  await step('Animations · Flows · Responsive', buildDocsPage3);

  await figma.setCurrentPageAsync(PAGES[0]);
  if (ERR.length) {
    const lg = AL('V', { gap: 6, p: 32, w: 900, fill: '#2A0E12', r: 24, name: 'Build Log (errors)' });
    lg.appendChild(await T('Build log — ' + ERR.length + ' issue(s)', 'Heading 3', '#FCA5A5'));
    for (const e of ERR.slice(0, 60)) lg.appendChild(await T('• ' + e, 'Caption', '#FFFFFF', { w: 836 }));
    PAGES[0].appendChild(lg); lg.x = -1200; lg.y = 0;
  }
  if (R['Welcome']) figma.viewport.scrollAndZoomIntoView([R['Welcome']]);
  return { screens: Object.keys(R).length, links: linkStats.ok, missing: linkStats.miss, errors: ERR.length };
}

main()
  .then((r) => figma.closePlugin(`FigmaOS built ✓ ${r.screens} screens · ${r.links} prototype links${FONT_REPORT.length ? ` · ${FONT_REPORT.length} font(s) substituted` : ''}${r.errors ? ` · ${r.errors} issue(s) — see "Build Log"` : ''}`))
  .catch((e) => figma.closePlugin('FigmaOS build failed: ' + (e && e.message ? e.message : e)));
