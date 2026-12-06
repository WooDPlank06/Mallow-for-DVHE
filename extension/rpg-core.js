/* The rpg kit's rules: checks a game or episode file (data only, never code), then runs the story (scenes, choices,
   ability checks, effects) and the turn-based fights on a grid. No drawing here: rpg.js draws and handles clicks.
   Every random roll goes through an rng the caller passes, so a test can replay a fight exactly. */
(function (root) {
  const ENGINE = 1;
  const STATS = ['might', 'finesse', 'wits', 'presence'];
  const SKILLS = { athletics: 'might', stealth: 'finesse', sleight: 'finesse', insight: 'wits', lore: 'wits', perception: 'wits', persuade: 'presence', deceive: 'presence', intimidate: 'presence' };
  const CONDS = ['prone', 'soaked', 'slowed', 'inked', 'bound', 'hidden', 'stunned', 'rallied', 'frightened'];
  const AIS = ['brute', 'archer', 'support', 'coward'];
  const TILES = '.#~c^B';          // floor, wall, canal, crate (cover), high ground, bell
  const PROF = 2;

  // ---------- small checks ----------
  const isNum = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
  const isStr = (v, n) => typeof v === 'string' && v.length <= n;
  const isId = v => typeof v === 'string' && /^[a-z][a-z0-9_]{0,23}$/.test(v);
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const isCol = v => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);
  const isDice = v => typeof v === 'string' && /^(\d{1,2}d(4|6|8|10|12|20))?([+-](\d{1,3}|might|finesse|wits|presence))*$/.test(v) && v.length > 0 && v.length <= 30;
  const clone = v => JSON.parse(JSON.stringify(v));
  const pick = (o, ks) => { const r = {}; ks.forEach(k => { if (o[k] !== undefined) r[k] = clone(o[k]); }); return r; };
  let why = '';
  const no = w => { why = w; return null; };

  // what a condition may test, and what an effect may do
  function condOk(c) {
    if (c == null) return true;
    if (!isObj(c)) return false;
    return Object.keys(c).every(k => {
      const v = c[k];
      if (k === 'flag' || k === 'noflag' || k === 'cls' || k === 'bg' || k === 'has' || k === 'inParty') return isId(v);
      if (k === 'minFray' || k === 'maxFray') return isNum(v, 0, 10);
      if (k === 'minApproval' || k === 'maxApproval') return Array.isArray(v) && v.length === 2 && isId(v[0]) && isNum(v[1], -100, 100);
      return false;
    });
  }
  function effectsOk(list) {
    if (list == null) return true;
    if (!Array.isArray(list) || list.length > 20) return false;
    return list.every(e => isObj(e) && Object.keys(e).length >= 1 && Object.keys(e).every(k => {
      const v = e[k];
      if (k === 'flag' || k === 'unflag' || k === 'join' || k === 'leave' || k === 'item') return isId(v);
      if (k === 'journal') return isStr(v, 200);
      if (k === 'approve') return Array.isArray(v) && v.length === 2 && isId(v[0]) && isNum(v[1], -50, 50);
      if (k === 'fray' || k === 'insp') return isNum(v, -10, 10);
      if (k === 'gold') return isNum(v, -1e4, 1e4);
      if (k === 'heal') return v === 'all';
      if (k === 'count') return isNum(v, 1, 9);
      return false;
    }));
  }
  const portraitOk = p => isObj(p) && isCol(p.skin) && isCol(p.hair) && isCol(p.cloth) && (p.accent == null || isCol(p.accent)) && (p.style == null || isNum(p.style, 0, 5)) && (p.kind == null || ['person', 'cat', 'thread'].includes(p.kind));

  // ---------- an episode: scenes, maps and fights ----------
  const NODE_T = ['say', 'choice', 'explore', 'fight', 'create', 'end'];
  function checkEpisode(ep, G) {
    if (!isObj(ep) || !isNum(ep.n, 1, 999) || !isStr(ep.title, 80) || !isId(ep.start) || !isObj(ep.nodes) || Object.keys(ep.nodes).length > 400) return no('episode');
    if (ep.recap != null && !(Array.isArray(ep.recap) && ep.recap.length <= 8 && ep.recap.every(r => isObj(r) && isStr(r.text, 300) && condOk(r.if)))) return no('episode.recap');
    const ids = Object.keys(ep.nodes), has = k => k === '@back' || ids.includes(k);
    if (!has(ep.start)) return no('episode.start');
    // without the game (an episode file checked on its own), names and enemies are checked when the episode is loaded
    const who = k => k === 'narrator' || k === 'hero' || (G ? (G.cast && G.cast[k]) || (ep.cast && ep.cast[k]) : isId(k));
    if (ep.cast != null && !(isObj(ep.cast) && Object.keys(ep.cast).every(k => isId(k) && isObj(ep.cast[k]) && isStr(ep.cast[k].name, 40) && portraitOk(ep.cast[k].portrait)))) return no('episode.cast');
    for (const k of ids) {
      const n = ep.nodes[k], bad = no.bind(null, 'node ' + k);
      if (!isId(k) || !isObj(n) || !NODE_T.includes(n.t) || (n.bg != null && !isId(n.bg)) || !effectsOk(n.effects)) return bad();
      if (n.t === 'say') { if (!Array.isArray(n.lines) || !n.lines.length || n.lines.length > 20 || !n.lines.every(l => Array.isArray(l) && (l.length === 2 || (l.length === 3 && condOk(l[2]))) && who(l[0]) && isStr(l[1], 600)) || !has(n.next)) return bad(); }
      else if (n.t === 'choice') {
        if ((n.who != null && !who(n.who)) || (n.text != null && !isStr(n.text, 600)) || !Array.isArray(n.options) || !n.options.length || n.options.length > 6) return bad();
        for (const o of n.options) {
          if (!isObj(o) || !isStr(o.text, 300) || !condOk(o.if) || !effectsOk(o.effects) || !effectsOk(o.failEffects) || !has(o.next)) return bad();
          if (o.check != null && !(isObj(o.check) && SKILLS[o.check.skill] && isNum(o.check.dc, 2, 30) && has(o.fail))) return bad();
          if (o.fray != null && !isNum(o.fray, 1, 5)) return bad();
          if (o.react != null && !(isObj(o.react) && Object.keys(o.react).every(c => isId(c) && isStr(o.react[c], 200)))) return bad();
        }
      } else if (n.t === 'explore') {
        if (!isStr(n.text, 600) || !Array.isArray(n.points) || n.points.length > 8 || !n.points.every(p => isObj(p) && isId(p.id) && isStr(p.label, 80) && has(p.next) && condOk(p.if))) return bad();
        if (!isObj(n.leave) || !isStr(n.leave.label, 80) || !has(n.leave.next)) return bad();
      } else if (n.t === 'fight') { if (!ep.fights || !ep.fights[n.fight] || !has(n.win)) return bad(); }
      else if (n.t === 'create') { if (!has(n.next)) return bad(); }
      else if (n.t === 'end') { if (!isStr(n.text, 600)) return bad(); }
    }
    const fights = ep.fights || {};
    if (!isObj(fights) || Object.keys(fights).length > 10) return no('episode.fights');
    for (const k in fights) {
      const f = fights[k], bad = no.bind(null, 'fight ' + k);
      if (!isId(k) || !isObj(f) || !Array.isArray(f.map) || f.map.length < 4 || f.map.length > 12) return bad();
      const w = f.map[0].length; if (w < 6 || w > 16 || !f.map.every(r => typeof r === 'string' && r.length === w && [...r].every(c => TILES.includes(c)))) return bad();
      const inMap = ([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < w && y < f.map.length && '.^'.includes(f.map[y][x]);
      if (!Array.isArray(f.party) || f.party.length < 1 || f.party.length > 4 || !f.party.every(p => Array.isArray(p) && inMap(p))) return bad();
      if (!Array.isArray(f.foes) || !f.foes.length || f.foes.length > 12 || !f.foes.every(o => isObj(o) && (G ? G.enemies && G.enemies[o.id] : isId(o.id)) && inMap([o.x, o.y]) && condOk(o.if) && (o.flagIfFled == null || isId(o.flagIfFled)))) return bad();
      if (f.bellIf != null && !condOk(f.bellIf)) return bad();
      if (f.first != null && !['party', 'foes'].includes(f.first)) return bad();
      if (f.intro != null && !isStr(f.intro, 400)) return bad();
    }
    const fr = (ep.text && ep.text.fr) || {}; if (!isObj(fr) || Object.keys(fr).length > 4000 || !Object.keys(fr).every(s => isStr(s, 700) && isStr(fr[s], 900))) return no('episode.text');
    return { n: ep.n, title: ep.title, title_fr: isStr(ep.title_fr, 80) ? ep.title_fr : '', start: ep.start, recap: clone(ep.recap || []), cast: clone(ep.cast || {}), nodes: clone(ep.nodes), fights: clone(fights), text: { fr: Object.assign({}, fr) } };
  }

  // ---------- the game file ----------
  function validate(p) {
    why = '';
    if (!isObj(p) || p.format !== 'bpdvhe-rpg' || !isStr(p.version, 20) || !isNum(p.engine, 1, 1000)) return no('format');
    if (p.engine > ENGINE) return no('engine-new');
    const moves = p.moves; if (!isObj(moves) || Object.keys(moves).length > 80) return no('moves');
    for (const k in moves) {
      const m = moves[k];
      if (!isId(k) || !isObj(m) || !isStr(m.name, 40) || !isStr(m.d, 240) || !['melee', 'ranged', 'spell', 'heal', 'self', 'area'].includes(m.kind) || !['action', 'bonus'].includes(m.cost)) return no('move ' + k);
      if ((m.range != null && !isNum(m.range, 1, 12)) || (m.dmg != null && !isDice(m.dmg)) || (m.heal != null && !isDice(m.heal)) || (m.stat != null && !STATS.includes(m.stat)) || (m.uses != null && !isNum(m.uses, 1, 9))) return no('move ' + k);
      if ((m.cond != null && !(isObj(m.cond) && CONDS.includes(m.cond.id) && isNum(m.cond.turns, 1, 5) && (m.cond.to == null || ['target', 'self', 'adjacent', 'area', 'allies'].includes(m.cond.to)))) || (m.radius != null && !isNum(m.radius, 1, 3)) || (m.sneak != null && !isDice(m.sneak))) return no('move ' + k);
    }
    const classes = p.classes; if (!isObj(classes) || Object.keys(classes).length < 1 || Object.keys(classes).length > 8) return no('classes');
    for (const k in classes) {
      const c = classes[k];
      if (!isId(k) || !isObj(c) || !isStr(c.name, 30) || !isStr(c.blurb, 300) || !isNum(c.hp, 4, 40) || !isNum(c.def, 8, 22) || !isNum(c.speed, 3, 8) || !isObj(c.stats) || !STATS.every(s => isNum(c.stats[s], -2, 5))) return no('class ' + k);
      if (!Array.isArray(c.moves) || !c.moves.every(m => moves[m])) return no('class ' + k);
    }
    const bgs = p.backgrounds; if (!isObj(bgs) || Object.keys(bgs).length > 10 || !Object.keys(bgs).every(k => isId(k) && isObj(bgs[k]) && isStr(bgs[k].name, 40) && isStr(bgs[k].d, 200) && SKILLS[bgs[k].skill])) return no('backgrounds');
    const items = p.items || {}; if (!isObj(items) || !Object.keys(items).every(k => isId(k) && isObj(items[k]) && isStr(items[k].name, 40) && isStr(items[k].d, 200) && (items[k].heal == null || isDice(items[k].heal)))) return no('items');
    const enemies = p.enemies; if (!isObj(enemies) || Object.keys(enemies).length > 40) return no('enemies');
    for (const k in enemies) {
      const e = enemies[k];
      if (!isId(k) || !isObj(e) || !isStr(e.name, 40) || !isNum(e.hp, 1, 500) || !isNum(e.def, 5, 25) || !isNum(e.speed, 0, 8) || !isObj(e.stats) || !STATS.every(s => isNum(e.stats[s], -3, 8)) || !AIS.includes(e.ai) || !isCol(e.color) || !Array.isArray(e.moves) || !e.moves.length || !e.moves.every(m => moves[m])) return no('enemy ' + k);
    }
    const cast = p.cast; if (!isObj(cast) || Object.keys(cast).length > 40) return no('cast');
    for (const k in cast) { const c = cast[k]; if (!isId(k) || !isObj(c) || !isStr(c.name, 40) || !portraitOk(c.portrait) || (c.cls != null && !classes[c.cls]) || (c.stats != null && !(isObj(c.stats) && STATS.every(s => isNum(c.stats[s], -2, 5))))) return no('cast ' + k); }
    const comps = p.companions || []; if (!Array.isArray(comps) || !comps.every(k => cast[k] && cast[k].cls)) return no('companions');
    const looks = p.looks; if (!Array.isArray(looks) || looks.length < 1 || looks.length > 12 || !looks.every(portraitOk)) return no('looks');
    const G = { cast, enemies };
    const eps = p.episodes || []; if (!Array.isArray(eps) || eps.length > 30) return no('episodes');
    const episodes = []; for (const ep of eps) { const e = checkEpisode(ep, G); if (!e) return null; episodes.push(e); }
    const fr = (p.text && p.text.fr) || {}; if (!isObj(fr) || Object.keys(fr).length > 4000 || !Object.keys(fr).every(s => isStr(s, 700) && isStr(fr[s], 900))) return no('text');
    if (!isNum(p.seasonLength || 12, 1, 99) || !isNum(p.startGold || 0, 0, 1e4) || !isNum(p.goldPerClass == null ? 5 : p.goldPerClass, 0, 100)) return no('rules');
    return { format: 'bpdvhe-rpg', engine: p.engine, version: p.version, dev: p.dev === true, name: isStr(p.name, 60) ? p.name : 'RPG', seasonLength: p.seasonLength || 12, startGold: p.startGold || 0, goldPerClass: p.goldPerClass == null ? 5 : p.goldPerClass,
      moves: clone(moves), classes: clone(classes), backgrounds: clone(bgs), items: clone(items), enemies: clone(enemies), cast: clone(cast), companions: comps.slice(), looks: clone(looks), episodes, text: { fr: Object.assign({}, fr) } };
  }
  // an episode file's content is one episode, checked against the installed game
  function validateEpisode(c, G) { why = ''; const e = checkEpisode(c, G); return e; }

  // ---------- saves ----------
  const SAVE_V = 1;
  function freshSave(G) { return { v: SAVE_V, coins: G ? G.startGold : 0, xp: 0, xpTotal: 0, claimed: {}, insp: 2, fray: 0, level: 1, flags: {}, approval: {}, party: [], hero: null, items: {}, ep: { n: 1, node: '', done: {}, fight: '' }, hp: {}, journal: [], opts: { diff: 'balanced', auto: false }, stats: { fights: 0, won: 0, checks: 0 }, dev: { on: false } }; }
  function cleanSave(s, G) {
    const d = freshSave(G); if (!isObj(s)) return d;
    const n = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? +v : lo));
    d.coins = n(s.coins, 0, 1e7); d.insp = n(s.insp, 0, 4) | 0; d.fray = n(s.fray, 0, 10) | 0; d.level = n(s.level, 1, 20) | 0;
    if (isObj(s.flags)) Object.keys(s.flags).slice(0, 2000).forEach(k => { if (isId(k)) d.flags[k] = 1; });
    if (isObj(s.approval)) Object.keys(s.approval).forEach(k => { if (isId(k)) d.approval[k] = n(s.approval[k], -100, 100) | 0; });
    if (Array.isArray(s.party)) d.party = s.party.filter(k => k === 'hero' || isId(k)).slice(0, 4);
    if (isObj(s.hero) && isStr(s.hero.name, 30) && isId(s.hero.cls) && isId(s.hero.bg)) d.hero = { name: s.hero.name, cls: s.hero.cls, bg: s.hero.bg, look: n(s.hero.look, 0, 11) | 0 };
    if (isObj(s.items)) Object.keys(s.items).forEach(k => { if (isId(k)) { const c = n(s.items[k], 0, 99) | 0; if (c) d.items[k] = c; } });
    if (isObj(s.ep)) { d.ep.n = n(s.ep.n, 1, 999) | 0; d.ep.node = isId(s.ep.node) ? s.ep.node : ''; d.ep.fight = isId(s.ep.fight) ? s.ep.fight : ''; if (isId(s.ep.back)) d.ep.back = s.ep.back; if (isObj(s.ep.done)) Object.keys(s.ep.done).forEach(k => { if (/^\d{1,3}$/.test(k)) d.ep.done[k] = 1; }); }
    if (Array.isArray(s.journal)) d.journal = s.journal.filter(j => isObj(j) && isStr(j.t, 200) && isNum(j.ep, 1, 999)).slice(-200).map(j => ({ t: j.t, ep: j.ep }));
    if (isObj(s.claimed)) Object.keys(s.claimed).slice(-8000).forEach(k => { if (k.length < 200) d.claimed[k] = +s.claimed[k] || 1; });
    if (isObj(s.opts)) { d.opts.diff = ['story', 'balanced', 'tactician'].includes(s.opts.diff) ? s.opts.diff : 'balanced'; d.opts.auto = !!s.opts.auto; }
    if (isObj(s.stats)) ['fights', 'won', 'checks'].forEach(k => { d.stats[k] = n(s.stats[k], 0, 1e7) | 0; });
    if (isObj(s.dev)) d.dev.on = !!s.dev.on;
    return d;
  }

  // ---------- dice ----------
  // "1d8+might": the stat names read the roller's ability scores
  function roll(expr, stats, rng) {
    let total = 0; const dice = [];
    String(expr).replace(/([+-]?)(\d+d\d+|\d+|might|finesse|wits|presence)/g, (m, sign, term) => {
      const s = sign === '-' ? -1 : 1;
      if (/d/.test(term)) { const [c, f] = term.split('d').map(Number); for (let i = 0; i < c; i++) { const r = 1 + Math.floor(rng() * f); dice.push(r); total += s * r; } }
      else if (/^\d+$/.test(term)) total += s * +term;
      else total += s * ((stats && stats[term]) || 0);
      return m;
    });
    return { total: Math.max(0, total), dice };
  }
  const d20 = rng => 1 + Math.floor(rng() * 20);
  function rollD20(rng, adv) { const a = d20(rng); if (!adv) return { nat: a, rolls: [a] }; const b = d20(rng); return { nat: adv > 0 ? Math.max(a, b) : Math.min(a, b), rolls: [a, b] }; }

  // ---------- the story ----------
  // who is talking, what's true about the save, and what a choice does to it
  function heroStats(G, s) { const c = s.hero && G.classes[s.hero.cls]; return c ? c.stats : { might: 0, finesse: 0, wits: 0, presence: 0 }; }
  function skillBonus(G, s, skill) { const st = heroStats(G, s), bg = s.hero && G.backgrounds[s.hero.bg]; return (st[SKILLS[skill]] || 0) + (bg && bg.skill === skill ? PROF : 0); }
  function test(c, G, s) {
    if (!c) return true;
    for (const k in c) {
      const v = c[k];
      if (k === 'flag' && !s.flags[v]) return false;
      if (k === 'noflag' && s.flags[v]) return false;
      if (k === 'cls' && !(s.hero && s.hero.cls === v)) return false;
      if (k === 'bg' && !(s.hero && s.hero.bg === v)) return false;
      if (k === 'has' && !s.items[v]) return false;
      if (k === 'inParty' && !s.party.includes(v)) return false;
      if (k === 'minFray' && s.fray < v) return false;
      if (k === 'maxFray' && s.fray > v) return false;
      if (k === 'minApproval' && (s.approval[v[0]] || 0) < v[1]) return false;
      if (k === 'maxApproval' && (s.approval[v[0]] || 0) > v[1]) return false;
    }
    return true;
  }
  // returns what happened, for the screen to show ("Seren approves", "+10 gold")
  function apply(effects, G, s, epN) {
    const out = [];
    (effects || []).forEach(e => {
      if (e.flag) s.flags[e.flag] = 1;
      if (e.unflag) delete s.flags[e.unflag];
      if (e.approve) { const [c, v] = e.approve; if (s.party.includes(c) || !G.companions.includes(c)) { s.approval[c] = Math.max(-100, Math.min(100, (s.approval[c] || 0) + v)); out.push({ k: v >= 0 ? 'approves' : 'disapproves', who: c, v }); } }
      if (e.fray) { s.fray = Math.max(0, Math.min(10, s.fray + e.fray)); out.push({ k: 'fray', v: e.fray }); }
      if (e.insp) { s.insp = Math.max(0, Math.min(4, s.insp + e.insp)); out.push({ k: 'insp', v: e.insp }); }
      if (e.gold) { s.coins = Math.max(0, s.coins + e.gold); out.push({ k: 'gold', v: e.gold }); }
      if (e.item) { const c = e.count || 1; s.items[e.item] = (s.items[e.item] || 0) + c; out.push({ k: 'item', item: e.item, v: c }); }
      if (e.join && !s.party.includes(e.join) && s.party.length < 4) { s.party.push(e.join); if (s.approval[e.join] == null) s.approval[e.join] = 0; out.push({ k: 'join', who: e.join }); }
      if (e.leave) { s.party = s.party.filter(p => p !== e.leave); out.push({ k: 'leave', who: e.leave }); }
      if (e.heal) s.hp = {};
      if (e.journal) { s.journal.push({ t: e.journal, ep: epN || s.ep.n }); out.push({ k: 'journal', t: e.journal }); }
    });
    return out;
  }
  // an ability check: d20 + ability + 2 if the background is trained in it, against a number the player sees
  function check(G, s, skill, dc, rng, adv) {
    const r = rollD20(rng, adv), bonus = skillBonus(G, s, skill), total = r.nat + bonus;
    return { skill, dc, nat: r.nat, rolls: r.rolls, bonus, total, ok: r.nat === 20 || (r.nat !== 1 && total >= dc) };
  }

  // ---------- fights ----------
  const DX8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const DIFF = { story: { hp: 0.6, hit: -3 }, balanced: { hp: 1, hit: 0 }, tactician: { hp: 1.3, hit: 2 } };
  function memberUnit(G, s, id, i) {
    const isHero = id === 'hero', c = isHero ? null : G.cast[id], cls = G.classes[isHero ? s.hero.cls : c.cls];
    const lvl = s.level, max = cls.hp + (lvl - 1) * Math.ceil(cls.hp / 2), stats = Object.assign({}, cls.stats, (c && c.stats) || {});
    return { id, side: 'party', name: isHero ? s.hero.name : c.name, cls: isHero ? s.hero.cls : c.cls, max, hp: Math.min(max, s.hp[id] == null ? max : s.hp[id]), def: cls.def, speed: cls.speed, stats, moves: cls.moves.slice(), uses: {}, conds: {}, ai: 'brute', x: 0, y: 0, down: false, idx: i };
  }
  function newFight(G, ep, fightId, s, rng) {
    const F = ep.fights[fightId], diff = DIFF[s.opts.diff] || DIFF.balanced;
    const B = { id: fightId, map: F.map.slice(), w: F.map[0].length, h: F.map.length, units: [], order: [], turn: -1, round: 0, log: [], over: null, cur: null, fled: [], bell: !!(F.bellIf && test(F.bellIf, G, s)), bellRung: false, diff: s.opts.diff };
    if (!B.bell) B.map = B.map.map(r => r.replace(/B/g, '#'));
    s.party.forEach((id, i) => { const u = memberUnit(G, s, id, i), p = F.party[i] || F.party[0]; u.x = p[0]; u.y = p[1]; B.units.push(u); });
    let n = 0;
    F.foes.forEach(o => {
      if (!test(o.if, G, s)) return;
      const E = G.enemies[o.id], hp = Math.max(1, Math.round(E.hp * diff.hp));
      B.units.push({ id: 'f' + (n++), kind: o.id, side: 'foe', name: E.name, max: hp, hp, def: E.def, speed: E.speed, stats: Object.assign({}, E.stats), moves: E.moves.slice(), uses: {}, conds: {}, ai: E.ai, x: o.x, y: o.y, down: false, color: E.color, flagIfFled: o.flagIfFled || '' });
    });
    // initiative: d20 + Finesse, party first on ties
    B.units.forEach(u => { u.init = d20(rng) + (u.stats.finesse || 0) + (u.side === 'party' ? 0.5 : 0); });
    // a fight the party starts (or walks into) can give one side the first moves: that side acts first, in its own initiative order
    const first = F.first === 'party' ? 'party' : F.first === 'foes' ? 'foe' : '';
    B.order = B.units.slice().sort((a, b) => (first ? (b.side === first) - (a.side === first) : 0) || b.init - a.init).map(u => u.id);
    B.log.push({ k: 'init', order: B.order.slice() });
    nextTurn(B, G, rng);
    return B;
  }
  const unit = (B, id) => B.units.find(u => u.id === id);
  const tile = (B, x, y) => (x < 0 || y < 0 || x >= B.w || y >= B.h) ? '#' : B.map[y][x];
  const occupied = (B, x, y, except) => B.units.some(u => u !== except && !u.down && !u.gone && u.x === x && u.y === y);
  const walkable = (B, x, y) => '.^'.includes(tile(B, x, y));
  const alive = (B, side) => B.units.filter(u => u.side === side && !u.down && !u.gone);
  function speedOf(u) { let s = u.speed; if (u.conds.slowed) s = Math.floor(s / 2); if (u.conds.bound) s = 0; return s; }
  // every tile a unit can reach this turn (8 directions, 1 tile per step), with the path cost
  function reach(B, u, budget) {
    const best = {}, q = [[u.x, u.y, 0]]; best[u.x + ',' + u.y] = 0;
    while (q.length) {
      const [x, y, c] = q.shift();
      if (c >= budget) continue;
      for (const [dx, dy] of DX8) {
        const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
        if (!walkable(B, nx, ny) || occupied(B, nx, ny, u)) continue;
        // no cutting corners past walls
        if (dx && dy && (!walkable(B, x + dx, y) && !walkable(B, x, y + dy))) continue;
        if (best[k] != null && best[k] <= c + 1) continue;
        best[k] = c + 1; q.push([nx, ny, c + 1]);
      }
    }
    return best;
  }
  // a straight line between two tiles: walls block it, crates give cover
  function line(B, a, b) {
    let x0 = a.x, y0 = a.y; const x1 = b.x, y1 = b.y, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy, cover = false;
    while (!(x0 === x1 && y0 === y1)) {
      const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; }
      if (x0 === x1 && y0 === y1) break;
      const t = tile(B, x0, y0); if (t === '#' || t === 'B') return { see: false }; if (t === 'c') cover = true;
    }
    return { see: true, cover };
  }
  const moveOf = (G, id) => G.moves[id];
  const usesLeft = (G, u, id) => { const m = G.moves[id]; return m.uses == null ? Infinity : m.uses - (u.uses[id] || 0); };
  // can u use this move on that target (a unit, or a tile for an area)?
  function canUse(B, G, u, id, t) {
    const m = G.moves[id]; if (!m || u.down || usesLeft(G, u, id) <= 0) return false;
    if (m.cost === 'action' ? !u.act : !u.bonus) return false;
    if (u.conds.stunned) return false;
    if (m.kind === 'self') return true;
    if (!t) return false;
    const range = m.range || 1, tx = t.x, ty = t.y, d = Math.max(Math.abs(u.x - tx), Math.abs(u.y - ty));
    if (d > range) return false;
    if (m.kind === 'area') return d === 0 || line(B, u, t).see;
    if (m.kind === 'heal') return !!t.side && !t.gone && t.side === u.side;
    if (!t.side || t.down || t.gone) return false;
    if (t.side === u.side) return false;
    if (m.kind !== 'melee' && !line(B, u, t).see) return false;
    return true;
  }
  function advOf(B, u, t, m) {
    let a = 0;
    if (u.conds.hidden) a++;
    if (u.conds.inked || u.conds.frightened) a--;
    if (t.conds.prone) a += m.kind === 'melee' ? 1 : -1;
    if (t.conds.stunned || t.conds.bound) a++;
    if (m.kind !== 'melee') { if (tile(B, u.x, u.y) === '^' && tile(B, t.x, t.y) !== '^') a++; if (line(B, u, t).cover) a--; }
    return Math.sign(a);
  }
  function hurt(B, t, n, who) {
    t.hp = Math.max(0, t.hp - n);
    if (t.hp > 0) return;
    if (t.side === 'party') { t.down = true; B.log.push({ k: 'down', who: t.id }); }
    else { t.gone = true; B.log.push({ k: 'defeated', who: t.id }); }
  }
  function addCond(t, c, turns) { t.conds[c] = Math.max(t.conds[c] || 0, turns); }
  // a shove: Might against Might; the loser is pushed 2 tiles, into the canal if it's there
  function shove(B, G, u, t, rng) {
    if (!u.act || dist(u, t) !== 1 || t.side === u.side || t.down || t.gone) return false;
    u.act = false;
    const a = rollD20(rng, 0).nat + (u.stats.might || 0), b = rollD20(rng, 0).nat + (t.stats.might || 0) + (t.conds.prone ? -5 : 0);
    const e = { k: 'shove', who: u.id, to: t.id, a, b, ok: a > b }; B.log.push(e);
    if (!e.ok) return true;
    delete u.conds.hidden;
    const dx = Math.sign(t.x - u.x), dy = Math.sign(t.y - u.y);
    for (let i = 0; i < 2; i++) {
      const nx = t.x + dx, ny = t.y + dy, tt = tile(B, nx, ny);
      if (tt === '~') { const r = roll('1d4', null, rng).total; hurt(B, t, r); addCond(t, 'soaked', 2); addCond(t, 'stunned', 1); e.canal = r; break; }
      if (tt === 'c') { const r = roll('1d4', null, rng).total; hurt(B, t, r); addCond(t, 'prone', 1); e.crate = r; break; }
      if (!walkable(B, nx, ny) || occupied(B, nx, ny, t)) break;
      t.x = nx; t.y = ny;
    }
    return true;
  }
  // the bell: ring it from next to it; everyone within 2 tiles is stunned for a turn (yourself included)
  function ringBell(B, u) {
    if (!B.bell || B.bellRung || !u.act) return false;
    let bx = -1, by = -1; for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (B.map[y][x] === 'B' && Math.max(Math.abs(u.x - x), Math.abs(u.y - y)) === 1) { bx = x; by = y; }
    if (bx < 0) return false;
    u.act = false; B.bellRung = true;
    const hit = B.units.filter(o => !o.down && !o.gone && Math.max(Math.abs(o.x - bx), Math.abs(o.y - by)) <= 2);
    hit.forEach(o => { if (o.side === 'foe' || o !== u) addCond(o, 'stunned', 1); });
    B.log.push({ k: 'bell', who: u.id, hit: hit.map(o => o.id) });
    return true;
  }
  // use a move; returns the log entry
  function use(B, G, u, id, t, rng) {
    if (!canUse(B, G, u, id, t)) return null;
    const m = G.moves[id], hitMod = u.side === 'foe' ? (DIFF[B.diff] || DIFF.balanced).hit : 0;
    if (m.cost === 'action') u.act = false; else u.bonus = false;
    if (m.uses != null) u.uses[id] = (u.uses[id] || 0) + 1;
    const e = { k: 'move', who: u.id, move: id, to: t && t.id, hits: [] }; B.log.push(e);
    const condTo = o => { if (m.cond) addCond(o, m.cond.id, m.cond.turns); };
    if (m.kind === 'self') {
      if (m.cond && m.cond.to === 'adjacent') B.units.filter(o => o.side !== u.side && !o.down && !o.gone && dist(o, u) === 1).forEach(o => { condTo(o); e.hits.push({ to: o.id, cond: m.cond.id }); });
      else if (m.cond && m.cond.to === 'allies') B.units.filter(o => o.side === u.side && !o.down && !o.gone && dist(o, u) <= 3).forEach(o => { condTo(o); e.hits.push({ to: o.id, cond: m.cond.id }); });
      else if (m.cond) { condTo(u); e.hits.push({ to: u.id, cond: m.cond.id }); }
      return e;
    }
    if (m.kind === 'heal') {
      const r = roll(m.heal || '1d8', u.stats, rng).total; t.hp = Math.min(t.max, t.hp + r); if (t.down && t.hp > 0) t.down = false;
      const bad = ['prone', 'slowed', 'inked', 'bound', 'frightened', 'soaked'].find(c => t.conds[c]); if (bad) delete t.conds[bad];
      e.hits.push({ to: t.id, heal: r, cured: bad || '' }); return e;
    }
    const targets = m.kind === 'area' ? B.units.filter(o => !o.down && !o.gone && o.side !== u.side && Math.max(Math.abs(o.x - t.x), Math.abs(o.y - t.y)) <= (m.radius || 1)) : [t];
    if (m.kind === 'area') e.at = [t.x, t.y];
    delete u.conds.hidden;
    for (const o of targets) {
      if (m.kind === 'area' && !m.dmg) { condTo(o); e.hits.push({ to: o.id, cond: m.cond && m.cond.id }); continue; }
      const adv = advOf(B, u, o, m), r = rollD20(rng, adv), bonus = (u.stats[m.stat || (m.kind === 'melee' ? 'might' : m.kind === 'spell' ? 'wits' : 'finesse')] || 0) + PROF + hitMod + (u.conds.rallied ? 2 : 0);
      const total = r.nat + bonus, hit = r.nat === 20 || (r.nat !== 1 && total >= o.def), crit = r.nat === 20;
      const h = { to: o.id, rolls: r.rolls, nat: r.nat, bonus, total, def: o.def, hit, crit, adv };
      if (hit) {
        let dmg = roll(m.dmg || '1d4', u.stats, rng).total;
        if (crit) dmg += roll((m.dmg || '1d4').replace(/[+-](\d+|might|finesse|wits|presence)/g, ''), null, rng).total;
        if (m.sneak && adv > 0) { const sn = roll(m.sneak, null, rng).total; dmg += sn; h.sneak = sn; }
        h.dmg = dmg; hurt(B, o, dmg, u);
        if (m.cond && !o.down && !o.gone) { condTo(o); h.cond = m.cond.id; }
        if (o.conds.stunned && o.side === 'foe' && hit) {} // a stunned foe stays stunned until its turn
      }
      e.hits.push(h);
    }
    return e;
  }
  function moveTo(B, u, x, y) {
    if (u.down || u.conds.stunned) return false;
    const r = reach(B, u, u.mp), c = r[x + ',' + y]; if (c == null || c === 0) return false;
    u.mp -= c; u.x = x; u.y = y; B.log.push({ k: 'walk', who: u.id, x, y }); return true;
  }
  function useItem(B, G, u, item, s, rng) {
    const I = G.items[item]; if (!I || !I.heal || !s.items[item] || !u.bonus || u.down) return null;
    u.bonus = false; s.items[item]--; if (!s.items[item]) delete s.items[item];
    const r = roll(I.heal, null, rng || Math.random).total; u.hp = Math.min(u.max, u.hp + r);
    const e = { k: 'item', who: u.id, item, heal: r }; B.log.push(e); return e;
  }
  // help a downed ally up (an action, from next to them)
  function helpUp(B, u, t) { if (!u.act || !t.down || t.side !== u.side || dist(u, t) !== 1) return false; u.act = false; t.down = false; t.hp = 1; B.log.push({ k: 'helpup', who: u.id, to: t.id }); return true; }
  function dash(B, u) { if (!u.act || u.conds.bound) return false; u.act = false; u.mp += speedOf(u); B.log.push({ k: 'dash', who: u.id }); return true; }
  function endState(B) {
    if (!alive(B, 'foe').length) B.over = 'won';
    else if (!alive(B, 'party').length) B.over = 'lost';
    return B.over;
  }
  function nextTurn(B, G, rng) {
    if (endState(B)) return null;
    for (let guard = 0; guard < 50; guard++) {
      B.turn = (B.turn + 1) % B.order.length; if (B.turn === 0) { B.round++; B.log.push({ k: 'round', n: B.round }); }
      const u = unit(B, B.order[B.turn]); if (!u || u.gone || u.down) continue;
      // conditions run out at the start of their owner's turn
      const stunned = !!u.conds.stunned, soaked = !!u.conds.soaked;
      Object.keys(u.conds).forEach(c => { if (c === 'hidden') return; u.conds[c]--; if (u.conds[c] <= 0) delete u.conds[c]; });
      u.act = true; u.bonus = true; u.mp = speedOf(u);
      if (u.conds.prone) { u.mp = Math.floor(u.mp / 2); delete u.conds.prone; }
      if (stunned) { u.act = false; u.bonus = false; u.mp = 0; B.log.push({ k: 'skip', who: u.id, why: soaked ? 'canal' : 'stunned' }); B.cur = u.id; continue; }
      B.cur = u.id; B.log.push({ k: 'turn', who: u.id });
      return u;
    }
    return null;
  }
  // whose turn it is now; null when the fight is over
  const current = B => B.over ? null : unit(B, B.cur);
  function endTurn(B, G, rng) { const u = current(B); if (u && u.conds.hidden) { u.conds.hidden--; if (u.conds.hidden <= 0) delete u.conds.hidden; } return nextTurn(B, G, rng); }

  // ---------- enemy (and auto companion) turns ----------
  function bestMove(B, G, u, kinds) { return u.moves.filter(id => kinds.includes(G.moves[id].kind) && usesLeft(G, u, id) > 0 && G.moves[id].cost === 'action'); }
  function aiTurn(B, G, rng) {
    const u = current(B); if (!u) return;
    const foes = B.units.filter(o => o.side !== u.side && !o.down && !o.gone);
    if (!foes.length) return;
    // a coward at a third of its health runs for the nearest edge, and is gone once it gets there
    if (u.ai === 'coward' && u.hp <= u.max / 3) {
      const r = reach(B, u, u.mp + (u.act ? speedOf(u) : 0)); let best = null;
      Object.keys(r).forEach(k => { const [x, y] = k.split(',').map(Number), d = Math.min(x, y, B.w - 1 - x, B.h - 1 - y); if (!best || d < best.d) best = { x, y, d }; });
      if (best) { if (r[best.x + ',' + best.y] > u.mp && u.act) dash(B, u); moveTo(B, u, best.x, best.y); }
      if (best && best.d === 0) { u.gone = true; B.fled.push(u.id); B.log.push({ k: 'fled', who: u.id, flag: u.flagIfFled }); }
      return;
    }
    // bonus moves first: a support rallies its allies once
    u.moves.forEach(id => { const m = G.moves[id]; if (m.cost === 'bonus' && m.kind === 'self' && canUse(B, G, u, id, null) && (m.cond && m.cond.to === 'allies' ? alive(B, u.side).length > 1 : u.hp < u.max)) use(B, G, u, id, null, rng); });
    // a healer looks after a badly hurt ally first, walking over if needed
    const heal = bestMove(B, G, u, ['heal'])[0];
    if (heal) {
      const hurtAlly = B.units.filter(o => o.side === u.side && !o.gone && (o.down || o.hp <= o.max / 2)).sort((a, b) => a.hp - b.hp)[0];
      if (hurtAlly) {
        if (!canUse(B, G, u, heal, hurtAlly)) { const r = reach(B, u, u.mp); let best = null; Object.keys(r).forEach(k => { const [x, y] = k.split(',').map(Number), d = Math.max(Math.abs(hurtAlly.x - x), Math.abs(hurtAlly.y - y)); if (d <= (G.moves[heal].range || 1) && (!best || r[k] < best.c)) best = { x, y, c: r[k] }; }); if (best) moveTo(B, u, best.x, best.y); }
        if (canUse(B, G, u, heal, hurtAlly)) { use(B, G, u, heal, hurtAlly, rng); return; }
      }
    }
    const ranged = bestMove(B, G, u, ['ranged', 'spell']), melee = bestMove(B, G, u, ['melee']);
    const near = foes.slice().sort((a, b) => dist(u, a) - dist(u, b) || a.hp - b.hp);
    const tryHit = () => {
      for (const id of ranged.concat(melee)) { const t = near.find(o => canUse(B, G, u, id, o)); if (t) { use(B, G, u, id, t, rng); return true; } }
      return false;
    };
    if (u.ai === 'archer' && ranged.length) {
      if (tryHit()) return;
      // find a tile that sees someone, high ground preferred
      const r = reach(B, u, u.mp); let best = null;
      Object.keys(r).forEach(k => { const [x, y] = k.split(',').map(Number), save = [u.x, u.y]; u.x = x; u.y = y; const sees = near.some(o => canUse(B, G, u, ranged[0], o)); u.x = save[0]; u.y = save[1]; if (!sees) return; const sc = (tile(B, x, y) === '^' ? 10 : 0) - r[k]; if (!best || sc > best.sc) best = { x, y, sc }; });
      if (best) { moveTo(B, u, best.x, best.y); tryHit(); return; }
    }
    if (tryHit()) return;
    // walk toward the nearest foe, ending next to them if possible
    const r = reach(B, u, u.mp); let best = null;
    Object.keys(r).forEach(k => { const [x, y] = k.split(',').map(Number); const d = Math.min(...near.map(o => Math.max(Math.abs(o.x - x), Math.abs(o.y - y)))); if (!best || d < best.d || (d === best.d && r[k] < best.c)) best = { x, y, d, c: r[k] }; });
    if (best && (best.x !== u.x || best.y !== u.y)) moveTo(B, u, best.x, best.y);
    if (!tryHit() && u.act && best && best.d > 1) { dash(B, u); const r2 = reach(B, u, u.mp); let b2 = null; Object.keys(r2).forEach(k => { const [x, y] = k.split(',').map(Number); const d = Math.min(...near.map(o => Math.max(Math.abs(o.x - x), Math.abs(o.y - y)))); if (!b2 || d < b2.d) b2 = { x, y, d }; }); if (b2) moveTo(B, u, b2.x, b2.y); }
  }
  // after a fight: health carries over to the next fight of the episode; who fled; the tally
  function settle(B, s) {
    B.units.filter(u => u.side === 'party').forEach(u => { s.hp[u.id] = Math.max(1, u.hp); });
    const flags = B.log.filter(e => e.k === 'fled' && e.flag).map(e => e.flag); flags.forEach(f => { s.flags[f] = 1; });
    s.stats.fights++; if (B.over === 'won') s.stats.won++;
    return flags;
  }

  const API = { ENGINE, SAVE_V, STATS, SKILLS, CONDS, PROF, validate, validateEpisode, why: () => why, freshSave, cleanSave, roll, rollD20, check, skillBonus, heroStats, test, apply,
    newFight, current, reach, canUse, use, moveTo, shove, ringBell, useItem, helpUp, dash, endTurn, aiTurn, settle, unit, tile, line, dist, usesLeft, speedOf, alive };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.FS_RPG_CORE = API;
})(typeof window !== 'undefined' ? window : globalThis);
