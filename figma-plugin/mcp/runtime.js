// ============================================================================
// MCP runtime — lets the plugin modules run as separate `use_figma` batches.
// Each batch: rtInit() → build some screens into persistent sections →
// savePending() stores its prototype links in a hidden node → the last batch
// applies all links at once (destinations may come from later batches).
// ============================================================================
const PENDING_NAME = '__FigmaOS pending links__';

function findSection(page, name) { return page.children.find((n) => n.type === 'SECTION' && n.name === name); }
function refreshComponents() {
  SETS = {}; COMPS = {};
  for (const c of PAGES[1].findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
    if (c.type === 'COMPONENT_SET') SETS[c.name] = c;
    else if (c.parent && c.parent.type !== 'COMPONENT_SET' && !c.name.startsWith('icon/')) COMPS[c.name] = c;
  }
}

async function rtInit(pageIndex = 0) {
  await loadFonts();
  PAGES = figma.root.children.slice(0, 3);
  await figma.setCurrentPageAsync(PAGES[pageIndex]);
  for (const p of PAGES) if (p !== figma.currentPage && p.loadAsync) await p.loadAsync();
  V = {}; for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
  TS = {}; for (const s of await figma.getLocalTextStylesAsync()) TS[s.name.replace('FigmaOS/', '')] = s;
  ES = {}; for (const s of await figma.getLocalEffectStylesAsync()) ES[s.name.replace('FigmaOS/', '')] = s;
  IC = {}; for (const c of PAGES[1].findAllWithCriteria({ types: ['COMPONENT'] })) if (c.name.startsWith('icon/')) IC[c.name.slice(5)] = c;
  refreshComponents();
  for (const sec of PAGES[0].children.filter((n) => n.type === 'SECTION')) for (const f of sec.children) if (f.type === 'FRAME') R[f.name] = f;
}

// A section that survives across batches; frames are placed on a fixed grid by index.
function getSection(name, cols = 6) {
  let s = findSection(PAGES[0], name);
  if (!s) { s = figma.createSection(); s.name = name; PAGES[0].appendChild(s); s.fills = [S('#0E0F14')]; }
  const pad = 120, gap = 120;
  return {
    node: s,
    add(f) {
      for (const old of s.children.filter((n) => n.type === 'FRAME' && n.name === f.name && n !== f)) old.remove();
      const i = s.children.filter((n) => n.type === 'FRAME').length;
      s.appendChild(f);
      f.x = pad + (i % cols) * (f.width + gap); f.y = pad + 80 + Math.floor(i / cols) * (f.height + gap + 60);
      R[f.name] = f; return f;
    },
    async finish() {
      const fr = s.children.filter((n) => n.type === 'FRAME'); let mx = 0, my = 0;
      for (const f of fr) { mx = Math.max(mx, f.x + f.width); my = Math.max(my, f.y + f.height); }
      if (!s.children.find((n) => n.type === 'TEXT' && n.name === 'Section Title')) { const t = await T(name, 'Display', '#FFFFFF', { size: 64, name: 'Section Title' }); s.appendChild(t); t.x = pad; t.y = 40; }
      s.resizeWithoutConstraints(Math.max(mx + pad, 1600), my + pad);
    },
  };
}

async function pendingHolder() {
  let h = PAGES[0].children.find((n) => n.name === PENDING_NAME);
  if (!h) {
    h = figma.createFrame(); h.name = PENDING_NAME; PAGES[0].appendChild(h); h.x = -8000; h.y = -8000; h.resize(400, 100); h.visible = false;
    const t = figma.createText(); t.fontName = font('Inter', 'Regular'); t.characters = '[]'; t.name = 'data'; h.appendChild(t);
  }
  return h;
}
async function savePending() {
  const h = await pendingHolder(); const t = h.children[0];
  let arr = []; try { arr = JSON.parse(t.characters || '[]'); } catch (e) {}
  for (const l of LINKS) arr.push({ id: l.node.id, dest: l.dest, o: l.o });
  t.characters = JSON.stringify(arr); const n = LINKS.length; LINKS.length = 0; return n;
}
async function applyPending() {
  const h = PAGES[0].children.find((n) => n.name === PENDING_NAME);
  if (!h) return { ok: 0, miss: 0 };
  const arr = JSON.parse(h.children[0].characters || '[]');
  for (const e of arr) { const n = await figma.getNodeByIdAsync(e.id); if (n && !n.removed) LINKS.push({ node: n, dest: e.dest, o: e.o }); }
  const r = await applyLinks(); h.remove(); return r;
}
const done = (extra = {}) => Object.assign({ errors: ERR.slice(), screens: Object.keys(R).length }, extra);
