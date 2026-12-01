// Smoke test: run code.js against the strict mock of the Figma Plugin API.
'use strict';
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const mock = require('./mock-figma');
const code = fs.readFileSync(path.join(__dirname, '..', 'code.js'), 'utf8');
vm.runInThisContext(code, { filename: 'code.js' });
const t0 = Date.now();
(function wait() {
  const c = mock.getClosed();
  if (c === null) { if (Date.now() - t0 > 60000) { console.error('timeout'); process.exit(2); } return setTimeout(wait, 20); }
  console.log('closePlugin:', c);
  const log = mock.doc.findAll((n) => n.name === 'Build Log (errors)')[0];
  if (log) { console.log('--- build log ---'); for (const t of log.findAll((n) => n.type === 'TEXT')) console.log(t.characters); }
  if (mock.strict.length) console.log('strict warnings:', [...new Set(mock.strict)]);
  const pages = mock.doc.children.map((p) => `${p.name}: ${p.children.map((s) => s.name).join(' | ')}`);
  console.log(pages.join('\n'));
  process.exit(log || /failed/.test(c) ? 1 : 0);
})();
