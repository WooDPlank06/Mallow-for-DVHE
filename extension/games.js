/* The games core. Mallow for DVHE can hold several games, each added from its own game file in Settings.
   A game file holds data only, never code: the rules and screens of each kind of game live in the extension as a
   "kit" (tower defense is the kit Overkill Kibble Defense runs on). A game file names its kit; an episode file adds
   content to a game that's already installed (for games that come out an episode at a time).

   A kit registers itself with FS_GAMES.register({...}) and provides:
     id                      short name of the kit, e.g. 'td'
     name                    what kind of game it is, e.g. 'Tower defense'
     validate(file)          checks the game in a file and returns a clean copy of it (or null; why() says why)
     fromEnvelope(file)      optional: turns a 'bpdvhe-game' file into what validate() expects
     episodes.validate(c)    optional: checks an episode's content and returns a clean copy (or null)
     status(api)             { ok, why }: can the installed game run?
     summary(api)            { level, into, need, nums: [[value, label], ...] } for the home widget (or { err })
     line(api, rawSave)      one line about the progress in a save, for Settings
     award(api, key)         a validated class: pays it once (by key) and returns { coins, xp } (or 0)
     mount(el, api)          draws the game in el; resolves to false when it can't
     unmount()
     cleanSave(raw), SAVE_V  a clean save from anything; the current save version
   The page passes each game its own api: { id, load(), save(v), pack(), episodes(), T, fr, coat() }. */
(function (root) {
  const kits = {};
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const isStr = (v, n) => typeof v === 'string' && v.length <= n;
  const GAME_ID = /^[a-z][a-z0-9-]{1,30}$/;
  // Overkill Kibble Defense was the only game before kits; its old files and its storage keep working as they are
  const OKD = 'okd';

  function register(kit) { if (kit && /^[a-z]{2,12}$/.test(kit.id) && typeof kit.validate === 'function') kits[kit.id] = kit; }

  // French text that rides along with a game or an episode: short strings only
  function textOk(t) {
    if (t == null) return true;
    if (!isObj(t) || (t.fr != null && !isObj(t.fr))) return false;
    const fr = t.fr || {}; if (Object.keys(fr).length > 5000) return false;
    return Object.keys(fr).every(k => isStr(k, 600) && isStr(fr[k], 4000));
  }

  // Reads a file the person added. Returns { ok: true, kind: 'game' | 'episode', ... } or { ok: false, why }.
  function read(raw) {
    const no = why => ({ ok: false, why });
    if (!isObj(raw)) return no('format');
    // a file from before kits: Overkill Kibble Defense
    if (raw.format === 'bpdvhe-kibble') {
      const k = kits.td; if (!k) return no('kit');
      const p = k.validate(raw); if (!p) return no(k.why());
      return { ok: true, kind: 'game', game: OKD, kit: 'td', name: p.name, version: p.version, dev: !!p.dev, pack: p };
    }
    if (raw.format === 'bpdvhe-game') {
      if (!GAME_ID.test(raw.game || '') || !isStr(raw.kit, 12) || !isStr(raw.name, 60) || !raw.name.trim() || !isStr(raw.version, 20) || !isObj(raw.content) || !textOk(raw.text)) return no('format');
      const k = kits[raw.kit]; if (!k) return no('kit');
      const p = k.validate(k.fromEnvelope ? k.fromEnvelope(raw) : raw); if (!p) return no(k.why());
      return { ok: true, kind: 'game', game: raw.game, kit: raw.kit, name: raw.name.trim(), version: raw.version, dev: raw.dev === true, pack: p };
    }
    if (raw.format === 'bpdvhe-episode') {
      if (!GAME_ID.test(raw.game || '') || !isStr(raw.kit, 12) || !Number.isInteger(raw.n) || raw.n < 1 || raw.n > 999 || !isStr(raw.title, 80) || !raw.title.trim()
        || (raw.title_fr != null && !isStr(raw.title_fr, 80)) || !isStr(raw.version, 20) || !isObj(raw.content) || !textOk(raw.text)) return no('format');
      const k = kits[raw.kit]; if (!k) return no('kit');
      if (!k.episodes || typeof k.episodes.validate !== 'function') return no('no-episodes');
      const c = k.episodes.validate(raw.content); if (!c) return no((k.why && k.why()) || 'episode');
      const ep = { n: raw.n, title: raw.title.trim(), version: raw.version, content: c, text: { fr: Object.assign({}, (raw.text && raw.text.fr) || {}) } };
      if (raw.title_fr) ep.title_fr = raw.title_fr.trim();
      return { ok: true, kind: 'episode', game: raw.game, kit: raw.kit, n: raw.n, title: ep.title, version: raw.version, episode: ep };
    }
    return no('format');
  }

  // where a game keeps its file, its progress, the backup of its progress, and its episodes (chrome.storage)
  function keys(id) {
    if (id === OKD) return { pack: 'fs.lanternpack', save: 'fs.lantern', backup: 'fs.lantern.backup', eps: 'fs.game.okd.eps' };
    return { pack: 'fs.game.' + id + '.pack', save: 'fs.game.' + id + '.save', backup: 'fs.game.' + id + '.backup', eps: 'fs.game.' + id + '.eps' };
  }

  // The installed games, kept small in the page's storage so the menus can draw at once: { id: { name, kit, v, eps } }.
  // Before kits, a single flag said Overkill Kibble Defense was there: it becomes its entry here.
  const LIST = 'fellowship.games', OLD_FLAG = 'fellowship.lantern';
  function list(ls) {
    let o = {};
    try { o = JSON.parse(ls.getItem(LIST) || '{}'); } catch (e) { o = {}; }
    if (!isObj(o)) o = {};
    try {
      const v = ls.getItem(OLD_FLAG);
      if (v) { if (!o[OKD]) o[OKD] = { name: 'Overkill Kibble Defense', kit: 'td', v: String(v).slice(0, 20) }; ls.setItem(LIST, JSON.stringify(o)); ls.removeItem(OLD_FLAG); }
    } catch (e) {}
    const out = {};
    Object.keys(o).forEach(id => { const g = o[id]; if (GAME_ID.test(id) && isObj(g) && isStr(g.name, 60) && isStr(g.kit, 12) && isStr(g.v, 20)) out[id] = { name: g.name, kit: g.kit, v: g.v, eps: Math.max(0, g.eps | 0) }; });
    return out;
  }
  function setList(ls, o) { try { ls.setItem(LIST, JSON.stringify(o)); } catch (e) {} }

  const API = { register, read, keys, list, setList, OKD, kit: id => kits[id] || null, kits: () => Object.assign({}, kits) };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.FS_GAMES = API;
})(typeof window !== 'undefined' ? window : globalThis);
