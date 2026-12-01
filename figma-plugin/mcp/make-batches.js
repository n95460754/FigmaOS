// Builds figma-plugin/mcp/batches/NN-name.js — each one fits a single `use_figma`
// call (< 50,000 chars). Run: node mcp/make-batches.js  (needs terser; see README)
'use strict';
const fs = require('fs'); const path = require('path');
const terserPath = process.env.TERSER || 'terser';
const { minify } = require(terserPath);
const SRC = path.join(__dirname, '..', 'src');
const OUT = path.join(__dirname, 'batches');
const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const runtime = fs.readFileSync(path.join(__dirname, 'runtime.js'), 'utf8');
const BASE = ['00-core.js', '20-scaffolds.js'];

const BATCHES = [
  ['library-docs', ['12-maintenance.js', '70-docs.js'], `
    await rtInit(1);
    await step('Repair components', async () => { await repairComponents(); });
    await step('Remove desktop OS', async () => { removeDesktopOS(); });
    refreshComponents();
    await step('Phone dialog copy', retargetDialog);
    await step('Tidy library', async () => { tidyLibrary(); });
    await step('App icons', async () => { ensureAppIcons(); });
    await step('Interactive components', async () => { await makeInteractive(); });
    await step('Design system board', buildDesignSystemBoard);
    await step('Animations · Flows · Responsive', buildDocsPage3);
    return done();`],
  ['onboarding', ['40-phone-system.js', '30-onboarding.js'], `
    await rtInit(0); const sec = getSection('01 — Welcome & Onboarding', 8);
    await step('Start', async () => { sec.add(await buildStart()); });
    await step('Boot', async () => { for (const f of await buildBootAll()) sec.add(f); });
    await step('Welcome', async () => { sec.add(await buildWelcome()); });
    await step('Setup', async () => { for (const f of await buildSetup()) sec.add(f); });
    await sec.finish(); return done({ links: await savePending() });`],
  ['home-control-center', ['40-phone-system.js'], `
    await rtInit(0); const sec = getSection('06 — Phone Home Screen', 8);
    for (const [n, fn] of [['Lock', () => buildLock()], ['Lock New Message', () => buildLock(true)], ['Home', () => buildHome()], ['Folder', buildFolder], ['Search', buildSearch], ['Home Light', () => buildHome('Phone/Home — Light', { th: 'light' })]])
      await step(n, async () => { sec.add(await fn()); });
    await sec.finish(); const cc = getSection('08 — Control Center & Notifications', 4);
    await step('Control Center', async () => { cc.add(await buildControlCenter()); });
    await step('Notifications', async () => { cc.add(await buildNotifications()); });
    await cc.finish(); return done({ links: await savePending() });`],
  ['apps-1', ['40-phone-system.js', '50-apps-a.js'], appsMain([['Files', 'appFiles'], ['Browser', 'appBrowser'], ['Browser Tabs', 'appBrowserTabs'], ['Browser Library', 'appBrowserLibrary'], ['Terminal', 'appTerminal'], ['Calculator', '() => appCalculator(false)'], ['Calculator Scientific', '() => appCalculator(true)']])],
  ['apps-2', ['40-phone-system.js', '50-apps-a.js'], appsMain([['Calendar', 'appCalendar'], ['Calendar Day', 'appCalendarDay'], ['Calendar Week', 'appCalendarWeek'], ['New Event', 'appCalendarNew'], ['Notes', 'appNotes'], ['Notes Editor', 'appNotesEditor'], ['Music', 'appMusic'], ['Now Playing', 'appNowPlaying'], ['Photos', 'appPhotos'], ['Photo Preview', 'appPhotoPreview']])],
  ['apps-3', ['40-phone-system.js', '51-apps-b.js'], appsMain([['App Store', 'appStore'], ['App Details', 'appStoreDetails'], ['AI', 'appAI'], ['AI History', 'appAIHistory'], ['Clock', 'appClock'], ['Clock Timer', 'appClockTimer']])],
  ['apps-4', ['40-phone-system.js', '51-apps-b.js'], appsMain([['Weather', 'appWeather'], ['Contacts', 'appContacts'], ['Contact Detail', 'appContactDetail'], ['Messages', 'appMessages'], ['Chat', 'appChat'], ['Camera', 'appCamera'], ['Phone', 'appPhone'], ['Call', 'appCall']])],
  ['settings', ['40-phone-system.js', '60-settings.js'], `
    await rtInit(0); const sec = getSection('09 — Settings & Personalization', 7);
    await step('Settings', async () => { for (const f of await buildSettings()) sec.add(f); });
    await sec.finish(); return done({ links: await savePending() });`],
  ['cover-switcher', ['40-phone-system.js', '70-docs.js'], `
    await rtInit(0);
    const home = getSection('06 — Phone Home Screen', 8);
    await step('App Switcher', async () => { home.add(await buildSwitcher()); home.add(await buildSwitcher(true)); });
    await home.finish();
    const cover = getSection('00 — Cover', 1);
    await step('Cover', async () => { cover.add(await buildCover()); });
    await cover.finish();
    const order = ['00 — Cover', '01 — Welcome & Onboarding', '06 — Phone Home Screen', '08 — Control Center & Notifications', '07 — Phone Applications', '09 — Settings & Personalization'];
    let y = 0; for (const n of order) { const s = findSection(PAGES[0], n); if (s) { s.x = 0; s.y = y; y += s.height + 400; } }
    return done({ links: await savePending() });`],
  ['prototype-links', [], `
    await rtInit(0);
    let stats = {};
    await step('Prototype links', async () => { stats = await applyPending(); });
    await step('Flow starting points', async () => {
      const fp = [['1 · Start', 'Start'], ['2 · Phone', 'Phone/Lock'], ['3 · Personalization', 'Phone/Settings'], ['4 · Apps', 'Phone/Home']].filter(([, k]) => R[k]);
      PAGES[0].flowStartingPoints = fp.map(([name, k]) => ({ nodeId: R[k].id, name }));
    });
    return done(stats);`],
];
function appsMain(list) {
  return `
    await rtInit(0); const sec = getSection('07 — Phone Applications', 8);
    for (const [n, fn] of [${list.map(([n, f]) => `['${n}', ${f}]`).join(', ')}]) await step('App: ' + n, async () => { sec.add(await fn()); });
    await sec.finish(); return done({ links: await savePending() });`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));
  const report = [];
  let i = 1;
  for (const [name, files, main] of BATCHES) {
    const src = [read('00-core.js'), runtime, read('20-scaffolds.js'), ...files.map(read), `async function __batch() {${main}\n}`].join('\n');
    const r = await minify(src, { toplevel: true, compress: { top_retain: ['__batch'], passes: 2, pure_funcs: [] }, mangle: { reserved: ['__batch', 'figma'] }, format: { comments: false } });
    const code = r.code + '\nreturn await __batch();\n';
    const file = `${String(i).padStart(2, '0')}-${name}.js`;
    fs.writeFileSync(path.join(OUT, file), code);
    report.push(`${file.padEnd(28)} ${String(code.length).padStart(6)} chars ${code.length < 50000 ? 'OK' : 'TOO BIG'}`);
    i++;
  }
  console.log(report.join('\n'));
  if (report.some((l) => l.endsWith('TOO BIG'))) process.exit(1);
})();
