// Builds scripter/figmaos-scripter.js: the whole builder as one script for the
// "Scripter" community plugin (works in Figma in the browser, no dev plugin needed).
'use strict';
const fs = require('fs'); const path = require('path');
const { minify } = require(process.env.TERSER || 'terser');
(async () => {
  let code = fs.readFileSync(path.join(__dirname, '..', 'code.js'), 'utf8');
  // replace the plugin entry (closePlugin would close Scripter itself)
  const i = code.lastIndexOf('main()\n');
  code = code.slice(0, i) + `main().then((r) => { const m = 'FigmaOS built ✓ ' + r.screens + ' screens · ' + r.links + ' links' + (FONT_REPORT.length ? ' · ' + FONT_REPORT.length + ' font(s) substituted' : '') + (r.errors ? ' · ' + r.errors + ' issue(s), see Build Log' : ''); try { figma.notify(m, { timeout: 10000 }); } catch (e) {} if (typeof print === 'function') print(m); }).catch((e) => { const m = 'FigmaOS build failed: ' + (e && e.message ? e.message : e); try { figma.notify(m, { timeout: 15000 }); } catch (x) {} if (typeof print === 'function') print(m); });\n`;
  const r = await minify(code, { toplevel: true, compress: { passes: 2 }, mangle: { reserved: ['figma', 'print', 'main'] }, format: { comments: false, max_line_len: 1500 } });
  fs.writeFileSync(path.join(__dirname, 'figmaos-scripter.js'), '{\n' + r.code + '\n}\n');
  console.log('scripter/figmaos-scripter.js', r.code.length, 'chars');
  // Unminified twin, in case Scripter's editor trips over the minified one.
  fs.writeFileSync(path.join(__dirname, 'figmaos-scripter-readable.js'), '{\n' + code + '\n}\n');
  console.log('scripter/figmaos-scripter-readable.js', code.length, 'chars');
})();
