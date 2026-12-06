/* The rpg kit's screens: the title and episode list, character creation, dialogue with visible dice, places to
   explore, the turn-based fights (drawn on a canvas), the camp, the party, the journal and dev mode.
   The rules live in rpg-core.js; the story comes from the game file and its episode files. */
(function () {
  const C = window.FS_RPG_CORE; if (!C) return;
  const CELL = 48;
  let api = null, root = null, G = null, EPS = [], FR = {}, save = null, why = '', loaded = null;
  let view = 'title', node = '', line = 0, queue = [], afterQ = null, notes = [], B = null, ui = null, overlay = '', pendingRoll = null, timer = 0, losses = 0;
  const rng = Math.random;
  let seen = 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const T = s => (api && api.fr && FR[s]) || (api && api.T ? api.T(s) : s);
  const fmt = n => Math.round(n).toLocaleString(api && api.fr ? 'fr-FR' : 'en-GB');
  const persist = () => api.save(save);
  const SKILL_NAME = { athletics: 'Athletics', stealth: 'Stealth', sleight: 'Sleight of hand', insight: 'Insight', lore: 'Lore', perception: 'Perception', persuade: 'Persuasion', deceive: 'Deception', intimidate: 'Intimidation' };
  const STAT_NAME = { might: 'Might', finesse: 'Finesse', wits: 'Wits', presence: 'Presence' };
  const COND_NAME = { prone: 'Prone', soaked: 'Soaked', slowed: 'Slowed', inked: 'Inked', bound: 'Bound', hidden: 'Hidden', stunned: 'Stunned', rallied: 'Rallied', frightened: 'Frightened' };
  const sign = n => (n >= 0 ? '+' : '') + n;
  const ep = () => EPS.find(e => e.n === save.ep.n) || null;

  // ---------- portraits, drawn in code ----------
  const HAIR = [
    'M22 30c0-12 9-19 18-19s18 7 18 19c-4-6-10-9-18-9s-14 3-18 9z',
    'M21 34c-1-15 8-23 19-23s20 8 19 23c-3-3-4-9-4-12-5 4-12 6-21 4-5 3-10 5-13 8z',
    'M20 40c-2-18 7-29 20-29s22 11 20 29l-4-1c1-9-1-15-4-18-6 3-18 3-24 0-3 3-5 9-4 18z',
    'M23 27c2-10 9-15 17-15s15 5 17 15c-6-3-11-4-17-4s-11 1-17 4zM56 26c4 6 4 14 1 20l-3-1c2-6 2-12 2-19z',
    'M22 32c0-13 8-20 18-20s18 7 18 20l-6-6-3 4-4-5-5 5-4-5-4 5-3-4z',
    'M24 29c3-10 9-14 16-14s13 4 16 14c-10-5-22-5-32 0zM40 9c4 0 6 3 5 6h-10c-1-3 1-6 5-6z'];
  function portrait(id, P, size) {
    const s = size || 64;
    if (P && P.kind === 'cat') {
      const coat = id === 'mallow' && api.coat ? api.coat() : '';
      if (coat) return '<span class="rp-pic rp-cat" style="width:' + s + 'px;height:' + s + 'px">' + coat.replace(/^<svg/, '<svg width="' + s + '" height="' + Math.round(s * 104 / 156) + '"') + '</span>';
    }
    if (!P) return '<span class="rp-pic" style="width:' + s + 'px;height:' + s + 'px"></span>';
    const h = HAIR[(P.style || 0) % HAIR.length], acc = P.accent || P.hair;
    return '<svg class="rp-pic" width="' + s + '" height="' + s + '" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="39" fill="' + acc + '" opacity=".28"/>'
      + '<path d="M12 80c1-16 12-24 28-24s27 8 28 24z" fill="' + P.cloth + '"/><path d="M33 52h14v8c-4 3-10 3-14 0z" fill="' + P.skin + '"/>'
      + '<ellipse cx="40" cy="36" rx="16" ry="19" fill="' + P.skin + '"/><path d="' + h + '" fill="' + P.hair + '"/>'
      + '<circle cx="34" cy="38" r="1.9" fill="#1d1a18"/><circle cx="46" cy="38" r="1.9" fill="#1d1a18"/><path d="M36 46c2.5 2 5.5 2 8 0" fill="none" stroke="#7a4a3a" stroke-width="1.6" stroke-linecap="round"/>'
      + '<path d="M28 66c4 2 8 3 12 3" fill="none" stroke="' + acc + '" stroke-width="2.5" stroke-linecap="round"/></svg>';
  }
  const who = k => k === 'hero' ? { name: save.hero ? save.hero.name : T('you'), portrait: save.hero ? G.looks[save.hero.look] || G.looks[0] : null }
    : k === 'narrator' ? null : (ep() && ep().cast[k]) || G.cast[k] || null;

  // ---------- the frame ----------
  function header() {
    const e = ep(), lvl = save.level;
    const ins = [0, 1, 2, 3].map(i => '<i class="' + (i < save.insp ? 'on' : '') + '"></i>').join('');
    const fray = '<span class="rp-fray" title="' + esc(T('Fraying')) + ' ' + save.fray + '/10"><i style="width:' + save.fray * 10 + '%"></i></span>';
    return '<div class="rp-head"><div class="rp-title"><span class="rp-logo" aria-hidden="true"></span><div><h2>' + esc(T(G.name)) + '</h2><p>' + (e && view !== 'title' ? esc(T('Episode') + ' ' + e.n + ' · ' + ((api.fr && e.title_fr) || e.title)) : esc(T('Season 1'))) + '</p></div></div>'
      + '<div class="rp-stats">' + (save.hero ? '<span class="rp-stat"><small>' + T('Level') + '</small><b>' + lvl + '</b></span><span class="rp-stat"><small>' + T('Gold') + '</small><b>' + fmt(save.coins) + '</b></span>'
        + '<span class="rp-stat" title="' + esc(T('Each class you validate gives gold and Inspiration. Inspiration lets you reroll any d20.')) + '"><small>' + T('Inspiration') + '</small><span class="rp-ins">' + ins + '</span></span><span class="rp-stat"><small>' + T('Fraying') + '</small>' + fray + '</span>' : '') + '</div>'
      + '<div class="rp-tools">' + (save.hero ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-ov="party">' + T('Party') + '</button><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-ov="journal">' + T('Journal') + '</button>' : '')
      + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-ov="settings">' + T('Settings') + '</button>' + (G.dev ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-ov="dev">' + T('Dev mode') + '</button>' : '')
      + (view !== 'title' ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-home>' + T('Episodes') + '</button>' : '') + '</div></div>';
  }
  function draw() {
    if (!root) return;
    if (B && view === 'fight') return drawFight();
    const bg = view === 'scene' && ep() && ep().nodes[node] ? sceneBg() : 'title';
    root.innerHTML = '<div class="rp rp-bg-' + esc(bg) + '">' + header() + '<div class="rp-body">' + body() + '</div>' + notesHTML() + (overlay ? '<div class="rp-ov">' + overlayHTML() + '</div>' : '') + '</div>';
    const f = root.querySelector('[data-rp-focus]'); if (f) f.focus();
  }
  let lastBg = 'title';
  function sceneBg() { const n = ep().nodes[node]; if (n && n.bg) lastBg = n.bg; return lastBg; }
  function notesHTML() { if (!notes.length) return ''; const h = '<div class="rp-notes" aria-live="polite">' + notes.map(n => '<span class="rp-note rp-n-' + n.k + '">' + esc(n.txt) + '</span>').join('') + '</div>'; return h; }
  function note(out) {
    out.forEach(o => {
      const nm = o.who ? ((G.cast[o.who] && G.cast[o.who].name) || o.who) : '';
      const txt = o.k === 'approves' || o.k === 'disapproves' ? nm + ' ' + T(o.k) : o.k === 'fray' ? T('Fraying') + ' ' + sign(o.v) : o.k === 'insp' ? T('Inspiration') + ' ' + sign(o.v) : o.k === 'gold' ? sign(o.v) + ' ' + T('gold')
        : o.k === 'item' ? T(G.items[o.item] ? G.items[o.item].name : o.item) + ' ×' + o.v : o.k === 'join' ? nm + ' ' + T('joined the party') : o.k === 'leave' ? nm + ' ' + T('left the party') : o.k === 'journal' ? '✎ ' + T('Journal') : '';
      if (txt) notes.push({ k: o.k, txt });
    });
    notes = notes.slice(-4);
  }

  // ---------- title: the season's episodes ----------
  function titleHTML() {
    const done = save.ep.done, rows = [];
    for (let n = 1; n <= G.seasonLength; n++) {
      const e = EPS.find(x => x.n === n), fin = !!done[n], open = n === 1 || !!done[n - 1];
      const title = e ? ((api.fr && e.title_fr) || e.title) : T('Episode') + ' ' + n;
      const act = !e ? '<span class="rp-soon">' + T('Coming soon') + '</span>' : fin ? '<span class="rp-done">✓ ' + T('Finished') + '</span>' : open ? '<button type="button" class="fs-btn fs-btn-s" data-rp-play="' + n + '">' + T(save.ep.n === n && save.ep.node ? 'Continue' : 'Play') + '</button>' : '<span class="rp-lock">' + T('Finish the episode before.') + '</span>';
      rows.push('<li class="rp-ep' + (fin ? ' rp-fin' : '') + (!e ? ' rp-future' : '') + '"><span class="rp-epn">' + n + '</span><b>' + esc(title) + '</b>' + act + '</li>');
      if (!e && n > 1 && !EPS.find(x => x.n === n + 1)) { rows.push('<li class="rp-ep rp-future rp-more"><span class="rp-epn">…</span><b>' + T('Add the next episode file in Settings → Games when it comes out.') + '</b></li>'); break; }
    }
    return '<div class="rp-season"><h3>' + T('Episodes') + '</h3><ol class="rp-eps">' + rows.join('') + '</ol></div>';
  }
  function startEpisode(n) {
    const e = EPS.find(x => x.n === n); if (!e) return;
    if (save.ep.n !== n || !save.ep.node) { save.ep.n = n; save.ep.node = e.start; save.ep.fight = ''; save.hp = {}; persist(); }
    view = 'scene'; node = save.ep.node; line = 0; queue = []; notes = [];
    // "Previously on…", from your own choices
    const rec = (e.recap || []).filter(r => C.test(r.if, G, save));
    if (rec.length && node === e.start) { queue = [['narrator', T('Previously on The Unwritten')]].concat(rec.map(r => ['narrator', r.text])); }
    if (ep().nodes[node].t === 'fight') return startFight(ep().nodes[node]);
    enter(node, true);
  }

  // ---------- scenes ----------
  function goto(id) {
    if (id === '@back') id = save.ep.back || ep().start;
    node = id; line = 0; save.ep.node = id; persist();
    enter(id);
  }
  function enter(id, resumed) {
    const n = ep().nodes[id];
    if (n.t === 'explore') save.ep.back = id;
    if (!resumed && n.effects) note(C.apply(n.effects, G, save, ep().n));
    if (n.t === 'fight') { persist(); return startFight(n); }
    if (n.t === 'end') { save.ep.done[ep().n] = 1; save.ep.node = ''; save.hp = {}; persist(); }
    persist(); draw();
  }
  const lineOk = l => !l[2] || C.test(l[2], G, save);
  function lineHTML(l, extra) {
    const w = who(l[0]), nar = l[0] === 'narrator';
    return '<div class="rp-line' + (nar ? ' rp-nar' : '') + '">' + (w ? '<div class="rp-who">' + portrait(l[0], w.portrait, 84) + '<b>' + esc(w.name) + '</b></div>' : '') + '<p>' + esc(T(l[1])) + '</p>' + (extra || '') + '</div>';
  }
  function body() {
    if (view === 'title') return titleHTML();
    const n = ep().nodes[node];
    // reactions and recaps waiting to be shown come first
    if (queue.length) return lineHTML(queue[0], '<div class="rp-acts"><button type="button" class="fs-btn" data-rp-q data-rp-focus>' + T('Next') + '</button></div>');
    if (pendingRoll) return rollHTML();
    if (n.t === 'say') {
      const lines = n.lines.filter(lineOk); if (!lines.length) { setTimeout(() => goto(n.next), 0); return ''; }
      const l = lines[Math.min(line, lines.length - 1)];
      return lineHTML(l, '<div class="rp-acts"><button type="button" class="fs-btn" data-rp-next data-rp-focus>' + T('Next') + '</button><small>' + (Math.min(line, lines.length - 1) + 1) + ' / ' + lines.length + '</small></div>');
    }
    if (n.t === 'choice') return choiceHTML(n);
    if (n.t === 'explore') {
      const pts = n.points.filter(p => C.test(p.if, G, save));
      return '<div class="rp-line rp-nar"><p>' + esc(T(n.text)) + '</p></div><div class="rp-opts">' + pts.map(p => '<button type="button" class="rp-opt" data-rp-pt="' + esc(p.id) + '">' + esc(T(p.label)) + '</button>').join('')
        + '<button type="button" class="rp-opt rp-leave" data-rp-leave>' + esc(T(n.leave.label)) + ' →</button></div>';
    }
    if (n.t === 'create') return createHTML();
    if (n.t === 'end') return '<div class="rp-end"><p class="rp-cliff">' + esc(T(n.text)) + '</p><h3>' + T('Episode complete') + '</h3><p class="rp-muted">' + esc(T('Add the next episode file in Settings → Games when it comes out.')) + '</p><button type="button" class="fs-btn" data-rp-home data-rp-focus>' + T('Back to the camp') + '</button></div>';
    return '';
  }
  function tag(o) {
    const bits = [];
    if (o.check) bits.push('<span class="rp-tag">' + esc(T(SKILL_NAME[o.check.skill])) + ' · ' + T('DC') + ' ' + o.check.dc + ' · ' + sign(C.skillBonus(G, save, o.check.skill)) + '</span>');
    if (o.fray) bits.push('<span class="rp-tag rp-tag-fray">' + T('Fray power') + ' · ' + T('Fraying') + ' +' + o.fray + '</span>');
    if (o.if && o.if.bg) bits.push('<span class="rp-tag rp-tag-bg">' + esc(T(G.backgrounds[o.if.bg].name)) + '</span>');
    if (o.if && o.if.cls) bits.push('<span class="rp-tag rp-tag-bg">' + esc(T(G.classes[o.if.cls].name)) + '</span>');
    return bits.join('');
  }
  function choiceHTML(n) {
    const opts = n.options.map((o, i) => [o, i]).filter(([o]) => C.test(o.if, G, save));
    const w = n.who ? who(n.who) : null;
    return '<div class="rp-line' + (w ? '' : ' rp-nar') + '">' + (w ? '<div class="rp-who">' + portrait(n.who, w.portrait, 84) + '<b>' + esc(w.name) + '</b></div>' : '') + (n.text ? '<p>' + esc(T(n.text)) + '</p>' : '') + '</div>'
      + '<div class="rp-opts">' + opts.map(([o, i], k) => '<button type="button" class="rp-opt' + (o.fray ? ' rp-opt-fray' : '') + '" data-rp-opt="' + i + '"' + (k ? '' : ' data-rp-focus') + '><span>' + (k + 1) + '.</span> ' + tag(o) + esc(T(o.text)) + '</button>').join('') + '</div>';
  }
  function pickOption(i) {
    const n = ep().nodes[node], o = n.options[i]; if (!o || !C.test(o.if, G, save)) return;
    if (o.fray) { note(C.apply([{ fray: o.fray }], G, save)); queue.push(['narrator', T('Your thread pulls loose')]); }
    if (o.check) { const r = C.check(G, save, o.check.skill, o.check.dc, rng); save.stats.checks++; pendingRoll = { o, r, rolled: false }; draw(); setTimeout(() => { if (pendingRoll) { pendingRoll.rolled = true; draw(); } }, 650); return; }
    resolve(o, true);
  }
  function resolve(o, ok) {
    pendingRoll = null;
    note(C.apply(ok ? o.effects : o.failEffects, G, save, ep().n));
    if (ok && o.react) Object.keys(o.react).forEach(c => { if (save.party.includes(c)) queue.push([c, o.react[c]]); });
    const next = ok ? o.next : o.fail;
    // a fray line or a companion's reaction is shown first, then the story goes on
    if (queue.length) { afterQ = next; persist(); draw(); return; }
    goto(next);
  }
  function rollHTML() {
    const { o, r, rolled } = pendingRoll;
    const dice = r.rolls.map(d => '<span class="rp-d20' + (rolled ? '' : ' rp-rolling') + (rolled && r.rolls.length > 1 && d !== r.nat ? ' rp-dim' : '') + '">' + (rolled ? d : '?') + '</span>').join('');
    const verdict = !rolled ? '' : r.nat === 20 ? T('Critical success') : r.nat === 1 ? T('Critical failure') : r.ok ? T('Success') : T('Failure');
    const btns = !rolled ? '' : r.ok ? '<button type="button" class="fs-btn" data-rp-accept data-rp-focus>' + T('Continue') + '</button>'
      : '<button type="button" class="fs-btn" data-rp-accept data-rp-focus>' + T('Accept') + '</button>' + (save.insp > 0 ? '<button type="button" class="fs-btn fs-btn-ghost" data-rp-reroll>' + T('Reroll with Inspiration') + ' (' + save.insp + ')</button>' : '');
    return '<div class="rp-roll' + (rolled ? (r.ok ? ' rp-ok' : ' rp-ko') : '') + '"><p class="rp-rollq">' + esc(T(o.text)) + '</p><div class="rp-dice">' + dice + '</div><p class="rp-sum">' + esc(T(SKILL_NAME[r.skill])) + ': ' + (rolled ? r.nat + ' ' + sign(r.bonus) + ' = <b>' + r.total + '</b>' : '…') + ' ' + T('vs') + ' ' + T('DC') + ' ' + r.dc + '</p>'
      + (rolled ? '<p class="rp-verdict">' + verdict + '</p>' : '') + '<div class="rp-acts">' + btns + '</div></div>';
  }

  // ---------- character creation ----------
  let draft = null;
  function createHTML() {
    draft = draft || { name: '', look: 0, cls: Object.keys(G.classes)[0], bg: Object.keys(G.backgrounds)[0] };
    const looks = G.looks.map((p, i) => '<button type="button" class="rp-look" data-rp-look="' + i + '" aria-pressed="' + (draft.look === i) + '">' + portrait('hero', p, 64) + '</button>').join('');
    const cls = Object.keys(G.classes).map(k => { const c = G.classes[k]; return '<button type="button" class="rp-card" data-rp-cls="' + k + '" aria-pressed="' + (draft.cls === k) + '"><b>' + esc(T(c.name)) + '</b><small>' + esc(T(c.blurb)) + '</small><span class="rp-mini">' + C.STATS.map(s => esc(T(STAT_NAME[s])) + ' ' + sign(c.stats[s])).join(' · ') + '</span><span class="rp-mini">' + T('HP') + ' ' + c.hp + ' · ' + T('Defense') + ' ' + c.def + ' · ' + c.moves.map(m => esc(T(G.moves[m].name))).join(', ') + '</span></button>'; }).join('');
    const bgs = Object.keys(G.backgrounds).map(k => { const b = G.backgrounds[k]; return '<button type="button" class="rp-card rp-card-s" data-rp-bg="' + k + '" aria-pressed="' + (draft.bg === k) + '"><b>' + esc(T(b.name)) + '</b><small>' + esc(T(b.d)) + '</small></button>'; }).join('');
    return '<div class="rp-create"><h3>' + T('Who are you?') + '</h3><label class="rp-field">' + T('Name') + '<input type="text" maxlength="24" data-rp-name value="' + esc(draft.name) + '" data-rp-focus></label>'
      + '<p class="rp-lbl">' + T('Look') + '</p><div class="rp-looks">' + looks + '</div><p class="rp-lbl">' + T('Class') + '</p><div class="rp-cards">' + cls + '</div><p class="rp-lbl">' + T('Background') + '</p><div class="rp-cards">' + bgs + '</div>'
      + '<div class="rp-acts"><button type="button" class="fs-btn" data-rp-begin' + (draft.name.trim() ? '' : ' disabled') + '>' + T('Begin') + '</button></div></div>';
  }
  function begin() {
    if (!draft || !draft.name.trim()) return;
    save.hero = { name: draft.name.trim().slice(0, 24), look: draft.look, cls: draft.cls, bg: draft.bg }; save.party = ['hero']; save.coins = Math.max(save.coins, G.startGold);
    draft = null; goto(ep().nodes[node].next);
  }

  // ---------- fights ----------
  function startFight(n) {
    save.ep.fight = n.fight; persist();
    B = C.newFight(G, ep(), n.fight, save, rng); view = 'fight'; seen = 0; ui = { mode: '', move: '', hover: null, log: [] };
    if (save.dev.on) ui.showRolls = true;
    drawFight(); tick();
  }
  const units = () => B.units.filter(u => !u.gone);
  const playerControls = u => u && u.side === 'party' && !(save.opts.auto && u.id !== 'hero');
  function tick() {
    clearTimeout(timer);
    if (!B || B.over) return finishFight();
    const u = C.current(B);
    if (!u) { if (!B.over) C.endTurn(B, G, rng); return tick(); }
    if (playerControls(u)) { drawFight(); return; }
    timer = setTimeout(() => { if (!B) return; C.aiTurn(B, G, rng); readLog(); C.endTurn(B, G, rng); readLog(); drawFight(); tick(); }, 650);
    drawFight();
  }
  // the fight's log, in words
  // (seen: how much of the fight's log is already in words)
  function nm(id) { const u = C.unit(B, id); return u ? (u.id === 'hero' ? u.name : T(u.name)) : id; }
  function readLog() {
    for (; seen < B.log.length; seen++) {
      const e = B.log[seen]; let s = '';
      if (e.k === 'move') {
        const m = G.moves[e.move];
        if (!e.hits.length) s = nm(e.who) + ' · ' + T(m.name);
        e.hits.forEach(h => {
          if (h.heal != null) s += nm(e.who) + ' ' + T('heals') + ' ' + nm(h.to) + ' (+' + h.heal + ')';
          else if (h.nat == null) s += nm(e.who) + ' · ' + T(m.name) + ' → ' + nm(h.to) + (h.cond ? ' (' + T(COND_NAME[h.cond]) + ')' : '');
          else s += nm(e.who) + ' ' + T(h.hit ? 'hits' : 'misses') + ' ' + nm(h.to) + ' · ' + T(m.name) + ' (' + h.rolls.join('/') + sign(h.bonus) + ' = ' + h.total + ' ' + T('vs') + ' ' + h.def + (h.adv ? ', ' + T(h.adv > 0 ? 'advantage' : 'disadvantage') : '') + ')' + (h.hit ? ': ' + h.dmg + ' ' + T('damage') + (h.crit ? '!' : '') : '');
          s += ' ';
        });
      } else if (e.k === 'down') s = nm(e.who) + ' ' + T('is down');
      else if (e.k === 'defeated') s = nm(e.who) + ' ' + T('is defeated');
      else if (e.k === 'fled') s = nm(e.who) + ' ' + T('flees');
      else if (e.k === 'shove') s = nm(e.who) + ' ' + T(e.ok ? 'shoves' : 'fails to shove') + ' ' + nm(e.to) + ' (' + e.a + ' ' + T('vs') + ' ' + e.b + ')' + (e.canal != null ? ' · ' + nm(e.to) + ' ' + T('is in the canal') : '');
      else if (e.k === 'bell') s = nm(e.who) + ' ' + T('rings the bell!');
      else if (e.k === 'item') s = nm(e.who) + ' ' + T('drinks a potion') + ' (+' + e.heal + ')';
      else if (e.k === 'helpup') s = nm(e.who) + ' ' + T('helps up') + ' ' + nm(e.to);
      else if (e.k === 'dash') s = nm(e.who) + ' ' + T('dashes');
      else if (e.k === 'skip') s = nm(e.who) + ' ' + T('is stunned');
      else if (e.k === 'round') s = '— ' + T('Round') + ' ' + e.n + ' —';
      if (s) ui.log.push(s.trim());
    }
    ui.log = ui.log.slice(-60);
  }
  function drawFight() {
    if (!root || !B) return;
    readLog();
    const F = ep().fights[B.id], u = C.current(B), mine = playerControls(u);
    const order = B.order.map(id => C.unit(B, id)).filter(x => x && !x.gone).map(x => '<li class="' + (x === u ? 'rp-now ' : '') + (x.side === 'foe' ? 'rp-foe' : 'rp-pal') + (x.down ? ' rp-down' : '') + '">' + esc(nm(x.id)) + '<small>' + x.hp + '/' + x.max + '</small></li>').join('');
    let acts = '';
    if (mine && !B.over) {
      const btn = (k, label, ok, title, extra) => '<button type="button" class="rp-act' + (ui.move === k ? ' rp-on' : '') + '" data-rp-act="' + k + '"' + (ok ? '' : ' disabled') + ' title="' + esc(title || '') + '">' + label + (extra || '') + '</button>';
      acts = u.moves.map(id => { const m = G.moves[id], left = C.usesLeft(G, u, id), can = (m.cost === 'action' ? u.act : u.bonus) && left > 0 && !u.conds.stunned; return btn('m:' + id, esc(T(m.name)), can, T(m.d), '<small>' + T(m.cost === 'action' ? 'Action' : 'Bonus action') + (left !== Infinity ? ' · ' + left : '') + '</small>'); }).join('')
        + btn('shove', T('Shove'), u.act, '', '<small>' + T('Action') + '</small>') + btn('dash', T('Dash'), u.act, '', '<small>' + T('Action') + '</small>')
        + (B.units.some(o => o.side === 'party' && o.down && C.dist(o, u) === 1) ? btn('helpup', T('Help up'), u.act, '', '<small>' + T('Action') + '</small>') : '')
        + (B.bell && !B.bellRung && nearBell(u) ? btn('bell', T('Ring the bell'), u.act, '', '<small>' + T('Action') + '</small>') : '')
        + (save.items.potion ? btn('potion', T('Potion') + ' ×' + save.items.potion, u.bonus, T(G.items.potion.d), '<small>' + T('Bonus action') + '</small>') : '')
        + '<button type="button" class="rp-act rp-end" data-rp-act="end">' + T('End turn') + '</button>';
    }
    const cu = u ? '<div class="rp-cur">' + (u.side === 'party' ? portrait(u.id, u.id === 'hero' ? G.looks[save.hero.look] : G.cast[u.id].portrait, 48) : '<span class="rp-foechip" style="background:' + u.color + '"></span>') + '<div><b>' + esc(nm(u.id)) + '</b><small>' + T('HP') + ' ' + u.hp + '/' + u.max + ' · ' + T('Defense') + ' ' + u.def + ' · ' + T('Move') + ' ' + (u.mp || 0) + '</small><span class="rp-conds">' + Object.keys(u.conds).map(c => '<i>' + esc(T(COND_NAME[c])) + '</i>').join('') + '</span></div></div>' : '';
    const hint = mine ? '<p class="rp-hint">' + T(ui.move ? (ui.move.startsWith('m:') && G.moves[ui.move.slice(2)].kind === 'area' ? 'Pick a spot.' : 'Pick a target.') : 'Click a tile to move, or a move then a target.') + '</p>' : '';
    const over = B.over ? '<div class="rp-fover"><h3>' + T(B.over === 'won' ? 'Victory' : 'Defeat') + '</h3>' + (B.over === 'lost' ? '<p>' + T('The party has fallen.') + '</p><div class="rp-acts"><button type="button" class="fs-btn" data-rp-retry>' + T('Try again') + '</button>' + (save.opts.diff === 'story' && losses >= 2 ? '<button type="button" class="fs-btn fs-btn-ghost" data-rp-autowin>' + T('Win the fight') + '</button>' : '') + '</div>' : '<div class="rp-acts"><button type="button" class="fs-btn" data-rp-won data-rp-focus>' + T('Continue the story') + '</button></div>') + '</div>' : '';
    root.innerHTML = '<div class="rp rp-fight rp-bg-' + esc(lastBg) + '">' + header() + (F.intro && B.round <= 1 ? '<p class="rp-intro">' + esc(T(F.intro)) + '</p>' : '')
      + '<div class="rp-arena"><div class="rp-board"><canvas width="' + B.w * CELL + '" height="' + B.h * CELL + '" class="rp-cv" tabindex="0" aria-label="' + esc(T('Round') + ' ' + B.round) + '"></canvas>' + over + '</div>'
      + '<aside class="rp-side"><p class="rp-round">' + T('Round') + ' ' + B.round + (mine ? ' · <b>' + T('Your turn') + '</b>' : '') + '</p><ol class="rp-order">' + order + '</ol>' + cu + hint + '<div class="rp-acts-grid">' + acts + '</div>'
      + '<ol class="rp-log">' + ui.log.slice(-7).map(s => '<li>' + esc(s) + '</li>').join('') + '</ol></aside></div>' + notesHTML() + (overlay ? '<div class="rp-ov">' + overlayHTML() + '</div>' : '') + '</div>';
    paint();
    const f = root.querySelector('[data-rp-focus]'); if (f) f.focus();
  }
  function nearBell(u) { for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (B.map[y][x] === 'B' && Math.max(Math.abs(u.x - x), Math.abs(u.y - y)) === 1) return true; return false; }
  const TILE_COL = { '.': '#8C8577', '^': '#A39B8A', '#': '#3B3833', '~': '#2F5D7A', c: '#8C8577', B: '#A39B8A' };
  function paint() {
    const cv = root.querySelector('.rp-cv'); if (!cv) return; const g = cv.getContext('2d'), u = C.current(B), mine = playerControls(u);
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
      const t = B.map[y][x], X = x * CELL, Y = y * CELL;
      g.fillStyle = TILE_COL[t]; g.fillRect(X, Y, CELL, CELL);
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1; g.strokeRect(X + 0.5, Y + 0.5, CELL - 1, CELL - 1);
      if (t === '~') { g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(X + 8, Y + 20); g.quadraticCurveTo(X + 16, Y + 14, X + 24, Y + 20); g.quadraticCurveTo(X + 32, Y + 26, X + 40, Y + 20); g.stroke(); }
      if (t === 'c') { g.fillStyle = '#7A5A3A'; g.fillRect(X + 7, Y + 7, CELL - 14, CELL - 14); g.strokeStyle = '#4E3824'; g.lineWidth = 2; g.strokeRect(X + 7, Y + 7, CELL - 14, CELL - 14); g.beginPath(); g.moveTo(X + 7, Y + 7); g.lineTo(X + CELL - 7, Y + CELL - 7); g.stroke(); }
      if (t === '^') { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(X, Y, CELL, 5); }
      if (t === 'B') { g.fillStyle = B.bellRung ? '#7A6A3A' : '#D9A441'; g.beginPath(); g.moveTo(X + 14, Y + 34); g.quadraticCurveTo(X + 14, Y + 12, X + 24, Y + 12); g.quadraticCurveTo(X + 34, Y + 12, X + 34, Y + 34); g.closePath(); g.fill(); g.fillRect(X + 11, Y + 33, 26, 4); }
    }
    // where the current character can go, and what the chosen move can reach
    if (mine && !B.over) {
      if (!ui.move) { const r = C.reach(B, u, u.mp || 0); Object.keys(r).forEach(k => { if (!r[k]) return; const [x, y] = k.split(',').map(Number); g.fillStyle = 'rgba(120,200,255,.22)'; g.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4); }); }
      else targets().forEach(t => { g.strokeStyle = '#FFD166'; g.lineWidth = 3; g.strokeRect(t.x * CELL + 3, t.y * CELL + 3, CELL - 6, CELL - 6); });
    }
    if (ui.hover) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.strokeRect(ui.hover[0] * CELL + 1, ui.hover[1] * CELL + 1, CELL - 2, CELL - 2); }
    units().forEach(o => {
      const X = o.x * CELL + CELL / 2, Y = o.y * CELL + CELL / 2, col = o.side === 'foe' ? o.color : (o.id === 'hero' ? G.looks[save.hero.look].cloth : G.cast[o.id].portrait.cloth);
      g.globalAlpha = o.down ? 0.45 : 1;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(X, Y + 15, 15, 5, 0, 0, 7); g.fill();
      g.fillStyle = col; g.beginPath(); g.arc(X, Y, 17, 0, 7); g.fill();
      g.lineWidth = 3; g.strokeStyle = o.side === 'foe' ? '#3A1F1F' : '#F2E6C8'; if (o === u) { g.strokeStyle = '#FFD166'; g.lineWidth = 4; } g.stroke();
      g.fillStyle = '#FFF'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((o.id === 'hero' ? o.name : T(o.name)).charAt(0).toUpperCase(), X, Y + 1);
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(X - 18, Y - 26, 36, 5); g.fillStyle = o.side === 'foe' ? '#E0533D' : '#6BCB77'; g.fillRect(X - 18, Y - 26, 36 * o.hp / o.max, 5);
      const cs = Object.keys(o.conds); if (cs.length) { g.fillStyle = '#FFD166'; g.font = 'bold 10px sans-serif'; g.fillText(cs.map(c => T(COND_NAME[c]).charAt(0)).join(''), X, Y + 22); }
    });
  }
  function targets() {
    const u = C.current(B); if (!u || !ui.move) return [];
    if (ui.move === 'shove') return units().filter(o => o.side !== u.side && !o.down && C.dist(o, u) === 1);
    if (ui.move === 'helpup') return units().filter(o => o.side === u.side && o.down && C.dist(o, u) === 1);
    const id = ui.move.slice(2), m = G.moves[id];
    if (m.kind === 'area') { const out = []; for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (C.canUse(B, G, u, id, { x, y })) out.push({ x, y }); return out; }
    return units().filter(o => C.canUse(B, G, u, id, o));
  }
  function act(k) {
    const u = C.current(B); if (!playerControls(u) || B.over) return;
    if (k === 'end') { ui.move = ''; C.endTurn(B, G, rng); return tick(); }
    if (k === 'dash') { C.dash(B, u); ui.move = ''; return drawFight(); }
    if (k === 'bell') { C.ringBell(B, u); ui.move = ''; return afterAct(); }
    if (k === 'potion') { C.useItem(B, G, u, 'potion', save, rng); persist(); return drawFight(); }
    const m = k.startsWith('m:') ? G.moves[k.slice(2)] : null;
    if (m && m.kind === 'self') { C.use(B, G, u, k.slice(2), null, rng); ui.move = ''; return afterAct(); }
    ui.move = ui.move === k ? '' : k; drawFight();
  }
  function afterAct() { drawFight(); if (B.over) return tick(); const u = C.current(B); if (u && !u.act && !u.bonus && !(u.mp > 0)) { C.endTurn(B, G, rng); tick(); } }
  function clickBoard(x, y) {
    const u = C.current(B); if (!playerControls(u) || B.over) return;
    const t = units().find(o => o.x === x && o.y === y);
    if (ui.move) {
      if (ui.move === 'shove' && t) { C.shove(B, G, u, t, rng); ui.move = ''; return afterAct(); }
      if (ui.move === 'helpup' && t) { C.helpUp(B, u, t); ui.move = ''; return afterAct(); }
      const id = ui.move.slice(2), m = G.moves[id];
      if (m) { const tgt = m.kind === 'area' ? { x, y } : t; if (tgt && C.canUse(B, G, u, id, tgt)) { C.use(B, G, u, id, tgt, rng); ui.move = ''; return afterAct(); } }
      ui.move = ''; return drawFight();
    }
    if (C.moveTo(B, u, x, y)) drawFight();
  }
  function finishFight() {
    if (!B || !B.over) return;
    readLog(); drawFight();
  }
  function wonFight() {
    const n = ep().nodes[save.ep.node]; C.settle(B, save); B = null; view = 'scene'; losses = 0; save.ep.fight = ''; goto(n.win);
  }

  // ---------- overlays: party, journal, settings, dev ----------
  function overlayHTML() {
    const close = '<button type="button" class="fs-btn fs-btn-s rp-x" data-rp-ov="">' + T('Close') + '</button>';
    if (overlay === 'party') return '<div class="rp-panel"><h3>' + T('Party') + '</h3>' + close + '<div class="rp-members">' + save.party.map(id => {
      const isH = id === 'hero', c = isH ? null : G.cast[id], cls = G.classes[isH ? save.hero.cls : c.cls], st = Object.assign({}, cls.stats, (c && c.stats) || {});
      return '<article class="rp-member">' + portrait(id, isH ? G.looks[save.hero.look] : c.portrait, 64) + '<div><b>' + esc(isH ? save.hero.name : c.name) + '</b><small>' + esc(T(cls.name)) + (isH ? ' · ' + esc(T(G.backgrounds[save.hero.bg].name)) : '') + ' · ' + T('Level') + ' ' + save.level + '</small>'
        + '<p class="rp-mini">' + T('HP') + ' ' + (cls.hp + (save.level - 1) * Math.ceil(cls.hp / 2)) + ' · ' + T('Defense') + ' ' + cls.def + ' · ' + T('Speed') + ' ' + cls.speed + ' ' + T('tiles') + '</p><p class="rp-mini">' + C.STATS.map(s => esc(T(STAT_NAME[s])) + ' ' + sign(st[s])).join(' · ') + '</p>'
        + '<ul class="rp-moves">' + cls.moves.map(m => '<li><b>' + esc(T(G.moves[m].name)) + '</b> ' + esc(T(G.moves[m].d)) + '</li>').join('') + '</ul>' + (isH ? '' : '<p class="rp-mini">' + T('Approval') + ' ' + sign(save.approval[id] || 0) + '</p>') + '</div></article>';
    }).join('') + '</div>' + (Object.keys(save.items).length ? '<p>' + Object.keys(save.items).map(k => esc(T(G.items[k] ? G.items[k].name : k)) + ' ×' + save.items[k]).join(' · ') + '</p>' : '') + '</div>';
    if (overlay === 'journal') return '<div class="rp-panel"><h3>' + T('Journal') + '</h3>' + close + '<p class="rp-muted">' + T('Your choices so far') + '</p>' + (save.journal.length ? '<ol class="rp-journal">' + save.journal.map(j => '<li><small>' + T('Episode') + ' ' + j.ep + '</small> ' + esc(T(j.t)) + '</li>').join('') + '</ol>' : '<p>' + T('Nothing yet.') + '</p>') + '</div>';
    if (overlay === 'settings') return '<div class="rp-panel"><h3>' + T('Settings') + '</h3>' + close + '<p class="rp-lbl">' + T('Difficulty') + '</p><div class="fs-seg">' + ['story', 'balanced', 'tactician'].map(d => '<button type="button" data-rp-diff="' + d + '" aria-pressed="' + (save.opts.diff === d) + '">' + T(d === 'story' ? 'Story' : d === 'balanced' ? 'Balanced' : 'Tactician') + '</button>').join('') + '</div>'
      + '<label class="rp-check"><input type="checkbox" data-rp-auto' + (save.opts.auto ? ' checked' : '') + '> ' + T('Companions play their own turns') + '</label><p class="rp-muted">' + esc(T('Each class you validate gives gold and Inspiration. Inspiration lets you reroll any d20.')) + '</p></div>';
    if (overlay === 'dev' && G.dev) {
      const e = ep(), opts = e ? Object.keys(e.nodes).map(k => '<option value="' + esc(k) + '"' + (k === node ? ' selected' : '') + '>' + esc(k) + ' (' + e.nodes[k].t + ')</option>').join('') : '';
      return '<div class="rp-panel"><h3>' + T('Dev mode') + '</h3>' + close + '<p class="rp-muted">' + T('Dev mode is for testing. Changes here are real: they go into your save.') + '</p>'
        + (e && save.hero ? '<label class="rp-field">' + T('Jump to') + '<select data-rp-jump>' + opts + '</select></label>' : '')
        + '<div class="rp-acts"><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-dev="gold">' + T('+50 gold') + '</button><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-dev="insp">' + T('Full Inspiration') + '</button><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-dev="fray">' + T('Reset Fraying') + '</button>'
        + (B ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-dev="win">' + T('Win the fight now') + '</button>' : '') + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-rp-dev="restart">' + T('Restart the episode') + '</button></div>'
        + '<label class="rp-check"><input type="checkbox" data-rp-devrolls' + (save.dev.on ? ' checked' : '') + '> ' + T('Show every roll') + '</label></div>';
    }
    return '';
  }
  function dev(k) {
    if (!G.dev) return;
    if (k === 'gold') save.coins += 50;
    if (k === 'insp') save.insp = 4;
    if (k === 'fray') save.fray = 0;
    if (k === 'win' && B) { B.units.filter(u => u.side === 'foe').forEach(u => { u.gone = true; }); B.over = 'won'; persist(); overlay = ''; return drawFight(); }
    if (k === 'restart') { const e = ep(); if (e) { save.ep.node = e.start; save.ep.done[e.n] = 0; delete save.ep.done[e.n]; B = null; overlay = ''; persist(); return startEpisode(e.n); } }
    persist(); draw();
  }

  // ---------- clicks and keys ----------
  function click(e) {
    const t = e.target, d = a => { const x = t.closest('[' + a + ']'); return x ? x.getAttribute(a) : null; };
    let a;
    if ((a = d('data-rp-ov')) != null) { overlay = a; return B && view === 'fight' ? drawFight() : draw(); }
    if (t.closest('[data-rp-home]')) { clearTimeout(timer); B = null; view = 'title'; overlay = ''; notes = []; return draw(); }
    if ((a = d('data-rp-play')) != null) { notes = []; return startEpisode(+a); }
    if ((a = d('data-rp-diff')) != null) { save.opts.diff = a; persist(); return B ? drawFight() : draw(); }
    if ((a = d('data-rp-dev')) != null) return dev(a);
    if (view === 'fight' && B) {
      if ((a = d('data-rp-act')) != null) return act(a);
      if (t.closest('[data-rp-retry]')) { losses++; const n = ep().nodes[save.ep.node]; B = null; return startFight(n); }
      if (t.closest('[data-rp-autowin]')) { B.over = 'won'; return wonFight(); }
      if (t.closest('[data-rp-won]')) return wonFight();
      const cv = t.closest('.rp-cv'); if (cv) { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * B.w), y = Math.floor((e.clientY - r.top) / r.height * B.h); return clickBoard(x, y); }
      return;
    }
    if (t.closest('[data-rp-q]')) { queue.shift(); if (!queue.length && afterQ) { const n = afterQ; afterQ = null; notes = []; return goto(n); } return draw(); }
    if (t.closest('[data-rp-next]')) { const n = ep().nodes[node], lines = n.lines.filter(lineOk); if (line + 1 < lines.length) { line++; return draw(); } notes = []; return goto(n.next); }
    if ((a = d('data-rp-opt')) != null) { notes = []; return pickOption(+a); }
    if (t.closest('[data-rp-accept]')) { const p = pendingRoll; if (p && p.rolled) resolve(p.o, p.r.ok); return; }
    if (t.closest('[data-rp-reroll]')) { const p = pendingRoll; if (!p || save.insp < 1) return; save.insp--; persist(); const r = C.check(G, save, p.o.check.skill, p.o.check.dc, rng); pendingRoll = { o: p.o, r, rolled: false }; draw(); setTimeout(() => { if (pendingRoll) { pendingRoll.rolled = true; draw(); } }, 650); return; }
    if ((a = d('data-rp-pt')) != null) { const n = ep().nodes[node], p = n.points.find(x => x.id === a); notes = []; if (p) goto(p.next); return; }
    if (t.closest('[data-rp-leave]')) { notes = []; return goto(ep().nodes[node].leave.next); }
    if ((a = d('data-rp-look')) != null) { draft.look = +a; return draw(); }
    if ((a = d('data-rp-cls')) != null) { draft.cls = a; return draw(); }
    if ((a = d('data-rp-bg')) != null) { draft.bg = a; return draw(); }
    if (t.closest('[data-rp-begin]')) return begin();
  }
  function input(e) { if (e.target.matches('[data-rp-name]') && draft) { draft.name = e.target.value; const b = root.querySelector('[data-rp-begin]'); if (b) b.disabled = !draft.name.trim(); } }
  function change(e) {
    if (e.target.matches('[data-rp-auto]')) { save.opts.auto = e.target.checked; persist(); if (B) tick(); }
    if (e.target.matches('[data-rp-devrolls]') && G.dev) { save.dev.on = e.target.checked; persist(); }
    if (e.target.matches('[data-rp-jump]') && G.dev) { overlay = ''; B = null; view = 'scene'; goto(e.target.value); }
  }
  function move(e) { if (!B || view !== 'fight') return; const cv = e.target.closest && e.target.closest('.rp-cv'); if (!cv) return; const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * B.w), y = Math.floor((e.clientY - r.top) / r.height * B.h); if (!ui.hover || ui.hover[0] !== x || ui.hover[1] !== y) { ui.hover = [x, y]; paint(); } }
  function key(e) {
    if (!root || e.target.matches('input, select, textarea')) return;
    if (/^[1-6]$/.test(e.key) && view === 'scene' && !pendingRoll && !queue.length) { const b = root.querySelectorAll('[data-rp-opt]')[+e.key - 1]; if (b) { e.preventDefault(); b.click(); } }
  }

  // ---------- the game file ----------
  function fromEnvelope(f) { return Object.assign({}, f.content, { format: 'bpdvhe-rpg', engine: f.engine, version: f.version, dev: f.dev === true, name: f.name, text: f.text || { fr: {} } }); }
  async function ready(apiIn) {
    why = ''; let p = null; try { p = await apiIn.pack(); } catch (e) {}
    if (!p) { why = 'missing'; loaded = null; return false; }
    if (p.format === 'bpdvhe-game') p = fromEnvelope(p);
    const g = C.validate(p); if (!g) { why = C.why() || 'invalid'; loaded = null; return false; }
    G = g; FR = Object.assign({}, g.text.fr); EPS = g.episodes.slice();
    // episodes added from their own files: checked against this game, newest file for each number wins
    let more = []; try { more = apiIn.episodes ? await apiIn.episodes() : []; } catch (e) {}
    more.forEach(x => { const e = C.validateEpisode(Object.assign({}, x.content, { text: { fr: Object.assign({}, (x.content && x.content.text && x.content.text.fr) || {}, (x.text && x.text.fr) || {}) } }), G); if (!e) return; EPS = EPS.filter(y => y.n !== e.n).concat(e); Object.assign(FR, e.text.fr); });
    EPS.forEach(e => Object.assign(FR, e.text.fr));
    EPS.sort((a, b) => a.n - b.n); loaded = apiIn; return true;
  }
  async function back(apiIn) { if (api && root && apiIn !== api && loaded !== api) await ready(api); }
  const say = (apiIn, s) => (apiIn.fr && FR[s]) || (apiIn.T ? apiIn.T(s) : s);
  async function award(apiIn, key) {
    try {
      if (!(await ready(apiIn))) return 0;
      const s = C.cleanSave(await apiIn.load(), G); if (!key || s.claimed[key]) return 0;
      s.claimed[key] = Date.now(); s.coins += G.goldPerClass; s.insp = Math.min(4, s.insp + 1);
      await apiIn.save(s);
      if (save && apiIn === api) { save = s; if (root && root.isConnected && !B) draw(); }
      return { coins: G.goldPerClass, xp: 0, text: '+' + G.goldPerClass + ' ' + say(apiIn, 'gold') + ' · +1 ' + say(apiIn, 'Inspiration') };
    } finally { await back(apiIn); }
  }
  async function summary(apiIn) {
    try {
      if (!(await ready(apiIn))) return why === 'missing' ? null : { err: why };
      const s = C.cleanSave(await apiIn.load(), G), done = Object.keys(s.ep.done).length;
      return { level: s.level, into: done, need: G.seasonLength, nums: [[s.coins, say(apiIn, 'gold')], [s.insp, say(apiIn, 'Inspiration')], [done, say(apiIn, 'Episodes')]] };
    } finally { await back(apiIn); }
  }
  function progressLine(apiIn, raw) {
    const s = C.cleanSave(raw, G);
    return (s.hero ? s.hero.name + ' · ' : '') + say(apiIn, 'Level') + ' ' + s.level + ' · ' + s.coins + ' ' + say(apiIn, 'gold') + ' · ' + s.insp + ' ' + say(apiIn, 'Inspiration') + ' · ' + say(apiIn, 'Episodes') + ' ' + Object.keys(s.ep.done).length + '/' + (G ? G.seasonLength : 12);
  }
  async function status(apiIn) { try { return { ok: await ready(apiIn), why }; } finally { await back(apiIn); } }
  async function mount(el, apiIn) {
    unmount(); api = apiIn; root = el;
    if (!(await ready(api))) { root.innerHTML = ''; root = null; return false; }
    save = C.cleanSave(await api.load(), G); if (!G.dev) save.dev.on = false;
    view = 'title'; B = null; overlay = ''; notes = []; queue = []; afterQ = null; pendingRoll = null; draft = null; seen = 0;
    root.addEventListener('click', click); root.addEventListener('input', input); root.addEventListener('change', change); root.addEventListener('mousemove', move); document.addEventListener('keydown', key);
    draw(); return true;
  }
  function unmount() { clearTimeout(timer); if (root) { root.removeEventListener('click', click); root.removeEventListener('input', input); root.removeEventListener('change', change); root.removeEventListener('mousemove', move); } document.removeEventListener('keydown', key); root = null; B = null; api = null; }

  const kit = { id: 'rpg', name: 'Story RPG', mount, unmount, award, summary, line: progressLine, status, fromEnvelope, SAVE_V: C.SAVE_V,
    validate: p => C.validate(p), why: () => C.why(), cleanSave: s => C.cleanSave(s, G),
    // an episode file is checked against the game when it's loaded (names, enemies); otherwise its shape only
    episodes: { validate: c => C.validateEpisode(c, G) },
    _debug: () => ({ save, B, G, EPS, view, node, C, ui }) };
  if (window.FS_GAMES) window.FS_GAMES.register(kit);
  window.FS_RPG = kit;
})();
