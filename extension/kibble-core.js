/* Overkill Kibble Defense: the game engine. It holds no game of its own: towers, pests, research, zones, balance and
   translations come from the game file (Better-Portal-DVHE-Overkill-Kibble-Defense.bpkibble), added in Settings. The
   engine checks that file thoroughly (data only, never code) before using it. Progress is saved by the extension. */
(function (root) {
  const CELL = 40, COLS = 24, ROWS = 14;
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  let PACK = null, DEV = false, R = null, TOWERS = {}, ORDER = [], ENEMIES = {}, ITEMS = {}, RESEARCH = [], ZONES = [], TYPES = [];
  // Which game files this engine runs: a file says which engine it was made for. Engine 2 is the kibble factory.
  const ENGINE = 2, OLDEST_ENGINE = 2;

  // ---------- checking a game file ----------
  const isNum = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
  const isStr = (v, n) => typeof v === 'string' && v.length <= n;
  const isId = v => typeof v === 'string' && /^[a-z][a-z0-9]{1,15}$/.test(v);
  const isCol = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const clone = v => JSON.parse(JSON.stringify(v));
  const RULES = { coinPerPresence: [0, 1000], xpPerPresence: [0, 1000], startCoins: [0, 1e5], waveXpBase: [0, 1000], waveXpPerZone: [0, 1000], pawPerRound: [0, 100], lives: [1, 200],
    scrapBase: [10, 1e5], scrapGrow: [1, 2], scrapWave: [0, 1e4], scrapWavePer: [0, 1e3], hpZone: [1, 3], hpWave: [0, 1], hpWave2: [0, 0.1], hpMap: [0, 1], bossExp: [0.3, 1],
    refund: [0, 1], itemBuffer: [1, 50], fabBuffer: [1, 50], extMax: [0, 8], boostCap: [1, 10], clusterGain: [0, 1] };
  // what a tree tier may change, and how: multiplied, added, or set
  const FX_MUL = ['dmg', 'rate', 'botHp', 'respawn', 'use', 'purrT', 'airX'];
  const FX_ADD = ['range', 'pierce', 'multi', 'bots', 'splash', 'burn', 'freeze', 'shred', 'cluster', 'chain', 'stun', 'scrap', 'auraRate', 'auraR', 'heal', 'freezeT', 'waveScrap', 'burst'];
  const FX_SET = ['type', 'air', 'aoe', 'spread', 'chainKeep', 'slow', 'pierceRes'];
  const TW_NUM = { cost: [1, 1e5], dmg: [0, 1e6], rate: [0.05, 60], range: [0.5, 20], min: [0, 10], pierce: [1, 50], splash: [0.1, 5], multi: [1, 20], airX: [0, 20], burn: [0, 10], bots: [1, 10], botHp: [1, 1e6], respawn: [0.5, 120],
    chain: [1, 20], use: [0.1, 50], fed: [1, 10], speed: [0.2, 20], boost: [0, 5], power: [0, 5], r: [0.5, 20] };
  const isSlow = v => isObj(v) && isNum(v.f, 0, 0.95) && isNum(v.t, 0, 20);
  function checkFx(fx, types) {
    if (!isObj(fx)) return false;
    for (const k in fx) {
      const v = fx[k];
      if (FX_MUL.includes(k) || FX_ADD.includes(k)) { if (!isNum(v, 0, 1000)) return false; }
      else if (k === 'type') { if (!types.includes(v)) return false; }
      else if (k === 'slow') { if (!isSlow(v)) return false; }
      else if (k === 'pierceRes') { if (!isNum(v, 0, 1)) return false; }
      else if (FX_SET.includes(k)) { if (typeof v !== 'boolean') return false; }
      else return false;
    }
    return true;
  }
  function validate(p) {
    const no = why => { validate.why = why; return null; };
    if (!p || typeof p !== 'object' || p.format !== 'bpdvhe-kibble' || !isStr(p.version, 20)) return no('format');
    if (!isNum(p.engine, 1, 1000) || (p.dev != null && typeof p.dev !== 'boolean')) return no('format');
    if (p.engine > ENGINE) return no('engine-new');
    if (p.engine < OLDEST_ENGINE) return no('engine-old');
    const r = p.rules; if (!isObj(r)) return no('rules');
    for (const k in RULES) if (!isNum(r[k], RULES[k][0], RULES[k][1])) return no('rules.' + k);
    const arr = (a, n, lo, hi) => Array.isArray(a) && a.length === n && a.every(v => isNum(v, lo, hi));
    if (!arr(r.treeXp, 3, 0, 1e6) || !arr(r.treeCoins, 3, 0, 1e6) || !arr(r.lvlDmg, 3, 0.1, 100) || !arr(r.lvlCost, 2, 0, 100)) return no('rules.costs');
    const types = p.types; if (!Array.isArray(types) || types.length > 12 || !types.every(isId) || !types.includes('magic') || !types.includes('default')) return no('types');
    const items = p.items; if (!isObj(items) || Object.keys(items).length > 12) return no('items');
    for (const k in items) if (!isId(k) || !isStr(items[k].name, 40) || !isCol(items[k].color)) return no('item ' + k);
    const en = p.enemies; if (!isObj(en) || Object.keys(en).length < 1 || Object.keys(en).length > 60) return no('enemies');
    for (const k in en) { const e = en[k]; if (!isId(k) || !isObj(e) || !isStr(e.name, 40) || !isNum(e.hp, 1, 1e7) || !isNum(e.spd, 0.05, 10) || !isNum(e.bounty, 0, 1e5) || !isNum(e.r, 3, 40) || !isNum(e.atk, 0, 1e5) || !isCol(e.color)
      || (e.leak != null && !isNum(e.leak, 1, 100)) || !isObj(e.res) || !Object.keys(e.res).every(t => types.includes(t) && isNum(e.res[t], 0, 10))) return no('enemy ' + k); }
    const tw = p.towers, order = p.order; if (!isObj(tw) || !Array.isArray(order) || !order.length || order.length > 40) return no('towers');
    const ROLES = ['weapon', 'fab', 'belt', 'dist', 'ext', 'boost'];
    for (const k of order) {
      const t = tw[k]; if (!isId(k) || !isObj(t) || !isStr(t.name, 50) || !isStr(t.blurb, 400) || !ROLES.includes(t.role) || !isCol(t.color) || !isNum(t.cost, 1, 1e5)) return no('tower ' + k);
      for (const n in TW_NUM) if (t[n] != null && !isNum(t[n], TW_NUM[n][0], TW_NUM[n][1])) return no('tower ' + k + '.' + n);
      if (t.ammo != null && !items[t.ammo]) return no('tower ' + k + '.ammo');
      if (t.role === 'weapon') {
        if (!types.includes(t.type) || t.dmg == null || t.rate == null || t.range == null) return no('tower ' + k);
        if ((t.slow != null && !isSlow(t.slow)) || (t.aura != null && !(isObj(t.aura) && isNum(t.aura.rate, 0, 5) && isNum(t.aura.r, 0, 20)))) return no('tower ' + k);
        const tr = t.tree; if (!isObj(tr) || Object.keys(tr).length < 1 || Object.keys(tr).length > 4) return no('tree ' + k);
        for (const b in tr) { const br = tr[b]; if (!/^[a-d]$/.test(b) || !isObj(br) || !isStr(br.name, 40) || !Array.isArray(br.tiers) || br.tiers.length !== 3 || !br.tiers.every(x => isObj(x) && isStr(x.d, 200) && checkFx(x.fx, types))) return no('tree ' + k + '.' + b); }
      }
      if (t.role === 'boost' && !(['rate', 'dmg'].includes(t.stat) && t.power != null && t.r != null)) return no('tower ' + k);
    }
    const rs = p.research; if (!Array.isArray(rs) || rs.length > 80) return no('research');
    const rIds = rs.map(x => x && x.id);
    for (const x of rs) {
      if (!isObj(x) || !isId(x.id) || !isStr(x.name, 50) || !isStr(x.d, 300) || !isNum(x.paw, 0, 1e4) || !isNum(x.coins, 0, 1e6) || (x.zone != null && !isNum(x.zone, 1, 50))) return no('research ' + (x && x.id));
      if ((x.needs || []).some(n => !rIds.includes(n)) || (x.gives || []).some(g => !tw[g]) || (x.recipes || []).some(g => !items[g])) return no('research ' + x.id);
      if (x.mods != null && !(isObj(x.mods) && Object.keys(x.mods).every(m => ['beltSpeed', 'fabRate', 'boost'].includes(m) && isNum(x.mods[m], 0.1, 10)))) return no('research ' + x.id);
    }
    const given = new Set(); rs.forEach(x => (x.gives || []).forEach(g => given.add(g)));
    if (!order.some(k => !given.has(k) && tw[k].role === 'weapon')) return no('a free tower');
    const zs = p.zones; if (!Array.isArray(zs) || zs.length < 1 || zs.length > 30) return no('zones');
    for (const z of zs) if (!isObj(z) || !isStr(z.name, 60) || !Array.isArray(z.pal) || z.pal.length !== 4 || !z.pal.every(isCol) || !isNum(z.waves, 1, 60) || !isNum(z.level || 1, 1, 500) || !Array.isArray(z.pool) || !z.pool.length || !z.pool.every(k => en[k])
      || !Array.isArray(z.maps) || z.maps.length < 1 || z.maps.length > 6 || !z.maps.every(m => isStr(m, 60)) || !isStr(z.lore, 2000) || (z.lore_fr != null && !isStr(z.lore_fr, 2000))) return no('zone ' + (z && z.name));
    if (!isObj(r.bosses) || !Object.keys(r.bosses).every(k => /^\d{1,2}$/.test(k) && en[r.bosses[k]])) return no('rules.bosses');
    const fr = (p.text && p.text.fr) || {}; if (!isObj(fr) || Object.keys(fr).length > 3000) return no('text');
    for (const k in fr) if (!isStr(k, 600) || !isStr(fr[k], 800)) return no('text');
    // keep only what the engine knows, so nothing else rides along
    const pick = (o, ks) => { const out = {}; ks.forEach(k => { if (o[k] != null) out[k] = clone(o[k]); }); return out; };
    const towers = {}; order.forEach(k => { towers[k] = pick(tw[k], ['name', 'role', 'type', 'cost', 'dmg', 'rate', 'range', 'min', 'air', 'pierce', 'splash', 'multi', 'airX', 'aoe', 'burn', 'slow', 'bots', 'botHp', 'respawn', 'chain', 'ammo', 'need', 'use', 'fed', 'hero', 'unique', 'aura', 'speed', 'boost', 'stat', 'power', 'r', 'color', 'blurb', 'tree']); towers[k].air = !!towers[k].air; });
    const enemies = {}; Object.keys(en).forEach(k => { enemies[k] = pick(en[k], ['name', 'hp', 'spd', 'fly', 'magic', 'boss', 'bounty', 'leak', 'r', 'atk', 'color', 'res']); });
    return { format: 'bpdvhe-kibble', engine: p.engine, version: p.version, dev: p.dev === true, name: isStr(p.name, 60) ? p.name : 'Overkill Kibble Defense', types: types.slice(), items: pick(items, Object.keys(items)), towers, order: order.slice(), enemies,
      research: rs.map(x => pick(x, ['id', 'name', 'd', 'paw', 'coins', 'needs', 'zone', 'gives', 'recipes', 'mods'])), zones: zs.map(z => pick(z, ['name', 'pal', 'waves', 'level', 'pool', 'maps', 'lore', 'lore_fr'])),
      rules: pick(r, Object.keys(RULES).concat(['treeXp', 'treeCoins', 'lvlDmg', 'lvlCost', 'bosses'])), text: { fr: Object.assign({}, fr) } };
  }
  function use(pack) {
    const p = validate(pack); if (!p) return false;
    PACK = p; DEV = !!p.dev; R = p.rules; TOWERS = p.towers; ORDER = p.order; ENEMIES = p.enemies; ITEMS = p.items; RESEARCH = p.research; ZONES = p.zones; TYPES = p.types;
    return true;
  }

  // ---------- progress (kept by the extension, not in the game file) ----------
  // Saves carry a version; a step added here (version: function) upgrades an older save in place (the page keeps a
  // backup first). Version 3 is the first save of Overkill Kibble Defense; there's nothing older to upgrade.
  const SAVE_V = 3;
  const UPGRADES = {};
  function upgradeSave(s) { let n = 0; while (s && (s.v | 0 || 1) < SAVE_V && UPGRADES[s.v | 0 || 1]) { const v = s.v | 0 || 1; s = UPGRADES[v](s) || s; s.v = v + 1; n++; } return s; }
  function freshSave() { return { v: SAVE_V, coins: R ? R.startCoins : 0, xp: 0, xpTotal: 0, paw: 0, research: {}, trees: {}, maps: {}, claimed: {}, opts: { speed: 1, auto: false }, stats: { battles: 0, won: 0, waves: 0, rounds: 0 }, dev: { on: false, reveal: false } }; }
  function cleanSave(s) {
    const d = freshSave(); if (!s || typeof s !== 'object') return d;
    if ((s.v | 0 || 1) < SAVE_V) s = upgradeSave(clone(s));
    const n = (v, hi) => Math.max(0, Math.min(hi, +v || 0));
    d.coins = n(s.coins, 1e8); d.xp = n(s.xp, 1e8); d.xpTotal = Math.max(d.xp, n(s.xpTotal, 1e8)); d.paw = n(s.paw, 1e6);
    if (isObj(s.stats)) ['battles', 'won', 'waves', 'rounds'].forEach(k => { d.stats[k] = n(s.stats[k], 1e7) | 0; });
    if (isObj(s.research)) Object.keys(s.research).forEach(k => { if (isId(k) && s.research[k]) d.research[k] = 1; });
    if (isObj(s.trees)) Object.keys(s.trees).forEach(k => { const t = s.trees[k]; if (isId(k) && isObj(t) && /^[a-d]$/.test(t.b)) d.trees[k] = { b: t.b, n: Math.max(0, Math.min(3, t.n | 0)), xp: n(t.xp, 1e8), coins: n(t.coins, 1e8) }; });
    if (isObj(s.maps)) Object.keys(s.maps).forEach(k => { if (/^\d{1,2}-[0-5]$/.test(k) && isObj(s.maps[k])) { const v = s.maps[k]; d.maps[k] = { stars: Math.min(3, Math.max(0, v.stars | 0)), clears: Math.max(0, v.clears | 0), best: Math.max(0, v.best | 0) }; } });
    if (isObj(s.claimed)) Object.keys(s.claimed).slice(-8000).forEach(k => { if (k.length < 200) d.claimed[k] = +s.claimed[k] || 1; });
    if (isObj(s.opts)) { d.opts.speed = [1, 2, 3].includes(s.opts.speed) ? s.opts.speed : 1; d.opts.auto = !!s.opts.auto; }
    if (isObj(s.dev)) { d.dev.on = !!s.dev.on; d.dev.reveal = !!s.dev.reveal; }
    return d;
  }
  // lifetime level: from all the XP ever earned (spending XP doesn't lower it)
  const levelAt = L => 15 * (L - 1) * (L - 1);
  function levelOf(xpTotal) { const L = Math.floor(Math.sqrt(Math.max(0, xpTotal) / 15)) + 1; return { level: L, into: xpTotal - levelAt(L), need: levelAt(L + 1) - levelAt(L) }; }
  // dev mode exists only in the dev game file
  const rev = save => DEV && !!save.dev.reveal;
  const cleared = (save, z, m) => !!(save.maps[z + '-' + m] && save.maps[z + '-' + m].clears);
  const zoneOpen = (save, z) => z >= 1 && z <= ZONES.length && (rev(save) || z === 1 || (cleared(save, z - 1, ZONES[z - 2].maps.length - 1) && levelOf(save.xpTotal).level >= (ZONES[z - 1].level || 1)));
  const mapOpen = (save, z, m) => zoneOpen(save, z) && m < ZONES[z - 1].maps.length && (rev(save) || m === 0 || cleared(save, z, m - 1));
  const topZone = save => { let z = 1; while (z < ZONES.length && zoneOpen(save, z + 1)) z++; return z; };
  // what's yours: buildings no research gives are free from the start
  const givenBy = k => RESEARCH.find(x => (x.gives || []).includes(k));
  const hasRes = (save, id) => !!save.research[id];
  const owned = (save, k) => !givenBy(k) || hasRes(save, givenBy(k).id);
  const recipes = save => Object.keys(ITEMS).filter(k => { const x = RESEARCH.find(y => (y.recipes || []).includes(k)); return !x || hasRes(save, x.id); });
  function mods(save) { const m = { beltSpeed: 1, fabRate: 1, boost: 1 }; RESEARCH.forEach(x => { if (hasRes(save, x.id) && x.mods) Object.keys(x.mods).forEach(k => { m[k] *= x.mods[k]; }); }); return m; }
  function canResearch(save, x) {
    if (hasRes(save, x.id)) return 'done';
    if ((x.needs || []).some(n => !hasRes(save, n))) return 'needs';
    if (x.zone && topZone(save) < x.zone && !rev(save)) return 'zone';
    if (save.paw < x.paw || save.coins < x.coins) return 'cost';
    return 'ok';
  }
  function doResearch(save, id) { const x = RESEARCH.find(y => y.id === id); if (!x || canResearch(save, x) !== 'ok') return false; save.paw -= x.paw; save.coins -= x.coins; save.research[id] = 1; return true; }
  // workshop trees: one branch at a time; switching gives back part of what was spent
  const treeMul = k => Math.max(1, TOWERS[k].cost / 100);
  const tierCost = (k, i) => ({ xp: Math.round(R.treeXp[i] * treeMul(k)), coins: Math.round(R.treeCoins[i] * treeMul(k)) });
  function canTier(save, k, b) {
    const D = TOWERS[k]; if (!D || !D.tree || !D.tree[b] || !owned(save, k)) return 'no';
    const t = save.trees[k]; if (t && t.n && t.b !== b) return 'other';
    const i = t && t.b === b ? t.n : 0; if (i >= 3) return 'max';
    const c = tierCost(k, i); if (save.xp < c.xp || save.coins < c.coins) return 'cost';
    return 'ok';
  }
  function buyTier(save, k, b) {
    if (canTier(save, k, b) !== 'ok') return false;
    const t = save.trees[k] && save.trees[k].b === b ? save.trees[k] : (save.trees[k] = { b, n: 0, xp: 0, coins: 0 });
    const c = tierCost(k, t.n); save.xp -= c.xp; save.coins -= c.coins; t.xp += c.xp; t.coins += c.coins; t.n++; return true;
  }
  const refundOf = t => ({ xp: Math.floor((t ? t.xp : 0) * R.refund), coins: Math.floor((t ? t.coins : 0) * R.refund) });
  function respec(save, k) { const t = save.trees[k]; if (!t || !t.n) return false; const r = refundOf(t); save.xp += r.xp; save.coins += r.coins; delete save.trees[k]; return true; }
  function treeFx(save, k) { const t = save.trees[k], D = TOWERS[k]; if (!t || !t.n || !D.tree || !D.tree[t.b]) return []; return D.tree[t.b].tiers.slice(0, t.n).map(x => x.fx); }
  function profile(save) { const trees = {}; ORDER.forEach(k => { trees[k] = treeFx(save, k); }); return { owned: ORDER.filter(k => owned(save, k)), recipes: recipes(save), trees, mods: mods(save) }; }

  // ---------- random numbers that come out the same for the same map ----------
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- a map: a winding road across the factory floor ----------
  function genMap(z, m) {
    const r = rng(z * 1009 + m * 97 + 29);
    const path = [], on = new Set(), key = (x, y) => x + ',' + y;
    let x = 0, y = 2 + Math.floor(r() * (ROWS - 4));
    const add = () => { path.push([x, y]); on.add(key(x, y)); };
    add();
    while (x < COLS - 1) {
      const run = 3 + Math.floor(r() * 3);
      for (let i = 0; i < run && x < COLS - 1; i++) { x++; add(); }
      if (x >= COLS - 2) continue;
      let ny; do { ny = 1 + Math.floor(r() * (ROWS - 2)); } while (Math.abs(ny - y) < 3);
      while (y !== ny) { y += Math.sign(ny - y); add(); }
    }
    const pts = [[-CELL, path[0][1] * CELL + CELL / 2]];
    for (let i = 0; i < path.length; i++) {
      const p = path[i], a = path[i - 1], b = path[i + 1];
      if (!a || !b || (a[0] - p[0]) !== (p[0] - b[0]) || (a[1] - p[1]) !== (p[1] - b[1])) pts.push([p[0] * CELL + CELL / 2, p[1] * CELL + CELL / 2]);
    }
    const last = path[path.length - 1]; pts.push([COLS * CELL + CELL, last[1] * CELL + CELL / 2]);
    const segs = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay); segs.push({ ax, ay, bx, by, len, at: tot }); tot += len; }
    // pillars and pallets that can't be built on
    const deco = [];
    for (let yy = 0; yy < ROWS; yy++) for (let xx = 0; xx < COLS; xx++) if (!on.has(key(xx, yy)) && r() < 0.04) deco.push({ x: xx, y: yy, k: r() < 0.5 ? 'pillar' : 'pallet' });
    const blocked = new Set(deco.map(d => key(d.x, d.y)));
    return { z, m, path, on, segs, len: tot, deco, free: (cx, cy) => cx >= 0 && cy >= 0 && cx < COLS && cy < ROWS && !on.has(key(cx, cy)) && !blocked.has(key(cx, cy)) };
  }
  function posAt(map, d) {
    const s = map.segs.find(g => d <= g.at + g.len) || map.segs[map.segs.length - 1];
    const k = s.len ? Math.min(1, Math.max(0, (d - s.at) / s.len)) : 0;
    return [s.ax + (s.bx - s.ax) * k, s.ay + (s.by - s.ay) * k];
  }
  // the point of the road closest to a cell, as a distance along the road
  function nearestOnRoad(map, px, py) {
    let best = 1e9, bd = 0;
    map.segs.forEach(s => { const vx = s.bx - s.ax, vy = s.by - s.ay, L2 = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((px - s.ax) * vx + (py - s.ay) * vy) / L2)), qx = s.ax + vx * k, qy = s.ay + vy * k, dd = Math.hypot(px - qx, py - qy); if (dd < best) { best = dd; bd = s.at + s.len * k; } });
    return { d: bd, dist: best };
  }

  // ---------- waves ----------
  const wavesIn = z => ZONES[z - 1].waves;
  const startScrap = z => Math.round(R.scrapBase * Math.pow(R.scrapGrow, z - 1));
  const waveXp = z => R.waveXpBase + R.waveXpPerZone * (z - 1);
  function makeWave(z, m, w) {
    const Z = ZONES[z - 1], W = Z.waves, r = rng(z * 7919 + m * 131 + w * 17);
    // the weak ones first; tougher pests join as the round goes on
    const pool = Z.pool.filter((t, i) => i < 2 || w > (i - 1) * Math.max(1, Math.floor(W / Z.pool.length)));
    const n = 6 + Math.floor(w * 1.15) + z;
    const list = [];
    for (let i = 0; i < n; i++) list.push(pool[Math.floor(r() * pool.length)]);
    const hpMul = (1 + R.hpWave * (w - 1) + R.hpWave2 * (w - 1) * (w - 1)) * Math.pow(R.hpZone, z - 1) * (1 + R.hpMap * m);
    const bMul = (1 + 0.04 * (w - 1)) * Math.pow(R.scrapGrow, z - 1);
    const out = list.map((t, i) => ({ t, at: i * Math.max(0.3, 0.9 - w * 0.015), hpMul, bMul }));
    if (w === W) {
      // the last wave: the toughest of the zone, doubled; on the zone's last map, its boss
      const tough = Z.pool.slice().sort((a, b) => ENEMIES[b].hp - ENEMIES[a].hp)[0], at = out.length ? out[out.length - 1].at : 0;
      for (let i = 0; i < 1 + Math.floor(z / 2); i++) out.push({ t: tough, at: at + 1 + i * 0.8, hpMul: hpMul * 2, bMul: bMul * 2 });
      const boss = R.bosses[z];
      if (boss && m === Z.maps.length - 1) out.push({ t: boss, at: at + 3, hpMul: Math.pow(hpMul, R.bossExp), bMul: 1 });
    }
    return out;
  }

  // ---------- a battle ----------
  function newBattle(z, m, prof, dev) {
    const map = genMap(z, m);
    return { z, m, map, W: wavesIn(z), wave: 0, active: false, queue: [], qt: 0, enemies: [], b: [], fx: [], shots: [], scrap: startScrap(z), lives: R.lives, t: 0, xp: 0, paw: 0, purr: 0, purrCd: 0, over: null,
      prof, nextId: 1, grid: {}, dirty: true, dev: dev ? { god: false } : null, kills: 0, leaks: 0 };
  }
  const at = (B, x, y) => B.grid[x + ',' + y];
  const neighbours = (B, b) => [0, 1, 2, 3].map(d => at(B, b.x + DX[d], b.y + DY[d])).filter(Boolean);
  const isWeapon = b => TOWERS[b.type].role === 'weapon';
  // weapon numbers: the definition, then the workshop branch, then the level bought in battle
  function baseStats(B, b) {
    const D = TOWERS[b.type], S = { type: D.type, dmg: D.dmg, rate: D.rate, range: D.range, min: D.min || 0, air: !!D.air, airX: D.airX || 1, pierce: D.pierce || 0, burst: 1, multi: D.multi || 1, splash: D.splash || 0, aoe: !!D.aoe,
      burn: D.burn || 0, spread: false, slow: D.slow || null, freeze: 0, freezeT: 0, shred: 0, stun: 0, cluster: 0, chain: D.chain || 0, chainKeep: false, pierceRes: 0, bots: D.bots || 0, botHp: D.botHp || 0, respawn: D.respawn || 0, heal: 0,
      use: D.use || 2, need: !!D.need, ammo: D.ammo || null, fed: D.fed || 1, aura: D.aura ? { rate: D.aura.rate, r: D.aura.r } : null, scrap: 0, waveScrap: 0, purrT: 1 };
    (B.prof.trees[b.type] || []).forEach(fx => Object.keys(fx).forEach(k => {
      const v = fx[k];
      if (k === 'auraRate') { if (S.aura) S.aura.rate += v; }
      else if (k === 'auraR') { if (S.aura) S.aura.r += v; }
      else if (k === 'burst') S.burst = Math.max(S.burst, v);
      else if (FX_MUL.includes(k)) S[k] *= v;
      else if (FX_ADD.includes(k)) S[k] += v;
      else S[k] = clone(v);
    }));
    S.dmg *= R.lvlDmg[b.lvl - 1]; S.range += 0.25 * (b.lvl - 1);
    return S;
  }
  // superchargers and amplifiers: each one's push grows with the size of its cluster and when it's fed
  function clusters(B) {
    if (!B.dirty) return; B.dirty = false;
    const seen = new Set();
    B.b.forEach(b => { b.cluster = 1; });
    B.b.filter(b => TOWERS[b.type].role === 'boost').forEach(b => {
      if (seen.has(b)) return;
      const group = [], todo = [b]; seen.add(b);
      while (todo.length) { const c = todo.pop(); group.push(c); neighbours(B, c).forEach(o => { if (o.type === b.type && !seen.has(o)) { seen.add(o); todo.push(o); } }); }
      group.forEach(c => { c.cluster = group.length; });
    });
    B.b.forEach(b => { b.S = isWeapon(b) ? baseStats(B, b) : null; });
  }
  function boostOf(B, b) {
    const D = TOWERS[b.type]; return D.power * (1 + R.clusterGain * (b.cluster - 1)) * (b.am > 0 ? D.fed || 1 : 1) * B.prof.mods.boost;
  }
  function weaponStats(B, b) {
    clusters(B);
    const S = Object.assign({}, b.S), cx = b.x * CELL + CELL / 2, cy = b.y * CELL + CELL / 2;
    let rateB = 0, dmgB = 0;
    B.b.forEach(o => {
      if (o === b) return; const OD = TOWERS[o.type], dist = Math.hypot(o.x * CELL + CELL / 2 - cx, o.y * CELL + CELL / 2 - cy) / CELL;
      if (OD.role === 'boost' && dist <= OD.r + 0.01) { if (OD.stat === 'rate') rateB += boostOf(B, o); else dmgB += boostOf(B, o); }
      if (o.S && o.S.aura && dist <= o.S.aura.r + 0.01) rateB += o.S.aura.rate;
    });
    rateB = Math.min(R.boostCap - 1, rateB); dmgB = Math.min(R.boostCap - 1, dmgB);
    if (B.purr > 0) rateB += 0.5;
    S.rate = S.rate / (1 + rateB); S.dmg = S.dmg * (1 + dmgB); S.rateB = rateB; S.dmgB = dmgB; S.rangePx = S.range * CELL;
    return S;
  }
  const upCost = b => !isWeapon(b) || b.lvl >= R.lvlDmg.length ? 0 : Math.round(TOWERS[b.type].cost * R.lvlCost[b.lvl - 1]);
  const refundOfB = b => isWeapon(b) ? Math.round(b.spent * 0.7) : b.spent;   // factory parts come back in full
  function place(B, type, x, y, dir) {
    const D = TOWERS[type]; if (!D || B.over || !B.prof.owned.includes(type)) return 'no';
    if (!B.map.free(x, y) || at(B, x, y)) return 'cell';
    if (D.unique && B.b.some(o => o.type === type)) return 'unique';
    if (B.scrap < D.cost && !(B.dev && B.dev.free)) return 'scrap';
    if (!(B.dev && B.dev.free)) B.scrap -= D.cost;
    const b = { id: B.nextId++, type, x, y, dir: dir | 0, lvl: 1, cd: 0, spent: D.cost, am: 0, out: [], buf: [], item: null, prog: 0, rr: 0, rec: D.role === 'fab' ? B.prof.recipes[0] || null : null, bots: [], kills: 0, dealt: 0 };
    B.b.push(b); B.grid[x + ',' + y] = b; B.dirty = true;
    return 'ok';
  }
  function remove(B, b) { B.scrap += refundOfB(b); B.b = B.b.filter(o => o !== b); delete B.grid[b.x + ',' + b.y]; B.dirty = true; }
  function upgrade(B, b) { const c = upCost(b); if (!c || B.scrap < c) return false; B.scrap -= c; b.spent += c; b.lvl++; B.dirty = true; return true; }
  function rotate(B, b, d) { if (TOWERS[b.type].role !== 'belt') return false; b.dir = d == null ? (b.dir + 1) % 4 : d; return true; }
  function setRecipe(B, b, k) { if (TOWERS[b.type].role !== 'fab' || !B.prof.recipes.includes(k)) return false; if (b.rec !== k) { b.rec = k; b.out = []; b.prog = 0; } return true; }
  function startWave(B) { if (B.active || B.over || B.wave >= B.W) return false; B.wave++; B.active = true; B.qt = 0; B.queue = makeWave(B.z, B.m, B.wave); return true; }
  const heroOf = B => B.b.find(b => TOWERS[b.type].hero);
  function purr(B) { const h = heroOf(B); if (B.purrCd > 0 || !h) return false; clusters(B); B.purr = 8 * h.S.purrT; B.purrCd = 50; return true; }

  // ---------- the factory: items made, carried and handed over ----------
  function wants(b, k) {
    const D = TOWERS[b.type];
    switch (D.role) {
      case 'belt': return !b.item;
      case 'dist': return b.buf.length < R.itemBuffer;
      case 'boost': return D.ammo === k && b.am <= (R.itemBuffer - 1) * 4;
      case 'weapon': { if (!b.S) return false; const u = b.S.use; return b.S.ammo === k && b.am + u <= R.itemBuffer * u; }
      default: return false;
    }
  }
  function give(b, k) {
    const D = TOWERS[b.type];
    if (D.role === 'belt') b.item = { k, p: 0 };
    else if (D.role === 'dist') b.buf.push(k);
    else if (D.role === 'boost') b.am += 4;              // one cell runs a booster for 4 seconds of a wave
    else b.am += b.S.use;                                // one item makes `use` shots
  }
  // can `to` take an item coming out of `from`? a conveyor won't take one from the cell it points to
  function takes(from, to, k) { if (TOWERS[to.type].role === 'belt' && to.x + DX[to.dir] === from.x && to.y + DY[to.dir] === from.y) return false; return wants(to, k); }
  function factory(B, dt) {
    clusters(B);
    const md = B.prof.mods;
    for (const b of B.b) {
      const D = TOWERS[b.type];
      if (D.role === 'fab' && b.rec) {
        const ext = Math.min(R.extMax, neighbours(B, b).filter(o => TOWERS[o.type].role === 'ext').length), E = ext ? TOWERS[neighbours(B, b).find(o => TOWERS[o.type].role === 'ext').type].boost || 0.5 : 0;
        b.rate = (1 + ext * E) * md.fabRate / D.rate;
        if (b.out.length < R.fabBuffer) { b.prog += dt * b.rate; if (b.prog >= 1) { b.prog -= 1; b.out.push(b.rec); } } else b.prog = Math.min(b.prog, 1);
        if (b.out.length) { const ns = neighbours(B, b); for (let i = 0; i < ns.length; i++) { const o = ns[(b.rr + i) % ns.length]; if (takes(b, o, b.out[0])) { give(o, b.out.shift()); b.rr = (b.rr + i + 1) % ns.length; break; } } }
      } else if (D.role === 'dist' && b.buf.length) {
        const ns = neighbours(B, b).filter(o => TOWERS[o.type].role !== 'belt' && TOWERS[o.type].role !== 'dist');
        for (let j = 0; j < b.buf.length; j++) { let done = false; for (let i = 0; i < ns.length; i++) { const o = ns[(b.rr + i) % ns.length]; if (wants(o, b.buf[j])) { give(o, b.buf.splice(j, 1)[0]); b.rr = (b.rr + i + 1) % Math.max(1, ns.length); done = true; break; } } if (done) break; }
      }
    }
    // conveyors: items slide one cell at a time, the ones furthest along first
    for (const b of B.b) {
      if (TOWERS[b.type].role !== 'belt' || !b.item) continue;
      b.item.p = Math.min(1, b.item.p + dt * (TOWERS[b.type].speed || 2) * md.beltSpeed);
      if (b.item.p < 1) continue;
      const o = at(B, b.x + DX[b.dir], b.y + DY[b.dir]);
      if (o && takes(b, o, b.item.k)) { const k = b.item.k; b.item = null; give(o, k); }
    }
  }

  // ---------- damage ----------
  // how much of a hit of this type lands on this pest (0: immune). Magic only hurts magic pests, and only magic hurts them.
  function resist(e, type, S) {
    const E = ENEMIES[e.t];
    if (type === 'magic') return E.magic ? 1 : 0;
    if (E.magic) return 0;
    let m = E.res[type]; if (m == null) m = 1;
    if (S && S.pierceRes && m < S.pierceRes) m = S.pierceRes;
    return m;
  }
  function hurt(B, e, amt, type, S, src) {
    const m = resist(e, type, S); if (m <= 0 || e.hp <= 0) return 0;
    const d = amt * m * (1 + (e.shredT > 0 ? e.shred : 0)); e.hp -= d; e.hit = 0.1; if (src) src.dealt += d;
    if (S) {
      if (S.slow && m > 0) { e.slowF = Math.max(e.slowT > 0 ? e.slowF : 0, S.slow.f); e.slowT = Math.max(e.slowT, S.slow.t); }
      if (S.shred) { e.shred = Math.max(e.shredT > 0 ? e.shred : 0, S.shred); e.shredT = 3; }
      if (S.burn) { const bd = S.burn * amt; if (bd > (e.burnT > 0 ? e.burnD : 0)) e.burnD = bd; e.burnT = 3; e.burnS = S; }
      if (S.stun && Math.random() < S.stun && !ENEMIES[e.t].boss) e.stunT = Math.max(e.stunT, 0.6);
      if (S.freeze && Math.random() < S.freeze && !ENEMIES[e.t].boss) { e.stunT = Math.max(e.stunT, 0.8 + S.freezeT); e.frozen = 1; }
    }
    return d;
  }

  function spawn(B, s) {
    const D = ENEMIES[s.t];
    B.enemies.push({ id: B.nextId++, t: s.t, hp: D.hp * s.hpMul, max: D.hp * s.hpMul, spd: D.spd * CELL, fly: !!D.fly, bounty: Math.round(D.bounty * s.bMul), leak: D.leak || 1, d: 0, x: -CELL, y: 0,
      slowF: 0, slowT: 0, stunT: 0, burnD: 0, burnT: 0, shred: 0, shredT: 0, hit: 0, block: null });
  }
  function spawnNow(B, t) { if (!ENEMIES[t]) return false; const w = Math.max(1, B.wave); spawn(B, { t, hpMul: (1 + R.hpWave * (w - 1)) * Math.pow(R.hpZone, B.z - 1), bMul: 1 }); return true; }

  function fire(B, b, S, cx, cy, targets, fedX) {
    const D = TOWERS[b.type], dmgOf = e => S.dmg * fedX * (e.fly ? S.airX : 1);
    if (S.aoe) { targets.forEach(e => hurt(B, e, dmgOf(e), S.type, S, b)); B.fx.push({ k: S.type === 'ice' ? 'frost' : S.type === 'magic' ? 'arc' : 'flame', x: cx, y: cy, r: S.rangePx, t: 0.3 }); return; }
    const picks = targets.slice(0, S.multi);
    for (let shot = 0; shot < S.burst; shot++) for (const e of picks) {
      if (S.chain) {
        let cur = e, m = 1, px = cx, py = cy; const hitSet = new Set();
        for (let j = 0; j <= S.chain && cur; j++) {
          hurt(B, cur, dmgOf(cur) * m, S.type, S, b); hitSet.add(cur); B.fx.push({ k: 'zap', x: px, y: py, x2: cur.x, y2: cur.y, t: 0.2 }); px = cur.x; py = cur.y;
          if (!S.chainKeep) m *= 0.75;
          const from = cur; cur = B.enemies.filter(o => o.hp > 0 && !hitSet.has(o) && resist(o, S.type, S) > 0 && Math.hypot(o.x - from.x, o.y - from.y) < CELL * 1.8).sort((a, c) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(c.x - from.x, c.y - from.y))[0];
        }
      } else if (S.pierce) {
        const ang = Math.atan2(e.y - cy, e.x - cx), reach = S.rangePx * 1.5;
        const hits = B.enemies.filter(o => o.hp > 0 && (!o.fly || S.air)).map(o => { const dx = o.x - cx, dy = o.y - cy; return { o, along: dx * Math.cos(ang) + dy * Math.sin(ang), off: Math.abs(-dx * Math.sin(ang) + dy * Math.cos(ang)) }; })
          .filter(h => h.along > 0 && h.along < reach && h.off < 14).sort((a, c) => a.along - c.along).slice(0, S.pierce);
        hits.forEach(h => hurt(B, h.o, dmgOf(h.o), S.type, S, b));
        B.fx.push({ k: 'bolt', x: cx, y: cy, x2: cx + Math.cos(ang) * reach, y2: cy + Math.sin(ang) * reach, t: 0.2, fed: fedX > 1 });
      } else if (S.splash) {
        const blast = (x, y, dm, rr) => { B.enemies.forEach(o => { if (o.hp > 0 && (!o.fly || S.air) && Math.hypot(o.x - x, o.y - y) <= rr) hurt(B, o, dm * (o.fly ? S.airX : 1), S.type, S, b); }); B.fx.push({ k: S.type === 'explosive' ? 'boom' : 'thud', x, y, r: rr, t: 0.35 }); };
        B.shots.push({ x: cx, y: cy, tx: e.x, ty: e.y, e, t: 0, dur: D.airX ? 0.35 : D.type === 'explosive' ? 0.6 : 0.45, arc: !e.fly, hit: () => {
          blast(e.x, e.y, S.dmg * fedX, S.splash * CELL);
          for (let i = 0; i < S.cluster; i++) { const a = Math.random() * 6.28, rr = (0.6 + Math.random() * 0.8) * CELL; blast(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr, S.dmg * fedX * 0.4, CELL * 0.6); }
        }, k: D.airX ? 'missile' : 'shell' });
      } else {
        hurt(B, e, dmgOf(e), S.type, S, b);
        B.fx.push({ k: D.hero ? 'paw' : S.type === 'ice' ? 'frostline' : 'shot', x: cx, y: cy, x2: e.x, y2: e.y, t: 0.14 });
      }
    }
  }

  // ---------- robots from the barracks ----------
  function bots(B, b, S, dt) {
    const want = Math.round(S.bots), cx = b.x * CELL + CELL / 2, cy = b.y * CELL + CELL / 2;
    if (b.rally == null) { const n = nearestOnRoad(B.map, cx, cy); b.rally = n.dist <= S.rangePx + CELL / 2 ? n.d : -1; }
    if (b.rally < 0) return;
    while (b.bots.length < want) b.bots.push({ hp: 0, max: 0, dead: 0.01, cd: 0, foe: null, off: (b.bots.length - (want - 1) / 2) * CELL * 0.45 });
    if (b.bots.length > want) b.bots.length = want;
    const fedX = b.am >= 1 ? S.fed : 1;
    for (const r of b.bots) {
      const max = S.botHp * fedX;
      if (r.dead > 0) { r.dead -= dt; if (r.dead <= 0) { r.hp = r.max = max; r.foe = null; } continue; }
      r.max = max; if (S.heal) r.hp = Math.min(r.max, r.hp + r.max * S.heal * dt);
      const home = b.rally + r.off, p = posAt(B.map, home); r.x = p[0]; r.y = p[1];
      if (r.foe && (r.foe.hp <= 0 || r.foe.done)) r.foe = null;
      if (!r.foe) { r.foe = B.enemies.find(e => e.hp > 0 && !e.block && (!e.fly || S.air) && Math.abs(e.d - home) < CELL * 0.6); if (r.foe && !r.foe.fly) r.foe.block = r; }
      if (r.foe) {
        const e = r.foe; r.x = e.x - 8; r.y = e.y;
        r.cd -= dt; if (r.cd <= 0) { r.cd = S.rate; if (fedX > 1) b.am = Math.max(0, b.am - 1); hurt(B, e, S.dmg * fedX, S.type, S, b); B.fx.push({ k: 'punch', x: e.x, y: e.y, t: 0.15 }); }
        if (!e.fly) r.hp -= ENEMIES[e.t].atk * dt;
        if (r.hp <= 0) { r.dead = S.respawn; if (e.block === r) e.block = null; r.foe = null; B.fx.push({ k: 'scrapfx', x: r.x, y: r.y, t: 0.4 }); }
      }
    }
  }

  function step(B, dt) {
    if (B.over) return;
    B.t += dt; if (B.purr > 0) B.purr = Math.max(0, B.purr - dt); if (B.purrCd > 0) B.purrCd = Math.max(0, B.purrCd - dt);
    if (B.active) { B.qt += dt; while (B.queue.length && B.queue[0].at <= B.qt) spawn(B, B.queue.shift()); }
    factory(B, dt);
    // pests move (unless a robot holds them, or they're stunned); burning ones burn
    for (const e of B.enemies) {
      if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slowF = 0; }
      if (e.shredT > 0) e.shredT -= dt;
      if (e.stunT > 0) { e.stunT -= dt; if (e.stunT <= 0) e.frozen = 0; }
      if (e.burnT > 0) { e.burnT -= dt; hurt(B, e, e.burnD * dt, 'fire', e.burnS && e.burnS.pierceRes ? { pierceRes: e.burnS.pierceRes } : null, null);
        if (e.burnS && e.burnS.spread) B.enemies.forEach(o => { if (o !== e && !(o.burnT > 0) && Math.hypot(o.x - e.x, o.y - e.y) < CELL * 0.9) { o.burnD = e.burnD * 0.6; o.burnT = 2; o.burnS = null; } }); }
      if (e.block && (e.block.dead > 0 || e.block.foe !== e)) e.block = null;
      if (!e.block && !(e.stunT > 0)) e.d += e.spd * (1 - e.slowF) * dt;
      const p = posAt(B.map, e.d); e.x = p[0]; e.y = p[1];
      if (e.hit > 0) e.hit -= dt;
    }
    // weapons
    for (const b of B.b) {
      if (!isWeapon(b)) { if (TOWERS[b.type].role === 'boost' && B.active && b.am > 0) b.am = Math.max(0, b.am - dt); continue; }
      const S = weaponStats(B, b), cx = b.x * CELL + CELL / 2, cy = b.y * CELL + CELL / 2;
      if (S.bots) { bots(B, b, S, dt); continue; }
      b.cd -= dt; if (b.cd > 0) continue;
      if (S.need && b.am < 1) { b.starved = true; continue; }
      b.starved = false;
      const inR = B.enemies.filter(e => { if (e.hp <= 0 || (e.fly && !S.air) || resist(e, S.type, S) <= 0) return false; const dd = Math.hypot(e.x - cx, e.y - cy); return dd <= S.rangePx && dd >= S.min * CELL; }).sort((a, c) => c.d - a.d);
      if (!inR.length) continue;
      b.cd = S.rate;
      let fedX = 1; if (S.ammo && b.am >= 1) { b.am -= 1; fedX = S.need ? 1 : S.fed; }
      b.aim = Math.atan2(inR[0].y - cy, inR[0].x - cx);
      fire(B, b, S, cx, cy, inR, fedX);
    }
    // shells and missiles in flight
    for (const s of B.shots) { s.t += dt; if (s.e.hp > 0 && !s.e.done) { s.tx = s.e.x; s.ty = s.e.y; } if (s.t >= s.dur) { s.done = true; if (s.e.hp > 0 && !s.e.done) s.hit(); } }
    B.shots = B.shots.filter(s => !s.done);
    // the fallen and the ones who got through
    const hero = heroOf(B);
    for (const e of B.enemies) {
      if (e.hp <= 0 && !e.done) {
        e.done = true; B.kills++;
        let v = e.bounty; if (hero && hero.S && hero.S.scrap && Math.hypot(e.x - hero.x * CELL - CELL / 2, e.y - hero.y * CELL - CELL / 2) <= hero.S.aura.r * CELL) v = Math.round(v * (1 + hero.S.scrap));
        B.scrap += v; B.fx.push({ k: 'coin', x: e.x, y: e.y, t: 0.7, v });
      } else if (!e.done && e.d >= B.map.len) { e.done = true; B.leaks += e.leak; if (!(B.dev && B.dev.god)) B.lives -= e.leak; B.fx.push({ k: 'leak', t: 0.6 }); }
    }
    B.enemies = B.enemies.filter(e => !e.done);
    B.fx.forEach(f => { f.t -= dt; }); B.fx = B.fx.filter(f => f.t > 0);
    if (B.lives <= 0) { B.lives = 0; B.over = 'lost'; B.active = false; return; }
    if (B.active && !B.queue.length && !B.enemies.length) endWave(B);
  }
  function endWave(B) {
    B.active = false; B.xp += waveXp(B.z);
    const hero = heroOf(B); B.scrap += R.scrapWave + R.scrapWavePer * B.wave + (hero && hero.S ? hero.S.waveScrap : 0);
    B.lastWaveXp = waveXp(B.z);
    if (B.wave >= B.W) { B.over = 'won'; B.paw = R.pawPerRound; B.stars = B.lives >= R.lives * 0.9 ? 3 : B.lives >= R.lives * 0.5 ? 2 : 1; }
  }
  // dev mode: finish the wave on the spot
  function winWave(B) { if (B.over) return false; if (!B.active && !startWave(B)) return false; B.queue = []; B.enemies = []; endWave(B); return true; }

  const API = { CELL, COLS, ROWS, DX, DY, ENGINE, SAVE_V, validate, use, upgradeSave, freshSave, cleanSave, levelOf, levelAt, zoneOpen, mapOpen, topZone, cleared, owned, givenBy, recipes, mods, canResearch, doResearch,
    tierCost, canTier, buyTier, refundOf, respec, treeFx, profile, rng, genMap, posAt, makeWave, wavesIn, startScrap, waveXp, newBattle, at, neighbours, isWeapon, baseStats, weaponStats, boostOf, clusters, upCost, refundOfB,
    place, remove, upgrade, rotate, setRecipe, startWave, purr, heroOf, step, resist, spawnNow, winWave, endWave };
  Object.defineProperties(API, { TOWERS: { get: () => TOWERS }, ORDER: { get: () => ORDER }, ENEMIES: { get: () => ENEMIES }, ITEMS: { get: () => ITEMS }, RESEARCH: { get: () => RESEARCH }, ZONES: { get: () => ZONES }, TYPES: { get: () => TYPES },
    RULES: { get: () => R }, PACK: { get: () => PACK }, DEV: { get: () => DEV }, ready: { get: () => !!R } });
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.FS_KIBBLE_CORE = API;
})(typeof window !== 'undefined' ? window : globalThis);
