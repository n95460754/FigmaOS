// Simulates the MCP route: build the library (as it exists in the real file),
// then run every mcp/batches/*.js in its own context, in order, like use_figma calls.
'use strict';
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const mock = require('./mock-figma');
const src = (f) => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
(async () => {
  // 1) foundations only (pages, variables, styles, icons, components)
  const found = [src('00-core.js'), src('10-foundations.js'), src('11-components.js'), src('12-maintenance.js'),
    'globalThis.__found = (async () => { await loadFonts(); await ensurePages(); await figma.setCurrentPageAsync(PAGES[1]); await ensureVariables(); await ensureStyles(); await ensureIcons(); await ensureComponents(); })();'].join('\n');
  vm.runInNewContext(found, { figma, globalThis: global }); await global.__found;
  // 2) batches
  const dir = path.join(__dirname, '..', 'mcp', 'batches');
  let fail = 0;
  for (const f of fs.readdirSync(dir).sort()) {
    const code = fs.readFileSync(path.join(dir, f), 'utf8');
    if (code.length >= 50000) { console.log(f, 'TOO BIG'); fail++; }
    const ctx = { figma, __res: null };
    vm.runInNewContext(`__res = (async function(){\n${code}\n})();`, ctx);
    try { const r = await ctx.__res; const e = r.errors || []; console.log(f.padEnd(28), JSON.stringify({ screens: r.screens, links: r.links, ok: r.ok, miss: r.miss, errors: e.length })); if (e.length) { fail++; console.log('   ', e.join('\n    ')); } }
    catch (e) { fail++; console.log(f, 'THREW', e.message); }
  }
  console.log(mock.doc.children.map((p) => `${p.name}: ${p.children.map((s) => s.name + (s.children ? `(${s.children.length})` : '')).join(' | ')}`).join('\n'));
  process.exit(fail ? 1 : 0);
})();
