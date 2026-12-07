/* Fellowship portal — interface for every page of https://my.devinci.fr
   - "native" pages are redrawn from the portal's data (home, timetable, grades, absences,
     courses, documents, contacts, internship offers, settings)
   - every other page keeps its own content, restyled inside the same header ("skin") */
window.FS_LS.ready.then(function () { try {
  const FS_LS = window.FS_LS;   // explicit: Firefox/Zen content scripts don't reliably see other scripts' globals by bare name
  const F = window.FS;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const $ = (s, r) => (r || document).querySelector(s);
  const pad = n => (n < 10 ? '0' : '') + n;
  const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const mondayOf = d => addDays(d, -((d.getDay() + 6) % 7));
  // The interface follows the portal's own language (English or French), read from the portal's language flag
  const LANG = (() => { try { return FS_LS.getItem('fellowship.lang') === 'fr' ? 'fr' : 'en'; } catch (e) { return 'en'; } })();
  try { chrome.storage.local.set({ 'fs.lang': LANG }); } catch (e) {}
  const FR = LANG === 'fr', LOC = FR ? 'fr-FR' : 'en-GB';
  const WD = FR ? ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const MONTHS = FR ? ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON_S = FR ? ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'] : MONTHS.map(m => m.slice(0, 3));
  const dayLabel = d => WD[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MON_S[d.getMonth()];
  const T = s => (FR && window.FS_I18N ? window.FS_I18N.fr.tr(s) : s);
  const initials = n => (n || 'S').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const firstName = n => { const p = (n || '').split(/\s+/).filter(Boolean); const f = p.find(w => w !== w.toUpperCase()) || p[0] || ''; return f.charAt(0) + f.slice(1).toLowerCase(); };
  const KIND = {
    course: { label: 'Courses', fg: '#2E4A55', bg: '#E4ECEF', line: '#8FB3C1' },
    exam: { label: 'Exams', fg: '#7A1F2B', bg: '#F5E3E5', line: '#E57368' },
    sport: { label: 'Sport', fg: '#1E4A3B', bg: '#E3EFE9', line: '#6CC79A' },
    project: { label: 'Projects', fg: '#5B2A86', bg: '#EDE5F4', line: '#B892E6' },
    mine: { label: 'My events', fg: '#1E6B3A', bg: '#E2F3E8', line: '#62C48A' }
  };

  // ---------- Settings (this browser only) ----------
  const SKEY = 'fellowship.settings';
  // Themes: a combination of header colour, accent (buttons, tabs) and page tint
  const THEMES = [
    { id: 'fellowship', name: 'Fellowship', note: 'The prototype: burgundy with slate', brand: '#7A1F2B', accent: '#2E4A55', accentDark: '#A8C8D4', bg: '#F4F5F3', soft: '#F7F8F7' },
    { id: 'forest', name: 'Forest', note: 'Deep green with moss', brand: '#1E4A3B', accent: '#3E6B57', accentDark: '#A9D2BD', bg: '#F2F4F0', soft: '#F6F7F4' },
    { id: 'twilight', name: 'Twilight', note: 'Purple with indigo', brand: '#5B2A86', accent: '#3D3A6E', accentDark: '#C3BEF0', bg: '#F4F2F7', soft: '#F8F6FA' },
    { id: 'ocean', name: 'Ocean', note: 'Navy blue with teal', brand: '#1F4E79', accent: '#21707A', accentDark: '#9ED3D9', bg: '#F1F4F7', soft: '#F5F8FA' },
    { id: 'terracotta', name: 'Terracotta', note: 'Warm clay with olive', brand: '#A3472E', accent: '#5A5A2E', accentDark: '#D6D49A', bg: '#F6F3EF', soft: '#FAF7F3' },
    { id: 'graphite', name: 'Graphite', note: 'Charcoal with teal, quiet and neutral', brand: '#2B3135', accent: '#2A7F7A', accentDark: '#93D3CD', bg: '#F3F4F4', soft: '#F7F8F8' },
    { id: 'sunset', name: 'Sunset', note: 'Burnt orange with plum', brand: '#B4501E', accent: '#6B2E5A', accentDark: '#E2B3D6', bg: '#F7F2EE', soft: '#FBF7F3' },
    { id: 'sakura', name: 'Sakura', note: 'Cherry pink with slate', brand: '#A8385F', accent: '#3E5560', accentDark: '#B5CDD6', bg: '#F8F2F4', soft: '#FBF7F8' },
    { id: 'mint', name: 'Mint', note: 'Teal green with coral', brand: '#1C6B5E', accent: '#B5533C', accentDark: '#F0B8A8', bg: '#F0F5F3', soft: '#F5F9F7' },
    { id: 'royal', name: 'Royal', note: 'Royal blue with crimson', brand: '#24418F', accent: '#9E2236', accentDark: '#F0A9B4', bg: '#F1F3F8', soft: '#F6F7FB' },
    { id: 'aubergine', name: 'Aubergine', note: 'Deep plum with sage', brand: '#4A2545', accent: '#4F6B4A', accentDark: '#B9D3B3', bg: '#F4F2F3', soft: '#F8F7F8' },
    { id: 'lagoon', name: 'Lagoon', note: 'Petrol blue with turquoise', brand: '#155263', accent: '#0F7C86', accentDark: '#8ED6DC', bg: '#EFF5F6', soft: '#F4F9FA' },
    { id: 'espresso', name: 'Espresso', note: 'Coffee brown with caramel', brand: '#4B3326', accent: '#8A5A2B', accentDark: '#E5C09A', bg: '#F5F2EF', soft: '#F9F7F4' },
    { id: 'nordic', name: 'Nordic', note: 'Steel blue with pine', brand: '#3B5468', accent: '#2F6B5B', accentDark: '#A6D4C5', bg: '#F1F4F6', soft: '#F6F8F9' }
  ];
  const settings = (() => { const d = { dark: false, theme: 'fellowship', everywhere: true }; try { return Object.assign(d, JSON.parse(FS_LS.getItem(SKEY)) || {}); } catch (e) { return d; } })();
  if (!THEMES.some(t => t.id === settings.theme)) settings.theme = 'fellowship';
  // stored values are only trusted in the shape the extension writes them
  if (settings.banner && !/^#[0-9a-f]{6}$/i.test(settings.banner)) delete settings.banner;
  if (settings.bannerStyle && !['solid', 'gradient', 'glass'].includes(settings.bannerStyle)) delete settings.bannerStyle;
  if (settings.glass && !['light', 'medium', 'strong'].includes(settings.glass)) delete settings.glass;
  if (settings.mallowSize && !['s', 'm', 'l', 'xl'].includes(settings.mallowSize)) delete settings.mallowSize;
  if (settings.wall && !/^[a-z0-9-]{1,30}$/.test(settings.wall)) delete settings.wall;
  if (settings.look && !['standard', 'minimal'].includes(settings.look)) delete settings.look;
  // 1.54: the two floor options ("one colour per floor", "darker the higher") became one: colours by building
  if (settings.floorHue != null || settings.floorShade != null) { if (settings.floorHue === true || settings.floorShade === true) settings.byBuilding = true; delete settings.floorHue; delete settings.floorShade; try { FS_LS.setItem(SKEY, JSON.stringify(settings)); } catch (e) {} }
  if (settings.byBuilding != null && typeof settings.byBuilding !== 'boolean') delete settings.byBuilding;
  F.settings = settings;
  // ---- Class colours by building: rooms read like PARC-A305 → building A, floor 3. Each building has its colour,
  // a darker shade of it the higher the floor.
  const BUILDINGS = { A: 214, B: 276, C: 176 };
  const roomSpot = room => { const m = /(?:^|[^A-Za-z0-9])[A-Za-z]{0,3}?([A-Za-z])[-. ]?(\d)\d{2}(?!\d)/.exec(String(room || '').split(/\s*,\s*/)[0] || ''); return m ? { b: m[1].toUpperCase(), f: +m[2] } : null; };
  const roomFloor = room => { const r = roomSpot(room); return r ? r.f : null; };
  const hslRgb = (h, sa, l) => { sa /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = sa * Math.min(l, 1 - l); return [0, 8, 4].map(n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))); };
  const relLum = c => c.map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)).reduce((t, v, i) => t + v * [.2126, .7152, .0722][i], 0);
  const buildingShade = (b, f) => {
    const h = BUILDINGS[b], fl = Math.min(f, 5), L = 92 - fl * 12, S = 60;
    const dark = 'hsl(' + h + ' 65% 20%)', bgL = relLum(hslRgb(h, S, L)), darkL = relLum(hslRgb(h, 65, 20));
    // white or dark text, whichever reads better on this shade
    const white = (1.05) / (bgL + .05) > (bgL + .05) / (darkL + .05);
    return { bg: 'hsl(' + h + ' ' + S + '% ' + L + '%)', fg: white ? '#FFFFFF' : dark, line: 'hsl(' + h + ' 58% ' + Math.max(30, 70 - fl * 9) + '%)' };
  };
  const OTHER_ROOM = { fg: '#3B4248', bg: '#ECEEF0', line: '#A3ABB2' };
  // Online (Zoom, Teams…) or on campus: the room says ZOOM for online classes; a Zoom link with no room also counts.
  const ONLINE_RE = /\b(zoom|teams|distanciel|en ligne|online|visio|webex|remote)\b/i;
  const isOnline = e => ONLINE_RE.test(String(e.room || '')) || (!!e.zoom && !String(e.room || '').trim());
  const modeChip = e => e.kind === 'exam' || (e.mine && !isOnline(e)) ? '' : isOnline(e)
    ? '<span class="fs-mode fs-mode-on">' + ic('video', 13) + T('Online') + '</span>'
    : /hors campus|off.?campus|ext[ée]rieur/i.test(String(e.room || '')) ? '<span class="fs-mode fs-mode-cp">' + ic('pin', 13) + T('Off campus') + '</span>'
    : (e.room ? '<span class="fs-mode fs-mode-cp">' + ic('pin', 13) + T('On campus') + '</span>' : '');
  // Simple colours (when "colours by floor" is off): classes on campus blue, online classes orange, your own events
  // green. Exams keep their red so they never get lost among ordinary classes.
  const SIMPLE = { campus: { label: 'On campus', fg: '#1F4E8C', bg: '#E3EDFA', line: '#6FA0E0' }, online: { label: 'Online', fg: '#9A4A0B', bg: '#FDEBD8', line: '#F0A060' } };
  function evColor(e) {
    const k = KIND[e.kind] || KIND.course;
    if (e.kind === 'exam' || e.kind === 'mine') return k;
    const simple = Object.assign({}, isOnline(e) ? SIMPLE.online : SIMPLE.campus, { label: k.label });
    if (settings.byBuilding !== true || isOnline(e)) return simple;
    const r = roomSpot(e.room);
    if (!r || BUILDINGS[r.b] == null) return Object.assign({ label: k.label }, OTHER_ROOM, r ? { floor: r.f } : {});   // amphitheatre, other building, unknown room: grey
    return Object.assign({ label: k.label, floor: r.f, building: r.b }, buildingShade(r.b, r.f));
  }
  const theme = () => THEMES.find(t => t.id === settings.theme) || THEMES[0];
  F.theme = theme;
  const saveSettings = () => { try { FS_LS.setItem(SKEY, JSON.stringify(settings)); } catch (e) {} applySettings(); };
  function applySettings() {
    const root = $('#fs');
    if (!root) return;
    const t = theme();
    root.dataset.theme = settings.dark ? 'dark' : 'light';
    const minimal = settings.look === 'minimal';
    root.classList.toggle('fs-min', minimal);
    if (window.FS_MALLOW) window.FS_MALLOW.setDark(settings.dark);
    root.style.setProperty('--brand', t.brand);
    root.style.setProperty('--slate', settings.dark ? t.accentDark : t.accent);
    root.style.setProperty('--accent', t.accent);
    applyBanner(root, t);
    if (settings.dark) { root.style.removeProperty('--bg'); root.style.removeProperty('--soft'); }
    else { root.style.setProperty('--bg', t.bg); root.style.setProperty('--soft', t.soft); }
    const pageBg = minimal ? (settings.dark ? '#111315' : '#FFFFFF') : settings.dark ? '#121517' : t.bg;
    document.documentElement.style.background = pageBg;
    if (document.body && document.body.classList.contains('fs-skin-body')) document.body.style.setProperty('background', pageBg, 'important');
    if (mode === 'skin') darkenSkin();
    applyWall();
  }

  // ---------- Routes: real portal addresses ----------
  const EXTRA = ['settings', 'associations', 'quiz', 'news', 'dvl', 'lantern'];   // pages that only exist in the extension
  const R = {
    home: '/', calendar: '/?my=edt', grades: '/?my=marks', attendance: '/?my=abs', courses: '/student/cours',
    documents: '/?my=docs', contacts: '/?my=contacts', internships: '/student/stages_offres/?gotx=stage-search', settings: '/?fellowship=settings',
    associations: '/?fellowship=associations', quiz: '/?fellowship=quiz', news: '/?fellowship=news', dvl: '/?fellowship=dvl', lantern: '/?fellowship=kibble'
  };
  if (settings.everywhere === false) Object.keys(R).forEach(k => { if (!EXTRA.includes(k)) R[k] += (R[k].includes('?') ? '&' : '?') + 'fellowship'; });
  const LEGACY = { calendar: 1, grades: 1, attendance: 1, courses: 1, documents: 1, contacts: 1, internships: 1, settings: 1, home: 1 };
  F.viewFor = href => {
    let u; try { u = new URL(href, location.origin); } catch (e) { return null; }
    if (u.host !== location.host) return null;
    const p = u.pathname.replace(/\/+$/, '') || '/', q = u.searchParams;
    if (q.has('fsclassic') || q.has('LOGOUT')) return null;
    if (q.get('fellowship') === 'kibble' || q.get('fellowship') === 'game') return 'lantern';   // the games: ?fellowship=game&id=…; Overkill Kibble Defense keeps ?fellowship=kibble
    if (EXTRA.includes(q.get('fellowship'))) return q.get('fellowship');
    if (q.has('fellowship') && LEGACY[u.hash.slice(1)]) return u.hash.slice(1);
    if (p === '/') {
      const my = q.get('my');
      // Firefox content scripts can't spread the portal page's URLSearchParams iterators ("keys() is not iterable"): read the query as text
      if (!my) return u.search.slice(1).split('&').filter(Boolean).every(kv => { try { return decodeURIComponent(kv.split('=')[0].replace(/\+/g, ' ')) === 'fellowship'; } catch (e) { return false; } }) ? 'home' : null;
      return { edt: 'calendar', marks: 'grades', abs: 'attendance', docs: 'documents', contacts: 'contacts' }[my] || null;
    }
    if (p === '/student/presences') return 'attendance';
    if (p === '/student/cours') return 'courses';
    if (p === '/student/stages_offres') return 'internships';
    return null;
  };
  const classicURL = href => { const u = new URL(href, location.origin); u.searchParams.delete('fellowship'); u.searchParams.set('fsclassic', '1'); return u.pathname + u.search + u.hash; };

  // ---------- Icons ----------
  const I = {
    home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lantern: '<path d="M9 4h6M12 2v2M8 7h8l1 2v9l-1 2H8l-1-2V9z"/><path d="M12 10c1.6 1.4 1.6 3.6 0 5-1.6-1.4-1.6-3.6 0-5z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    book: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
    grade: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    refresh: '<path d="M20.5 12a8.5 8.5 0 1 1-8.5-8.5c2.4 0 4.7.95 6.4 2.6L20.5 8"/><path d="M20.5 3v5h-5" stroke-linejoin="round"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    flagon: '<path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5z" fill="currentColor"/>',
    pin: '<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4.2-7 8-7s7 2.6 8 7"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.4 0 4 1.6 4.5 4.5"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.2v.1"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    news: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 7 8.5-7"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7v.1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.8 5.7 3.8 9s-1.2 6.3-3.8 9c-2.6-2.7-3.8-5.7-3.8-9S9.4 5.7 12 3z"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.8 2.2 2.6V16"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
    grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
    chevl: '<path d="M15 6l-6 6 6 6"/>', chevr: '<path d="M9 6l6 6-6 6"/>',
    wide: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>', narrow: '<path d="M2 12h7M22 12h-7M6 8l4 4-4 4M18 8l-4 4 4 4"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.1"/>',
    tocol: '<rect x="8" y="3" width="8" height="18" rx="2"/>', torow: '<rect x="3" y="8" width="18" height="8" rx="2"/>'
  };
  const ic = (k, s) => '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (I[k] || '') + '</svg>';

  // ---------- Pages we redraw ----------
  const PAGES = {
    home: { label: 'Home', icon: 'home' }, calendar: { label: 'Timetable', icon: 'cal', group: 'School' },
    courses: { label: 'My courses', icon: 'book', group: 'Pedagogy' }, grades: { label: 'Grades', icon: 'grade', group: 'School' },
    attendance: { label: 'Absences & attendance', icon: 'check', group: 'School' }, documents: { label: 'Documents', icon: 'doc', group: 'School' },
    contacts: { label: 'School contacts', icon: 'phone', group: 'School' }, internships: { label: 'Internship offers', icon: 'case', group: 'Company' },
    settings: { label: 'Settings', icon: 'cog' },
    associations: { label: 'Associations', icon: 'people', group: 'Student life' }, quiz: { label: 'Find your association', icon: 'quiz', group: 'Student life' },
    news: { label: 'Campus news', icon: 'news', group: 'School life' },
    dvl: { label: 'Course announcements', icon: 'news', group: 'School life' },
    lantern: { label: 'Games', icon: 'lantern', group: 'More' }
  };
  Object.keys(PAGES).forEach(k => { PAGES[k].id = k; });

  // Fallback menu until the portal's own menu has been read once
  const FALLBACK_MENU = { groups: [
    { label: 'Student', items: [{ label: 'My Profile', href: '/?my=fiche' }, { label: 'Badges', href: '/badges' }, { label: 'Finances', href: '/student/finances/' }, { label: 'Salle de Sport', href: '/salle' }] },
    { label: 'School', items: [{ label: 'School contacts', href: '/?my=contacts' }, { label: 'Timetable', href: '/?my=edt' }, { label: 'Absences', href: '/?my=abs' }, { label: 'Attendance records', href: '/student/presences/' }, { label: 'Grades', href: '/?my=marks' }, { label: 'School promotion', href: '/promotion' }, { label: 'Documents', href: '/?my=docs' }, { label: 'My Questionnaires', href: '/orientation/view' }] },
    { label: 'Pedagogy', items: [{ label: 'My courses', href: '/student/cours' }, { label: 'Languages tests', href: '/?my=langues' }, { label: 'Languages tutoring Session', href: '/tutoring' }, { label: 'LeoLearning tutoring', href: 'https://www.leolearning.fr/', ext: true }] },
    { label: 'Company', items: [{ label: 'Attendance Proofs', href: '/student/attestations_presences/' }, { label: 'Internship offers', href: '/student/stages_offres/?gotx=stage-search' }, { label: 'Job Teaser', href: 'https://devinci.jobteaser.com/', ext: true }, { label: 'Internship management', href: '/student/stages' }] },
    { label: 'International', items: [{ header: 'Study Abroad' }, { label: 'My stays', href: '/student/international/#block_mon_sejour' }] },
    { label: 'Campus', items: [{ label: 'Room occupancy', href: '/student/salles' }, { label: 'Arche building map', href: '/maps/arche/' }] }
  ], quick: [{ label: 'Help Center', href: 'https://help.devinci.fr', ext: true }, { label: 'Microsoft 365', href: 'http://portal.office.com', ext: true }, { label: 'De Vinci Learning', href: 'https://learning.devinci.fr', ext: true }, { label: 'Print', href: '/student/print/dashboard' }] };
  let MENU = F.cachedMenu() || FALLBACK_MENU;

  // ---------- Quick access sidebar (as in the prototype) ----------
  const QUICK = [
    { label: 'Help center', href: 'https://help.devinci.fr', ext: true, match: 'help.devinci.fr', icon: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/>' },
    { label: 'DVL', href: 'https://learning.devinci.fr', ext: true, match: '//learning.devinci.fr', icon: '<path d="M3 6l9-3 9 3-9 3z"/><path d="M7 8v5c0 1.7 2.2 3 5 3s5-1.3 5-3V8"/>' },
    { label: 'IT resources', href: 'https://devinci.sharepoint.com/sites/IntranetSI', ext: true, match: 'intranetsi', icon: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>' },
    { label: 'Print', href: '/student/print/dashboard', match: '/student/print', icon: '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>' }
  ];
  // Your own quick-access links, kept in this browser
  const QKEY = 'fellowship.quick';
  const LINK_ICON = '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>';
  const readQuick = () => { try { const v = JSON.parse(FS_LS.getItem(QKEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  const saveQuick = v => { try { FS_LS.setItem(QKEY, JSON.stringify(v)); } catch (e) {} };
  const myQuick = () => readQuick().map((q, i) => { const href = normURL(q && q.href); if (!href) return null; let ext = false; try { ext = new URL(href, location.origin).host !== location.host; } catch (e) {} return { label: String(q.label || href).slice(0, 80), href, ext, icon: LINK_ICON, mine: i }; }).filter(Boolean);
  function normURL(u) {
    u = String(u || '').trim(); if (!u) return '';
    if (/^\//.test(u)) return /\s/.test(u) ? '' : u;
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { const x = new URL(u); if (/\s|%20/.test(u) || !/\.[a-z]{2,}$/i.test(x.hostname)) return ''; return x.host === location.host ? x.pathname + x.search + x.hash : x.href; } catch (e) { return ''; }
  }
  function drawQuick() {
    const box = $('#fs-qin'); if (!box) return;
    const mine = myQuick();
    box.innerHTML = '<div class="fs-qlabel">Quick access</div>' + QUICK.map(q => quickLink(q)).join('')
      + (mine.length ? '<div class="fs-qsep" aria-hidden="true"></div>' + mine.map(q => '<div class="fs-qmine">' + quickLink(q) + '<button type="button" class="fs-qdel" data-qdel="' + q.mine + '" aria-label="Remove ' + esc(q.label) + ' from quick access" title="Remove">' + ic('close', 14) + '</button></div>').join('') : '');
    const dq = $('#fs-dquick'); if (dq) dq.innerHTML = QUICK.concat(mine).map(q => quickLink(q, 'fs-mitem')).join('');
  }
  // q.icon is always one of the extension's own SVG paths; everything else is escaped
  const quickLink = (q, cls) => '<a class="' + (cls || 'fs-qitem') + '" href="' + esc(q.href) + '"' + (q.ext ? ' target="_blank" rel="noopener"' : '') + '><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + q.icon + '</svg><span>' + esc(q.label) + '</span></a>';

  // ---------- Header with dropdown menus ----------
  function shellHTML() {
    return '<div id="fs" data-theme="light">'
      + '<header class="fs-top"><div class="fs-bar">'
      + '<div class="fs-dd fs-acctdd"><button type="button" class="fs-avatar" id="fs-avatar" aria-label="My account" aria-expanded="false" aria-controls="fs-acct" data-dd>·</button><div class="fs-ddmenu" id="fs-acct" hidden></div></div>'
      + '<nav class="fs-menus" id="fs-menus" aria-label="Portal"></nav>'
      + '<div class="fs-right">'
      + '<button class="fs-hbtn" type="button" id="fs-search-btn" aria-label="Search the portal" title="Search ( / )">' + ic('search') + '</button>'
      + '<button class="fs-hbtn fs-hide-s" type="button" id="fs-refresh" aria-label="Reload data from the portal" title="Reload data">' + ic('refresh') + '</button>'
      + '<a class="fs-hbtn" href="' + R.settings + '" aria-label="Settings" title="Settings">' + ic('cog') + '</a>'
      + '<a class="fs-checkin" href="' + R.attendance + '" aria-label="Attendance">' + ic('check', 18) + '<span>Attendance</span></a>'
      + '<button class="fs-hbtn fs-only-m" type="button" id="fs-menu" aria-label="Open menu" aria-expanded="false" aria-controls="fs-drawer">' + ic('menu', 22) + '</button>'
      + '</div></div></header>'
      + '<div class="fs-body"><aside class="fs-quick" aria-label="Quick access"><div class="fs-qin" id="fs-qin"></div></aside><div class="fs-content">'
      + '<main id="fs-main" tabindex="-1"></main>'
      + '<footer class="fs-foot"><span>Mallow for DVHE ' + esc((typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getManifest) ? chrome.runtime.getManifest().version : '') + ' · reads my.devinci.fr in your browser</span><span class="fs-footr">' + (feedbackURL() ? '<a href="#" data-feedback>' + esc(T('Send feedback')) + '</a>' : '') + '<a id="fs-classic" href="#">Classic version of this page</a></span></footer></div></div>'
      + '<div class="fs-scrim" id="fs-scrim"></div><aside class="fs-drawer" id="fs-drawer" aria-label="Portal menu"></aside>'
      + '<div class="fs-pop" id="fs-pop" hidden></div>'
      + '<div class="fs-pop fs-searchpop" id="fs-search" hidden><div class="fs-dialog fs-sdialog" role="dialog" aria-modal="true" aria-label="Search the portal"><div class="fs-sfield">' + ic('search', 20) + '<input id="fs-q" type="search" role="combobox" aria-label="Search the portal" aria-controls="fs-results" aria-expanded="true" autocomplete="off" placeholder="Search every portal page, course or document"></div><ul id="fs-results" role="listbox"></ul></div></div>'
      + '</div>';
  }
  let current = null, mode = 'native';
  // Menu sorted like the prototype: Calendar, School life, Pedagogy, Student life, Company, International
  const ORDER = [
    { label: 'School life', match: ['/?my=contacts', '/promotion', '/student/salles', '/maps/', '/orientation/', '/student/print', '/salles'] },
    { label: 'Pedagogy', match: ['/student/cours', 'learning.devinci.fr', '/?my=abs', '/student/presences', '/?my=marks', '/?my=docs', '/?my=langues', '/tutoring', 'leolearning', 'digitallearningcenter'] },
    { label: 'Student life', match: ['/salle', '/student/sante', 'signalement', 'sites/vas', 'ift.devinci'] },
    { label: 'Company', match: ['/student/stages_offres', '/student/stages', '/student/attestations_presences', 'jobteaser'] },
    { label: 'International', match: ['international'] },
    { label: 'More', match: [] }
  ];
  const ACCOUNT = ['/?my=fiche', '/badges', '/student/finances'];
  const SKIP = ['/?my=edt'];
  const HIDE = ['/maps/', '/orientation/'].concat(QUICK.map(q => q.match));
  function sortedMenu() {
    const all = [], seen = new Set();
    const norm = h => { try { const u = new URL(h, location.origin); return (u.host === location.host ? '' : u.host) + u.pathname.replace(/\/+$/, '') + u.search; } catch (e) { return h; } };
    const intl = MENU.groups.find(g => /international/i.test(g.label));
    MENU.groups.concat([{ label: 'Quick access', items: MENU.quick || [] }]).forEach(g => g.items.forEach(it => {
      if (it.header) return;
      const k = norm(it.href); if (seen.has(k)) return; seen.add(k);
      all.push(it);
    }));
    const lc = h => h.toLowerCase();
    const account = [], groups = ORDER.map(o => ({ label: o.label, items: [] }));
    // Absences and Attendance records are one page here: keep a single entry pointing to attendance
    const pres = all.find(it => /\/student\/presences\/?$/.test(lc(it.href).split('?')[0]));
    const absI = all.findIndex(it => lc(it.href).endsWith('/?my=abs'));
    if (pres) { pres.label = 'Attendance & absences'; if (absI >= 0) all.splice(absI, 1); }
    else if (absI >= 0) { all[absI] = Object.assign({}, all[absI], { label: 'Attendance & absences', href: '/student/presences/' }); }
    all.forEach(it => {
      const h = lc(it.href);
      if (SKIP.some(s => h.endsWith(s)) || HIDE.some(s => h.includes(s))) return;
      if (ACCOUNT.some(s => h.includes(s))) { account.push(it); return; }
      let gi = ORDER.findIndex(o => o.match.some(m => h.includes(m)));
      if (gi < 0) gi = ORDER.length - 1;
      groups[gi].items.push(it);
    });
    groups.forEach((g, i) => { const m = ORDER[i].match; g.items.sort((x, y) => { const ix = m.findIndex(s => lc(x.href).includes(s)), iy = m.findIndex(s => lc(y.href).includes(s)); return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy); }); });
    const gL = groups.find(g => g.label === 'School life');
    if (gL) gL.items.unshift({ label: 'Campus news (Viva Engage)', href: R.news }, { label: 'Course announcements (DVL)', href: R.dvl });
    // the portal names its gym page in French even in English
    groups.forEach(g => g.items.forEach((it, k) => { if (it.href && /\/salle\/?(\?|#|$)/i.test(it.href) && /salle de sport/i.test(it.label || '')) g.items[k] = Object.assign({}, it, { label: 'Gym' }); }));
    const gS = groups.find(g => g.label === 'Student life');
    if (gS) gS.items.unshift({ label: 'Associations', href: R.associations }, { label: 'Find your association (quiz)', href: R.quiz });
    // Links that leave the portal all go to "More", sorted into sub-categories
    const isExt = it => { if (it.header) return false; try { return new URL(it.href, location.origin).host !== location.host; } catch (e) { return false; } };
    const hdrOf = {};
    MENU.groups.forEach(g => { let h = ''; g.items.forEach(it => { if (it.header) h = it.header; else if (h) hdrOf[it.href] = h; }); });
    const moved = [];
    groups.forEach(g => { g.items = g.items.filter(it => { if (isExt(it)) { moved.push(it); return false; } return true; }); });
    // International keeps the portal's own sub-headings for what stays on the portal
    const gI = groups.find(g => g.label === 'International');
    if (intl && gI) {
      // international links (even outside the portal) stay here, under the portal's sub-headings
      const keep = intl.items.filter(it => it.header || !HIDE.some(s => lc(it.href).includes(s)));
      gI.items = keep.filter((it, i) => !it.header || (keep[i + 1] && !keep[i + 1].header)).map(it => it.header ? it : Object.assign({}, it, { ext: isExt(it) || it.ext }));
      for (let i = moved.length - 1; i >= 0; i--) if (intl.items.some(it => it.href === moved[i].href)) moved.splice(i, 1);
    }
    const MORE_CATS = [
      ['Microsoft 365 & tools', /office\.com|microsoft|outlook|onedrive|teams/],
      ['Learning & tutoring', /learning|leolearning|tutor|moodle/],
      ['Careers', /jobteaser|job teaser|career|recrut|alumni/],
      ['International', /international|erasmus|incoming/],
      ['Student life & wellbeing', /sites\/vas|signalement|sante|health|assoc|sport/],
      ['Research', /ift\.devinci|research|recherche/],
      ['Other websites', /./]
    ];
    const gM = groups.find(g => g.label === 'More');
    if (gM && moved.length) {
      const cats = MORE_CATS.map(c => ({ name: c[0], items: [] }));
      moved.forEach(it => {
        const key = lc(it.href + ' ' + it.label), ci = MORE_CATS.findIndex(c => c[1].test(key));
        const h = hdrOf[it.href];
        cats[ci].items.push(Object.assign({}, it, { ext: true, label: h && /^(informations?|contact( us)?|nous contacter)$/i.test(it.label) ? h + ' · ' + it.label : it.label }));
      });
      gM.items = gM.items.concat(...cats.filter(c => c.items.length).map(c => [{ header: c.name }].concat(c.items.sort((a, b) => a.label.localeCompare(b.label)))));
    }
    // the games, when there are some, come first in More
    if (gM) gamesOn().slice().reverse().forEach(id => gM.items.unshift({ label: gameName(id), href: gameHref(id) }));
    account.sort((x, y) => ACCOUNT.findIndex(s => lc(x.href).includes(s)) - ACCOUNT.findIndex(s => lc(y.href).includes(s)));
    return { groups: groups.filter(g => g.items.length), account };
  }
  const isCur = href => { try { const u = new URL(href, location.origin); if (u.host !== location.host) return false; return u.pathname.replace(/\/+$/, '') === location.pathname.replace(/\/+$/, '') && (u.search === location.search || (F.viewFor(href) && F.viewFor(href) === current)); } catch (e) { return false; } };
  const itemHTML = it => it.header ? '<div class="fs-mhead">' + esc(it.header) + '</div>'
    : '<a class="fs-mitem" href="' + esc(it.href) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : '') + (isCur(it.href) ? ' aria-current="page"' : '') + '>' + esc(it.label) + (it.ext ? '<span class="fs-ext">↗</span>' : '') + '</a>';
  function drawMenus() {
    const sm = sortedMenu(), groups = sm.groups;
    const active = g => g.items.some(it => it.href && isCur(it.href));
    const acct = [{ label: 'Home', href: R.home }].concat(sm.account, [{ label: 'Settings', href: R.settings }, { label: 'Classic version of this page', href: classicURL(location.href) }, { label: 'Log out', href: '/?LOGOUT' }]);
    $('#fs-acct').innerHTML = acct.map(itemHTML).join('');
    $('#fs-menus').innerHTML = '<a class="fs-mbtn" href="' + R.home + '"' + (current === 'home' ? ' aria-current="page"' : '') + '>Home</a>'
      + '<a class="fs-mbtn" href="' + R.calendar + '"' + (current === 'calendar' ? ' aria-current="page"' : '') + '>Calendar</a>'
      + groups.map((g, i) => '<div class="fs-dd"><button type="button" class="fs-mbtn" aria-expanded="false" aria-controls="fs-dd' + i + '" data-dd>' + esc(g.label) + ic('down', 14) + '</button>'
        + '<div class="fs-ddmenu" id="fs-dd' + i + '" hidden>' + g.items.map(itemHTML).join('') + '</div></div>').join('')
      // easter egg: an invisible spot right after "More" opens Mallow Run
      + '<button type="button" class="fs-egg" data-egg tabindex="-1" aria-hidden="true"></button>';
    $('#fs-drawer').innerHTML = '<div class="fs-dhead"><b>Menu</b><button class="fs-hbtn fs-dark" type="button" data-close-drawer aria-label="Close menu">' + ic('close') + '</button></div>'
      + '<a class="fs-mitem" href="' + R.home + '">Home</a><a class="fs-mitem" href="' + R.calendar + '">Calendar</a>'
      + '<details><summary>Quick access' + ic('down', 16) + '</summary><div id="fs-dquick">' + QUICK.concat(myQuick()).map(q => quickLink(q, 'fs-mitem')).join('') + '</div></details>'
      + '<details><summary>My account' + ic('down', 16) + '</summary>' + acct.map(itemHTML).join('') + '</details>'
      + groups.map(g => '<details' + (active(g) ? ' open' : '') + '><summary>' + esc(g.label) + ic('down', 16) + '</summary>' + g.items.map(itemHTML).join('') + '</details>').join('');
    $('#fs-classic').setAttribute('href', classicURL(location.href));
  }
  const closeDD = except => document.querySelectorAll('[data-dd][aria-expanded=true]').forEach(b => { if (b !== except) { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls')).hidden = true; } });
  const setDrawer = open => { $('#fs').classList.toggle('fs-drawer-open', open); $('#fs-menu').setAttribute('aria-expanded', String(open)); };

  // ---------- Page helpers ----------
  const main = () => $('#fs-main');
  const loading = t => '<div class="fs-loading" role="status"><span class="fs-spin" aria-hidden="true"></span>' + esc(t || 'Loading from the portal…') + '</div>';
  const card = (title, body, extra) => '<section class="fs-card">' + (title ? '<div class="fs-card-h"><h2>' + title + '</h2>' + (extra || '') + '</div>' : '') + body + '</section>';
  const empty = t => '<p class="fs-empty">' + esc(t) + '</p>';
  function fail(e) {
    if (e instanceof F.SignedOut) { needSignIn('portal'); return '<section class="fs-card"><p class="fs-muted fs-mb">' + esc(T('This page appears once you’re signed in to my.devinci.fr.')) + '</p><a class="fs-btn fs-btn-s" href="' + classicURL('/') + '">' + esc(T('Sign in to my.devinci.fr')) + '</a></section>'; }
    console.error(e);
    return '<section class="fs-card fs-warn"><h2>Couldn’t read this page of the portal</h2><p>The portal may have changed or be slow. Try the reload button, or open the classic page.</p><p><a class="fs-btn fs-btn-ghost" href="' + classicURL(location.href) + '">Classic version</a></p><p class="fs-muted">' + esc(e && e.message) + '</p></section>';
  }
  async function render(id, fn) {
    const token = Symbol(); render.t = token;
    try { const html = await fn(); if (render.t === token) { main().innerHTML = html; afterRender(id); } }
    catch (e) { if (render.t === token) main().innerHTML = fail(e); }
  }
  const after = {};
  const afterRender = id => { if (after[id]) after[id](); };
  const head = (title, sub, right) => '<div class="fs-head"><div><h1>' + title + '</h1>' + (sub ? '<p class="fs-sub">' + sub + '</p>' : '') + '</div>' + (right || '') + '</div>';
  const gradeCls = m => (!m || m.value == null ? 'fs-pill-n' : m.value / m.out * 20 >= 10 ? 'fs-pill-ok' : 'fs-pill-bad');
  const pill = m => '<span class="fs-pill ' + gradeCls(m) + '">' + (m && m.value != null ? m.value.toFixed(2).replace(/\.00$/, '') + ' / ' + m.out : 'Pending') + '</span>';
  const parseFrDate = s => { const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s || ''); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; };

  // ---------- HOME ----------

  // The timetable lists every room booked for an exam ("PARC-C504 (44),PARC-C505 (34)"); the portal's own
  // "My exams" box gives the student's room. Match them by day and start time and keep only that room.
  const MONTHS_ALL = ['jan', 'feb|fév|fev', 'mar', 'apr|avr', 'may|mai', 'jun|juin', 'jul|juil', 'aug|aoû|aou', 'sep', 'oct', 'nov', 'dec|déc'];
  function dashDate(x) {
    const n = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(x || '')); if (n) return new Date(+n[3], +n[2] - 1, +n[1]);
    const m = /(\d{1,2})\s+([^\s\d]+)\.?\s+(\d{4})/.exec(String(x || '')); if (!m) return null;
    const mo = MONTHS_ALL.findIndex(p => new RegExp('^(' + p + ')', 'i').test(m[2])); if (mo < 0) return null;
    return new Date(+m[3], mo, +m[1]);
  }
  const roomKey = r => String(r || '').replace(/\(\s*\d+\s*\)/g, '').replace(/[\s-]+/g, '').toUpperCase();
  function myExamRoom(e, dashExams) {
    if (!e || e.kind !== 'exam' || !dashExams || !dashExams.length) return e;
    const hhmm = hm(e.start).replace('h', ':');
    const day = dashExams.filter(d => { const dd = dashDate(d.date); return d.room && dd && sameDay(dd, e.start); });
    // same day and same start time; or the only exam listed that day
    const x = day.find(d => d.start && d.start.replace('h', ':') === hhmm) || (day.length === 1 ? day[0] : null);
    if (!x) return e;
    const rooms = String(e.room || '').split(/\s*,\s*/), keys = String(x.room).split(/\s*[,;\/]\s*/).map(roomKey).filter(Boolean);
    const mine = rooms.find(r => keys.includes(roomKey(r))) || rooms.find(r => keys.some(k => k.length >= 3 && roomKey(r).endsWith(k)));
    return Object.assign({}, e, { room: mine || x.room });
  }
  // the session type as the portal codes it (CM, TD, TP, CA…); long names shortened; nothing for your own events
  const TYPE_SHORT = { 'cours magistral': 'CM', 'travaux dirigés': 'TD', 'travaux diriges': 'TD', 'travaux pratiques': 'TP', examen: 'Exam', exam: 'Exam' };
  const evType = e => { if (!e || e.mine) return ''; if (e.kholle) return T('Kholle'); const t = String(e.type || '').trim(); if (!t) return ''; return TYPE_SHORT[t.toLowerCase()] || (t.length > 6 ? t.slice(0, 5) + '.' : t); };
  function evRow(e, showDay) {
    const k = evColor(e);
    // one tidy grid row: time | type | title over "where · who" | Zoom. Where is a camera + "Online" for online classes
    // (the room just says ZOOM), otherwise a pin + the room.
    const online = isOnline(e) && e.kind !== 'exam';
    // an exam whose room isn't known yet lists every room booked for it: folded behind "Room not given yet · 26 rooms"
    const many = e.kind === 'exam' && e.room ? String(e.room).split(/\s*,\s*/).filter(Boolean) : [];
    const where = online ? ic('video', 14) + '<span>' + T('Online') + '</span>'
      : many.length > 3 ? ic('pin', 14) + '<details class="fs-ev-rooms"><summary>' + esc(T('Room not given yet')) + ' · ' + many.length + ' ' + esc(T('rooms')) + '</summary>' + esc(many.join(', ')) + '</details>'
      : e.room ? ic('pin', 14) + '<span>' + esc(String(e.room).replace(/,(?=\S)/g, ', ')) + '</span>' : '';
    const who = e.teacher ? '<span class="fs-ev-who">' + esc(e.teacher) + '</span>' : '';
    return '<div class="fs-ev' + (online ? ' fs-ev-on' : '') + '"><div class="fs-ev-t"><b>' + (showDay ? esc(dayLabel(e.start)) + '</b><span>' : '') + hm(e.start) + ' – ' + hm(e.end) + (showDay ? '</span>' : '</b>') + '</div>'
      + '<span class="fs-chip fs-ev-k" style="background:' + k.bg + ';color:' + k.fg + '" title="' + esc(e.kholle ? T('Kholle') : e.type || k.label) + '">' + esc(e.kholle ? T('Kholle') : e.type || k.label) + '</span>'
      + '<div class="fs-ev-m"><div class="fs-ev-n">' + esc(e.title) + '</div>' + (where || who ? '<div class="fs-ev-s">' + (where ? '<span class="fs-ev-w">' + where + '</span>' : '') + (where && who ? '<span aria-hidden="true">·</span>' : '') + who + '</div>' : '') + '</div>'
      + (e.zoom ? '<a class="fs-ev-z" href="' + esc(e.zoom) + '" target="_blank" rel="noopener" title="' + esc(T('Join on Zoom')) + '" aria-label="' + esc(T('Join on Zoom')) + ': ' + esc(e.title) + '">' + ic('video', 18) + '</a>' : '<span></span>') + '</div>';
  }
  // Home is built from widgets. The greeting stays put; everything under it can be moved, resized, removed and
  // added, and you can make your own (notes, links, countdowns, to-do lists). The layout is kept in fellowship.home.
  const HOME_KEY = 'fellowship.home';
  const WTYPES = {
    flags: { name: 'Flagged posts', desc: 'Posts you flagged in Campus news or De Vinci Learning.', w: 'full' },
    next: { name: 'Next class', desc: 'Your next class, its time and room.', w: 'full' },
    news: { name: 'Campus news', desc: 'The latest posts from Viva Engage.', w: 'half' },
    dvl: { name: 'De Vinci Learning', desc: 'The latest announcements from your courses.', w: 'half' },
    today: { name: 'Today’s classes', desc: 'Today’s timetable, or the next day with classes.', w: 'half' },
    exams: { name: 'My exams', desc: 'Exams and kholles in the next four weeks, with your room.', w: 'half' },
    notices: { name: 'From the school', desc: 'Messages the school posts on the portal home.', w: 'full' },
    grades: { name: 'Grades', desc: 'Your average and latest published marks.', w: 'half' },
    absences: { name: 'Absences', desc: 'How many absences this year, and the latest ones.', w: 'half' },
    mine: { name: 'My events', desc: 'Your next personal events from the calendar.', w: 'half' },
    lantern: { name: 'Games', desc: 'Your level and progress in each game you have added.', w: 'half' },
    note: { name: 'Note', desc: 'Any text you want to keep in sight.', w: 'half', own: true },
    links: { name: 'Links', desc: 'Your own shortcuts to any website.', w: 'half', own: true },
    countdown: { name: 'Countdown', desc: 'Days left until a date you choose.', w: 'half', own: true },
    todo: { name: 'To-do list', desc: 'A checklist you can tick off.', w: 'half', own: true }
  };
  // The home is a grid: you pick how many columns (2 to 8), every widget covers whole cells (1×1 at the smallest),
  // and widgets settle upwards so there are no gaps above them. Stored as { v: 2, cols, items: [{ id, t, x, y, w, h, … }] }.
  const GRID_COLS = [2, 3, 4, 6, 8], ROW_H = 96;
  const DEF_H = { lantern: 2, flags: 2, next: 1, news: 3, dvl: 3, today: 4, exams: 4, notices: 2, grades: 3, absences: 3, mine: 3, note: 2, links: 3, countdown: 2, todo: 3 };
  const defW = (t, C) => WTYPES[t].w === 'full' ? C : Math.max(1, Math.round(C / 2));
  const HOME_DEFAULT = ['flags', 'next', 'news', 'dvl', 'today', 'exams', 'notices'];
  const wStr = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
  const okURL = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  const int = (v, lo, hi, d) => { v = Math.round(+v); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  function cleanWidget(x, C) {
    if (!x || typeof x !== 'object' || !WTYPES[x.t] || typeof x.id !== 'string' || !/^[a-z0-9-]{1,30}$/.test(x.id)) return null;
    const w = int(x.w, 1, C, defW(x.t, C));
    const o = { id: x.id, t: x.t, w, h: int(x.h, 1, 12, DEF_H[x.t]), x: int(x.x, 0, C - w, 0), y: int(x.y, 0, 500, 0) };
    if (!WTYPES[x.t].own) return o.id === o.t ? o : null;          // portal widgets: one of each
    o.title = wStr(x.title, 60);
    if (x.t === 'note') o.text = wStr(x.text, 4000);
    if (x.t === 'links') o.links = (Array.isArray(x.links) ? x.links : []).map(l => l && { label: wStr(l.label, 60), url: okURL(wStr(l.url, 500)) }).filter(l => l && l.url).slice(0, 12);
    if (x.t === 'countdown') o.date = /^\d{4}-\d\d-\d\d$/.test(x.date || '') ? x.date : '';
    if (x.t === 'todo') o.items = (Array.isArray(x.items) ? x.items : []).map(i => i && { text: wStr(i.text, 200), done: !!i.done }).filter(i => i && i.text.trim()).slice(0, 40);
    return o;
  }
  // --- grid layout: overlap, push down, settle upwards, first free spot
  const gHit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  function pushDown(list, it, depth) {
    if ((depth || 0) > 60) return;
    list.forEach(o => { if (o !== it && gHit(it, o)) { o.y = it.y + it.h; pushDown(list, o, (depth || 0) + 1); } });
  }
  function settle(list, first) {
    // the widget being moved keeps its cell; every other one rises as far as it can, top to bottom
    const placed = first ? [first] : [];
    list.filter(o => o !== first).sort((a, b) => a.y - b.y || a.x - b.x).forEach(it => {
      while (it.y > 0 && !placed.some(p => gHit(Object.assign({}, it, { y: it.y - 1 }), p))) it.y--;
      while (placed.some(p => gHit(it, p))) it.y++;
      placed.push(it);
    });
    return list;
  }
  function freeSpot(list, w, h, C) {
    for (let y = 0; y < 500; y++) for (let x = 0; x + w <= C; x++) { const c = { x, y, w, h }; if (!list.some(o => gHit(c, o))) return c; }
    return { x: 0, y: list.reduce((m, o) => Math.max(m, o.y + o.h), 0), w, h };
  }
  function packNew(ts, C) { const out = []; ts.forEach(t => { const w = defW(t.t, C), h = t.h || DEF_H[t.t]; out.push(Object.assign({}, t, freeSpot(out, typeof t.w === 'number' ? Math.min(t.w, C) : w, h, C))); }); return out; }
  function readLayout() {
    let a = null; try { a = JSON.parse(FS_LS.getItem(HOME_KEY)); } catch (e) {}
    const seen = new Set(), uniq = x => x && !seen.has(x.id) && seen.add(x.id);
    if (a && a.v === 2 && Array.isArray(a.items)) {
      const C = GRID_COLS.includes(a.cols) ? a.cols : 4;
      return { cols: C, items: a.items.map(x => cleanWidget(x, C)).filter(uniq).slice(0, 30) };
    }
    const C = 4;
    if (a && Array.isArray(a.items)) {     // 1.53 layout (a list with half/full widths): laid out in the same order
      const ts = a.items.filter(x => x && WTYPES[x.t]).map(x => Object.assign({}, x, { w: x.w === 'full' ? C : C / 2 }));
      return { cols: C, items: packNew(ts, C).map(x => cleanWidget(x, C)).filter(uniq).slice(0, 30) };
    }
    return { cols: C, items: packNew(HOME_DEFAULT.map(t => ({ id: t, t })), C).map(x => cleanWidget(x, C)) };
  }
  const readHome = () => readLayout().items;
  const writeHome = (items, cols) => { try { FS_LS.setItem(HOME_KEY, JSON.stringify({ v: 2, cols: cols || readLayout().cols, items })); } catch (e) {} };
  const home = { ctx: null, edit: false };

  async function homeData() {
    const [dash, tt, grades] = await Promise.all([F.dashboard(), F.timetable(), F.grades().catch(() => null)]);
    const now = new Date();
    let today = tt.filter(e => sameDay(e.start, now)), dayTitle = T('Today');
    if (!today.filter(e => e.end > now).length) {
      const nxt = tt.find(e => e.start > now && !sameDay(e.start, now));
      if (nxt) { today = tt.filter(e => sameDay(e.start, nxt.start)); dayTitle = T('Next class day') + ' · ' + dayLabel(nxt.start); }
    }
    const limit = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 29);   // up to the end of the day four weeks from today
    const exams = tt.filter(e => e.kind === 'exam' && e.end > now && e.start < limit).slice(0, 40).map(e => myExamRoom(e, dash.exams));
    today = today.map(e => myExamRoom(e, dash.exams));
    const enDate = x => { const d = new Date(String(x || '').replace(/^(\d{1,2}) (\S+) (\d{4})$/, '$2 $1, $3')); return isNaN(d) ? null : d; };
    dash.exams = dash.exams.filter(x => { const d = enDate(x.date); return !d || d < limit; });
    const marks = [];
    if (grades && grades[0]) grades[0].semesters.forEach(s => s.units.forEach(u => u.modules.forEach(m => m.items.forEach(i => { if (i.mark && i.mark.value != null) marks.push({ v: i.mark.value / i.mark.out * 20, i, m }); }))));
    const absences = readHome().some(w => w.t === 'absences') ? await F.absences().catch(() => null) : null;
    const attendance = readHome().some(w => w.t === 'next') ? await F.attendance().catch(() => null) : null;
    const lantern = lanternOn() && readHome().some(w => w.t === 'lantern') ? await gamesSummary().catch(() => null) : null;
    return { dash, tt, now, today, dayTitle, exams, marks, absences, attendance, lantern, news: await homeNews() };
  }
  const editBtn = () => '<button type="button" class="fs-btn fs-btn-s ' + (home.edit ? '' : 'fs-btn-ghost') + '" data-wedit aria-pressed="' + home.edit + '">' + ic(home.edit ? 'check' : 'edit', 16) + T(home.edit ? 'Done' : 'Edit home') + '</button>';

  // what each widget shows: [title, body, link on the right] — or null when it has nothing to show (outside edit mode)
  function widgetParts(w, c) {
    const now = c.now;
    switch (w.t) {
      case 'flags': { const h = flagBoxHTML(); return h ? { raw: h } : home.edit ? [T('Flagged posts'), empty(T('Flag a post in Campus news or De Vinci Learning to keep it here.'))] : null; }
      case 'next': {
        const n = c.tt.find(e => e.end > now && e.kind !== 'exam');
        return { raw: '<div class="fs-stat fs-nextw"><a class="fs-nextl" href="' + R.calendar + '"><span>' + T('Next class') + '</span><b>' + (n ? esc(n.title) : '—') + '</b><small>' + (n ? esc((sameDay(n.start, now) ? T('Today') : dayLabel(n.start)) + ' · ' + hm(n.start) + ' · ' + (n.room || '')) : '') + '</small></a><span class="fs-nextb">' + nextZoom(n, c) + presenceButton(n, c) + '</span></div>' };
      }
      case 'news': return [T('Latest from Campus news'), '<div id="fs-hnewsbox">' + c.news + '</div>', '<span class="fs-whr">' + reloadBtn('news') + '<a class="fs-link" href="' + R.news + '">' + T('All posts') + '</a></span>'];
      case 'dvl': return [T('Latest from De Vinci Learning'), '<div id="fs-dvlbox">' + dvlBoxHTML() + '</div>', '<span class="fs-whr">' + reloadBtn('dvl') + '<a class="fs-link" href="' + R.dvl + '">' + T('All announcements') + '</a></span>'];
      case 'today': return [esc(c.dayTitle), c.today.length ? c.today.map(e => evRow(e)).join('') : empty('No classes.'), '<a class="fs-link" href="' + R.calendar + '">' + T('Open calendar') + '</a>'];
      case 'exams': {
        const d = c.dash;
        const body = c.exams.length ? c.exams.map(e => evRow(e, true)).join('') : d.exams.length ? d.exams.map(x => '<div class="fs-ev"><div class="fs-ev-t"><b>' + esc(x.date || '') + '</b><span>' + esc(x.start ? x.start + ' – ' + x.end : '') + '</span></div><span class="fs-chip fs-ev-k" style="background:' + KIND.exam.bg + ';color:' + KIND.exam.fg + '">' + T('Exam') + '</span><div class="fs-ev-m"><div class="fs-ev-n">' + esc(x.subject) + '</div>' + (x.room ? '<div class="fs-ev-s"><span class="fs-ev-w">' + ic('pin', 14) + '<span>' + esc(x.room) + '</span></span></div>' : '') + '</div><span></span></div>').join('') : empty('No exams in the next month.');
        return [T('My exams'), body, '<a class="fs-link" href="' + R.documents + '">' + T('Exam instructions') + '</a>'];
      }
      case 'notices': {
        const li = c.dash.notices.filter(n => !/r[eé]-?inscri|re-?enrol|re-?registr/i.test(n.title + ' ' + n.body)).map(n => '<li><b>' + esc(n.title) + '</b> ' + esc(n.body) + '</li>').join('');
        return li ? [T('From the school'), '<ul class="fs-list">' + li + '</ul>'] : home.edit ? [T('From the school'), empty(T('Nothing from the school right now. This box shows up when there is.'))] : null;
      }
      case 'grades': {
        const m = c.marks; if (!m.length) return [T('Grades'), empty(T('No marks published yet.')), '<a class="fs-link" href="' + R.grades + '">' + T('All grades') + '</a>'];
        const mean = m.reduce((a, b) => a + b.v, 0) / m.length, below = m.filter(x => x.v < 10).length;
        const last = m.slice(-10).reverse().map(x => '<li><span>' + esc(x.m.name) + (x.i.name ? ' <span class="fs-muted">· ' + esc(x.i.name) + '</span>' : '') + '</span>' + pill(x.i.mark) + '</li>').join('');
        return [T('Grades'), '<div class="fs-wnums"><div><b>' + mean.toFixed(2) + '</b><small>' + T('Average of your marks / 20') + '</small></div><div><b>' + m.length + '</b><small>' + T('Marks') + '</small></div><div><b>' + below + '</b><small>' + T('Below 10') + '</small></div></div><ul class="fs-wlist">' + last + '</ul>', '<a class="fs-link" href="' + R.grades + '">' + T('All grades') + '</a>'];
      }
      case 'absences': {
        const y = c.absences && c.absences[0]; const rows = y ? y.rows : [];
        const body = !y ? empty(T('Couldn’t read your absences.')) : '<div class="fs-wnums"><div><b>' + rows.length + '</b><small>' + esc(y.label || y.code || T('This year')) + '</small></div><div><b>' + rows.filter(r => r.unexcused).length + '</b><small>' + T('Unexcused') + '</small></div></div>'
          + (rows.length ? '<ul class="fs-wlist">' + rows.slice(0, 10).map(r => '<li><span>' + esc(r.course) + ' <span class="fs-muted">· ' + esc(r.day) + '</span></span><span class="fs-muted">' + esc(r.status || '') + '</span></li>').join('') + '</ul>' : '');
        return [T('Absences'), body, '<a class="fs-link" href="' + R.attendance + '">' + T('Attendance') + '</a>'];
      }
      case 'mine': {
        const up = myEvents().filter(e => e.end > now).sort((a, b) => a.start - b.start).slice(0, 12);
        return [T('My events'), up.length ? up.map(e => evRow(e, true)).join('') : empty(T('No upcoming events. Add some in the calendar.')), '<a class="fs-link" href="' + R.calendar + '">' + T('Open calendar') + '</a>'];
      }
      case 'lantern': {
        const list = c.lantern, set = '<a class="fs-link" href="' + R.settings + '#lantern">' + T('Settings') + '</a>';
        if (!lanternOn()) return [T('Games'), '<p class="fs-muted">' + T('No game is installed.') + '</p>', set];
        if (!list) return [T('Games'), loading(T('Loading…'))];
        const one = list.length === 1;
        const row = x => { const q = x.q;
          if (!q || q.err) return '<div class="fs-wgame"><b>' + esc(x.name) + '</b><p class="fs-muted">' + esc(lanternWhy(q ? q.err : 'missing')) + '</p></div>';
          const pct = q.need ? Math.round(q.into / q.need * 100) : 100;
          return '<div class="fs-wgame">' + (one ? '' : '<a class="fs-wgname" href="' + gameHref(x.id) + '">' + esc(x.name) + '</a>') + '<div class="fs-wnums"><div><b>' + q.level + '</b><small>' + T('Level') + '</small></div>'
            + (q.nums || []).slice(0, 3).map(n => '<div><b>' + fmtNum(n[0]) + '</b><small>' + esc(n[1]) + '</small></div>').join('') + '</div><div class="fl-bar fl-wbar"><i style="width:' + pct + '%"></i></div></div>'; };
        return [one ? esc(list[0].name) : T('Games'), list.map(row).join(''), one ? '<a class="fs-link" href="' + gameHref(list[0].id) + '">' + T('Play') + '</a>' : set];
      }
      case 'note': return [esc(w.title || T('Note')), w.text ? '<p class="fs-wnote">' + esc(w.text) + '</p>' : empty(T('This note is empty.'))];
      case 'links': return [esc(w.title || T('Links')), w.links.length ? '<ul class="fs-wlinks">' + w.links.map(l => { let host = ''; try { host = new URL(l.url).host.replace(/^www\./, ''); } catch (e) {} return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + ic('link', 16) + '<span>' + esc(l.label || host) + '</span><small>' + esc(host) + '</small></a></li>'; }).join('') + '</ul>' : empty(T('No links yet.'))];
      case 'countdown': {
        if (!w.date) return [esc(w.title || T('Countdown')), empty(T('No date chosen.'))];
        const d = new Date(w.date + 'T00:00'), t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const n = Math.round((d - t0) / 864e5);
        const big = n === 0 ? T('Today') : String(Math.abs(n)), small = n === 0 ? '' : n > 0 ? T(n === 1 ? 'day left' : 'days left') : T(n === -1 ? 'day ago' : 'days ago');
        return [esc(w.title || T('Countdown')), '<div class="fs-wcount"><b>' + esc(big) + '</b><span>' + esc(small) + '</span><small>' + esc(d.toLocaleDateString(LANG === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</small></div>'];
      }
      case 'todo': {
        const left = w.items.filter(i => !i.done).length;
        return [esc(w.title || T('To-do list')), w.items.length ? '<ul class="fs-wtodo">' + w.items.map((i, k) => '<li><label class="fs-check' + (i.done ? ' fs-done' : '') + '"><input type="checkbox" data-wtick="' + esc(w.id) + ':' + k + '"' + (i.done ? ' checked' : '') + '> <span>' + esc(i.text) + '</span></label></li>').join('') + '</ul>' : empty(T('Nothing to do.')), w.items.length ? '<span class="fs-muted">' + left + ' / ' + w.items.length + '</span>' : ''];
      }
    }
    return null;
  }
  function widgetHTML(w, c, C) {
    const p = widgetParts(w, c); if (!p) return '';
    const inner = p.raw || card(p[0], p[1], p[2]);
    const name = WTYPES[w.t].own ? (w.title || T(WTYPES[w.t].name)) : T(WTYPES[w.t].name);
    const canTurn = w.w !== w.h && w.h <= C, turnL = T(w.w > w.h ? 'Make it a column' : 'Make it a row');
    const bar = home.edit ? '<div class="fs-wbar"><button type="button" class="fs-wgrip" data-wgrip="' + esc(w.id) + '" aria-label="' + esc(name + ' · ' + T('Drag to move. With the keyboard: arrows move, Shift + arrows resize.')) + '" title="' + esc(T('Drag to move')) + '">' + ic('grip', 16) + '</button>'
      + '<span class="fs-wsize" aria-hidden="true">' + w.w + '×' + w.h + '</span>'
      + '<button type="button" data-wturn="' + esc(w.id) + '"' + (canTurn ? '' : ' disabled') + ' aria-label="' + esc(turnL) + '" title="' + esc(canTurn ? turnL : T('Can’t turn: not enough columns')) + '">' + ic(w.w > w.h ? 'tocol' : 'torow', 16) + '</button>'
      + (WTYPES[w.t].own ? '<button type="button" data-wedit1="' + esc(w.id) + '" aria-label="' + esc(T('Edit')) + '" title="' + esc(T('Edit')) + '">' + ic('edit', 16) + '</button>' : '')
      + '<button type="button" data-wdel="' + esc(w.id) + '" aria-label="' + esc(T('Remove')) + '" title="' + esc(T('Remove')) + '">' + ic('trash', 16) + '</button></div>'
      + '<span class="fs-wresize" data-wresize="' + esc(w.id) + '" title="' + esc(T('Drag to resize')) + '" aria-hidden="true"></span>' : '';
    const more = { news: R.news, dvl: R.dvl, today: R.calendar, mine: R.calendar, exams: R.calendar, grades: R.grades, absences: R.attendance, flags: '', notices: '' }[w.t];
    return '<div class="fs-w fs-wt-' + w.t + '" data-wid="' + esc(w.id) + '"' + (more != null ? ' data-more="' + esc(more) + '"' : '') + ' style="' + gpos(w) + '">' + bar + inner + '</div>';
  }
  const gpos = w => 'grid-column:' + (w.x + 1) + ' / span ' + w.w + ';grid-row:' + (w.y + 1) + ' / span ' + w.h;
  // the widgets that have something to show, settled into the grid (an empty "Flagged" box leaves no hole)
  function homeLayout() {
    const L = readLayout(), c = home.ctx;
    const vis = L.items.filter(w => widgetParts(w, c)).map(w => Object.assign({}, w));
    return { cols: L.cols, items: settle(vis) };
  }
  const gridCells = (C, rows) => { let h = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < C; x++) h += '<span class="fs-gcell" style="grid-column:' + (x + 1) + ';grid-row:' + (y + 1) + '"></span>'; return h; };
  function widgetsHTML() {
    const c = home.ctx, L = homeLayout(), rows = L.items.reduce((m, w) => Math.max(m, w.y + w.h), 0);
    const ws = L.items.slice().sort((a, b) => a.y - b.y || a.x - b.x).map(w => widgetHTML(w, c, L.cols)).join('');
    return (home.edit ? gridCells(L.cols, rows + 2) : '') + ws
      + (!L.items.length && !home.edit ? '<div class="fs-w" style="grid-column:1 / -1">' + card('', empty(T('Your home is empty. Press “Edit home” to add widgets.'))) + '</div>' : '');
  }
  const homeTools = () => '<div class="fs-htools">' + (home.edit ? '<div class="fs-seg fs-gcols" role="group" aria-label="' + esc(T('Columns')) + '"><span class="fs-gcl">' + T('Columns') + '</span>' + GRID_COLS.map(n => '<button type="button" data-wcols="' + n + '" aria-pressed="' + (readLayout().cols === n) + '">' + n + '</button>').join('') + '</div>'
    + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-wadd>' + ic('plus', 16) + T('Add a widget') + '</button>'
    + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-wreset title="' + esc(T('Back to the default widgets and places. Widgets you made yourself are removed.')) + '">' + ic('refresh', 16) + T('Reset') + '</button>' : '') + editBtn() + '</div>';
  function drawHome() {
    const g = $('#fs-wgrid'); if (!g || !home.ctx) return;
    const hb = $('#fs-hnewsbox'); if (hb) home.ctx.news = hb.innerHTML;   // keep news that arrived after the page was drawn
    g.style.setProperty('--gc', readLayout().cols);
    g.innerHTML = widgetsHTML();
    const h = $('.fs-home'); if (h) h.classList.toggle('fs-editing', home.edit);
    const b = $('.fs-htools'); if (b) b.outerHTML = homeTools();
  }
  PAGES.home.render = () => render('home', async () => {
    home.ctx = await homeData();
    const now = home.ctx.now, dash = home.ctx.dash, hour = now.getHours();
    const hello = (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening') + (dash.name ? ', ' + esc(firstName(dash.name)) : '');
    await loadDvl();
    setTimeout(() => { if (HAS_EXT && aiCfg().on && !dvl.data && !dvl.busy && current === 'home') refreshDvl().then(ok => { if (ok) runSummaries(); }); }, 2500);
    return '<div class="fs-home' + (home.edit ? ' fs-editing' : '') + '">' + head(hello, esc(dayLabel(now) + ' ' + now.getFullYear()), homeTools())
      + '<div class="fs-wgrid" id="fs-wgrid" style="--gc:' + readLayout().cols + '">' + widgetsHTML() + '</div></div>';
  });
  // ---- Validate my presence, from the "Next class" widget. The extension opens the class's attendance record page
  // out of sight, finds the portal's own validation button and, only after you confirm you're attending, presses it.
  // classes already signed: remembered for 2 days (so the button doesn't come back on the next page), whether the
  // presence was validated here or elsewhere (phone, the portal itself: see presPrecheck)
  const presDone = {};
  const PRES_KEY = 'fs.presDone';
  async function presLoad() { const d = (await store.get(PRES_KEY)) || {}, now = Date.now(); let gone = false; Object.keys(d).forEach(k => { if (now - d[k] > 2 * 864e5) { delete d[k]; gone = true; } else presDone[k] = true; }); if (gone) store.set(PRES_KEY, d); return d; }
  async function presMark(url) { presDone[url] = true; if (!HAS_EXT) return; const d = (await store.get(PRES_KEY)) || {}; d[url] = Date.now(); await store.set(PRES_KEY, d); }
  // Before showing "Validate my presence", look at the class's attendance record quietly (the same page the button
  // opens, read only, nothing pressed): if the presence is already validated, the button gives way to "Presence
  // validated". One class at a time; each record is looked at once every 5 minutes at most.
  const presSeen = {};
  // what the last look found for a record that wasn't open (its message), so every page shows the same label
  const presShut = {};
  let presBusy = false, presT = 0;
  // The same look tells whether the portal accepts a validation right now. When it doesn't (the teacher hasn't
  // opened the attendance yet, or it's closed), the button becomes a plain label, and the record is looked at
  // again every 2 minutes so the button comes back as soon as it opens.
  const presUrl = x => x.getAttribute('data-presence') || x.getAttribute('data-presence-wait');
  async function presPrecheck() {
    if (presBusy) return; presBusy = true;
    try {
      for (;;) {
        const b = [...document.querySelectorAll('[data-presence], [data-presence-wait]')].find(x => { const u = presUrl(x), wait = x.hasAttribute('data-presence-wait') ? 90e3 : 5 * 60e3; return !presDone[u] && !(+x.getAttribute('data-presence-from') > Date.now()) && !(presSeen[u] && Date.now() - presSeen[u] < wait); });
        if (!b) break;
        const url = presUrl(b); presSeen[url] = Date.now();
        if (!/^\/|^https:\/\/my\.devinci\.fr\//.test(url)) continue;
        const fr = await presFrame(url), info = presInspect(fr.doc); fr.f.remove();
        if (info.state === 'done') { await presMark(url); presChips(url); lanternCoin(url); }
        else if (info.state === 'closed') { presShut[url] = info.msg || ' '; presWaitify(url, info.msg); }
        else if (info.state === 'open') { delete presShut[url]; presReopen(url); }
      }
    } finally { presBusy = false; }
  }
  // "Closed" when the portal says so (or the class is over), "Not open yet" otherwise
  const presWord = msg => /ferm|clos|termin|expir/i.test(msg || '') ? 'Attendance closed' : 'Not open yet';
  // late: the class is over, the label stays (it's only looked at to catch a presence validated elsewhere);
  // from: not looked at before that time (the attendance can't open before 15 minutes ahead of the class)
  const presWaitChip = (url, title, word, late, from) => '<span class="fs-preschip fs-preswait" data-presence-wait="' + esc(url) + '" data-ptitle="' + esc(title) + '"' + (late ? ' data-presence-late' : '') + (from ? ' data-presence-from="' + (+from) + '"' : '') + '>' + ic('clock', 16) + '<span>' + esc(T(word)) + '</span></span>';
  const presBtn = (url, title) => '<button type="button" class="fs-btn fs-btn-s fs-presbtn" data-presence="' + esc(url) + '" data-ptitle="' + esc(title) + '">' + ic('check', 16) + esc(T('Validate my presence')) + '</button>';
  function presWaitify(url, msg) { document.querySelectorAll('[data-presence]').forEach(b => { if (b.getAttribute('data-presence') === url) b.outerHTML = presWaitChip(url, b.getAttribute('data-ptitle') || '', presWord(msg)); }); document.querySelectorAll('[data-presence-wait]').forEach(b => { if (b.getAttribute('data-presence-wait') === url && !b.hasAttribute('data-presence-late')) b.lastChild.textContent = T(presWord(msg)); }); }
  function presReopen(url) { document.querySelectorAll('[data-presence-wait]').forEach(b => { if (b.getAttribute('data-presence-wait') === url && !b.hasAttribute('data-presence-late')) b.outerHTML = presBtn(url, b.getAttribute('data-ptitle') || ''); }); }
  // a session's time today, from the attendance list ("08:30 - 10:00")
  function presTimes(hours, now) {
    const m = [...String(hours || '').matchAll(/(\d{1,2})\s*[h:]\s*(\d{2})/g)]; if (m.length < 2) return null;
    const at = x => { const d = new Date(now); d.setHours(+x[1], +x[2], 0, 0); return d; };
    return { start: at(m[0]), end: at(m[1]) };
  }
  const presWatch = () => { clearTimeout(presT); presT = setTimeout(() => { presPrecheck().catch(() => {}); }, 600); };
  function presRow(n, c) {
    if (!n || !c.attendance || !sameDay(n.start, c.now)) return null;
    const t = hm(n.start).replace(/\D/g, '');
    return c.attendance.rows.find(r => { const m = /(\d{1,2})\s*[h:]\s*(\d{2})/.exec(r.hours || ''); return m && (m[1].padStart(2, '0') + m[2]) === t && r.record; }) || null;
  }
  function nextZoom(n, c) {
    const r = presRow(n, c), z = (n && n.zoom) || (r && r.zoom); if (!z) return '';
    return '<a class="fs-btn fs-btn-s fs-btn-ghost fs-zoombtn" href="' + esc(z) + '" target="_blank" rel="noopener">' + ic('video', 16) + esc(T('Join on Zoom')) + '</a>';
  }
  function presenceButton(n, c) {
    const r = presRow(n, c); if (!r) return '';
    if (presDone[r.record]) return presChip();
    const open = c.now >= new Date(+n.start - 15 * 60e3) && c.now <= n.end;
    if (!open) return '';
    return presShut[r.record] ? presWaitChip(r.record, n.title, presWord(presShut[r.record])) : presBtn(r.record, n.title);
  }
  // the attendance page: no button before the class (15 minutes ahead at most) or after it ends
  function presRowAction(r) {
    const now = new Date(), t = presTimes(r.hours, now);
    const opens = t && new Date(+t.start - 15 * 60e3);
    if (t && now < opens) return presWaitChip(r.record, r.name, 'Not open yet', false, opens).replace('<span>' + esc(T('Not open yet')) + '</span>', '<span>' + esc(T('Opens at') + ' ' + hm(opens)) + '</span>');
    if (t && now > t.end) return presWaitChip(r.record, r.name, 'Attendance closed', true);
    return presShut[r.record] ? presWaitChip(r.record, r.name, presWord(presShut[r.record])) : presBtn(r.record, r.name);
  }
  function presFrame(url) {
    // the record page loads out of sight; it's ready as soon as its content is there (not after every image),
    // and never takes longer than 12 s
    return new Promise(res => {
      const f = document.createElement('iframe'); let done = false;
      f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.className = 'fs-presframe';
      const doc = () => { try { const d = f.contentDocument; return d && d.body && d.location.href !== 'about:blank' ? d : null; } catch (e) { return null; } };
      const finish = timeout => { if (done) return; done = true; clearInterval(poll); clearTimeout(t); res({ f, doc: doc(), timeout: !!timeout }); };
      const poll = setInterval(() => { const d = doc(); if (d && d.readyState !== 'loading' && (d.querySelector('#body_presence, #presence_cours, .alert, #main') || d.readyState === 'complete')) setTimeout(() => finish(), 400); }, 300);
      const t = setTimeout(() => finish(true), 12000);
      f.addEventListener('load', () => setTimeout(() => finish(), 300), { once: true });
      f.src = url; document.body.appendChild(f);
    });
  }
  // the portal's own "are you sure?" prompts, answered yes inside the hidden page: you've already confirmed with us
  function presQuiet(fr) {
    const w = fr.f.contentWindow, d = fr.f.contentDocument;
    try { w.confirm = () => true; w.alert = () => {}; } catch (e) {}
    try { const sc = d.createElement('script'); sc.textContent = 'window.confirm=function(){return true};window.alert=function(m){document.documentElement.setAttribute("data-fs-said",String(m||"").slice(0,300))};window.prompt=function(){return null};'; d.documentElement.appendChild(sc); sc.remove(); } catch (e) {}
  }
  function presModal(doc) {
    // a pop-up the portal opens inside its page (Bootstrap or SweetAlert style): press its "yes / confirm / OK"
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const box = [...doc.querySelectorAll('.modal.in, .modal.show, .swal2-popup, .sweet-alert, .bootbox, [role=dialog], [role=alertdialog]')].find(vis);
    if (!box) return false;
    const btns = [...box.querySelectorAll('button, a.btn, input[type=submit], input[type=button]')].filter(vis);
    const yes = btns.find(b => /swal2-confirm|confirm|btn-primary|btn-success/.test(b.className) && !/cancel|dismiss/i.test(b.className)) || btns.find(b => /^(oui|yes|ok|confirmer|confirm|valider|validate)\b/i.test((b.textContent || b.value || '').trim()));
    if (!yes) return false; yes.click(); return true;
  }
  // what the record page offers: the portal's validation button, fields it asks for, and its message
  function presInspect(doc) {
    if (!doc) return { state: 'unknown' };
    const panel = doc.querySelector('#body_presence') || doc.querySelector('#presence_cours') || doc.querySelector('#main') || doc.body;
    const al = [...panel.querySelectorAll('.alert')].pop(), kind = !al ? '' : /success/.test(al.className) ? 'success' : 'other';
    const vis = e => !e.disabled && !e.hidden && e.getAttribute('aria-hidden') !== 'true' && getComputedStyle(e).display !== 'none';
    const external = e => e.tagName === 'A' && /^https?:/i.test(e.getAttribute('href') || '') && new URL(e.href).host !== location.host;
    const clicks = [...panel.querySelectorAll('button, input[type=submit], input[type=button], a.btn, .btn')].filter(e => vis(e) && !external(e));
    const named = clicks.filter(e => /valid|pr[ée]sen|signer|sign|confirm|je suis|check/i.test((e.textContent || e.value || '') + ' ' + (e.id || '') + ' ' + (e.className || '')));
    const btn = named.length === 1 ? named[0] : clicks.length === 1 ? clicks[0] : null;
    const fields = [...panel.querySelectorAll('input:not([type]), input[type=text], input[type=number], input[type=tel], input[type=password], textarea')].filter(vis);
    const labelOf = i => { const l = i.id && doc.querySelector('label[for="' + CSS.escape(i.id) + '"]'); return ((l && l.textContent) || i.placeholder || i.name || '').trim().slice(0, 60); };
    return { state: btn ? 'open' : kind === 'success' ? 'done' : 'closed', btn, fields, labels: fields.map(labelOf), checks: [...panel.querySelectorAll('input[type=checkbox]')].filter(vis), msg: al ? al.textContent.replace(/\s+/g, ' ').trim().slice(0, 300) : '', kind };
  }
  const presChip = () => '<span class="fs-preschip">' + ic('check', 16) + esc(T('Presence validated')) + '</span>';
  function presChips(url) { if (current === 'home') drawHome(); document.querySelectorAll('[data-presence]').forEach(b => { if (b.getAttribute('data-presence') === url) b.outerHTML = presChip(); }); }
  async function presenceStart(btn) {
    const url = btn.getAttribute('data-presence'), title = btn.getAttribute('data-ptitle') || '';
    if (!/^\/|^https:\/\/my\.devinci\.fr\//.test(url)) return;
    btn.disabled = true; const label = btn.innerHTML; btn.innerHTML = '<span class="fs-spin" aria-hidden="true"></span>' + esc(T('Checking…'));
    const fr = await presFrame(url), info = presInspect(fr.doc);
    btn.disabled = false; btn.innerHTML = label;
    const pop = $('#fs-pop'); pop._back = btn;
    const box = (h, body, actions) => { pop.innerHTML = '<div class="fs-dialog fs-myform fs-presdlg" role="dialog" aria-modal="true" aria-labelledby="fs-pt"><button class="fs-iconbtn fs-x" type="button" data-close aria-label="' + T('Close') + '">' + ic('close') + '</button><h2 id="fs-pt">' + h + '</h2>' + body + '<div class="fs-dlgact">' + actions + '</div></div>'; pop.hidden = false; };
    const openRec = '<a class="fs-btn fs-btn-ghost" href="' + esc(url) + '">' + T('Open the attendance record') + '</a>';
    if (info.state !== 'open') {
      fr.f.remove();
      if (info.state === 'done') { presMark(url); presChips(url); lanternCoin(url); }
      if (info.state === 'closed') { presShut[url] = info.msg || ' '; setTimeout(() => presWaitify(url, info.msg), 0); }
      box(esc(T(info.state === 'done' ? 'Your presence is already recorded' : info.state === 'unknown' ? 'Couldn’t open the attendance record' : 'Validation isn’t open')),
        info.msg ? '<p class="fs-presmsg' + (info.kind === 'success' ? ' fs-ok' : '') + '">' + esc(info.msg) + '</p>' : '<p class="fs-muted">' + esc(T(info.state === 'unknown' ? (fr.timeout ? 'The attendance record took too long to load. Open it to validate there.' : 'You may be signed out of the portal. Open the record to check.') : 'The teacher hasn’t opened attendance for this class yet, or it’s closed. Try again later, or open the record.')) + '</p>',
        openRec + '<button type="button" class="fs-btn fs-btn-ghost" data-close>' + T('Close') + '</button>');
      return;
    }
    // confirmation: validating a presence you're not actually at is attendance fraud
    box(esc(T('Validate your presence?')),
      '<p><b>' + esc(title) + '</b></p><p class="fs-preswarn">' + ic('alert', 18) + '<span>' + esc(T('Only validate if you are attending this class right now, in the room or online. Validating a presence for a class you are not attending is attendance fraud.')) + '</span></p>'
      + info.fields.map((f, i) => '<label class="fs-fl"><span>' + esc(info.labels[i] || T('Code given in class')) + '</span><input data-presfield="' + i + '" autocomplete="off" maxlength="40"></label>').join('')
      + '<label class="fs-check"><input type="checkbox" id="fs-pres-ok"> ' + esc(T('I confirm I am attending this class right now.')) + '</label><p class="fs-nerr" id="fs-pres-err" role="alert" hidden></p>',
      '<button type="button" class="fs-btn" data-presgo disabled>' + ic('check', 18) + T('Validate my presence') + '</button><button type="button" class="fs-btn fs-btn-ghost" data-close>' + T('Cancel') + '</button>');
    const ok = $('#fs-pres-ok'), go = $('[data-presgo]');
    ok.addEventListener('change', () => { go.disabled = !ok.checked; });
    const cleanup = () => { fr.f.remove(); };
    const obs = new MutationObserver(() => { if (pop.hidden || !pop.contains(go)) { obs.disconnect(); if (!presenceStart.busy) cleanup(); } });
    obs.observe(pop, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    go.addEventListener('click', async () => {
      if (!ok.checked) return;
      const vals = info.fields.map((f, i) => ($('[data-presfield="' + i + '"]') || {}).value || '');
      if (vals.some(v => !v.trim())) { const e = $('#fs-pres-err'); e.textContent = T('Fill in the code given in class.'); e.hidden = false; return; }
      presenceStart.busy = true; go.disabled = true; go.innerHTML = '<span class="fs-spin" aria-hidden="true"></span>' + esc(T('Validating…'));
      const res = await presPress(fr, info, vals);
      presenceStart.busy = false; obs.disconnect(); cleanup();
      if (res.ok) { presMark(url); closePop(); presChips(url); lanternCoin(url); toast('<b>' + ic('check', 18) + ' ' + esc(T('Presence validated')) + '</b><p>' + esc(title) + (res.msg ? ' · ' + esc(res.msg) : '') + '</p>', 7000); }
      else box(esc(T('Couldn’t confirm your presence')), '<p class="fs-presmsg">' + esc(res.msg || T('The portal didn’t confirm it. Open the attendance record to check, and validate there if needed.')) + '</p>', openRec + '<button type="button" class="fs-btn fs-btn-ghost" data-close>' + T('Close') + '</button>');
    });
  }
  async function presPress(fr, info, vals) {
    const w = fr.f.contentWindow;
    presQuiet(fr);
    const set = (el, v) => { const proto = el.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v); el.dispatchEvent(new w.Event('input', { bubbles: true })); el.dispatchEvent(new w.Event('change', { bubbles: true })); };
    try { info.fields.forEach((f, i) => set(f, vals[i].trim())); info.checks.forEach(c => { if (!c.checked) c.click(); }); info.btn.click(); } catch (e) { return { ok: false, msg: String(e && e.message || e) }; }
    const before = info.msg; let modals = 0, lastDoc = fr.f.contentDocument;
    for (let i = 0; i < 36; i++) {                                    // at most 18 s, then we say so
      await new Promise(r => setTimeout(r, 500));
      let doc = null; try { doc = fr.f.contentDocument; } catch (e) {}
      if (!doc || !doc.body) continue;
      if (doc !== lastDoc) { lastDoc = doc; presQuiet(fr); }           // the record reloaded after the click
      if (modals < 3 && presModal(doc)) { modals++; continue; }
      const now = presInspect(doc);
      if (now.kind === 'success' && (now.state === 'done' || now.msg !== before)) return { ok: true, msg: now.msg };
      if (now.kind === 'other' && now.msg && now.msg !== before) return { ok: false, msg: now.msg };
    }
    const said = (() => { try { return fr.f.contentDocument.documentElement.getAttribute('data-fs-said') || ''; } catch (e) { return ''; } })();
    return { ok: false, msg: said || T('No answer from the portal in time. Open the attendance record to check, and validate there if needed.') };
  }

  // Widget contents follow the widget's size: lists show as many entries as fit, then "+N more" (to the full page);
  // a bigger widget shows more. Re-run when a widget changes size or its content changes (news arriving…).
  const FIT_ITEMS = ':scope > .fs-card > .fs-ev, .fs-hnews > li, .fs-wlist > li, .fs-ddocs > li, .fs-flagl > li, .fs-list > li';
  function fitWidget(w) {
    const c = w.querySelector(':scope > .fs-card'); if (!c) return;
    c.querySelectorAll('[data-fithide]').forEach(e => { e.style.removeProperty('display'); e.removeAttribute('data-fithide'); });
    c.querySelectorAll('.fs-wmore').forEach(e => e.remove());
    if (!w.hasAttribute('data-more')) return;
    const items = [...w.querySelectorAll(FIT_ITEMS)].filter(e => getComputedStyle(e).display !== 'none');
    if (items.length < 2 || c.scrollHeight <= c.clientHeight + 1) return;
    const href = w.getAttribute('data-more'), more = document.createElement(href ? 'a' : 'p');
    more.className = 'fs-wmore'; if (href) more.href = href; c.appendChild(more);
    let n = 0;
    const keep = c.querySelector('.fs-wnums') ? 0 : 1;      // with figures above the list, the list may go entirely
    while (n < items.length - keep && c.scrollHeight > c.clientHeight + 1) {
      const it = items[items.length - 1 - n]; it.style.display = 'none'; it.setAttribute('data-fithide', '1'); n++;
      more.textContent = '+' + n + ' ' + T('more');
    }
    if (!n) more.remove();
    c.querySelectorAll('h3').forEach(h => { const l = h.nextElementSibling; if (l && l.matches('ul') && l.children.length && [...l.children].every(li => li.hasAttribute('data-fithide'))) { h.style.display = 'none'; h.setAttribute('data-fithide', '1'); l.style.display = 'none'; l.setAttribute('data-fithide', '1'); } });
  }
  let fitObs = null, fitMut = null, fitQ = 0;
  function fitAll() {
    cancelAnimationFrame(fitQ);
    fitQ = requestAnimationFrame(() => {
      const g = $('#fs-wgrid'); if (!g) return;
      if (fitMut) fitMut.disconnect();
      g.querySelectorAll(':scope > .fs-w').forEach(fitWidget);
      if (fitMut) { fitMut.takeRecords(); fitMut.observe(g, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }
    });
  }
  function homeObserve() {
    const g = $('#fs-wgrid'); if (!g) return;
    if (fitObs) fitObs.disconnect(); if (fitMut) fitMut.disconnect();
    if (window.ResizeObserver) { fitObs = new ResizeObserver(fitAll); g.querySelectorAll(':scope > .fs-w').forEach(w => fitObs.observe(w)); }
    fitMut = new MutationObserver(recs => { if (recs.some(r => r.type === 'childList' || r.attributeName === 'hidden')) { if (fitObs) g.querySelectorAll(':scope > .fs-w').forEach(w => fitObs.observe(w)); fitAll(); } });
    fitMut.observe(g, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    fitAll();
  }
  after.home = homeObserve;
  // a widget added after the page was drawn: fetch what it shows now, not at the next visit
  function widgetData(t) {
    const c = home.ctx; if (!c) return;
    const done = p => p.then(() => drawHome()).catch(() => {});
    if (t === 'absences' && !c.absences) done(F.absences().then(y => { c.absences = y; }));
    if (t === 'next' && !c.attendance) done(F.attendance().then(y => { c.attendance = y; }));
    if (t === 'lantern' && !c.lantern && lanternOn()) done(gamesSummary().then(y => { c.lantern = y; }));
  }
  function homeSet(fn) { const L = readLayout(); const r = fn(L.items, L.cols); writeHome(r || L.items, L.cols); drawHome(); }
  // a change made on the grid you see (what's shown, settled) is saved back with the hidden widgets left where they were
  function saveShown(shown) {
    const L = readLayout(), pos = new Map(shown.map(w => [w.id, w]));
    writeHome(L.items.map(w => pos.has(w.id) ? Object.assign(w, { x: pos.get(w.id).x, y: pos.get(w.id).y, w: pos.get(w.id).w, h: pos.get(w.id).h }) : w), L.cols);
  }
  function placeShown(id, f) {         // move/resize one widget on the shown grid: others make room, then all settle
    const L = homeLayout(), it = L.items.find(w => w.id === id); if (!it) return null;
    f(it, L.cols);
    it.w = Math.min(Math.max(1, it.w), L.cols); it.h = Math.min(Math.max(1, it.h), 12);
    it.x = Math.min(Math.max(0, it.x), L.cols - it.w); it.y = Math.max(0, it.y);
    pushDown(L.items, it); settle(L.items, it);
    return L;
  }

  // picker and forms for new widgets
  function widgetPicker() {
    const pop = $('#fs-pop'), have = new Set(readHome().map(w => w.t));
    const tile = t => '<button type="button" class="fs-wpick" data-wnew="' + t + '"><b>' + esc(T(WTYPES[t].name)) + '</b><span>' + esc(T(WTYPES[t].desc)) + '</span></button>';
    const portal = Object.keys(WTYPES).filter(t => !WTYPES[t].own && !have.has(t) && (t !== 'lantern' || lanternOn())), own = Object.keys(WTYPES).filter(t => WTYPES[t].own);
    pop.innerHTML = '<div class="fs-dialog fs-myform fs-wpicker" role="dialog" aria-modal="true" aria-labelledby="fs-pt"><button class="fs-iconbtn fs-x" type="button" data-close aria-label="' + T('Close') + '">' + ic('close') + '</button>'
      + '<h2 id="fs-pt">' + T('Add a widget') + '</h2>'
      + '<h3 class="fs-coath">' + T('Make your own') + '</h3><div class="fs-wpicks">' + own.map(tile).join('') + '</div>'
      + '<h3 class="fs-coath">' + T('From the portal') + '</h3>' + (portal.length ? '<div class="fs-wpicks">' + portal.map(tile).join('') + '</div>' : '<p class="fs-muted">' + T('All of them are already on your home page.') + '</p>') + '</div>';
    pop.hidden = false; pop._back = pop._back || document.activeElement; const f = pop.querySelector('[data-wnew]'); if (f) f.focus();
  }
  function widgetForm(t, w) {
    const pop = $('#fs-pop'), v = w || { title: '', text: '', links: [], date: '', items: [] };
    let f = '<label class="fs-fl"><span>' + T('Title') + '</span><input id="fs-w-title" maxlength="60" value="' + esc(v.title || '') + '" placeholder="' + esc(T(WTYPES[t].name)) + '"></label>';
    if (t === 'note') f += '<label class="fs-fl"><span>' + T('Text') + '</span><textarea id="fs-w-text" rows="6" maxlength="4000">' + esc(v.text || '') + '</textarea></label>';
    if (t === 'countdown') f += '<label class="fs-fl"><span>' + T('Date') + '</span><input id="fs-w-date" type="date" value="' + esc(v.date || '') + '"></label>';
    if (t === 'todo') f += '<label class="fs-fl"><span>' + T('One task per line') + '</span><textarea id="fs-w-items" rows="6" maxlength="6000">' + esc((v.items || []).map(i => i.text).join('\n')) + '</textarea></label>';
    if (t === 'links') {
      const rows = (v.links || []).concat(Array(Math.max(3, 12 - (v.links || []).length)).fill({ label: '', url: '' })).slice(0, Math.max(4, (v.links || []).length + 2));
      f += '<div class="fs-wlinkrows">' + rows.map(l => '<div class="fs-frow fs-frow2"><label class="fs-fl"><span>' + T('Name') + '</span><input data-wl="label" maxlength="60" value="' + esc(l.label || '') + '"></label><label class="fs-fl"><span>' + T('Web address') + '</span><input data-wl="url" maxlength="500" placeholder="https://…" value="' + esc(l.url || '') + '"></label></div>').join('') + '</div>'
        + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-wlinkrow>' + ic('plus', 16) + T('Another link') + '</button>';
    }
    pop.innerHTML = '<div class="fs-dialog fs-myform" role="dialog" aria-modal="true" aria-labelledby="fs-pt"><button class="fs-iconbtn fs-x" type="button" data-close aria-label="' + T('Close') + '">' + ic('close') + '</button>'
      + '<h2 id="fs-pt">' + T(w ? 'Edit widget' : 'New widget') + ' · ' + T(WTYPES[t].name) + '</h2>' + f
      + '<p class="fs-nerr" id="fs-w-err" role="alert" hidden></p>'
      + '<div class="fs-dlgact"><button type="button" class="fs-btn" data-wsave="' + t + ':' + esc(w ? w.id : '') + '">' + ic('check', 18) + T(w ? 'Save changes' : 'Add widget') + '</button><button type="button" class="fs-btn fs-btn-ghost" data-close>' + T('Cancel') + '</button></div></div>';
    pop.hidden = false; pop._back = pop._back || document.activeElement; $('#fs-w-title').focus();
  }
  function widgetSave(t, id) {
    const v = s => ($(s) || {}).value || '', err = m => { const p = $('#fs-w-err'); p.textContent = T(m); p.hidden = false; };
    const o = { id: id || (t + '-' + Date.now().toString(36)), t, title: v('#fs-w-title').trim() };
    if (t === 'note') { o.text = v('#fs-w-text').trim(); if (!o.text && !o.title) return err('Write something in the note.'); }
    if (t === 'countdown') { o.date = v('#fs-w-date'); if (!/^\d{4}-\d\d-\d\d$/.test(o.date)) return err('Pick a date.'); }
    if (t === 'todo') { const old = id && readHome().find(x => x.id === id); o.items = v('#fs-w-items').split('\n').map(s => s.trim()).filter(Boolean).map(text => ({ text, done: !!(old && old.items.find(i => i.text === text && i.done)) })); }
    if (t === 'links') {
      o.links = []; let bad = false;
      document.querySelectorAll('.fs-wlinkrows .fs-frow').forEach(r => {
        const label = r.querySelector('[data-wl=label]').value.trim(); let url = r.querySelector('[data-wl=url]').value.trim();
        if (!url) return; if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
        const u = okURL(url); if (!u) { bad = true; return; } o.links.push({ label, url: u });
      });
      if (bad) return err('One of the web addresses doesn’t look right.');
      if (!o.links.length) return err('Add at least one link.');
    }
    const C = readLayout().cols, old = id && readHome().find(x => x.id === id);
    Object.assign(o, old ? { x: old.x, y: old.y, w: old.w, h: old.h } : freeSpot(readHome(), defW(t, C), DEF_H[t], C));
    const w = cleanWidget(o, C); if (!w) return err('Something went wrong. Try again.');
    homeSet(items => { const k = items.findIndex(x => x.id === w.id); if (k >= 0) items[k] = w; else items.push(w); });
    closePop(); toast('<b>' + ic('check', 18) + ' ' + T(id ? 'Widget updated' : 'Widget added') + '</b>', 3000);
  }

  // edit mode: buttons, and dragging on the grid (mouse, pen or touch)
  function homeClick(e) {
    const t = e.target, g = s => { const x = t.closest('[' + s + ']'); return x ? x.getAttribute(s) : null; };
    let a;
    if (t.closest('[data-wedit]')) { home.edit = !home.edit; drawHome(); }
    else if (t.closest('[data-wreset]')) {
      // two clicks: the first arms the button for 4 s
      const b = t.closest('[data-wreset]');
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.classList.add('fs-armed'); b.lastChild.textContent = T('Click again to reset'); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('fs-armed'); b.lastChild.textContent = T('Reset'); } }, 4000); return; }
      try { FS_LS.removeItem(HOME_KEY); } catch (e) {}
      drawHome(); toast('<b>' + esc(T('Home reset')) + '</b><p>' + esc(T('The default widgets are back in their places.')) + '</p>', 4000);
      const r = $('[data-wreset]'); if (r) r.focus();
    }
    else if ((a = g('data-wcols')) != null) {
      const L = readLayout(), n = +a; if (n === L.cols || !GRID_COLS.includes(n)) return;
      const f = n / L.cols;
      const items = L.items.map(w => { const ww = Math.min(n, Math.max(1, Math.round(w.w * f))); return Object.assign(w, { w: ww, x: Math.min(n - ww, Math.round(w.x * f)) }); });
      pushOut(items); writeHome(settle(items), n); drawHome(); const b = $('[data-wcols="' + n + '"]'); if (b) b.focus();
    }
    else if ((a = g('data-wturn')) != null) {
      const L = placeShown(a, it => { const w = it.w; it.w = it.h; it.h = w; }); if (L) { saveShown(L.items); drawHome(); const b = $('[data-wturn="' + a + '"]'); if (b) b.focus(); }
    }
    else if ((a = g('data-wdel')) != null) {
      const items = readHome(), x = items.find(y => y.id === a); if (!x) return;
      const b = t.closest('[data-wdel]');
      if (WTYPES[x.t].own && !b.dataset.armed) { b.dataset.armed = '1'; b.classList.add('fs-armed'); b.title = T('Click again to delete'); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('fs-armed'); } }, 3000); return; }
      homeSet(it => settle(it.filter(y => y.id !== a)));
    }
    else if ((a = g('data-wedit1')) != null) { const x = readHome().find(y => y.id === a); if (x) { $('#fs-pop')._back = t.closest('button'); widgetForm(x.t, x); } }
    else if (t.closest('[data-wadd]')) { $('#fs-pop')._back = t.closest('[data-wadd]'); widgetPicker(); }
    else if ((a = g('data-wnew')) != null) { if (WTYPES[a].own) widgetForm(a); else { homeSet((items, C) => { items.push(Object.assign({ id: a, t: a }, freeSpot(items, defW(a, C), DEF_H[a], C))); }); closePop(); widgetData(a); } }
    else if ((a = g('data-wsave')) != null) { const [ty, id] = a.split(':'); widgetSave(ty, id); }
    else if (t.closest('[data-wlinkrow]')) { const box = $('.fs-wlinkrows'); if (box && box.children.length < 12) { box.insertAdjacentHTML('beforeend', box.lastElementChild.outerHTML); box.lastElementChild.querySelectorAll('input').forEach(i => { i.value = ''; }); box.lastElementChild.querySelector('input').focus(); } }
  }
  function pushOut(items) { items.slice().sort((a, b) => a.y - b.y || a.x - b.x).forEach(it => pushDown(items, it)); }
  function homeChange(e) {
    const a = e.target.getAttribute && e.target.getAttribute('data-wtick'); if (!a) return;
    const [id, k] = a.split(':'), on = e.target.checked;
    const items = readHome(), x = items.find(y => y.id === id); if (!x || !x.items[+k]) return;
    x.items[+k].done = on; writeHome(items);
    const l = e.target.closest('.fs-check'); if (l) l.classList.toggle('fs-done', on);
    const w = e.target.closest('.fs-w'), cnt = w && w.querySelector('.fs-card-h .fs-muted'); if (cnt) cnt.textContent = x.items.filter(i => !i.done).length + ' / ' + x.items.length;
  }
  // live layout while dragging: widgets jump to their new cells, the grid lines stay visible underneath
  function showLayout(L) {
    const g = $('#fs-wgrid'); if (!g) return;
    L.items.forEach(w => { const el = g.querySelector('.fs-w[data-wid="' + CSS.escape(w.id) + '"]'); if (el) { el.style.cssText = gpos(w); const s = el.querySelector('.fs-wsize'); if (s) s.textContent = w.w + '×' + w.h; } });
    const rows = L.items.reduce((m, w) => Math.max(m, w.y + w.h), 0) + 2;
    g.querySelectorAll('.fs-gcell').forEach(c => c.remove()); g.insertAdjacentHTML('afterbegin', gridCells(L.cols, rows));
  }
  function cellSize() {
    const g = $('#fs-wgrid'), r = g.getBoundingClientRect(), cs = getComputedStyle(g), gap = parseFloat(cs.columnGap) || 16, C = readLayout().cols;
    return { r, gap, C, cw: (r.width - gap * (C - 1)) / C, rh: ROW_H, rg: parseFloat(cs.rowGap) || gap };
  }
  let wdrag = null;
  function homeDown(e) {
    if (e.button > 0 || !home.edit || !e.target.closest) return;
    const grip = e.target.closest('[data-wgrip]'), rz = e.target.closest('[data-wresize]'); if (!grip && !rz) return;
    const id = (grip || rz).getAttribute(grip ? 'data-wgrip' : 'data-wresize'), el = (grip || rz).closest('.fs-w'), L0 = homeLayout(), it = L0.items.find(w => w.id === id); if (!el || !it) return;
    e.preventDefault(); try { (grip || rz).setPointerCapture(e.pointerId); } catch (x) {}
    const m = cellSize(), er = el.getBoundingClientRect();
    wdrag = { id, el, mode: grip ? 'move' : 'size', pid: e.pointerId, L0, it0: Object.assign({}, it), m, gx: e.clientX - er.left, gy: e.clientY - er.top, sx: e.clientX, sy: e.clientY, key: '', L: null };
    el.classList.add('fs-wdragging'); $('#fs-wgrid').classList.add('fs-wgrid-drag', grip ? 'fs-wg-move' : 'fs-wg-size');
  }
  function homeMove(e) {
    const d = wdrag; if (!d || e.pointerId !== d.pid) return;
    const m = d.m, r = $('#fs-wgrid').getBoundingClientRect(), sx = m.cw + m.gap, sy = m.rh + m.rg;
    let nx = d.it0.x, ny = d.it0.y, nw = d.it0.w, nh = d.it0.h;
    if (d.mode === 'move') { nx = Math.round((e.clientX - r.left - d.gx) / sx); ny = Math.round((e.clientY - r.top - d.gy) / sy); }
    else { nw = d.it0.w + Math.round((e.clientX - d.sx) / sx); nh = d.it0.h + Math.round((e.clientY - d.sy) / sy); }
    const key = [nx, ny, nw, nh].join(); if (key === d.key) return; d.key = key;
    const L = { cols: d.L0.cols, items: d.L0.items.map(w => Object.assign({}, w)) }, it = L.items.find(w => w.id === d.id);
    Object.assign(it, { x: nx, y: ny, w: nw, h: nh });
    it.w = Math.min(Math.max(1, it.w), L.cols - (d.mode === 'size' ? it.x : 0)); it.h = Math.min(Math.max(1, it.h), 12);
    it.x = Math.min(Math.max(0, it.x), L.cols - it.w); it.y = Math.max(0, it.y);
    pushDown(L.items, it); settle(L.items, it);
    d.L = L; showLayout(L);
  }
  function homeUp(e) {
    const d = wdrag; if (!d || e.pointerId !== d.pid) return;
    wdrag = null; d.el.classList.remove('fs-wdragging');
    const g = $('#fs-wgrid'); if (g) g.classList.remove('fs-wgrid-drag', 'fs-wg-move', 'fs-wg-size');
    if (d.L) { saveShown(d.L.items); drawHome(); }
    const h = $('[data-wgrip="' + d.id + '"]'); if (h) h.focus();
  }
  function homeKey(e) {
    const grip = e.target.closest && e.target.closest('[data-wgrip]'); if (!grip || !home.edit) return;
    const dx = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0, dy = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0; if (!dx && !dy) return;
    e.preventDefault();
    const id = grip.getAttribute('data-wgrip');
    const L = placeShown(id, it => { if (e.shiftKey) { it.w += dx; it.h += dy; } else { it.x += dx; it.y += dy; } });
    if (L) { saveShown(L.items); drawHome(); const h = $('[data-wgrip="' + id + '"]'); if (h) h.focus(); }
  }

  // ---------- GAMES (each from its own game file; coins and XP come from validated attendance) ----------
  // The games core (games.js) reads game and episode files and knows the kits, the kinds of game the extension can run
  // (tower defense for Overkill Kibble Defense). Each game keeps its file, its progress, a backup of its progress and
  // its episodes in chrome.storage; the list of games sits in fellowship.games so menus can draw straight away.
  // Progress belongs to the extension: deleting a game keeps it, for when the game comes back.
  const GM = () => (HAS_EXT && window.FS_GAMES) ? window.FS_GAMES : null;
  const gamesAll = () => GM() ? GM().list(FS_LS) : {};
  const gamesOn = () => { const o = gamesAll(); return Object.keys(o).filter(id => o[id].v); };
  const lanternOn = () => gamesOn().length > 0;
  const gameKit = id => { const g = gamesAll()[id]; return g && GM() ? GM().kit(g.kit) : null; };
  const gameName = id => { const g = gamesAll()[id]; return g ? g.name : id; };
  const gameHref = id => id === 'okd' ? R.lantern : '/?fellowship=game&id=' + encodeURIComponent(id);
  const gameApis = {};
  function gameApi(id) {
    if (gameApis[id]) return gameApis[id];
    const K = GM().keys(id);
    return (gameApis[id] = { id,
      // before an older save is upgraded by a newer extension, it's kept as it was (Settings → Games can restore it)
      load: async () => { const raw = await store.get(K.save), kit = gameKit(id); if (raw && kit && (raw.v | 0) < kit.SAVE_V) { const b = await store.get(K.backup); if (!b || b.reason !== 'upgrade-' + (raw.v | 0)) await store.set(K.backup, { reason: 'upgrade-' + (raw.v | 0), at: Date.now(), save: raw }); } return raw; },
      save: v => store.set(K.save, v), pack: () => store.get(K.pack),
      episodes: async () => { const e = (await store.get(K.eps)) || {}; return Object.keys(e).map(n => e[n]).sort((a, b) => a.n - b.n); },
      T, fr: FR,
      coat: () => { const A = window.FS_MALLOW_ART; if (!A) return ''; const c = A.byId(settings.mallowCoat || 'havana'); return c ? A.svg(c) : ''; }
    });
  }
  const fmtNum = n => Math.round(n).toLocaleString(FR ? 'fr-FR' : 'en-GB');
  const lanternWhy = w => T(w === 'engine-new' || w === 'kit' ? 'This game file needs a newer version of the extension. Update the extension, then add the file again.'
    : w === 'engine-old' ? 'This game file is too old for this version of the extension. Download the latest version of the game and add it in Settings.'
    : w === 'no-episodes' ? 'This game doesn’t take episodes.'
    : w === 'no-game' ? 'Add the game first, then its episodes.'
    : 'The game file is damaged or isn’t the right one. Add it again in Settings.');
  function lanternBody() {
    const all = gamesAll(), ids = Object.keys(all);
    const blocks = ids.map(id => {
      const g = all[id], kit = GM() && GM().kit(g.kit), on = !!g.v;
      const meta = [kit ? T(kit.name) : '', on ? T('version') + ' ' + esc(g.v) : T('Not installed'), g.eps ? g.eps + ' ' + T(g.eps === 1 ? 'episode' : 'episodes') : ''].filter(Boolean).join(' · ');
      return '<div class="fs-game" data-gid="' + esc(id) + '"><div class="fs-packbar"><span><b>' + esc(g.name) + '</b><span class="fs-muted"> · ' + meta + '</span></span><span class="fs-packbtns">'
        + (on ? '<a class="fs-btn fs-btn-s" href="' + gameHref(id) + '">' + T('Play') + '</a><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-lpdel="' + esc(id) + '">' + ic('trash', 16) + '<span>' + T('Delete the game') + '</span></button>' : '')
        + '</span></div><div class="fs-lprog" data-gprog="' + esc(id) + '"></div></div>';
    }).join('');
    return '<p class="fs-muted fs-mb">' + T('Games come as separate files, so the extension stays light. Each class you validate gives coins and XP in every game you have added. Without a game file, there is no game, and no coins or XP are earned.') + '</p>'
      + blocks
      + '<div class="fs-packbar"><span class="fs-muted">' + (ids.length ? T('To update a game, add its newer file: your progress stays.') : T('Download a game file, then add it here.')) + '</span><span class="fs-packbtns">'
      + '<button type="button" class="fs-btn fs-btn-s" data-lpadd>' + ic('plus', 16) + T('Add a game or an episode') + '</button></span></div>'
      + '<input type="file" accept=".bpkibble,.bpgame,.bpepisode,.json,application/json" data-lpfile hidden><input type="file" accept=".bpksave,.bpgsave,.json,application/json" data-lpsave hidden>';
  }
  // each game's progress: export, import, reset, and the backup kept before any of those (or an upgrade)
  async function lanternProg() {
    const boxes = [...document.querySelectorAll('[data-gprog]')]; if (!boxes.length || !GM()) return;
    for (const box of boxes) {
      const id = box.dataset.gprog, K = GM().keys(id), kit = gameKit(id), api = gameApi(id), on = !!(gamesAll()[id] || {}).v;
      const raw = await store.get(K.save), bak = await store.get(K.backup);
      const st = on && kit ? await kit.status(api) : null;
      const line = raw && kit ? kit.line(api, raw) : T('No progress yet.');
      const warn = st && !st.ok ? '<p class="fs-warnline">' + esc(lanternWhy(st.why)) + '</p>' : '';
      const when = bak ? new Date(bak.at).toLocaleString(FR ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
      const why = bak ? T({ reset: 'before the reset', import: 'before the import', restore: 'before the restore' }[bak.reason] || 'before an update') : '';
      const q = esc(id);
      box.innerHTML = warn + '<h3 class="fs-coath">' + T('Your progress') + '</h3><p class="fs-muted">' + esc(line) + '</p><div class="fs-packbtns">'
        + (raw ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-lpexp="' + q + '">' + ic('download', 16) + T('Export to a file') + '</button>' : '')
        + (kit ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-lpimp="' + q + '">' + ic('plus', 16) + '<span>' + T('Import a saved file') + '</span></button>' : '')
        + (raw && kit ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-lpreset="' + q + '">' + ic('refresh', 16) + '<span>' + T('Reset progress') + '</span></button>' : '')
        + (bak ? '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-lprest="' + q + '">' + ic('refresh', 16) + '<span>' + esc(T('Restore the save from') + ' ' + when + ' (' + why + ')') + '</span></button>' : '')
        + '</div><p class="fs-muted fs-small">' + T('Resetting or importing keeps a copy of your current progress, which you can restore here. Classes that already gave coins never give them twice.') + '</p>';
    }
  }
  async function lanternBackup(id, reason) { const K = GM().keys(id), cur = await store.get(K.save); if (cur) await store.set(K.backup, { reason, at: Date.now(), save: cur }); }
  const saveSlug = id => (gameName(id) || id).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || id;
  function lanternExport(id) {
    store.get(GM().keys(id).save).then(raw => {
      if (!raw) return;
      const d = new Date(), okd = id === 'okd', name = 'Better-Portal-DVHE-' + saveSlug(id) + '-save-' + d.toISOString().slice(0, 10) + (okd ? '.bpksave' : '.bpgsave');
      const body = okd ? { format: 'bpdvhe-kibble-save', v: raw.v || 1, saved: d.toISOString(), save: raw } : { format: 'bpdvhe-game-save', game: id, v: raw.v || 1, saved: d.toISOString(), save: raw };
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(body, null, 1)], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('<b>' + T('Progress exported') + '</b><p>' + esc(name) + '</p>', 4000);
    });
  }
  let importFor = null;
  function lanternImportSave(file) {
    const asked = importFor; importFor = null;
    const bad = id => toast('<b>' + esc(id ? T('That file isn’t a save of this game:') + ' ' + gameName(id) : T('That file isn’t a game save.')) + '</b>', 6000);
    if (!file || file.size > 2e6 || !GM()) return bad(asked);
    const r = new FileReader(); r.onerror = () => bad(asked);
    r.onload = async () => {
      let o = null; try { o = JSON.parse(r.result); } catch (e) { return bad(asked); }
      const old = !!o && o.format === 'bpdvhe-kibble-save', named = !!o && o.format === 'bpdvhe-game-save';
      // the save says which game it's from; the button pressed says which game it's for
      const from = named ? o.game : old ? 'okd' : null, all = Object.keys(gamesAll());
      const id = asked || from || (all.length === 1 ? all[0] : null);
      if (!id || (from && from !== id)) return bad(id);
      const kit = gameKit(id), K = GM().keys(id);
      const raw = old || named ? o.save : o;
      if (!kit || !raw || typeof raw !== 'object' || (raw.coins == null && raw.xp == null)) return bad(id);
      const keep = await store.get(K.save), next = kit.cleanSave(raw);
      if (keep && keep.claimed && next.claimed) Object.assign(next.claimed, keep.claimed);     // classes already paid stay paid
      await lanternBackup(id, 'import'); await store.set(K.save, next);
      toast('<b>' + T('Save imported') + '</b><p>' + esc(gameName(id)) + ' · ' + T('Your previous progress can be restored from Settings.') + '</p>', 6000); lanternProg();
    };
    r.readAsText(file);
  }
  async function lanternReset(id) {
    const K = GM().keys(id), kit = gameKit(id), cur = await store.get(K.save); if (!cur || !kit) return;
    const fresh = kit.cleanSave(null); if (fresh.claimed) fresh.claimed = Object.assign({}, cur.claimed || {});
    await lanternBackup(id, 'reset'); await store.set(K.save, fresh);
    toast('<b>' + T('Progress reset') + '</b><p>' + T('Your previous progress can be restored from Settings.') + '</p>', 6000); lanternProg();
  }
  async function lanternRestore(id) {
    const K = GM().keys(id), bak = await store.get(K.backup); if (!bak || !bak.save) return;
    const cur = await store.get(K.save);
    await store.set(K.save, bak.save);
    if (cur) await store.set(K.backup, { reason: 'restore', at: Date.now(), save: cur }); else await store.remove(K.backup);
    toast('<b>' + T('Save restored') + '</b>', 4000); lanternProg();
  }
  function lanternRefresh() { drawMenus(); if (current === 'settings') { setTimeout(lanternProg, 0); const o = openSets(); o.lantern = 1; try { FS_LS.setItem(SET_OPEN, JSON.stringify(o)); } catch (e) {} PAGES.settings.render(); } }
  const putLocal = (o) => new Promise(ok => chrome.storage.local.set(o, () => ok(chrome.runtime && chrome.runtime.lastError ? chrome.runtime.lastError.message || 'error' : '')));
  // a game file or an episode file, added in Settings
  function importLantern(file) {
    const bad = why => toast('<b>' + T('That file isn’t a game or an episode.') + '</b>' + (why ? '<p class="fs-muted">' + esc(why) + '</p>' : ''), 7000);
    if (!file || file.size > 3e6 || !GM()) return bad();
    const r = new FileReader(); r.onerror = () => bad();
    r.onload = async () => {
      let raw = null; try { raw = JSON.parse(r.result); } catch (e) { return bad(); }
      const f = GM().read(raw);
      if (!f.ok) return bad(/^(engine-|kit$|no-episodes$|format$)/.test(f.why) ? lanternWhy(f.why) : f.why);
      const all = gamesAll(), K = GM().keys(f.game);
      if (f.kind === 'episode') {
        const g = all[f.game]; if (!g || !g.v || g.kit !== f.kit) return bad(lanternWhy('no-game'));
        const eps = (await store.get(K.eps)) || {}, had = !!eps[f.n]; eps[f.n] = f.episode;
        const err = await putLocal({ [K.eps]: eps }); if (err) { toast('<b>' + T('The game couldn’t be saved.') + '</b> ' + esc(err), 8000); return; }
        g.eps = Object.keys(eps).length; GM().setList(FS_LS, all);
        lanternRefresh(); toast('<b>' + T(had ? 'Episode updated' : 'Episode added') + '</b><p>' + esc(g.name) + ' · ' + T('Episode') + ' ' + f.n + ' · ' + esc((FR && f.episode.title_fr) || f.title) + '</p>', 5000);
        return;
      }
      const had = !!(all[f.game] && all[f.game].v);
      const err = await putLocal({ [K.pack]: f.pack }); if (err) { toast('<b>' + T('The game couldn’t be saved.') + '</b> ' + esc(err), 8000); return; }
      all[f.game] = { name: f.name, kit: f.kit, v: f.version, eps: (all[f.game] && all[f.game].eps) || 0 }; GM().setList(FS_LS, all);
      lanternRefresh(); toast('<b>' + T(had ? 'Game updated' : 'Game added') + '</b><p>' + esc(f.name) + ' · ' + esc(f.version) + '</p>', 4000);
    };
    r.readAsText(file);
  }
  function deleteLantern(id) {
    const K = GM().keys(id);
    chrome.storage.local.remove([K.pack, K.eps], () => {
      const all = gamesAll(); if (all[id]) { all[id].v = ''; all[id].eps = 0; GM().setList(FS_LS, all); }
      const kit = gameKit(id); if (kit && current === 'lantern') kit.unmount();
      lanternRefresh(); toast('<b>' + T('Game deleted') + '</b><p>' + T('Your progress is kept, for when you add it again.') + '</p>', 5000);
    });
  }
  const lanternMissing = () => head(T('Games'), '') + card('', '<p>' + T('No game is installed. Games come as separate files: download a game file, then add it in Settings.') + '</p><p><a class="fs-btn fs-btn-s" href="' + R.settings + '#lantern">' + T('Open Settings') + '</a></p>');
  // which game the address asks for: ?fellowship=game&id=…, or the old address of Overkill Kibble Defense
  function gameFromUrl() {
    const q = new URLSearchParams(location.search), on = gamesOn();
    if (q.get('id')) return q.get('id');
    if (q.get('fellowship') === 'kibble' || q.get('fellowship') === 'lantern') return 'okd';
    return on.length === 1 ? on[0] : '';
  }
  let mountedKit = null;
  PAGES.lantern.render = () => {
    if (mountedKit) { mountedKit.unmount(); mountedKit = null; }
    if (!HAS_EXT || !GM()) { main().innerHTML = head(T('Games'), '') + card('', empty('This page needs the extension.')); return; }
    const on = gamesOn(); if (!on.length) { main().innerHTML = lanternMissing(); return; }
    const id = gameFromUrl();
    if (!id || !on.includes(id)) {
      // more than one game (or one that isn't there): pick one
      main().innerHTML = head(T('Games'), '') + '<div class="fs-games">' + on.map(g => card(esc(gameName(g)), '<p class="fs-muted">' + esc(T((gameKit(g) || {}).name || '')) + '</p><p><a class="fs-btn fs-btn-s" href="' + gameHref(g) + '">' + T('Play') + '</a></p>')).join('') + '</div>';
      return;
    }
    const kit = gameKit(id); if (!kit) { main().innerHTML = head(esc(gameName(id)), '') + card('', '<p>' + esc(lanternWhy('kit')) + '</p>'); return; }
    main().innerHTML = '<section class="fs-card fl-host" id="fl-host"></section>'; mountedKit = kit;
    kit.mount($('#fl-host'), gameApi(id)).then(async ok => { if (ok || current !== 'lantern') return; const st = await kit.status(gameApi(id)); main().innerHTML = st.why === 'missing' ? lanternMissing() : head(esc(gameName(id)), '') + card('', '<p>' + esc(lanternWhy(st.why)) + '</p><p><a class="fs-btn fs-btn-s" href="' + R.settings + '#lantern">' + T('Open Settings') + '</a></p>'); }).catch(e => { console.error(e); });
  };
  // the home widget: every installed game, with its level and what it counts
  async function gamesSummary() {
    const out = [];
    for (const id of gamesOn()) { const kit = gameKit(id); if (!kit) continue; let q = null; try { q = await kit.summary(gameApi(id)); } catch (e) { q = { err: 'invalid' }; } out.push({ id, name: gameName(id), q }); }
    return out;
  }
  // a presence validated (or found already validated) for a class: one reward per class, in every game
  async function lanternCoin(record) {
    if (!lanternOn()) return;                                              // no game file: no coins
    const key = 'pres:' + String(record).replace(/^https?:\/\/[^/]+/, ''), got = [];
    for (const id of gamesOn()) { const kit = gameKit(id); if (!kit) continue; try { const n = await kit.award(gameApi(id), key); if (n) got.push({ id, n }); } catch (e) {} }
    if (!got.length) return;
    // a kit can word its own reward ("+5 gold · +1 Inspiration"); otherwise coins and XP
    toast(got.map(x => '<b>' + (x.n.text ? esc(x.n.text) : '+' + fmtNum(x.n.coins || 0) + ' ' + esc(T('coins')) + ' · +' + fmtNum(x.n.xp || 0) + ' XP') + '</b><p>' + esc(gameName(x.id)) + '</p>').join(''), 5000);
    if (home.ctx && readHome().some(w => w.t === 'lantern')) { home.ctx.lantern = await gamesSummary(); if (current === 'home') drawHome(); }
  }
  F.gameReward = lanternCoin;   // for tests: the reward a validated class gives
  // ---------- CALENDAR ----------
  const cal = { view: null, anchor: new Date(), on: { course: true, exam: true, sport: true, project: true, mine: true } };
  const START = 8, END = 21, PX = 44;
  PAGES.calendar.render = () => {
    if (!cal.view) cal.view = 'week';
    render('calendar', async () => {
      const tt = await F.timetable();
      cal.tt = tt; cal.events = tt.concat(myEvents());
      return head('My schedule', 'Straight from your portal timetable · ' + tt.length + ' sessions this year', '<a class="fs-btn fs-btn-ghost" href="' + esc((await F.dashboard()).ical || '#') + '" target="_blank" rel="noopener">' + ic('cal', 16) + 'iCal feed</a>')
        + '<section class="fs-card"><div class="fs-calbar">'
        + '<button class="fs-btn fs-btn-ghost" data-cal="today" type="button">Today</button>'
        + '<button class="fs-btn fs-btn-s fs-newev" data-mynew type="button">' + ic('plus', 16) + T('New event') + '</button>'
        + '<button class="fs-iconbtn fs-b" data-cal="prev" type="button" aria-label="Previous">‹</button><button class="fs-iconbtn fs-b" data-cal="next" type="button" aria-label="Next">›</button>'
        + '<div class="fs-range" id="fs-range"></div>'
        + '<div class="fs-seg" role="group" aria-label="View">' + [['week', 'Week'], ['month', 'Month'], ['agenda', 'List']].map(([k, l]) => '<button type="button" data-view="' + k + '" aria-pressed="' + (cal.view === k) + '">' + l + '</button>').join('') + '</div></div>'
        + '<div class="fs-chips">' + Object.keys(KIND).map(k => '<button type="button" class="fs-fchip" data-kind="' + k + '" aria-pressed="' + cal.on[k] + '" style="--c:' + KIND[k].fg + '">' + KIND[k].label + '</button>').join('') + '</div>'
        + '<div id="fs-cal"></div>'
        + '<div class="fs-modeleg fs-simple" aria-hidden="true">' + (settings.byBuilding === true ? buildingLegend() + '<span class="fs-legi"><span class="fs-legsw" style="background:' + OTHER_ROOM.bg + ';border-color:' + OTHER_ROOM.line + '"></span>' + T('Other rooms') + '</span>' : '<span class="fs-legi"><span class="fs-legsw fs-leg-cp"></span>' + T('On campus') + '</span>') + '<span class="fs-legi"><span class="fs-legsw fs-online fs-leg-on">' + ic('video', 11) + '</span>' + T('Online') + '</span><span class="fs-legi"><span class="fs-legsw fs-leg-my"></span>' + T('My events') + '</span><span class="fs-legi"><span class="fs-legsw fs-leg-ex"></span>' + T('Exams') + '</span></div>'
        + '</section>';
    });
  };
  function drawCal() {
    const box = $('#fs-cal'); if (!box) return;
    const evs = (cal.events || []).filter(e => cal.on[e.kind]).sort((x, y) => x.start - y.start);
    const a = cal.anchor, today = new Date();
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === cal.view)));
    if (cal.view === 'week') {
      const mon = mondayOf(a);
      // the whole week, Saturday and Sunday included, so you can add your own events on any day
      const n = 7, end = addDays(mon, n - 1);
      $('#fs-range').textContent = mon.getDate() + (mon.getMonth() !== end.getMonth() ? ' ' + MONTHS[mon.getMonth()] : '') + ' – ' + end.getDate() + ' ' + MONTHS[end.getMonth()] + ' ' + end.getFullYear();
      let h = '<div class="fs-week" style="--n:' + n + '"><div></div>';
      for (let i = 0; i < n; i++) { const d = addDays(mon, i); h += '<div class="fs-dh' + (sameDay(d, today) ? ' fs-today' : '') + '"><span>' + WD[i] + '</span><b>' + d.getDate() + '</b></div>'; }
      h += '<div class="fs-hours" style="height:' + (END - START) * PX + 'px">';
      for (let x = START; x <= END; x++) h += '<span style="top:' + (x - START) * PX + 'px">' + pad(x) + ':00</span>';
      h += '</div>';
      for (let i = 0; i < n; i++) {
        const d = addDays(mon, i);
        const list = evs.filter(e => sameDay(e.start, d));
        const lanes = []; list.forEach(e => { let l = lanes.findIndex(t => t <= e.start); if (l < 0) { l = lanes.length; lanes.push(0); } lanes[l] = e.end; e._lane = l; });
        const L = Math.max(1, lanes.length);
        h += '<div class="fs-day" data-slot="' + (+d) + '" title="' + esc(T('Click an empty slot to add an event')) + '" style="height:' + (END - START) * PX + 'px">';
        if (sameDay(d, today) && today.getHours() >= START && today.getHours() < END) h += '<div class="fs-now" style="top:' + ((today.getHours() + today.getMinutes() / 60 - START) * PX) + 'px"></div>';
        list.forEach(e => {
          const s = Math.max(START, e.start.getHours() + e.start.getMinutes() / 60), en = Math.min(END, e.end.getHours() + e.end.getMinutes() / 60), k = evColor(e);
          h += '<button type="button" class="fs-blk fs-k-' + e.kind + (isOnline(e) ? ' fs-online' : '') + '" data-ev="' + esc(e.id) + '"' + (isOnline(e) ? ' aria-description="' + T('Online') + '"' : '') + ' style="top:' + ((s - START) * PX + 1) + 'px;height:' + Math.max(20, (en - s) * PX - 2) + 'px;left:calc(' + (e._lane * 100 / L) + '% + 2px);width:calc(' + (100 / L) + '% - 4px);background:' + k.bg + ';color:' + k.fg + ';border-color:' + k.fg + ';--kl:' + k.line + ';--kb:' + k.bg + '">' + (isOnline(e) ? '<i class="fs-blk-on" aria-hidden="true">' + ic('video', 13) + '</i>' : '') + '<b>' + esc(e.title) + '</b><span>' + (evType(e) ? '<em class="fs-blk-ty" title="' + esc(e.type) + '">' + esc(evType(e)) + '</em>' : '') + hm(e.start) + (e.room ? ' · ' + esc(e.room.split(',')[0]) : '') + '</span></button>';
        });
        h += '</div>';
      }
      box.innerHTML = '<div class="fs-wkwrap">' + miniCal(evs, mon, today) + '<div class="fs-scroll">' + h + '</div></div></div>';
    } else if (cal.view === 'month') {
      const first = new Date(a.getFullYear(), a.getMonth(), 1), start = mondayOf(first), last = new Date(a.getFullYear(), a.getMonth() + 1, 0);
      const cells = Math.ceil((Math.round((last - start) / 864e5) + 1) / 7) * 7;
      $('#fs-range').textContent = MONTHS[a.getMonth()] + ' ' + a.getFullYear();
      let h = '<div class="fs-month">' + WD.map(w => '<div class="fs-mh">' + w + '</div>').join('');
      for (let i = 0; i < cells; i++) {
        const d = addDays(start, i), list = evs.filter(e => sameDay(e.start, d));
        h += '<button type="button" class="fs-mc' + (d.getMonth() !== a.getMonth() ? ' fs-out' : '') + '" data-day="' + d.getTime() + '"><span class="fs-mn' + (sameDay(d, today) ? ' fs-today' : '') + '">' + d.getDate() + '</span>'
          + list.slice(0, 3).map(e => '<span class="fs-mi fs-k-' + e.kind + (isOnline(e) ? ' fs-online' : '') + '" style="background:' + evColor(e).bg + ';color:' + evColor(e).fg + ';border-color:' + evColor(e).fg + ';--kl:' + evColor(e).line + '">' + (isOnline(e) ? ic('video', 11) : '') + hm(e.start) + ' ' + (evType(e) ? '<em class="fs-mi-ty">' + esc(evType(e)) + '</em> ' : '') + esc(e.title) + '</span>').join('')
          + (list.length > 3 ? '<span class="fs-more">+' + (list.length - 3) + ' more</span>' : '') + '</button>';
      }
      box.innerHTML = '<div class="fs-scroll">' + h + '</div></div>';
    } else {
      const from = mondayOf(a), to = addDays(from, 14);
      $('#fs-range').textContent = dayLabel(from) + ' – ' + dayLabel(addDays(to, -1));
      const list = evs.filter(e => e.start >= from && e.start < to);
      let h = '', last = null;
      list.forEach(e => { if (!last || !sameDay(last, e.start)) { h += '<h3 class="fs-agd' + (sameDay(e.start, today) ? ' fs-today-t' : '') + '">' + esc(dayLabel(e.start)) + (sameDay(e.start, today) ? ' · Today' : '') + '</h3>'; last = e.start; } h += '<div data-ev="' + esc(e.id) + '" class="fs-agi" role="button" tabindex="0">' + evRow(e) + '</div>'; });
      box.innerHTML = h || empty('Nothing scheduled in these two weeks.');
    }
  }
  // the small month beside the week: the week shown is highlighted, a dot marks days with something on;
  // clicking a day shows its week. ‹ › browse months without moving the week.
  function miniCal(evs, mon, today) {
    const m = cal.mini && !isNaN(cal.mini) ? cal.mini : new Date(mon.getFullYear(), mon.getMonth() + (addDays(mon, 3).getMonth() !== mon.getMonth() ? 1 : 0), 1);
    cal.miniShown = m;
    const first = new Date(m.getFullYear(), m.getMonth(), 1), start = mondayOf(first), wkEnd = addDays(mon, 7);
    const has = {}, exam = {};
    evs.forEach(e => { const k = e.start.getFullYear() + '-' + e.start.getMonth() + '-' + e.start.getDate(); has[k] = 1; if (e.kind === 'exam') exam[k] = 1; });
    let h = '<aside class="fs-mini" aria-label="' + esc(T('Month')) + '"><div class="fs-minih"><button type="button" class="fs-iconbtn" data-mini="-1" aria-label="' + esc(T('Previous month')) + '">‹</button><b>' + MONTHS[m.getMonth()] + ' ' + m.getFullYear() + '</b><button type="button" class="fs-iconbtn" data-mini="1" aria-label="' + esc(T('Next month')) + '">›</button></div>'
      + '<div class="fs-minig">' + WD.map(w => '<span class="fs-miniw">' + esc(w.replace('.', '').slice(0, 2)) + '</span>').join('');
    for (let i = 0; i < 42; i++) {
      const d = addDays(start, i); if (i % 7 === 0 && d.getMonth() !== m.getMonth() && d > first) break;
      const k = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(), inWk = d >= mon && d < wkEnd;
      h += '<button type="button" class="fs-minid' + (d.getMonth() !== m.getMonth() ? ' fs-out' : '') + (inWk ? ' fs-inwk' : '') + (sameDay(d, today) ? ' fs-today' : '') + '" data-mday="' + (+d) + '" aria-label="' + esc(dayLabel(d)) + '"' + (inWk ? ' aria-current="date"' : '') + '>' + d.getDate() + (has[k] ? '<i class="' + (exam[k] ? 'fs-minix' : '') + '"></i>' : '') + '</button>';
    }
    return h + '</div></aside>';
  }
  function showEvent(id, btn) {
    const e = (cal.events || []).find(x => x.id === id); if (!e) return;
    if (e.mine) return showMine(e, btn);
    const k = evColor(e), pop = $('#fs-pop');
    pop.innerHTML = '<div class="fs-dialog" role="dialog" aria-modal="true" aria-labelledby="fs-pt"><button class="fs-iconbtn fs-x" type="button" data-close aria-label="Close">' + ic('close') + '</button>'
      + '<span class="fs-chip" style="background:' + k.bg + ';color:' + k.fg + '">' + esc(e.type || k.label) + '</span>' + modeChip(e) + '<h2 id="fs-pt">' + esc(e.title) + '</h2>'
      + '<p class="fs-big">' + esc(dayLabel(e.start)) + ' · ' + hm(e.start) + ' – ' + hm(e.end) + '</p><dl>'
      + (e.room ? '<dt>' + ic('pin', 16) + 'Room</dt><dd>' + esc(e.room) + (e.site ? ' · ' + esc(e.site) : '') + (k.building ? ' · ' + esc(T('Building') + ' ' + k.building) : '') + (k.floor != null ? ' · ' + esc(T(k.floor === 0 ? 'Ground floor' : 'Floor ' + k.floor)) : '') + '</dd>' : '')
      + (e.teacher ? '<dt>' + ic('user', 16) + 'Teacher</dt><dd>' + esc(e.teacher) + '</dd>' : '')
      + (e.group ? '<dt>' + ic('book', 16) + 'Group</dt><dd>' + esc(e.group) + '</dd>' : '')
      + (e.note ? '<dt>Note</dt><dd>' + esc(e.note) + '</dd>' : '') + '</dl>'
      + '<div class="fs-dlgact">' + (e.zoom ? '<a class="fs-btn" href="' + esc(e.zoom) + '" target="_blank" rel="noopener">' + ic('video', 18) + 'Join on Zoom</a>' : '')
      + calButtons({ key: 'edt:' + e.id + ':' + (+e.start), title: e.title + (e.type ? ' (' + e.type + ')' : ''), start: e.start, end: e.end, allDay: false, location: [e.room, e.site].filter(Boolean).join(' · '), body: [e.teacher && 'Teacher: ' + e.teacher, e.group && 'Group: ' + e.group, e.note, e.zoom && 'Zoom: ' + e.zoom, 'From the school timetable (my.devinci.fr)'].filter(Boolean).join('\n') }) + '</div></div>';
    pop.hidden = false; pop._back = btn; $('[data-close]', pop).focus();
  }
  const closePop = () => { const p = $('#fs-pop'); if (p.hidden) return; p.hidden = true; if (p._back) p._back.focus(); };

  // ---------- MY EVENTS: events you add yourself, kept in the extension's storage, optionally copied to Outlook ----------
  const MYEV = 'fellowship.myEvents';
  const readMine = () => { try { const a = JSON.parse(FS_LS.getItem(MYEV)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const writeMine = a => { try { FS_LS.setItem(MYEV, JSON.stringify(a)); } catch (e) {} };
  const myKey = m => 'mine:' + m.id + ':' + (+new Date(m.start));
  function myEvents() {
    return readMine().filter(m => m && m.id && m.title && !isNaN(new Date(m.start)) && !isNaN(new Date(m.end))).map(m => ({
      id: 'my-' + m.id, mid: m.id, mine: true, kind: 'mine', type: T('My event'), title: m.title, start: new Date(m.start), end: new Date(m.end),
      room: m.location || '', note: m.notes || '', teacher: '', zoom: /^https:\/\/[\w.-]*zoom\.us\//.test(m.location || '') ? m.location : ''
    }));
  }
  const myOutlookEv = m => ({ key: myKey(m), title: m.title, start: new Date(m.start), end: new Date(m.end), allDay: false, location: m.location || '', body: [m.notes, 'Added with Mallow for DVHE'].filter(Boolean).join('\n') });
  function refreshMine() { if (cal.tt) cal.events = cal.tt.concat(myEvents()); drawCal(); }
  function myForm(m, at) {
    const pop = $('#fs-pop');
    const s0 = m ? new Date(m.start) : at || (() => { const d = new Date(cal.anchor); d.setHours(Math.min(19, new Date().getHours() + 1), 0, 0, 0); return d; })();
    const e0 = m ? new Date(m.end) : new Date(+s0 + 3600e3);
    const ol = m ? !!readAdded()[myKey(m)] : FS_LS.getItem('fellowship.myOutlook') !== '0';
    pop.innerHTML = '<div class="fs-dialog fs-myform" role="dialog" aria-modal="true" aria-labelledby="fs-pt"><button class="fs-iconbtn fs-x" type="button" data-close aria-label="' + T('Close') + '">' + ic('close') + '</button>'
      + '<h2 id="fs-pt">' + T(m ? 'Edit event' : 'New event') + '</h2>'
      + '<label class="fs-fl"><span>' + T('Title') + '</span><input id="fs-my-t" maxlength="120" required value="' + esc(m ? m.title : '') + '"></label>'
      + '<div class="fs-frow"><label class="fs-fl"><span>' + T('Date') + '</span><input id="fs-my-d" type="date" required value="' + ymd(s0) + '"></label>'
      + '<label class="fs-fl"><span>' + T('Starts') + '</span><input id="fs-my-s" type="time" step="300" required value="' + hm(s0) + '"></label>'
      + '<label class="fs-fl"><span>' + T('Ends') + '</span><input id="fs-my-e" type="time" step="300" required value="' + hm(e0) + '"></label></div>'
      + '<label class="fs-fl"><span>' + T('Place or link (optional)') + '</span><input id="fs-my-l" maxlength="200" value="' + esc(m ? m.location || '' : '') + '"></label>'
      + '<label class="fs-fl"><span>' + T('Notes (optional)') + '</span><textarea id="fs-my-n" rows="3" maxlength="2000">' + esc(m ? m.notes || '' : '') + '</textarea></label>'
      + (HAS_EXT ? '<label class="fs-check"><input type="checkbox" id="fs-my-o"' + (ol ? ' checked' : '') + '> ' + T('Also put it in my Outlook calendar') + '</label>' : '')
      + '<p class="fs-nerr" id="fs-my-err" role="alert" hidden></p>'
      + '<div class="fs-dlgact"><button type="button" class="fs-btn" data-mysave="' + esc(m ? m.id : '') + '">' + ic('check', 18) + T(m ? 'Save changes' : 'Add event') + '</button><button type="button" class="fs-btn fs-btn-ghost" data-close>' + T('Cancel') + '</button></div></div>';
    pop.hidden = false; pop._back = pop._back || document.activeElement; $('#fs-my-t').focus();
  }
  async function mySave(id) {
    const v = x => ($(x) || {}).value || '';
    const err = msg => { const p = $('#fs-my-err'); p.textContent = T(msg); p.hidden = false; };
    const title = v('#fs-my-t').trim(), day = v('#fs-my-d'), a = v('#fs-my-s'), b = v('#fs-my-e');
    if (!title) return err('Give the event a title.');
    if (!/^\d{4}-\d\d-\d\d$/.test(day) || !/^\d\d:\d\d$/.test(a) || !/^\d\d:\d\d$/.test(b)) return err('Pick a date, a start time and an end time.');
    const start = new Date(day + 'T' + a), end = new Date(day + 'T' + b);
    if (isNaN(start) || isNaN(end)) return err('Pick a date, a start time and an end time.');
    if (end <= start) return err('The event has to end after it starts.');
    const wantOl = !!($('#fs-my-o') && $('#fs-my-o').checked);
    try { FS_LS.setItem('fellowship.myOutlook', wantOl ? '1' : '0'); } catch (e) {}
    const all = readMine(), old = id ? all.find(x => x.id === id) : null;
    const m = { id: id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), title, start: start.toISOString(), end: end.toISOString(), location: v('#fs-my-l').trim(), notes: v('#fs-my-n').trim() };
    writeMine(old ? all.map(x => x.id === id ? m : x) : all.concat(m));
    closePop(); cal.anchor = start; refreshMine();
    toast('<b>' + ic('check', 18) + ' ' + T(old ? 'Event updated' : 'Event added') + '</b><p>' + esc(title) + ' · ' + esc(evWhen(myOutlookEv(m))) + '</p>', 4000);
    // Outlook: an event already there with other details is removed and added again, so it matches
    const was = old && readAdded()[myKey(old)];
    const changed = old && (old.title !== m.title || old.start !== m.start || old.end !== m.end || (old.location || '') !== m.location || (old.notes || '') !== m.notes);
    if (was && (changed || !wantOl)) { await calIdle(myKey(old)); CALEV[myKey(old)] = myOutlookEv(old); await toggleOutlook(myKey(old)); }
    if (wantOl && (!was || changed)) { await calIdle(myKey(m)); if (!readAdded()[myKey(m)]) { CALEV[myKey(m)] = myOutlookEv(m); await toggleOutlook(myKey(m)); } }
  }
  async function myDelete(id) {
    const all = readMine(), m = all.find(x => x.id === id); if (!m) return;
    writeMine(all.filter(x => x.id !== id)); closePop(); refreshMine();
    toast('<b>' + ic('check', 18) + ' ' + T('Event deleted') + '</b><p>' + esc(m.title) + '</p>', 4000);
    await calIdle(myKey(m));
    if (readAdded()[myKey(m)]) { CALEV[myKey(m)] = myOutlookEv(m); await toggleOutlook(myKey(m)); }
  }
  function showMine(e, btn) {
    const m = readMine().find(x => x.id === e.mid); if (!m) return;
    const k = evColor(e), pop = $('#fs-pop');
    pop.innerHTML = '<div class="fs-dialog" role="dialog" aria-modal="true" aria-labelledby="fs-pt"><button class="fs-iconbtn fs-x" type="button" data-close aria-label="' + T('Close') + '">' + ic('close') + '</button>'
      + '<span class="fs-chip" style="background:' + k.bg + ';color:' + k.fg + '">' + T('My event') + '</span>' + modeChip(e) + '<h2 id="fs-pt">' + esc(e.title) + '</h2>'
      + '<p class="fs-big">' + esc(dayLabel(e.start)) + ' · ' + hm(e.start) + ' – ' + hm(e.end) + '</p><dl>'
      + (e.room ? '<dt>' + ic('pin', 16) + T('Place') + '</dt><dd>' + (/^https:\/\//.test(e.room) ? '<a href="' + esc(e.room) + '" target="_blank" rel="noopener">' + esc(e.room) + '</a>' : esc(e.room)) + '</dd>' : '')
      + (e.note ? '<dt>' + T('Notes') + '</dt><dd class="fs-prewrap">' + esc(e.note) + '</dd>' : '') + '</dl>'
      + '<div class="fs-dlgact">' + (HAS_EXT ? calButtons(myOutlookEv(m)) : '')
      + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-myedit="' + esc(m.id) + '">' + ic('edit', 16) + T('Edit') + '</button>'
      + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-mydel="' + esc(m.id) + '">' + ic('trash', 16) + '<span>' + T('Delete') + '</span></button></div></div>';
    pop.hidden = false; pop._back = btn; $('[data-close]', pop).focus();
  }
  after.calendar = drawCal;

  // ---------- COURSES ----------
  const st = { cy: 0, gy: 0, ay: 0, gsem: 0 };
  PAGES.courses.render = () => render('courses', async () => {
    const ys = await F.courses();
    if (!ys.length) return head('My courses') + card('', empty('No courses found.'));
    const y = ys[st.cy] || ys[0];
    const now = new Date();
    const terms = [...new Set(y.units.map(u => u.term))];
    if (st.cterm == null || !terms.includes(st.cterm)) {
      st.cterm = terms.find(t => y.units.some(u => u.term === t && u.courses.some(c => { const d = parseFrDate(c.last); return d && d >= now; }))) || terms[terms.length - 1];
    }
    const tabs = (ys.length > 1 ? '<div class="fs-tabs" role="tablist">' + ys.map((x, i) => '<button type="button" role="tab" data-cy="' + i + '" aria-selected="' + (i === st.cy) + '"><b>' + esc(x.code) + '</b><small>' + esc(x.label) + '</small></button>').join('') + '</div>' : '')
      + (terms.length > 1 ? '<div class="fs-seg fs-seg-l" role="group" aria-label="Semester">' + terms.map(t => '<button type="button" data-cterm="' + esc(t) + '" aria-pressed="' + (t === st.cterm) + '">' + esc(t || 'All') + '</button>').join('') + '</div>' : '');
    const body = y.units.filter(u => u.term === st.cterm).map(u => card(esc(u.name), '<div class="fs-courses">' + u.courses.map(c => {
      const last = parseFrDate(c.last), done = last && last < now;
      const dvl = c.links.find(l => l.kind === 'dvl'), rep = c.links.find(l => l.kind === 'replay');
      return '<div class="fs-course"><div class="fs-course-h"><h3>' + esc(c.name) + '</h3><span class="fs-muted">Coeff ' + esc(c.coeff) + '</span></div>'
        + '<div class="fs-hrs">' + c.hours.map(h => '<span>' + esc(h.type) + ' <b>' + esc(h.h) + '</b></span>').join('') + '</div>'
        + '<div class="fs-course-f"><span class="fs-muted">' + (c.last ? (done ? 'Ended ' : 'Last session ') + esc(c.last) : '') + '</span><span>'
        + (dvl ? '<a class="fs-btn fs-btn-s" href="' + esc(dvl.href) + '" target="_blank" rel="noopener">DVL</a>' : '')
        + (rep ? '<a class="fs-btn fs-btn-s fs-btn-ghost" href="' + esc(rep.href) + '" target="_blank" rel="noopener">Replays</a>' : '')
        + (c.sheet ? '<a class="fs-btn fs-btn-s fs-btn-ghost" href="' + esc(c.sheet) + '" target="_blank" rel="noopener">Module sheet</a>' : '') + '</span></div></div>';
    }).join('') + '</div>')).join('');
    return head('My courses', esc(y.label + (st.cterm ? ' · ' + st.cterm : ''))) + tabs + (body || card('', empty('No courses for this semester.')));
  });

  // ---------- GRADES ----------
  PAGES.grades.render = () => render('grades', async () => {
    const ys = await F.grades();
    if (!ys.length) return head('My grades') + card('', empty('No grades found.'));
    const y = ys[st.gy] || ys[0];
    const sems = y.semesters;
    const si = Math.min(st.gsem, Math.max(0, sems.length - 1));
    const tabs = '<div class="fs-tabs" role="tablist">' + ys.map((x, i) => '<button type="button" role="tab" data-gy="' + i + '" aria-selected="' + (i === st.gy) + '"><b>' + esc(x.code) + '</b><small>' + esc(x.label) + '</small></button>').join('') + '</div>'
      + (sems.length > 1 ? '<div class="fs-seg fs-seg-l" role="group" aria-label="Semester">' + sems.map((s, i) => '<button type="button" data-gsem="' + i + '" aria-pressed="' + (i === si) + '">' + esc(s.name) + '</button>').join('') + '</div>' : '');
    const s = sems[si];
    if (!s) return head('My grades', esc(y.label)) + tabs + card('', empty('Nothing published yet.'));
    // Coefficients (ECTS) come from the "My courses" page; the grades page doesn't show them
    const coef = {};
    try { (await F.courses()).forEach(cy => cy.units.forEach(u => u.courses.forEach(c => { const v = parseFloat(String(c.coeff).replace(',', '.')); if (c.code && !isNaN(v)) coef[c.code] = v; }))); } catch (e) { if (e instanceof F.SignedOut) throw e; }
    const v20 = m => m && m.value != null ? m.value / (m.out || 20) * 20 : null;
    const wavg = list => { let w = 0, t = 0; list.forEach(x => { if (x.avg != null && x.w > 0) { w += x.w; t += x.avg * x.w; } }); return w ? { avg: t / w, w } : null; };
    let all = [], semMods = [], missingCoef = 0;
    const units = s.units.map(u => {
      const mods = u.modules.map(m => {
        const marks = m.items.map(i => v20(i.mark)).filter(v => v != null);
        all.push(...marks);
        const official = v20(m.avg);
        const avg = official != null ? official : marks.length ? marks.reduce((a, b) => a + b, 0) / marks.length : null;
        const w = m.code in coef ? coef[m.code] : null;
        if (avg != null && w == null) missingCoef++;
        const x = { m, avg, official: official != null, w: w == null ? 1 : w, known: w != null };
        if (avg != null) semMods.push(x);
        return x;
      });
      const uAvg = wavg(mods);
      const rows = mods.map(({ m, avg, official, w, known }) => '<div class="fs-mod"><div class="fs-mod-h"><span>' + esc(m.name)
        + (known ? ' <span class="fs-chip fs-chip-n" title="Coefficient (ECTS) from My courses">coef ' + w + '</span>' : '') + '</span>'
        + (official ? pill(m.avg) : avg != null ? '<span class="fs-muted" title="Mean of the published marks of this module (the split between continuous assessment and exam is not published)">≈ ' + avg.toFixed(2) + '</span>' : '') + '</div>'
        + (m.items.length ? m.items.map(i => '<div class="fs-row"><span>' + esc(i.name) + '</span><span class="fs-row-r">' + (i.classAvg != null ? '<span class="fs-muted">Class avg ' + i.classAvg.toFixed(2) + '</span>' : '') + pill(i.mark) + '</span></div>').join('')
          // the portal lists no assessment for this module (often a coefficient of 0, or nothing published yet)
          : '<div class="fs-row"><span class="fs-muted">' + T('No assessment listed yet') + '</span></div>') + '</div>').join('');
      return '<details class="fs-card fs-unit" open><summary><h2>' + esc(u.name) + '</h2>' + (u.avg ? '<span class="fs-muted">Unit average</span> ' + pill(u.avg) : uAvg ? '<span class="fs-muted">Weighted average ≈</span> <b>' + uAvg.avg.toFixed(2) + '</b>' : '') + '</summary>' + rows + '</details>';
    }).join('');
    const sAvg = wavg(semMods);
    const sum = '<div class="fs-stats"><div class="fs-stat"><span>Weighted average</span><b>' + (s.avg ? esc(s.avg.text) : sAvg ? sAvg.avg.toFixed(2) + ' / 20' : '—') + '</b><small>' + (s.avg ? 'official semester average' : 'estimate · modules weighted by their coefficient (ECTS)' + (missingCoef ? ' · ' + missingCoef + ' without a known coefficient counted as 1' : '')) + '</small></div>'
      + '<div class="fs-stat"><span>Published marks</span><b>' + all.length + '</b><small>' + esc(s.name) + ' · ' + semMods.length + ' module' + (semMods.length === 1 ? '' : 's') + ' with marks</small></div>'
      + '<div class="fs-stat"><span>Below 10 / 20</span><b>' + all.filter(v => v < 10).length + '</b><small>marks · ' + semMods.filter(x => x.avg < 10).length + ' module average' + (semMods.filter(x => x.avg < 10).length === 1 ? '' : 's') + ' below 10</small></div></div>'
      + '<p class="fs-muted fs-mb">Inside a module, published marks are averaged equally because the school doesn’t publish the continuous-assessment / exam split; modules are then weighted by their coefficient. Official averages replace these estimates once published.</p>';
    return head('My grades', esc(y.label), '<a class="fs-btn fs-btn-ghost" href="' + classicURL(location.href) + '">Classic page</a>') + tabs + sum + units;
  });

  // ---------- ATTENDANCE ----------
  PAGES.attendance.render = () => render('attendance', async () => {
    const [p, ys] = await Promise.all([F.attendance(), F.absences()]);
    const today = p.rows.length ? p.rows.map(r => '<div class="fs-ev fs-att"><div class="fs-ev-t"><b>' + esc(r.hours.replace(/\s*-\s*/, ' – ')) + '</b></div>'
      + '<div class="fs-ev-m"><div class="fs-ev-n">' + esc(r.name) + '</div>' + (r.teacher ? '<div class="fs-ev-s"><span class="fs-ev-who">' + esc(r.teacher) + '</span></div>' : '') + '</div>'
      + '<div class="fs-att-a">'
      + (r.zoom ? '<a class="fs-ev-z" href="' + esc(r.zoom) + '" target="_blank" rel="noopener" title="' + esc(T('Join on Zoom')) + '" aria-label="' + esc(T('Join on Zoom')) + '">' + ic('video', 18) + '</a>' : '')
      + (r.dvl ? '<a class="fs-btn fs-btn-s fs-btn-ghost" href="' + esc(r.dvl) + '" target="_blank" rel="noopener">DVL</a>' : '')
      + (r.record ? (presDone[r.record] ? presChip() : presRowAction(r))
        + '<a class="fs-iconbtn fs-presrec" href="' + esc(r.record) + '" title="' + esc(T('Open the attendance record')) + '" aria-label="' + esc(T('Open the attendance record')) + ': ' + esc(r.name) + '">' + ic('ext', 16) + '</a>' : '') + '</div></div>').join('') : empty('No sessions today.');
    const y = ys[st.ay] || ys[0];
    const tabs = ys.length > 1 ? '<div class="fs-tabs" role="tablist">' + ys.map((x, i) => '<button type="button" role="tab" data-ay="' + i + '" aria-selected="' + (i === st.ay) + '"><b>' + esc(x.code) + '</b><small>' + esc(x.label) + '</small></button>').join('') + '</div>' : '';
    const absBody = y ? ('<div class="fs-labels">' + y.labels.map(l => '<span class="fs-chip fs-chip-n">' + esc(l) + '</span>').join('') + '</div>'
      + (y.rows.length ? '<table class="fs-table fs-stack"><thead><tr><th>Date</th><th>Course</th><th>Type</th><th>Time</th><th>Length</th><th>Status</th></tr></thead><tbody>' + y.rows.map(r => '<tr><td>' + esc(r.day) + ' <span class="fs-muted">' + esc(r.period) + '</span></td><td>' + esc(r.course) + '</td><td>' + esc(r.type) + '</td><td>' + esc(r.slot) + '</td><td>' + esc(r.duration) + '</td><td><span class="fs-chip ' + (r.unexcused ? 'fs-chip-bad' : 'fs-chip-ok') + '">' + esc(r.status) + '</span></td></tr>').join('') + '</tbody></table>' : empty('No absences recorded.'))) : empty('No absence data.');
    return head('Attendance & absences', esc(p.title))
      + card('Today’s sessions', (p.info ? '<p class="fs-muted fs-mb">' + esc(p.info) + '</p>' : '') + today, '<a class="fs-link" href="/student/attestations_presences/">Attendance proofs</a>')
      + tabs + card('My absences', absBody, '<a class="fs-btn fs-btn-s" href="/student/justificatifs/import">Add an absence certificate</a>');
  });

  // ---------- DOCUMENTS ----------
  const docq = { q: '' };
  PAGES.documents.render = () => render('documents', async () => {
    const boxes = await F.documents();
    return head('Documents', 'School documents and your certificates')
      + '<div class="fs-filter"><input id="fs-docq" type="search" placeholder="Filter documents, e.g. calendar, exam, stage" value="' + esc(docq.q) + '" aria-label="Filter documents"></div>'
      + '<div id="fs-docs"></div>';
  });
  function drawDocs() {
    const box = $('#fs-docs'); if (!box) return;
    F.documents().then(boxes => {
      const q = docq.q.trim().toLowerCase();
      const m = t => !q || t.toLowerCase().includes(q);
      box.innerHTML = boxes.map(b => {
        if (b.table) {
          const rows = b.table.filter(r => (r.name || r.links.length) && m(r.name + ' ' + r.year));
          if (!rows.length) return '';
          return card(esc(b.title), '<div class="fs-certs">' + rows.map(r => '<div class="fs-row' + (r.older ? ' fs-older' : '') + '"><span><b>' + esc(r.name) + '</b> <span class="fs-muted">' + esc(r.year) + '</span></span><span class="fs-row-r">' + r.links.map(l => '<a class="fs-btn fs-btn-s fs-btn-ghost" href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>').join('') + '</span></div>').join('') + '</div>');
        }
        const groups = b.groups.map(g => ({ name: g.name, items: g.items.filter(i => m(i.title + ' ' + g.name)) })).filter(g => g.items.length);
        if (!groups.length) return '';
        return card(esc(b.title), groups.map(g => (g.name ? '<h3 class="fs-h3">' + esc(g.name) + '</h3>' : '') + '<ul class="fs-doclist">' + g.items.map(i => '<li><a href="' + esc(i.href) + '" target="_blank" rel="noopener">' + ic('doc', 18) + '<span>' + esc(i.title) + '</span></a></li>').join('') + '</ul>').join(''));
      }).join('') || card('', empty('No document matches “' + docq.q + '”.'));
    });
  }
  after.documents = drawDocs;

  // ---------- CONTACTS ----------
  // ---------- SCHOOL CONTACTS (prototype layout, filled from the school's public pages) ----------
  const ct = { q: '' };
  const mapURL = a => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a);
  PAGES.contacts.render = () => render('contacts', async () => {
    const C = window.FS_CONTACTS, r = C.reception;
    let portal = '';
    try {
      const boxes = await F.contacts();
      portal = boxes.filter(b => b.blocks.map(x => x.t).join(' ').replace(/\s+/g, ' ').trim().length > 60).map(b => card(esc(b.title), b.blocks.map(x => {
        let t = esc(x.t);
        x.links.forEach(l => { const href = /^(https?:|mailto:|tel:|\/)/.test(l.href) ? l.href : ''; if (href && l.label) t = t.replace(esc(l.label), '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>'); });
        return /^H/.test(x.tag) ? '<h3 class="fs-h3">' + t + '</h3>' : '<p>' + t + '</p>';
      }).join(''))).join('');
    } catch (e) { if (e instanceof F.SignedOut) throw e; }
    return head('School contacts', 'Find the right person or place in one search.')
      + '<div class="fs-afilter"><input id="fs-ctq" type="search" placeholder="Search a service or campus, e.g. housing, Wi-Fi, Nanterre" value="' + esc(ct.q) + '" aria-label="Search a service or campus"></div>'
      + '<section class="fs-card fs-recep"><div><span class="fs-muted">' + esc(T(r.campus || 'Main reception')) + '</span><a class="fs-src fs-recep-addr" href="' + mapURL(r.address) + '" target="_blank" rel="noopener">' + ic('pin', 16) + esc(r.address) + '</a>'
      + (r.access ? '<small class="fs-muted">' + esc(T(r.access)) + '</small>' : '') + '</div>'
      + '<div><span class="fs-muted">' + esc(T(r.phoneLabel || 'Main reception')) + '</span><a class="fs-recep-phone" href="tel:+33' + r.phone.replace(/\D/g, '').slice(1) + '">' + ic('phone', 22) + esc(r.phone) + '</a></div>'
      + '<div><span class="fs-muted">' + T('Building opening hours') + '</span>' + (r.hours && r.hours.length ? r.hours.map(h => '<b>' + esc(h) + '</b>').join('') : '<small class="fs-muted">' + T('Not published yet for this campus: ask at reception.') + '</small>') + (r.src ? '<a class="fs-src" href="' + esc(r.src) + '" target="_blank" rel="noopener">' + T('Source') + ' ↗</a>' : '') + '</div></section>'
      + '<div id="fs-ctlist"></div>'
      + (portal ? '<h2 class="fs-h2">From the portal</h2>' + portal : '')
      + '<p class="fs-muted">Emails and offices come from the school’s public pages (checked November 2026); the source is linked on each card. Services sometimes change people or addresses.</p>';
  });
  function drawContacts() {
    const box = $('#fs-ctlist'); if (!box) return;
    const C = window.FS_CONTACTS, sq = x => fold(x).replace(/[^a-z0-9]+/g, ''), q = sq(ct.q);
    const hit = o => !q || sq(Object.values(o).map(v => typeof v === 'string' ? v : v && v.label || '').join(' ')).includes(q);
    const S = C.services.filter(hit), P = C.campuses.filter(hit);
    const qlink = l => { if (!l) return ''; const q2 = l.quick && QUICK.find(x => fold(x.label).startsWith(l.quick)); const href = q2 ? q2.href : l.href; return '<a class="fs-btn fs-btn-ghost fs-btn-s" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(l.label) + ic('ext', 14) + '</a>'; };
    box.innerHTML = (S.length ? '<h2 class="fs-h2">Services</h2><div class="fs-agrid">' + S.map(x => '<article class="fs-acard fs-ccard"><div class="fs-acard-h"><h3>' + esc(x.name) + '</h3></div><p>' + esc(x.desc) + '</p>'
        + '<ul class="fs-cmeta">' + (x.email ? '<li>' + ic('mail', 16) + '<a href="mailto:' + esc(x.email) + '">' + esc(x.email) + '</a></li>' : '') + (x.phone ? '<li>' + ic('phone', 16) + '<a href="tel:+33' + x.phone.replace(/\D/g, '').slice(1) + '">' + esc(x.phone) + '</a></li>' : '')
        + '<li>' + ic('pin', 16) + esc(x.where) + '</li>' + (x.hours ? '<li>' + ic('cal', 16) + esc(x.hours) + '</li>' : '') + '</ul>'
        + (x.note ? '<p class="fs-muted fs-cnote">' + esc(x.note) + '</p>' : '')
        + '<div class="fs-acard-f">' + qlink(x.link) + (x.src ? '<a class="fs-src" href="' + esc(x.src) + '" target="_blank" rel="noopener">Source ↗</a>' : '') + '</div></article>').join('') + '</div>' : '')
      + (P.length ? '<h2 class="fs-h2">Campuses</h2><div class="fs-camps">' + P.map(c => '<a class="fs-camp" href="' + mapURL(c.address) + '" target="_blank" rel="noopener">' + ic('pin', 18) + '<span><b>' + esc(c.name) + '</b><small>' + esc(c.address) + '</small></span>' + ic('ext', 14) + '</a>').join('') + '</div>' : '')
      + (!S.length && !P.length ? empty('Nothing matches your search.') : '');
  }
  after.contacts = drawContacts;

  // ---------- INTERNSHIPS ----------
  const offer = { values: {}, result: null };
  PAGES.internships.render = () => render('internships', async () => {
    const f = await F.offerForm();
    const fields = f.fields.map(x => '<label class="fs-field"><span>' + esc(x.label) + '</span>' + (x.type === 'select'
      ? '<select name="' + esc(x.name) + '">' + x.options.map(o => '<option value="' + esc(o.v) + '"' + (offer.values[x.name] === o.v ? ' selected' : '') + '>' + esc(o.t || 'Any') + '</option>').join('') + '</select>'
      : '<input name="' + esc(x.name) + '" type="text" value="' + esc(offer.values[x.name] || '') + '"' + (x.type === 'date' ? ' placeholder="dd/mm/yyyy"' : '') + '>') + '</label>').join('');
    return head('Internship offers', 'Searches the portal’s own offer database', '<a class="fs-btn fs-btn-ghost" href="https://devinci.jobteaser.com/" target="_blank" rel="noopener">Job Teaser' + ic('ext', 14) + '</a>')
      + card('Search', '<form id="fs-offers" class="fs-form">' + fields + '<div class="fs-form-f"><button class="fs-btn" type="submit">' + ic('search', 18) + 'Search offers</button><button class="fs-btn fs-btn-ghost" type="reset">Clear</button></div></form>')
      + '<div id="fs-offres"></div>';
  });
  function drawOffers() {
    const box = $('#fs-offres'); if (!box || !offer.result) return;
    const r = offer.result;
    if (r.loading) { box.innerHTML = loading('Searching offers…'); return; }
    if (r.error) { box.innerHTML = fail(r.error); return; }
    const n = r.offers.length || r.total || 0;
    const title = FR ? n + ' offre' + (n > 1 ? 's' : '') : n + ' offer' + (n === 1 ? '' : 's');
    // the portal found offers but their list couldn't be read here: send the same search to the portal's own page
    if (!r.offers.length && r.total) {
      const hid = ((r.form && r.form.hidden) || []).concat(Object.entries(r.values || {})).map(([k, v]) => '<input type="hidden" name="' + esc(k) + '" value="' + esc(v) + '">').join('');
      box.innerHTML = card(title, '<p class="fs-muted">' + esc(T('The portal found these offers, but their list couldn’t be shown here. Open the same search on the portal to see them.')) + '</p><form method="post" action="/student/stages_offres/?gotx=stage-search" target="_blank" class="fs-form-f">' + hid + '<button class="fs-btn" type="submit">' + ic('ext', 16) + esc(T('See them on the portal')) + '</button></form>');
      return;
    }
    box.innerHTML = card(title, r.offers.length ? '<div class="fs-offers">' + r.offers.map(o => '<div class="fs-offer">' + o.cells.map((c, i) => c ? '<div><span class="fs-muted">' + esc(o.heads[i] || '') + '</span> ' + esc(c) + '</div>' : '').join('') + (o.href ? '<a class="fs-btn fs-btn-s" href="' + esc(o.href) + '" target="_blank" rel="noopener">Open offer</a>' : '') + '</div>').join('') + '</div>' : empty(r.msg || 'No offer matches these filters right now. Job Teaser has more.'));
  }
  after.internships = drawOffers;


  // ---------- ASSOCIATIONS (extension page) ----------
  const FKEY = 'fellowship.follows';
  const readFollows = () => { try { const v = JSON.parse(FS_LS.getItem(FKEY)) || {}; return { assos: v.assos || {}, events: v.events || {} }; } catch (e) { return { assos: {}, events: {} }; } };
  const toggleFollow = name => { const f = readFollows(); f.assos[name] = !f.assos[name]; if (!f.assos[name]) delete f.assos[name]; try { FS_LS.setItem(FKEY, JSON.stringify(f)); } catch (e) {} return !!f.assos[name]; };
  const ast = { q: '', cat: 'All' };
  const webHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
  function assoContacts(a) {
    const L = [];
    if (a.mail) L.push('<a href="mailto:' + esc(a.mail) + '" title="' + esc(a.mail) + '">' + ic('mail', 16) + '<span>' + esc(a.mail) + '</span></a>');
    if (a.ig) L.push('<a href="' + esc(a.ig) + '" target="_blank" rel="noopener" title="Instagram">' + ic('insta', 16) + '<span>@' + esc(a.igName) + '</span></a>');
    if (a.li) L.push('<a href="' + esc(a.li) + '" target="_blank" rel="noopener">' + ic('linkedin', 16) + '<span>LinkedIn</span></a>');
    if (a.web) L.push('<a href="' + esc(a.web) + '" target="_blank" rel="noopener">' + ic('globe', 16) + '<span>' + esc(webHost(a.web)) + '</span></a>');
    if (a.page) L.push('<a href="' + esc(a.page) + '" target="_blank" rel="noopener">' + ic('ext', 16) + '<span>School page</span></a>');
    if (!a.mail && !a.ig) L.push('<span class="fs-muted">Not in the school’s directory: ask the student life office,</span><a href="mailto:' + (window.FS_ASSO_HELP || 'vie.associative@devinci.fr') + '">' + ic('mail', 16) + '<span>' + (window.FS_ASSO_HELP || 'vie.associative@devinci.fr') + '</span></a>');
    return '<div class="fs-acontact" aria-label="Contact ' + esc(a.name) + '">' + L.join('') + '</div>';
  }
  const followBtn = (name, on) => '<button type="button" class="fs-follow" data-follow="' + esc(name) + '" aria-pressed="' + on + '">' + (on ? 'Following' : 'Follow') + '</button>';
  PAGES.associations.render = () => {
    const A = window.FS_ASSOS || [];
    main().innerHTML = head('Associations', A.length + ' student associations of the Pôle, shared by ESILV, EMLV and IIM. Follow the ones you like.', '<a class="fs-btn" href="' + R.quiz + '">' + ic('quiz', 18) + 'Find yours with the quiz</a>')
      + '<div class="fs-afilter"><input id="fs-aq" type="search" placeholder="Search, e.g. robotics, football, theatre" value="' + esc(ast.q) + '" aria-label="Search associations">'
      + '<div class="fs-chips" role="group" aria-label="Category">' + ['All', 'Following'].concat(window.FS_ASSO_CATS || []).map(c => '<button type="button" class="fs-fchip fs-achip" data-acat="' + esc(c) + '" aria-pressed="' + (ast.cat === c) + '">' + esc(c) + '</button>').join('') + '</div></div>'
      + '<div id="fs-alist"></div>'
      + '<p class="fs-muted">Summaries written from the school’s public articles; contacts come from the school’s association directory on devinci.fr (both checked November 2026). Associations, their teams and their accounts change every year.</p>';
    drawAssos();
  };
  function drawAssos() {
    const box = $('#fs-alist'); if (!box) return;
    const F2 = readFollows().assos, q = ast.q.trim().toLowerCase();
    const list = (window.FS_ASSOS || []).filter(a => (ast.cat === 'All' || (ast.cat === 'Following' ? F2[a.name] : a.cat === ast.cat)) && (!q || (a.name + ' ' + a.cat + ' ' + a.desc + ' ' + a.mail + ' ' + a.igName).toLowerCase().includes(q)));
    document.querySelectorAll('[data-acat]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.acat === ast.cat)));
    box.innerHTML = '<p class="fs-count" role="status">' + list.length + ' association' + (list.length === 1 ? '' : 's') + '</p>'
      + (list.length ? '<div class="fs-agrid">' + list.map(a => '<article class="fs-acard"><div class="fs-acard-h"><h3>' + esc(a.name) + '</h3><span class="fs-chip fs-chip-n">' + esc(a.cat) + '</span></div><p>' + esc(a.desc) + '</p>' + assoContacts(a)
        + '<div class="fs-acard-f">' + (a.src ? '<a class="fs-src" href="' + esc(a.src) + '" target="_blank" rel="noopener">Source ↗</a>' : '<span class="fs-muted">Not verified online</span>') + followBtn(a.name, !!F2[a.name]) + '</div></article>').join('') + '</div>'
        : empty(ast.cat === 'Following' ? 'You don’t follow any association yet.' : 'No association matches.'));
  }
  after.associations = drawAssos;

  // ---------- QUIZ (extension page, from the prototype) ----------
  // Each answer adds points to profile traits; every association has traits (assos.js, first one counts double).
  // Score = how well the association's traits match yours, so the result ranks all associations, not just categories.
  const QZ = [
    ['What do you want most from an association?', [['Move, train and compete', { sport: 3, compet: 1 }], ['Create, perform or express myself', { stage: 2, visual: 2, music: 1 }], ['Build real tech projects', { build: 3, code: 2 }], ['Prepare my career', { career: 3, finance: 1, entrepreneur: 1 }], ['Play games with friends', { games: 3, chill: 1 }], ['Help people, animals or the planet', { help: 3, planet: 1, animals: 1 }], ['Meet lots of people and party', { party: 3, newcomer: 1, events: 1 }]]],
    ['Your ideal Saturday looks like…', [['A match or a race', { sport: 2, compet: 2, team: 1 }], ['A hike or a day outdoors', { outdoor: 3, mountain: 1 }], ['On stage or rehearsing', { stage: 3, music: 1 }], ['In a workshop building something', { build: 3, vehicles: 1 }], ['Coding or hacking a challenge', { code: 3, compet: 1 }], ['A board game or video game session', { games: 3 }], ['Volunteering', { help: 3, planet: 1 }], ['Visiting a city or a museum', { travel: 2, culture: 2 }]]],
    ['Team or solo?', [['A big team, all together', { team: 3, party: 1 }], ['A small crew on a shared project', { build: 1, code: 1, big: 1 }], ['At my own pace, alongside others', { solo: 3, chill: 1 }], ['It doesn’t matter', {}]]],
    ['Which topic interests you most?', [['Planes, rockets, cars or boats', { vehicles: 4, build: 1 }], ['AI, cybersecurity or software', { code: 4 }], ['Markets, finance or crypto', { finance: 4, career: 1 }], ['Start-ups and business', { entrepreneur: 4, career: 1 }], ['Art, design, photo or fashion', { visual: 4 }], ['Music or dance', { music: 4, stage: 1 }], ['Ecology and climate', { planet: 4 }], ['Animals', { animals: 5 }]]],
    ['How do you feel about competition?', [['I want to win titles', { compet: 3 }], ['A bit, in a friendly way', { compet: 1, chill: 1 }], ['Not for me', { compet: -2, chill: 2 }]]],
    ['How physical should it be?', [['Very intense: combat, acrobatics, strength', { intense: 3, sport: 2 }], ['Moderate: running, team games', { sport: 2, team: 1 }], ['Gentle: walking, yoga, pétanque', { chill: 2, wellbeing: 2, outdoor: 1 }], ['Not physical at all', { sport: -3, intense: -3 }]]],
    ['Which setting attracts you?', [['On the water', { water: 4 }], ['Mountains and snow', { mountain: 4, outdoor: 1 }], ['Abroad or travelling', { travel: 3, intl: 2 }], ['A stage or a studio', { stage: 2, music: 1, visual: 1 }], ['A lab or a workshop', { build: 2, code: 1 }], ['The campus and its events', { events: 2, party: 1 }]]],
    ['Which skill do you most want to develop?', [['Public speaking', { speak: 4 }], ['Leadership and management', { career: 2, entrepreneur: 2 }], ['Technical skills', { build: 2, code: 2 }], ['Creativity', { visual: 2, stage: 1, music: 1 }], ['Helping and teaching others', { help: 2, teach: 3 }], ['Endurance and team spirit', { sport: 2, team: 2 }]]],
    ['How much time can you give each week?', [['1 – 2 hours, keep it light', { light: 2, big: -3, chill: 1 }], ['2 – 4 hours, regular sessions', { big: -1 }], ['4 hours or more, I want a big project', { big: 3 }], ['Only for events now and then', { events: 3, big: -3, light: 1 }]]],
    ['What should it bring you?', [['Something for my CV and companies', { career: 3, big: 1 }], ['New skills, for real', { build: 1, code: 1, speak: 1, teach: 1 }], ['Friends and good times', { party: 2, chill: 1, team: 1 }], ['The feeling of being useful', { help: 3, planet: 1 }]]],
    ['Which crowd do you want to meet?', [['International students', { intl: 4, travel: 1 }], ['New students, to welcome them', { newcomer: 3, party: 1 }], ['Professionals and alumni', { career: 3 }], ['People with the same passion', { games: 1, build: 1, music: 1, sport: 1 }]]],
    ['Pick the event you would join first', [['A 24-hour hackathon', { code: 3, compet: 1 }], ['A regatta or a rowing race', { water: 3, compet: 1 }], ['A theatre show or a dance battle', { stage: 3 }], ['A company forum', { career: 3 }], ['A LAN or a chess tournament', { games: 3 }], ['A garden day or a campus clean-up', { planet: 3 }], ['The ski trip', { mountain: 3, party: 1 }], ['The big integration party', { party: 3, newcomer: 1 }], ['A drawing workshop or a fashion show', { visual: 3 }]]],
    ['Which school are you in?', [['ESILV', { esilv: 3 }], ['EMLV', { emlv: 3 }], ['IIM', { iim: 3 }], ['Nantes campus', { nantes: 3 }], ['Montpellier campus', { montpellier: 3 }], ['I’d rather not say', {}]]]
  ];
  const QTAG = { sport: 'sport', compet: 'competition', team: 'team spirit', solo: 'your own pace', intense: 'intensity', chill: 'a relaxed pace', outdoor: 'the outdoors', water: 'the water', mountain: 'the mountains',
    stage: 'the stage', music: 'music', visual: 'visual arts', speak: 'public speaking', culture: 'culture', build: 'building things', code: 'code', vehicles: 'vehicles', career: 'your career', finance: 'finance',
    entrepreneur: 'entrepreneurship', games: 'games', help: 'helping others', planet: 'the planet', animals: 'animals', party: 'parties', events: 'events', newcomer: 'welcoming newcomers', intl: 'international students',
    travel: 'travel', teach: 'tutoring', wellbeing: 'wellbeing', big: 'a big project', light: 'a light commitment', esilv: 'ESILV', emlv: 'EMLV', iim: 'IIM', nantes: 'the Nantes campus', montpellier: 'the Montpellier campus' };
  const SCHOOL = ['esilv', 'emlv', 'iim', 'nantes', 'montpellier'];
  const qz = { step: 0, answers: [] };
  function quizScores() {
    const U = {};
    qz.answers.forEach((ai, qi) => { const w = QZ[qi][1][ai][1]; for (const k in w) U[k] = (U[k] || 0) + w[k]; });
    // scale each trait by the most points the quiz can give it, so traits asked about often (sport, career) don't drown specific ones (ski, finance)
    const MAX = {}; QZ.forEach(q => { const m = {}; q[1].forEach(o => { for (const k in o[1]) if (o[1][k] > 0) m[k] = Math.max(m[k] || 0, o[1][k]); }); for (const k in m) MAX[k] = (MAX[k] || 0) + m[k]; });
    for (const k in U) U[k] = U[k] / Math.sqrt(MAX[k] || 1) * 3;
    return (window.FS_ASSOS || []).filter(a => a.tags.length).map(a => {
      let s = 0, norm = 0; const why = [];
      a.tags.forEach((t, i) => { const w = i ? 1 : 2; norm += w * w; const v = (U[t] || 0) * w; s += v; if (v > 0) why.push([v, t]); });
      // a school club only fits students of that school
      if (a.tags.some(t => SCHOOL.includes(t)) && !a.tags.some(t => SCHOOL.includes(t) && U[t] > 0)) s -= 20;
      if (a.tags.includes('big') && (U.light || 0) > 0) s -= 4;
      return { a, s: s / Math.sqrt(norm), why: why.sort((x, y) => y[0] - x[0]).slice(0, 3).map(x => QTAG[x[1]] || x[1]) };
    }).sort((x, y) => y.s - x.s || x.a.name.localeCompare(y.a.name));
  }
  PAGES.quiz.render = () => {
    const done = qz.step >= QZ.length;
    let body;
    if (!done) {
      const [question, opts] = QZ[qz.step];
      body = '<div class="fs-qprog"><span>Question ' + (qz.step + 1) + ' of ' + QZ.length + '</span><div class="fs-qbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + QZ.length + '" aria-valuenow="' + qz.step + '"><i style="width:' + Math.round(qz.step / QZ.length * 100) + '%"></i></div></div>'
        + '<h2 class="fs-qq" tabindex="-1" id="fs-qq">' + esc(question) + '</h2><div class="fs-qopts">' + opts.map(([label], i) => '<button type="button" class="fs-qopt" data-qa="' + i + '">' + esc(label) + '</button>').join('') + '</div>'
        + (qz.step > 0 ? '<button type="button" class="fs-btn fs-btn-ghost fs-btn-s" data-qback>← Previous question</button>' : '');
    } else {
      const ranked = quizScores(), best = ranked[0] ? ranked[0].s : 0;
      // every association close to the best score is a match: at least 3, up to 9
      let matches = ranked.filter(r => r.s > 0 && r.s >= best * 0.72);
      if (matches.length < 3) matches = ranked.slice(0, 3);
      matches = matches.slice(0, 9);
      const more = ranked.slice(matches.length, matches.length + 4).filter(r => r.s > 0);
      const F2 = readFollows().assos;
      const cats = {}; matches.forEach(r => { cats[r.a.cat] = (cats[r.a.cat] || 0) + r.s; });
      const topCat = Object.keys(cats).sort((x, y) => cats[y] - cats[x])[0];
      body = '<p class="fs-muted">Your matches</p><h2 class="fs-qres" tabindex="-1">' + matches.length + ' associations for you</h2>'
        + '<p>Ranked by how well each one fits your answers. Mostly <b>' + esc(topCat) + '</b>.</p>'
        + '<div class="fs-agrid fs-agrid-q">' + matches.map((r, i) => { const a = r.a, pc = best > 0 ? Math.max(1, Math.round(r.s / best * 100)) : 0;
          return '<article class="fs-acard"><div class="fs-acard-h"><h3>' + esc(a.name) + '</h3><span class="fs-chip' + (i ? ' fs-chip-n' : '') + '">' + (i ? pc + '% match' : 'Best match') + '</span></div>'
            + '<div class="fs-qmatch" aria-hidden="true"><i style="width:' + pc + '%"></i></div>'
            + (r.why.length ? '<p class="fs-qwhy">For ' + r.why.map(esc).join(', ') + '</p>' : '') + '<p>' + esc(a.desc) + '</p>' + assoContacts(a)
            + '<div class="fs-acard-f"><span class="fs-chip fs-chip-n">' + esc(a.cat) + '</span>' + followBtn(a.name, !!F2[a.name]) + '</div></article>'; }).join('') + '</div>'
        + (more.length ? '<p class="fs-muted">Also worth a look: ' + more.map(r => '<b>' + esc(r.a.name) + '</b>').join(', ') + '</p>' : '')
        + '<div class="fs-form-f"><button type="button" class="fs-btn" data-qsee="' + esc(topCat) + '">See all ' + esc(topCat) + ' associations</button><button type="button" class="fs-btn fs-btn-ghost" data-qrestart>Retake the quiz</button></div>';
    }
    main().innerHTML = head('Find your association', QZ.length + ' questions to match you with the Pôle’s associations.') + '<section class="fs-card fs-quiz">' + body + '</section>';
  };


  // ---------- Update: opens the extension's updater page ----------
  const myVersion = () => { try { return chrome.runtime.getManifest().version; } catch (e) { return '?'; } };
  const updBody = () => '<div class="fs-row"><span class="fs-muted">' + T('You have version') + ' <b>' + esc(myVersion()) + '</b>. ' + T('To update, put the new version in the extension’s folder (a script does it for you on Windows and Mac): the extension notices it and restarts by itself. The updater shows how.') + '</span>'
    + '<button type="button" class="fs-btn" data-openupd>' + T('Update the extension') + '</button></div>'
    + (ghReady() ? '<div class="fs-row"><span class="fs-muted">' + T('Once a week, look on GitHub for a new version and tell me (it only downloads a small file listing the latest version; nothing about you is sent). Check now looks right away.') + '</span><button type="button" role="switch" class="fs-switch" id="fs-ghsw" aria-checked="' + (settings.ghcheck !== false) + '" aria-label="' + esc(T('Look for new versions')) + '"><i></i></button></div>'
      + '<div class="fs-row"><span class="fs-muted" id="fs-ghres" aria-live="polite"></span><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-ghnow>' + T('Check now') + '</button></div>' : '');

  // ---------- New versions on GitHub ----------
  // The build writes the repository's name here (github.conf). The extension downloads latest.json from
  // it once a week (a few hundred bytes, no cookies, nothing sent) and, when there's a newer version, Mallow says so with a
  // download link. Installing still goes through the signed updaters (or Homebrew, or Firefox's own updates).
  const GH_REPO = 'WooDPlank06/mallow-for-dvhe';
  const ghReady = () => HAS_EXT && /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(GH_REPO) && !/^YOUR-/.test(GH_REPO);
  const IS_FF = (() => { try { return !!(chrome.runtime.getManifest().browser_specific_settings || {}).gecko; } catch (e) { return false; } })();
  const vNum = v => String(v || '').split('.').map(n => parseInt(n, 10) || 0);
  const isNewer = (a, b) => { const x = vNum(a), y = vNum(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  // links are only kept when they point into this repository on GitHub, under its current name or its old name
  // (better-portal-dvhe, which GitHub redirects); GitHub names aren't case-sensitive
  const GH_LINKS = [GH_REPO, GH_REPO.split('/')[0] + '/better-portal-dvhe'].map(r => ('https://github.com/' + r + '/').toLowerCase());
  const ghUrl = u => typeof u === 'string' && u.length < 400 && GH_LINKS.some(p => u.toLowerCase().startsWith(p)) ? u : '';
  async function ghLatest(force) {
    const st = (await store.get('fs.gh')) || {}, day = 'w' + (+mondayOf(new Date(new Date().setHours(0, 0, 0, 0))));   // one check a week
    if (!force && st.day === day) return st;
    let L = null;
    try {
      const r = await fetch('https://raw.githubusercontent.com/' + GH_REPO + '/main/latest.json?t=' + Date.now(), { cache: 'no-store', credentials: 'omit' });
      if (r.ok) { const j = await r.json(); if (j && /^\d+\.\d+\.\d+$/.test(j.version)) L = { version: j.version, notes: String(j.notes || '').slice(0, 500), notes_fr: String(j.notes_fr || '').slice(0, 500), zip: ghUrl(j.zip), xpi: ghUrl(j.xpi), page: ghUrl(j.page) }; }
    } catch (e) {}
    const out = { day, latest: L || st.latest || null, told: st.told || '', ok: !!L };
    await store.set('fs.gh', out); return out;
  }
  function ghMessage(L) {
    const notes = (FR && L.notes_fr) || L.notes;
    return '<b>' + ic('download', 18) + ' ' + esc(T('Version {v} is out').replace('{v}', L.version)) + '</b>' + (notes ? '<p>' + esc(notes) + '</p>' : '')
      + '<p class="fs-ghacts">' + (IS_FF && L.xpi ? '<a class="fs-btn fs-btn-s" href="' + esc(L.xpi) + '">' + T('Install in Firefox') + '</a>' : L.zip ? '<a class="fs-btn fs-btn-s" href="' + esc(L.zip) + '" download>' + T('Download') + '</a>' : '')
      + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-openupd>' + T('How to install') + '</button>' + (L.page ? '<a class="fs-link" href="' + esc(L.page) + '" target="_blank" rel="noopener">' + T('What’s new') + '</a>' : '') + '</p>'
      + '<p class="fs-muted">' + (IS_FF ? T('With the signed Firefox version, Firefox installs updates by itself.') : T('Then open the updater (on Mac, the launcher in your Downloads; on Windows, the desktop shortcut). With Homebrew: better-portal-dvhe update (automatic if you turned that on).')) + '</p>';
  }
  async function ghCheck() {
    if (!ghReady() || settings.ghcheck === false) return;
    const st = await ghLatest(false), L = st.latest;
    if (!L || !isNewer(L.version, myVersion()) || st.told === L.version) return;
    st.told = L.version; await store.set('fs.gh', st);
    const html = ghMessage(L);
    if (!(window.FS_MALLOW && window.FS_MALLOW.active() && window.FS_MALLOW.say(html, 0))) toast(html, 0);
  }
  F.ghCheck = ghCheck; F.ghLatest = ghLatest;


  // Quick-access picker: every page of the menus, grouped like the menus, plus "Other website…"
  let QOPTS = [];
  function qPickerHTML() {
    const sm = sortedMenu(), have = new Set(QUICK.concat(readQuick()).map(q => normURL(q.href)));
    const groups = [{ label: 'Main', items: [{ label: 'Home', href: R.home }, { label: 'Calendar', href: R.calendar }].concat(sm.account, [{ label: 'Settings', href: R.settings }]) }].concat(sm.groups);
    QOPTS = [];
    const og = groups.map(g => {
      let sub = '';
      const opts = g.items.map(it => {
        if (it.header) { sub = it.header; return ''; }
        if (!it.href || /logout/i.test(it.href)) return '';
        const n = normURL(it.href); if (!n || have.has(n)) return '';
        have.add(n);
        QOPTS.push({ label: it.label, href: it.href, group: g.label });
        return '<option value="' + (QOPTS.length - 1) + '">' + esc(T(it.label)) + (sub ? ' · ' + esc(T(sub)) : '') + '</option>';
      }).join('');
      return opts ? '<optgroup label="' + esc(T(g.label)) + '">' + opts + '</optgroup>' : '';
    }).join('');
    return '<form class="fs-qform fs-qform-s" data-qform><h3>' + T('Add a page') + '</h3>'
      + '<div class="fs-qrow fs-qrow-pick"><label>' + T('Page') + '<select name="pick" data-qpick><option value="">' + T('Choose a page…') + '</option>' + og
      + '<optgroup label="' + esc(T('Elsewhere')) + '"><option value="url">' + T('Other website…') + '</option></optgroup></select></label><button type="submit" class="fs-btn">' + T('Add') + '</button></div>'
      + '<div class="fs-qrow" data-qother hidden><label>' + T('Name') + '<input name="label" maxlength="40" autocomplete="off" placeholder="' + T('e.g. Job Teaser') + '"></label><label>' + T('Address') + '<input name="href" placeholder="https://…" autocomplete="off"></label></div>'
      + '<p class="fs-qerr" data-qerr hidden></p></form>';
  }


  // ---------- Settings layout: collapsible sections, customizations together ----------
  const SET_GROUPS = [['General', ['lang', 'everywhere', 'daily', 'ai', 'update', 'feedback', 'data']], ['Customization', ['look', 'theme', 'dark', 'floors', 'wall', 'mallow', 'quick']], ['Games', ['lantern']]];
  const SET_OPEN = 'fellowship.setopen';
  const openSets = () => { try { return JSON.parse(FS_LS.getItem(SET_OPEN)) || {}; } catch (e) { return {}; } };
  const scard = (key, title, body) => '<section class="fs-card" data-set="' + key + '"><div class="fs-card-h"><h2>' + title + '</h2></div>' + body + '</section>';
  function setSummary(k) {
    const t = THEMES.find(x => x.id === settings.theme) || THEMES[0];
    const PI = packItem(settings.wall);
    const W = PI ? { id: PI.id, name: packName(PI) } : (window.FS_WALLPAPERS || []).find(w => w.id === (settings.wall || 'none'));
    const coat = window.FS_MALLOW_ART ? window.FS_MALLOW_ART.byId(settings.mallowCoat || 'havana') : null;
    return {
      banner: (() => { const b = BANNERS.find(x => x[0] === (settings.banner || '')); return (b ? T(b[1]) : (settings.banner || '').toUpperCase()) + ' · ' + T(BSTYLES[settings.bannerStyle || 'solid']); })(),
      theme: t.name + ((settings.banner || (settings.bannerStyle || 'solid') !== 'solid') ? ' · ' + T('Banner') + ' ' + (() => { const b = BANNERS.find(x => x[0] === (settings.banner || '')); return (b ? T(b[1]) : (settings.banner || '').toUpperCase()) + ', ' + T(BSTYLES[settings.bannerStyle || 'solid']).toLowerCase(); })() : ''), dark: settings.dark ? T('On') : T('Off'), wall: W ? T(W.name) + (W.id !== 'none' ? ' · ' + T(GLASS[settings.glass || 'medium']) : '') : '',
      mallow: settings.mallow === false ? T('Off') : (coat ? coat.name : T('On')) + ' · ' + T(MSIZES[settings.mallowSize || 'm']), quick: readQuick().length + ' ' + T(readQuick().length === 1 ? 'link' : 'links'),
      look: T(settings.look === 'minimal' ? 'Minimal' : 'Standard'), lantern: lanternOn() ? gamesOn().map(gameName).join(', ') : T('No games yet'),
      lang: FR ? 'Français' : 'English', everywhere: settings.everywhere !== false ? T('On') : T('Off'), daily: settings.daily !== false ? T(DAILY_LABEL[dailyN()]) : T('Off'), feedback: T('Microsoft Forms'), floors: settings.byBuilding === true ? T('By building') : T('Off'), ai: aiCfg().on ? T('On') : T('Off'), update: T('Version') + ' ' + myVersion(), data: ''
    }[k] || '';
  }
  function organizeSettings() {
    const m = main(), by = {}, open = openSets(), hash = (location.hash || '').slice(1);
    m.querySelectorAll(':scope > section.fs-card[data-set]').forEach(c => { by[c.dataset.set] = c; });
    SET_GROUPS.forEach(([g, keys]) => {
      const h = document.createElement('h2'); h.className = 'fs-setgroup'; h.textContent = T(g); m.appendChild(h);
      keys.forEach(k => {
        const c = by[k]; if (!c) return;
        const d = document.createElement('details'); d.className = 'fs-card fs-set'; d.id = k; d.dataset.set = k;
        if (open[k] || hash === k) d.open = true;
        const hd = c.querySelector(':scope > .fs-card-h'); const title = hd ? hd.querySelector('h2').innerHTML : k; if (hd) hd.remove();
        d.innerHTML = '<summary><span class="fs-set-t"><b>' + title + '</b><small data-setsum>' + esc(setSummary(k)) + '</small></span>' + ic('down', 20) + '</summary><div class="fs-set-b"></div>';
        const bd = d.querySelector('.fs-set-b'); while (c.firstChild) bd.appendChild(c.firstChild);
        c.remove(); m.appendChild(d);
        d.addEventListener('toggle', () => { const o = openSets(); if (d.open) o[k] = 1; else delete o[k]; try { FS_LS.setItem(SET_OPEN, JSON.stringify(o)); } catch (e) {} });
      });
    });
    if (hash && by[hash]) setTimeout(() => { const el = document.getElementById(hash); if (el) el.scrollIntoView({ block: 'start' }); }, 50);
  }
  const refreshSetSum = () => document.querySelectorAll('details.fs-set').forEach(d => { const s = d.querySelector('[data-setsum]'); if (s) s.textContent = setSummary(d.dataset.set); });


  // ---------- Banner (top bar) colour and style ----------
  const BANNERS = [['', 'Theme colour'], ['#1f3a5f', 'Navy'], ['#2a5bd7', 'Royal blue'], ['#0e7490', 'Petrol'], ['#0f766e', 'Teal'], ['#1e5631', 'Forest green'], ['#059669', 'Emerald'],
    ['#5b2a86', 'Plum'], ['#7c3aed', 'Violet'], ['#be185d', 'Raspberry'], ['#e8604c', 'Coral'], ['#ea580c', 'Orange'], ['#b7791f', 'Gold'], ['#334155', 'Slate'], ['#1f2328', 'Charcoal'],
    ['#000000', 'Black'], ['#e9dcc6', 'Sand'], ['#bfe3f7', 'Sky'], ['#f6d3dc', 'Blush'], ['#ffffff', 'White']];
  const BSTYLES = { solid: 'Solid', gradient: 'Gradient', glass: 'Glass' };
  const hexRgb = h => { const m = /^#?([\da-f]{6})$/i.exec(h || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const luma = h => { const c = hexRgb(h); if (!c) return 0; const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  function shiftHue(h) {
    const c = hexRgb(h); if (!c) return h;
    let [r, g, b] = c.map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let hh = 0, ss = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; ss = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6; }
    hh = (hh + 40 / 360) % 1; const l2 = Math.max(0, Math.min(1, l < .5 ? l + .08 : l - .1)), s2 = Math.min(1, ss + .05);
    const q = l2 < .5 ? l2 * (1 + s2) : l2 + s2 - l2 * s2, p = 2 * l2 - q, hu = t2 => { t2 = (t2 + 1) % 1; return t2 < 1 / 6 ? p + (q - p) * 6 * t2 : t2 < .5 ? q : t2 < 2 / 3 ? p + (q - p) * (2 / 3 - t2) * 6 : p; };
    return '#' + [hu(hh + 1 / 3), hu(hh), hu(hh - 1 / 3)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
  }
  function applyBanner(root, t) {
    const bc = settings.banner || t.brand, light = luma(bc) > .45;
    root.style.setProperty('--banner', bc); root.style.setProperty('--banner2', shiftHue(bc));
    root.style.setProperty('--on-banner', light ? '#1a1f24' : '#ffffff');
    root.style.setProperty('--banner-hover', light ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.16)');
    root.dataset.banner = settings.bannerStyle || 'solid';
  }
  function bannerBody() {
    const cur = settings.banner || '', custom = cur && !BANNERS.some(b => b[0] === cur);
    return '<p class="fs-muted fs-mb">' + T('The bar at the top of every page. Light colours switch its text to dark so it stays readable.') + '</p>'
      + '<div class="fs-banners" role="radiogroup" aria-label="' + T('Banner colour') + '">' + BANNERS.map(([c, n]) => '<button type="button" role="radio" class="fs-bannerb" data-banner="' + c + '" aria-checked="' + (c === cur) + '" title="' + esc(T(n)) + '">'
        + '<span class="fs-bsw" style="background:' + (c || (THEMES.find(x => x.id === settings.theme) || THEMES[0]).brand) + '"></span><span>' + esc(T(n)) + '</span></button>').join('')
      + '<label class="fs-bannerb fs-bcustom" aria-checked="' + !!custom + '"><input type="color" data-bannerpick value="' + (custom ? cur : '#3a5f8f') + '"><span>' + T('Custom…') + '</span></label></div>'
      + '<h3 class="fs-coath">' + T('Style') + '</h3><div class="fs-seg" role="group" aria-label="' + T('Style') + '">' + Object.keys(BSTYLES).map(k => '<button type="button" data-bstyle="' + k + '" aria-pressed="' + ((settings.bannerStyle || 'solid') === k) + '">' + T(BSTYLES[k]) + '</button>').join('') + '</div>'
      + '<p class="fs-muted">' + T('Glass shows the wallpaper or the page through the bar.') + '</p>';
  }

  const floorPreview = () => Object.keys(BUILDINGS).map(b => '<div class="fs-bprow"><b>' + esc(T('Building') + ' ' + b) + '</b><span class="fs-bpsw">' + [0, 1, 2, 3, 4, 5].map(f => { const c = buildingShade(b, f); return '<span style="background:' + c.bg + ';color:' + c.fg + '" title="' + esc(T(f === 0 ? 'Ground floor' : 'Floor ' + f)) + '">' + (f === 0 ? esc(T('GF')) : f) + '</span>'; }).join('') + '</span></div>').join('');
  const buildingLegend = () => Object.keys(BUILDINGS).map(b => '<span class="fs-legi"><span class="fs-legsw fs-legb" style="background:linear-gradient(90deg,' + buildingShade(b, 0).bg + ',' + buildingShade(b, 5).bg + ');border-color:' + buildingShade(b, 4).bg + '"></span>' + esc(T('Building') + ' ' + b) + '</span>').join('');
  // ---------- Send feedback (Microsoft Forms, see feedback.js) ----------
  const FORMS_HOST = /^https:\/\/forms\.(office\.com|microsoft\.com|cloud\.microsoft)\//;
  function feedbackInfo() {
    const ua = navigator.userAgent, m = /(Edg|OPR|Firefox|Chrome|Version)\/(\d+)/.exec(ua.replace(/ Chrome\/[\d.]+(?=.* (Edg|OPR)\/)/, ''));
    const name = !m ? 'Other' : m[1] === 'Edg' ? 'Edge' : m[1] === 'OPR' ? 'Opera' : m[1] === 'Version' ? 'Safari' : (m[1] === 'Chrome' && navigator.brave ? 'Brave' : m[1]);
    const os = /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'other OS';
    const clean = s => String(s).replace(/[^A-Za-z0-9 .,/()=?&_-]/g, '').slice(0, 120);   // no names or personal data, just where you were
    return { version: (HAS_EXT && chrome.runtime.getManifest) ? chrome.runtime.getManifest().version : '?', browser: clean(name + ' ' + (m ? m[2] : '') + ' - ' + os), page: clean(location.pathname + location.search.replace(/([?&](fsclassic|fellowship)=?[^&]*)/g, '')) || '/' };
  }
  function feedbackURL() {
    const cfg = window.FS_FEEDBACK || {}, i = feedbackInfo();
    if (cfg.prefill && FORMS_HOST.test(cfg.prefill) && /VERSION_HERE|BROWSER_HERE|PAGE_HERE/.test(cfg.prefill))
      return cfg.prefill.replace('VERSION_HERE', encodeURIComponent(i.version)).replace('BROWSER_HERE', encodeURIComponent(i.browser)).replace('PAGE_HERE', encodeURIComponent(i.page));
    return cfg.form && FORMS_HOST.test(cfg.form) ? cfg.form : '';
  }
  F.feedbackURL = feedbackURL;
  function sendFeedback(extra) {
    const url = feedbackURL(); if (!url) return;
    const i = feedbackInfo(), txt = 'Mallow for DVHE ' + i.version + ' · ' + i.browser + ' · ' + i.page + (extra ? ' · ' + extra : '');
    try { navigator.clipboard.writeText(txt).catch(() => {}); } catch (e) {}
    window.open(url, '_blank', 'noopener');
    toast('<b>' + ic('check', 18) + ' ' + esc(T('Feedback form opened')) + '</b><p>' + esc(T('Your version, browser and page are filled in (and copied, in case you need to paste them). Nothing is sent until you submit the form.')) + '</p>', 9000);
  }
  F.sendFeedback = sendFeedback;
  const feedbackBtn = cls => feedbackURL() ? '<button type="button" class="' + (cls || 'fs-btn fs-btn-s') + '" data-feedback>' + ic('send', 16) + ' ' + esc(T('Send feedback')) + '</button>' : '';
  const MSIZES = { s: 'Small', m: 'Medium', l: 'Large', xl: 'Extra large' };
  // ---------- Wallpaper and glass ----------
  const GLASS = { light: 'Light glass', medium: 'Frosted glass', strong: 'Deep blur' };
  let wallImg = null;
  function applyWall() {
    const root = $('#fs'); if (!root) return;
    if (settings.look === 'minimal') { root.classList.remove('fs-wall'); root.style.removeProperty('--fs-wall'); wallCss(''); return; }   // the minimal style has no wallpaper
    const id = settings.wall || 'none', W = (window.FS_WALLPAPERS || []).find(w => w.id === id);
    const P = packItem(id);
    const bg = id === 'custom' ? (wallImg ? 'url("' + wallImg + '") center/cover no-repeat, #777' : '') : P ? packBg(P) : (W && W.bg) || '';
    root.classList.toggle('fs-wall', !!bg);
    root.dataset.glass = settings.glass || 'medium';
    // the wallpaper is a fixed layer behind the page (#fs::before), not a fixed background: Firefox and Zen draw
    // fixed backgrounds under blurred glass in tiles (visible squares)
    root.style.removeProperty('background'); root.style.removeProperty('background-attachment');
    if (!bg) { root.style.removeProperty('--fs-wall'); wallCss(''); return; }
    const val = (settings.dark ? 'linear-gradient(rgba(8,10,12,.42), rgba(8,10,12,.42)), ' : '') + bg;
    // Chrome drops a CSS variable over 2 MB (a big Funky GIF), so a big wallpaper goes in its own style rule instead
    if (val.length < 1.5e6) { root.style.setProperty('--fs-wall', val); wallCss(''); }
    else { root.style.setProperty('--fs-wall', 'none'); wallCss('#fs.fs-wall::before{background:' + val + '}'); }
  }
  function wallCss(text) {
    let el = document.getElementById('fs-wallcss');
    if (!text) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('style'); el.id = 'fs-wallcss'; }
    if (el.textContent !== text) el.textContent = text;
    (document.head || document.documentElement).appendChild(el);   // after the main styles, so it wins
  }
  function loadWallImg() {
    if (!(typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local)) return;
    chrome.storage.local.get('fs.wallImg', v => { wallImg = (v && v['fs.wallImg']) || null; applyWall(); });
    loadPack();
  }
  // Funky wallpaper pack: pictures that come in a separate file (Better-Portal-DVHE-Funky-pack.bpwall), so the
  // extension stays light. Added and deleted from Settings, kept in the extension's own storage.
  const PACK_KEY = 'fs.wallpack.funky', PACK_IMG = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+\/]+={0,2}$/, PACK_STILL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+={0,2}$/;
  // a moving wallpaper (GIF) holds still on its first frame when the system asks for less motion
  const lessMotion = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  const packImg = i => (lessMotion && lessMotion.matches && i.still) || i.img;
  const packBg = i => 'url("' + packImg(i) + '") center/' + i.fit + ' no-repeat, ' + (i.color || '#777');
  let funky = null;
  const packItem = id => (funky && /^funky-/.test(id || '') && funky.items.find(i => i.id === id)) || null;
  const packName = i => (LANG === 'fr' && i.name_fr) || i.name;
  function validPack(p) {
    if (!p || typeof p !== 'object' || p.format !== 'bpdvhe-wallpack' || p.id !== 'funky' || !Array.isArray(p.items)) return null;
    const items = p.items.filter(i => i && /^funky-[a-z0-9-]{1,24}$/.test(i.id) && typeof i.name === 'string' && i.name.length <= 40
      && (i.name_fr == null || (typeof i.name_fr === 'string' && i.name_fr.length <= 40)) && typeof i.img === 'string' && i.img.length < 4e6 && PACK_IMG.test(i.img))
      .slice(0, 24).map(i => ({ id: i.id, name: i.name, name_fr: i.name_fr || '', img: i.img,
        still: typeof i.still === 'string' && i.still.length < 1e6 && PACK_STILL.test(i.still) ? i.still : '',
        fit: i.fit === 'contain' ? 'contain' : 'cover', color: typeof i.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(i.color) ? i.color : '' }));
    return items.length ? { format: 'bpdvhe-wallpack', id: 'funky', items } : null;
  }
  if (lessMotion) try { lessMotion.addEventListener('change', () => applyWall()); } catch (e) {}
  function loadPack() {
    chrome.storage.local.get(PACK_KEY, v => {
      funky = validPack(v && v[PACK_KEY]);
      if (!funky && /^funky-/.test(settings.wall || '')) { settings.wall = 'none'; saveSettings(); }
      applyWall();
    });
  }
  function reopenWall() { if (current !== 'settings') return; const o = openSets(); o.wall = 1; try { FS_LS.setItem(SET_OPEN, JSON.stringify(o)); } catch (e) {} PAGES.settings.render(); }
  function importPack(file) {
    const bad = () => toast('<b>' + T('That file isn’t the Funky wallpaper pack.') + '</b>', 6000);
    if (!file || file.size > 16e6) return bad();
    const r = new FileReader();
    r.onerror = bad;
    r.onload = () => {
      let p = null; try { p = validPack(JSON.parse(r.result)); } catch (e) {}
      if (!p) return bad();
      chrome.storage.local.set({ [PACK_KEY]: p }, () => {
        if (chrome.runtime && chrome.runtime.lastError) { toast('<b>' + T('The Funky pack couldn’t be saved.') + '</b> ' + esc(chrome.runtime.lastError.message || ''), 8000); return; }
        const had = !!funky; funky = p;
        if (/^funky-/.test(settings.wall || '') && !packItem(settings.wall)) { settings.wall = 'none'; saveSettings(); }
        applyWall(); reopenWall(); toast('<b>' + T(had ? 'Funky pack updated' : 'Funky pack added') + '</b>', 4000);
      });
    };
    r.readAsText(file);
  }
  function deletePack() {
    chrome.storage.local.remove(PACK_KEY, () => {
      funky = null;
      if (/^funky-/.test(settings.wall || '')) { settings.wall = 'none'; saveSettings(); }
      reopenWall(); toast('<b>' + T('Funky pack deleted') + '</b>', 4000);
    });
  }
  function funkyBody(cur) {
    const head = '<h3 class="fs-coath">' + T('Funky') + '</h3>';
    if (!funky) return head + '<div class="fs-packbar"><span class="fs-muted">' + T('Extra pictures that come as a separate file, so the extension stays light. Download Better-Portal-DVHE-Funky-pack.bpwall, then add it here.') + '</span>'
      + '<button type="button" class="fs-btn fs-btn-s" data-packadd>' + ic('plus', 16) + T('Add the Funky pack') + '</button></div><input type="file" accept=".bpwall,.json,application/json" data-packfile hidden>';
    return head + '<div class="fs-walls" role="radiogroup" aria-label="' + T('Funky') + '">' + funky.items.map(i => '<button type="button" role="radio" class="fs-wallb" data-wall="' + i.id + '" aria-checked="' + (i.id === cur) + '">'
      + '<span class="fs-wallp" style="background:' + esc(packBg(i)) + '"></span><span>' + esc(packName(i)) + '</span></button>').join('') + '</div>'
      + '<div class="fs-packbar"><span class="fs-muted">' + T('Added from a separate file and kept in this browser.') + '</span><span class="fs-packbtns"><button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-packadd>' + ic('refresh', 16) + '<span>' + T('Replace with a newer file') + '</span></button>'
      + '<button type="button" class="fs-btn fs-btn-s fs-btn-ghost" data-packdel>' + ic('trash', 16) + '<span>' + T('Delete the Funky pack') + '</span></button></span></div><input type="file" accept=".bpwall,.json,application/json" data-packfile hidden>';
  }
  function wallBody() {
    const W = window.FS_WALLPAPERS || [], cur = settings.wall || 'none';
    const groups = [...new Set(W.map(w => w.group))];
    return '<p class="fs-muted fs-mb">' + T('A picture behind the pages. Boxes turn to glass and blur it, so text stays easy to read.') + '</p>'
      + groups.map(g => '<h3 class="fs-coath">' + T(g) + '</h3><div class="fs-walls" role="radiogroup" aria-label="' + T(g) + '">' + W.filter(w => w.group === g).map(w => '<button type="button" role="radio" class="fs-wallb" data-wall="' + w.id + '" aria-checked="' + (w.id === cur) + '">'
        + '<span class="fs-wallp' + (w.id === 'none' ? ' fs-wallnone' : '') + '"' + (w.bg ? ' style="background:' + esc(w.bg) + '"' : w.id === 'custom' && wallImg ? ' style="background:url(&quot;' + wallImg + '&quot;) center/cover"' : '') + '>' + (w.id === 'custom' && !wallImg ? ic('plus', 22) : '') + '</span><span>' + esc(T(w.name)) + '</span></button>').join('') + '</div>').join('')
      + funkyBody(cur)
      + '<input type="file" accept="image/*" data-wallfile hidden>'
      + '<h3 class="fs-coath">' + T('Glass') + '</h3><div class="fs-seg" role="group" aria-label="' + T('Glass') + '">' + Object.keys(GLASS).map(k => '<button type="button" data-glass="' + k + '" aria-pressed="' + ((settings.glass || 'medium') === k) + '">' + T(GLASS[k]) + '</button>').join('') + '</div>';
  }
  function setWallImage(file) {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 2400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      wallImg = c.toDataURL('image/jpeg', .85);
      try { chrome.storage.local.set({ 'fs.wallImg': wallImg }); } catch (e) {}
      settings.wall = 'custom'; saveSettings(); if (current === 'settings') { const o = openSets(); o.wall = 1; try { FS_LS.setItem(SET_OPEN, JSON.stringify(o)); } catch (e) {} PAGES.settings.render(); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('<b>' + T('That file isn’t a picture.') + '</b>', 5000); };
    img.src = url;
  }

  // ---------- SETTINGS ----------
  PAGES.settings.render = () => {
    main().innerHTML = head('Settings', 'Saved in this browser only.')
      + scard('everywhere', 'Open the portal in the new design', '<div class="fs-row"><span class="fs-muted">When off, the classic portal stays as it is and the new design opens only from the extension button or the “Open new portal” button.</span><button type="button" role="switch" class="fs-switch" id="fs-every" aria-checked="' + (settings.everywhere !== false) + '" aria-label="New design on every page"><i></i></button></div>')
      + scard('look', 'Style', '<p class="fs-muted fs-mb">' + T('Changes the look of every page. Minimal is a clean line drawing: white sheet with a dot grid, thin outlines, no colours or shadows. It works with dark mode; wallpapers and themes are paused while it is on.') + '</p><div class="fs-looks" role="radiogroup" aria-label="' + T('Style') + '">'
        + [['standard', 'Standard', 'std'], ['minimal', 'Minimal', 'min']].map(([k, l, c]) => '<button type="button" role="radio" class="fs-lookb" data-look="' + k + '" aria-checked="' + ((settings.look || 'standard') === k) + '"><span class="fs-lookp ' + c + '"></span>' + T(l) + '</button>').join('') + '</div>')
      + scard('dark', 'Dark mode', '<div class="fs-row"><span class="fs-muted">Darker backgrounds, easier on the eyes in the evening.</span><button type="button" role="switch" class="fs-switch" id="fs-dark" aria-checked="' + settings.dark + '" aria-label="Dark mode"><i></i></button></div>')
      + scard('theme', 'Theme and banner', '<p class="fs-muted fs-mb">Each theme sets the menu bar, the buttons and tabs, and the page tint. Works with dark mode too.</p><div class="fs-themes" role="radiogroup" aria-label="Theme">' + THEMES.map(t => '<button type="button" role="radio" class="fs-theme" data-theme-id="' + t.id + '" aria-checked="' + (t.id === settings.theme) + '">'
        + '<span class="fs-tprev" aria-hidden="true" style="background:' + t.bg + '"><span class="fs-tbar" style="background:' + t.brand + '"><i></i><i></i><i></i></span><span class="fs-tbody"><span class="fs-tcard"></span><span class="fs-tbtn" style="background:' + t.accent + '"></span></span></span>'
        + '<span class="fs-tname">' + esc(t.name) + '</span><span class="fs-muted">' + esc(t.note) + '</span></button>').join('') + '</div>' + '<h3 class="fs-coath fs-bannerh">' + T('Banner') + '</h3>' + bannerBody())
      + scard('lang', 'Language', '<div class="fs-row"><span class="fs-muted">The extension uses the same language as the portal. Changing it here changes the portal’s language too.</span><div class="fs-seg" role="group" aria-label="Language"><button type="button" data-lang="en" aria-pressed="' + !FR + '">English</button><button type="button" data-lang="fr" aria-pressed="' + FR + '">Français</button></div></div>')
      + scard('mallow', 'Mallow', '<div class="fs-row"><span class="fs-muted">' + T('Mallow is the cat in the bottom-left corner. He tells you about new grades and new documents (never about Campus news or course announcements, which are on the home page), and gives you all the extension’s messages in his bubble. Turn him off to get them in the usual box instead.') + '</span><button type="button" role="switch" class="fs-switch" id="fs-mallowsw" aria-checked="' + (settings.mallow !== false) + '" aria-label="Mallow"><i></i></button></div>'
        + '<div class="fs-row"><span class="fs-muted">' + T('Class reminder: 15 minutes before each class or exam, while a portal page is open, Mallow tells you what it is and where.') + '</span><button type="button" role="switch" class="fs-switch" id="fs-remindsw" aria-checked="' + (settings.remind !== false) + '" aria-label="' + esc(T('Class reminder')) + '"><i></i></button></div>'
        + '<h3 class="fs-coath">' + T('Size') + '</h3><div class="fs-seg" role="group" aria-label="' + T('Mallow’s size') + '">' + Object.keys(MSIZES).map(k => '<button type="button" data-msize="' + k + '" aria-pressed="' + ((settings.mallowSize || 'm') === k) + '">' + T(MSIZES[k]) + '</button>').join('') + '</div>'
        + (window.FS_MALLOW_ART ? '<h3 class="fs-coath">' + T('Mallow’s coat') + '</h3><p class="fs-muted">' + T('Colours and markings inspired by real cat breeds.') + '</p><div class="fs-coats" role="radiogroup" aria-label="' + T('Mallow’s coat') + '">'
          + (() => {
            const coatB = (c, i) => '<button type="button" role="radio" class="fs-coat" data-coat="' + c.id + '" aria-checked="' + (c.id === (settings.mallowCoat || 'havana')) + '">' + window.FS_MALLOW_ART.svg(c.id, 'c' + i) + '<b>' + esc(c.name) + '</b><span class="fs-muted">' + esc(T(c.note)) + '</span></button>';
            const all = window.FS_MALLOW_ART.COATS.map((c, i) => [c, i]);
            return all.filter(([c]) => !c.special).map(([c, i]) => coatB(c, i)).join('') + '</div>'
              + '<h3 class="fs-coath">' + T('Special Cats') + '</h3><p class="fs-muted">' + T('Real cats, drawn the way Mallow is.') + '</p><div class="fs-coats" role="radiogroup" aria-label="' + T('Special Cats') + '">'
              + all.filter(([c]) => c.special).map(([c, i]) => coatB(c, i)).join('') + '</div>';
          })() : '')
        + '<div class="fs-row"><span class="fs-muted">' + T('Let Mallow introduce himself again.') + '</span><button type="button" class="fs-btn fs-btn-ghost fs-btn-s" data-mallowintro>' + T('Introduce yourself, Mallow') + '</button></div>')
      + scard('update', 'Update the extension', updBody())
      + scard('quick', 'Your quick-access links', '<p class="fs-muted fs-mb">They appear in the quick-access bar on the left, under the school’s links.</p>' + (readQuick().length ? '<ul class="fs-qlist">' + readQuick().map((q, i, all) => '<li><span><b>' + esc(q.label) + '</b><small>' + esc(q.group ? T(q.group) : q.href) + '</small></span><span class="fs-qlist-b"><button type="button" class="fs-iconbtn" data-qmove="-1" data-qi="' + i + '" aria-label="Move up"' + (i ? '' : ' disabled') + '>↑</button><button type="button" class="fs-iconbtn" data-qmove="1" data-qi="' + i + '" aria-label="Move down"' + (i < all.length - 1 ? '' : ' disabled') + '>↓</button><button type="button" class="fs-iconbtn" data-qdel="' + i + '" aria-label="Remove ' + esc(q.label) + '">' + ic('close', 14) + '</button></span></li>').join('') + '</ul>' : '<p class="fs-muted">No links yet.</p>')
        + qPickerHTML())
      + scard('floors', 'Class colours by building', '<p class="fs-muted fs-mb">' + T('Classes on campus take the colour of their building, A, B or C, in a darker shade the higher the floor. The room tells both: PARC-A305 is building A, floor 3. Other rooms are grey, online classes stay orange, your own events green and exams red. Off, every class on campus is the same blue.') + '</p>'
        + '<div class="fs-row"><span><b>' + T('Colours by building') + '</b></span><button type="button" role="switch" class="fs-switch" id="fs-bycolor" aria-checked="' + (settings.byBuilding === true) + '" aria-label="' + T('Colours by building') + '"><i></i></button></div>'
        + '<div class="fs-floorprev" aria-hidden="true">' + floorPreview() + '</div>')
      + scard('daily', 'Daily update', '<div class="fs-row"><span class="fs-muted">' + T('The first time you open the portal each day, and again at your first visit after each of the times below, the extension reads Viva Engage and De Vinci Learning for new posts (each opens in a background tab for a few seconds) and summarizes them. Turn it off to update only when you press Refresh.') + '</span><button type="button" role="switch" class="fs-switch" id="fs-dailysw" aria-checked="' + (settings.daily !== false) + '" aria-label="' + T('Daily update') + '"><i></i></button></div>'
        + '<h3 class="fs-coath">' + T('Updates per day') + '</h3><div class="fs-seg fs-dailyn" role="group" aria-label="' + esc(T('Updates per day')) + '">' + [1, 2, 3, 4].map(n => '<button type="button" data-dailyn="' + n + '" aria-pressed="' + (dailyN() === n) + '">' + n + '×</button>').join('') + '</div><p class="fs-muted fs-dailywhen">' + esc(dailyWhen()) + '</p>')
      + scard('ai', 'AI summaries (Campus news)', '<p class="fs-muted">A small AI model runs inside this browser, on your own computer, to summarize long Viva Engage posts. Nothing is sent to an online AI. It is downloaded once from Hugging Face, then works offline.</p><div class="fs-row"><span>Summarize posts with the AI</span><button type="button" role="switch" class="fs-switch" id="fs-aisw" aria-checked="' + aiCfg().on + '" aria-label="AI summaries"><i></i></button></div>'
        + '<div class="fs-themes fs-aimodels" role="radiogroup" aria-label="AI model">' + AI_MODELS.map(m => '<button type="button" role="radio" class="fs-theme" data-aimodel="' + m.id + '" aria-checked="' + (m.id === aiCfg().model) + '"><span class="fs-tname">' + esc(m.name) + '</span><span class="fs-muted">' + esc(m.note) + '</span></button>').join('') + '</div>'
        + '<p class="fs-muted">Needs WebGPU: recent Chrome, Edge, Brave, Opera, Firefox on Windows, or Safari. To avoid made-up details, every AI sentence is checked against the post and removed if it contains a name, number, date or link that isn’t in it; each post keeps its original text and a link to Viva Engage.</p>'
        + '<p><button type="button" class="fs-btn fs-btn-ghost" data-sumclear>Redo all summaries</button> <button type="button" class="fs-btn fs-btn-ghost" data-aidel>Delete the downloaded model</button></p>'
        + '<div class="fs-gpu"><p class="fs-muted">If the AI says it can’t use your graphics card, this check shows where WebGPU fails. It opens a small extension tab for a moment.</p><button type="button" class="fs-btn fs-btn-ghost" data-gpucheck>Check the graphics card</button><div id="fs-gpures" role="status"></div></div>')
      + scard('wall', 'Wallpaper', wallBody())
      + scard('lantern', T('Games'), lanternBody())
      + (feedbackURL() ? scard('feedback', 'Feedback', '<p class="fs-muted fs-mb">' + T('Found a bug or have an idea? The form opens with your version, browser and the page you were on already filled in. Nothing is sent until you submit it.') + '</p>' + feedbackBtn('fs-btn')) : '')
      + scard('data', 'Data', '<p>Everything here is read live from my.devinci.fr with your own session, and kept only while the page is open. Nothing leaves your browser. Add <b>fsclassic</b> to any portal address, or use “Classic version of this page” at the bottom, to see the original page.</p><p><button class="fs-btn fs-btn-ghost" type="button" id="fs-clear">Reload all data now</button></p>');
    organizeSettings();
    lanternProg();
  };

  // ---------- CAMPUS NEWS (extension page: Viva Engage threads, one post per thread) ----------
  const HAS_EXT = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
  const store = {
    get: k => new Promise(r => { if (!HAS_EXT) return r(null); chrome.storage.local.get(k, v => r(v ? v[k] : null)); }),
    set: (k, v) => new Promise(r => { if (!HAS_EXT) return r(); chrome.storage.local.set({ [k]: v }, () => r()); }),
    remove: k => new Promise(r => { if (!HAS_EXT) return r(); chrome.storage.local.remove(k, () => r()); })
  };
  const AI_MODELS = [
    { id: 'Qwen2.5-3B-Instruct-q4f16_1-MLC', name: 'Qwen 2.5 · 3B', note: 'Best accuracy. About 2 GB to download once, needs about 2.5 GB of graphics memory.' },
    { id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC', name: 'Qwen 2.5 · 1.5B', note: 'Faster and lighter (about 1 GB), a little less precise.' }
  ];
  const aiCfg = () => Object.assign({ on: false, model: AI_MODELS[0].id }, settings.ai || {});
  const nw = { data: null, sums: {}, dupv: {}, q: '', com: 'All', open: {}, ai: { state: 'off', pct: 0, text: '' }, busy: false, refreshing: false, err: '' };

  // --- text helpers
  const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const cleanTitle = s => String(s || '').replace(/\((english|french|fr|en)[^)]*(below|ci-dessous|dessous)[^)]*\)/ig, '').replace(/\[(english|fr|en)[^\]]*\]/ig, '').replace(/^[\s\-–—:|•*#]+|[\s\-–—:|•*]+$/g, '').replace(/\s{2,}/g, ' ').trim();
  function postTitle(t) {
    if (t.title && cleanTitle(t.title)) return cleanTitle(t.title);
    const lines = String(t.text || '').split(/\n+/).map(cleanTitle).filter(l => l && !/^(bonjour|hello|hi|hey|salut|coucou|dear)\b[^.!?]{0,40}[,!.]?$/i.test(l));
    let l = lines[0] || 'Post from ' + (t.by || 'the community');
    if (l.length > 90) { const cut = l.slice(0, 90); l = cut.slice(0, Math.max(cut.lastIndexOf(' '), 50)) + '…'; }
    return l;
  }
  const sentences = s => String(s || '').replace(/\s+/g, ' ').split(/(?<=[.!?…])\s+(?=[\p{Lu}\d"“«(])/u).map(x => x.trim()).filter(Boolean);

  // Extractive summary: the post's own first meaningful sentences, nothing rewritten
  function extractive(text) {
    const ss = sentences(String(text || '').split(/\n+/).filter(l => !/^\s*(bonjour|hello|hi|hey|salut|coucou|dear)\b[^.!?]{0,40}[,!]?\s*$/i.test(l)).join('. ').replace(/\.\s*\./g, '.'));
    let out = '';
    for (const s of ss) { if (s.length < 12 && !out) continue; if ((out + ' ' + s).length > 320 && out) break; out = (out ? out + ' ' : '') + s; }
    return out.length > 340 ? out.slice(0, 330).replace(/\s+\S*$/, '') + '…' : out;
  }

  // Checks every fact-like token of the AI summary against the post. Sentences with anything
  // that isn't in the post (a number, a date, a time, a link, a name) are removed.
  const STOP = new Set(('the a an and or of to in on for with at by from is are be will this that these it its as your you our we they their there here not no yes also all more any can may must should has have had was were been do does did into out up about after before over under than then so if but '
    + 'le la les un une des du de d l et ou en au aux pour par sur dans avec sans est sont sera seront ce cet cette ces il elle ils elles nous vous on se sa son ses leur leurs qui que quoi dont ne pas plus tout tous toute toutes aussi a y ete etre avoir fait faire comme mais donc car si').split(' '));
  function verify(summary, source) {
    const src = fold(String(source || '').replace(/€/g, ' euros ').replace(/\$/g, ' dollars ')), srcDigits = src.replace(/[^0-9]/g, ' '), srcWords = new Set(src.match(/[a-z0-9]+/g) || []);
    const keep = [], dropped = [];
    sentences(summary).forEach(s => {
      const bad = [];
      (s.match(/https?:\/\/\S+|www\.\S+|\S+@\S+\.\w+/g) || []).forEach(u => { if (!src.includes(fold(u).replace(/[).,;]+$/, ''))) bad.push(u); });
      (s.match(/\d+/g) || []).forEach(n => { if (!new RegExp('(^|[^0-9])' + n.replace(/^0+(?=\d)/, '0*') + '([^0-9]|$)').test(srcDigits)) bad.push(n); });
      (fold(s).match(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|monday|tuesday|wednesday|thursday|friday|saturday|sunday|janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre|january|february|march|april|june|july|august|september|october|november|december|demain|tomorrow|aujourd'hui|today|tonight|ce soir)\b/g) || []).forEach(w => { if (!src.includes(w)) bad.push(w); });
      const words = s.replace(/https?:\/\/\S+/g, '').match(/[\p{L}][\p{L}'’\-]*/gu) || [];
      words.forEach((w, i) => {
        const isName = /^\p{Lu}/u.test(w) && (i > 0 || /^\p{Lu}{2,}/u.test(w));
        if (isName) { const f = fold(w).replace(/['’].*$/, ''); if (f.length > 1 && !STOP.has(f) && !src.includes(f)) bad.push(w); }
      });
      const content = words.map(w => fold(w).replace(/['’].*$/, '')).filter(w => w.length > 3 && !STOP.has(w));
      const known = content.filter(w => srcWords.has(w) || [...srcWords].some(x => x.length > 4 && w.length > 4 && x.slice(0, 5) === w.slice(0, 5)));
      const overlap = content.length ? known.length / content.length : 1;
      if (!bad.length && overlap >= 0.5) keep.push(s); else dropped.push({ s, bad, overlap: Math.round(overlap * 100) });
    });
    return { text: keep.join(' '), kept: keep.length, dropped };
  }
  F.newsVerify = verify; F.newsExtract = extractive; F.newsTitle = postTitle;

  // --- the AI frame (WebLLM runs inside the extension page ai.html)
  // The frame exists only while the AI is in use: it is added on the first request and removed after
  // 3 idle minutes, so the extension's address isn't left in the page. Each message carries a random key
  // that only the extension knows (see ai.js).
  let aiFrame = null, aiOrigin = '', aiSeq = 0, aiKey = '', aiSlot = '', aiIdle = 0; const aiWait = {};
  const randKey = () => { const b = new Uint8Array(24); crypto.getRandomValues(b); return [...b].map(n => n.toString(16).padStart(2, '0')).join(''); };
  function aiDrop() { if (Object.keys(aiWait).length || (nw && nw.job)) { aiTouch(); return; } if (aiFrame) { aiFrame.remove(); aiFrame = null; try { chrome.storage.local.remove('fs.aiKey.' + aiSlot); } catch (e) {} } }
  function aiTouch() { clearTimeout(aiIdle); aiIdle = setTimeout(aiDrop, 3 * 60 * 1000); }
  function aiCall(kind, data, timeout) {
    return new Promise((resolve, reject) => {
      if (!HAS_EXT) return reject(new Error('Extension APIs unavailable'));
      aiTouch();
      const send = () => { const id = ++aiSeq; aiWait[id] = { resolve, reject, t: setTimeout(() => { delete aiWait[id]; reject(new Error('The AI took too long to answer')); }, timeout || 600000) }; aiFrame.contentWindow.postMessage(Object.assign({ fsAi: 1, id, kind, key: aiKey }, data), aiOrigin); };
      if (aiFrame && aiFrame.dataset.ready) return send();
      if (!aiFrame) {
        const url = chrome.runtime.getURL('ai.html'); aiOrigin = new URL(url).origin;
        aiFrame = document.createElement('iframe'); aiFrame.hidden = true; aiFrame.setAttribute('aria-hidden', 'true'); aiFrame.title = 'AI';
        aiFrame.style.cssText = 'display:none;width:0;height:0;border:0';
        const fr = aiFrame;
        aiKey = randKey(); aiSlot = randKey().slice(0, 16);
        chrome.storage.local.set({ ['fs.aiKey.' + aiSlot]: aiKey }, () => { if (aiFrame !== fr) return; fr.src = url + '#' + aiSlot; (document.body || document.documentElement).appendChild(fr); });
      }
      (aiFrame._q = aiFrame._q || []).push(send);
    });
  }
  window.addEventListener('message', ev => {
    if (!aiOrigin || !aiFrame || ev.origin !== aiOrigin || ev.source !== aiFrame.contentWindow || !ev.data || !ev.data.fsAi) return;
    aiTouch();
    const d = ev.data;
    if (d.kind === 'hello') { aiFrame.dataset.ready = '1'; (aiFrame._q || []).splice(0).forEach(f => f()); return; }
    if (d.kind === 'progress') { const pct = Math.round((d.progress || 0) * 100); const ch = pct !== nw.ai.pct; nw.ai = { state: 'loading', pct, text: d.text || '' }; if (nw.job) { if (ch) drawJob(); } else drawAiBar(); return; }
    const w = aiWait[d.id]; if (!w) return; delete aiWait[d.id]; clearTimeout(w.t);
    if (d.ok) w.resolve(d); else w.reject(new Error(d.error || 'AI error'));
  });

  const PROMPT = () => 'You summarize posts from a school\'s student communities (Viva Engage). Rules:\n'
    + '1. Use only facts written in the post. Never add a name, date, time, place, price, number or link that is not in the post.\n'
    + '2. Keep the key practical facts that are in the post: what, who it is for, when, where, how to sign up.\n'
    + '3. If the post is written in two languages, summarize the ' + (portalLang() === 'fr' ? 'French' : 'English') + ' part. Otherwise write in the language of the post.\n'
    + '4. One to three short sentences. Plain text. No introduction such as "This post" or "Summary:".\n'
    + '5. If you are not sure about a detail, leave it out.';
  async function aiSummary(t) {
    const text = String(t.text || '').slice(0, 5000);
    const r = await aiCall('summarize', { model: aiCfg().model, maxTokens: 160, messages: [{ role: 'system', content: PROMPT() }, { role: 'user', content: 'Post:\n"""\n' + text + '\n"""' }] });
    return String(r.text || '').replace(/^(summary|résumé|resume)\s*:\s*/i, '').replace(/^["“]|["”]$/g, '').trim();
  }

  // --- dates: posts about something that is already over are hidden and never summarized
  const NMONTHS = { janvier: 0, janv: 0, jan: 0, january: 0, fevrier: 1, fevr: 1, fev: 1, feb: 1, february: 1, mars: 2, mar: 2, march: 2, avril: 3, avr: 3, apr: 3, april: 3, mai: 4, may: 4, juin: 5, jun: 5, june: 5, juillet: 6, juil: 6, jul: 6, july: 6, aout: 7, aug: 7, august: 7, septembre: 8, sept: 8, sep: 8, september: 8, octobre: 9, oct: 9, october: 9, novembre: 10, nov: 10, november: 10, decembre: 11, dec: 11, december: 11 };
  const NWDAYS = { dimanche: 0, sunday: 0, lundi: 1, monday: 1, mardi: 2, tuesday: 2, mercredi: 3, wednesday: 3, jeudi: 4, thursday: 4, vendredi: 5, friday: 5, samedi: 6, saturday: 6 };
  const MRX = Object.keys(NMONTHS).sort((a, b) => b.length - a.length).join('|'), WRX = Object.keys(NWDAYS).join('|');
  const RE_DM = new RegExp('\\b(\\d{1,2})(?:er|st|nd|rd|th)?\\s+(?:de\\s+)?(' + MRX + ')\\b\\.?(?:\\s+(\\d{4}))?', 'g');
  const RE_MD = new RegExp('\\b(' + MRX + ')\\b\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s+(\\d{4}))?', 'g');
  const RE_NUM = /(^|[^\d\/])(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?![\d\/])/g;
  const RE_WD = new RegExp('(\\b(?:chaque|tous les|toutes les|every|les)\\s+)?\\b(' + WRX + ')(s)?\\b(?!\\s+(?:\\d|le\\s+\\d|the\\s+\\d))', 'g');
  const RE_REL = /\b(demain|tomorrow|ce soir|tonight|aujourd'hui|today|cet apres-midi|this afternoon|ce midi)\b/g;
  const RE_RECUR = /\b(chaque semaine|toutes les semaines|every week|weekly|hebdomadaire|tout au long de l'annee|all year|toute l'annee)\b/;
  F.newsDates = postDates;
  function postDates(t) {
    const base = new Date(t.createdAt); if (isNaN(base)) return { dates: [], recurring: false };
    const b0 = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    const txt = fold((t.title || '') + '\n' + (t.text || '')), dates = [], hits = [];
    let recurring = RE_RECUR.test(txt), m, at = 0;
    const push = (dt, ex) => { dates.push(dt); hits.push({ d: dt, i: at, ex: !!ex }); };
    const add = (y, mo, d) => {
      if (mo < 0 || mo > 11 || d < 1 || d > 31) return;
      let dt;
      if (y) dt = new Date(y < 100 ? 2000 + y : y, mo, d);
      else { dt = new Date(b0.getFullYear(), mo, d); if (dt < b0 - 45 * 864e5) dt = new Date(b0.getFullYear() + 1, mo, d); }
      push(dt, true);
    };
    RE_DM.lastIndex = RE_MD.lastIndex = RE_NUM.lastIndex = RE_WD.lastIndex = RE_REL.lastIndex = 0;
    while ((m = RE_DM.exec(txt))) (at = m.index, add(+m[3] || 0, NMONTHS[m[2]], +m[1]));
    while ((m = RE_MD.exec(txt))) (at = m.index, add(+m[3] || 0, NMONTHS[m[1]], +m[2]));
    while ((m = RE_NUM.exec(txt))) (at = m.index, add(+m[4] || 0, +m[3] - 1, +m[2]));
    while ((m = RE_WD.exec(txt))) {
      if (m[1] || m[3]) { recurring = true; continue; }
      const wd = NWDAYS[m[2]]; at = m.index; push(new Date(b0.getFullYear(), b0.getMonth(), b0.getDate() + ((wd - b0.getDay() + 7) % 7)));
    }
    while ((m = RE_REL.exec(txt))) (at = m.index, push(new Date(b0.getFullYear(), b0.getMonth(), b0.getDate() + (/demain|tomorrow/.test(m[1]) ? 1 : 0))));
    return { dates, hits, recurring, txt };
  }
  // Past = the post names at least one day, and every day it names is before today (recurring activities never are)
  function isPast(t) {
    if (t._past !== undefined) return t._past;
    const { dates, recurring } = postDates(t);
    const today0 = new Date(); today0.setHours(0, 0, 0, 0);
    return (t._past = !recurring && dates.length > 0 && Math.max(...dates) < today0);
  }

  // --- summaries: cached per thread version
  const sumKey = t => t.id + '|' + (t.updatedAt || t.createdAt || '');
  const SHORT = 320;
  function quickSum(t) {
    const txt = String(t.text || '').trim();
    if (!txt) return { kind: 'empty', text: '' };
    if (txt.length <= SHORT) return { kind: 'full', text: txt };
    return null;
  }
  const shownSum = t => nw.sums[sumKey(t)] || quickSum(t) || { kind: 'extract', text: extractive(t.text), off: 1 };
  const allThreads = () => {
    if (!nw.data) return [];
    if (nw._src !== nw.data || nw._lang !== portalLang()) { nw._src = nw.data; nw._lang = portalLang(); nw._all = (nw.data.groups || []).flatMap(g => g.threads.map(t => Object.assign({ community: g.name, communityId: g.id }, t))).sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)); markTranslations(nw._all); }
    return nw._all;
  };
  // a merged post belongs to every community it was posted in
  const inCom = (t, name) => t.community === name || (t._also || []).some(x => x.community === name);
  const liveThreads = () => allThreads().filter(t => !t._dupOf && !isPast(t));

  // --- language: the portal's own language decides which version of a translated post is shown
  function portalLang() {
    try { const v = FS_LS.getItem('fellowship.lang'); if (v === 'fr' || v === 'en') return v; } catch (e) {}
    const labels = ((MENU && MENU.groups) || []).flatMap(g => [g.label].concat(g.items.map(i => i.label || i.header || ''))).join(' ');
    const en = (labels.match(/\b(My Profile|Timetable|Grades|My courses|School contacts|Internship offers|Attendance)\b/g) || []).length;
    const fr = (labels.match(/\b(Mon profil|Emploi du temps|Notes|Mes cours|Contacts|Offres de stage|Présences|Scolarité)\b/g) || []).length;
    return fr > en ? 'fr' : 'en';
  }
  const FRW = /\b(le|la|les|des|du|une|est|et|pour|avec|vous|nous|sur|dans|aux|sont|votre|vos|ce|cette|qui|que|pas|tous|toutes|aura|lieu|inscription|inscrivez)\b/g;
  const ENW = /\b(the|and|for|with|you|we|is|are|on|in|to|of|this|your|our|will|be|at|from|that|not|all|take|place|register|sign)\b/g;
  function postLang(t) {
    const x = fold((t.title || '') + ' ' + (t.text || ''));
    const f = (x.match(FRW) || []).length, e = (x.match(ENW) || []).length;
    return f > e * 1.4 ? 'fr' : e > f * 1.4 ? 'en' : 'mixed';
  }
  // Facts that stay the same in both languages: links, numbers, names
  const SIG_SKIP = new Set('hello bonjour salut hi dear information informations info infos session sessions meeting reunion event evenement join rejoignez come venez register inscription inscriptions online ligne today tomorrow demain esilv emlv iim devinci pole leonard vinci students etudiants student etudiant campus'.split(' '));
  function sigTokens(t) {
    const raw = (t.title || '') + ' ' + (t.text || '');
    const out = new Set();
    (raw.match(/https?:\/\/\S+|\S+@\S+\.\w+/g) || []).forEach(u => out.add(fold(u).replace(/[).,;]+$/, '')));
    (raw.replace(/https?:\/\/\S+/g, '').match(/\d{2,}/g) || []).forEach(n => out.add('#' + n));
    (raw.match(/(?<![.!?]\s|^)\b[A-ZÉÈ][\w'’\-]{2,}/gm) || []).forEach(w => { const f = fold(w); if (!STOP.has(f) && !(f in NMONTHS) && !(f in NWDAYS) && !SIG_SKIP.has(f)) out.add(f); });
    return out;
  }
  // A pair is a "candidate" when the posts are in different languages, close in time, and share a date or a few facts.
  // The AI then reads both whole posts and decides; without the AI, a stricter rule decides.
  const pairKey = (a, b) => 'v2:' + [a.id + '|' + (a.updatedAt || a.createdAt), b.id + '|' + (b.updatedAt || b.createdAt)].sort().join('~');
  function markTranslations(list) {
    const lang = portalLang(), day0 = new Date(); day0.setHours(0, 0, 0, 0); day0.setDate(day0.getDate() - 1);
    const dk = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    nw.dupQueue = [];
    list.forEach(t => { delete t._dupOf; delete t._alt; delete t._also; t._words = wordSet(t); t._lang = postLang(t); t._sig = sigTokens(t); t._days = new Set(postDates(t).hits.filter(h => h.ex && h.d >= day0).map(h => dk(h.d))); });
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      if (a._dupOf || b._dupOf) continue;
      if (Math.abs(new Date(a.createdAt) - new Date(b.createdAt)) > 7 * 864e5) continue;
      if (a._lang === b._lang) { sameLangPair(a, b); continue; }   // a 'mixed' (two-language) post can still match a one-language copy
      let shared = 0; a._sig.forEach(x => { if (b._sig.has(x)) shared++; });
      let days = 0; a._days.forEach(x => { if (b._days.has(x)) days++; });
      const union = a._sig.size + b._sig.size - shared;
      const sameSource = a.communityId === b.communityId && a.by === b.by;
      const need = a._lang === 'mixed' || b._lang === 'mixed' ? 1 : 0;   // two-language posts share more words by nature
      const strong = (shared >= 3 + need && shared / union >= 0.3) || (sameSource && shared >= 2 + need && shared / union >= 0.2) || (days >= 1 && shared >= 2 + need);
      // the AI may only confirm pairs that already share a date and at least one fact: a post can't talk it
      // into hiding an unrelated one ("answer YES")
      if (!strong && !(days >= 1 && shared >= 1)) continue;
      // a clear match (same day + shared facts, or many shared facts) is always merged;
      // the AI reads the whole posts only for the unclear ones
      const key = pairKey(a, b), v = nw.dupv[key];
      if (!strong && v === undefined) nw.dupQueue.push({ key, a, b });
      if (!(strong || v === true)) continue;
      const keep = a._lang === lang ? a : b._lang === lang ? b : a._lang === 'mixed' ? a : b._lang === 'mixed' ? b : a, drop = keep === a ? b : a;
      drop._dupOf = keep.id; keep._alt = { lang: drop._lang, url: drop.url, ai: v === true };
      if (drop._also) { keep._also = (keep._also || []).concat(drop._also); delete drop._also; }
    }
  }
  // The same post in the same language, often sent to several communities (e.g. "A2" and "A2 English Track").
  // Very similar wording with the same dates and numbers is merged straight away; similar wording with different
  // dates or numbers (session 1 / session 2 from one template) is merged only if the AI confirms it is the same thing.
  function wordSet(t) { return new Set(fold((t.title || '') + ' ' + (t.text || '')).replace(/https?:\/\/\S+/g, ' ').match(/[a-z0-9]{3,}/g) || []); }
  function sameLangPair(a, b) {
    const A = a._words, B = b._words;
    let common = 0; A.forEach(w => { if (B.has(w)) common++; });
    const union = A.size + B.size - common, sim = union ? common / union : 0;
    const exact = fold(a.title) === fold(b.title) && fold(a.text).replace(/\s+/g, ' ').trim() === fold(b.text).replace(/\s+/g, ' ').trim();
    if (!exact && (Math.min(A.size, B.size) < 8 || sim < 0.55)) return;
    const nums = t => [...t._sig].filter(x => x[0] === '#').sort().join(' '), days = t => [...t._days].sort().join(' ');
    const same = nums(a) === nums(b) && days(a) === days(b);
    const key = pairKey(a, b), v = nw.dupv[key], strong = exact || (sim >= 0.8 && same);
    if (!strong && v === undefined) nw.dupQueue.push({ key, a, b });
    if (!(strong || v === true)) return;
    // keep the first one posted; the copy's community is shown on it as a second label
    const keep = new Date(a.createdAt) <= new Date(b.createdAt) ? a : b, drop = keep === a ? b : a;
    drop._dupOf = keep.id;
    // a copy that had already absorbed other copies hands them on, so no community label is lost
    keep._also = (keep._also || []).concat({ community: drop.community, url: drop.url, ai: v === true }, drop._also || []);
    if (drop._alt && !keep._alt) keep._alt = drop._alt;
    delete drop._also; delete drop._alt;
  }
  const DUP_PROMPT = 'You compare two posts from a school\'s student communities. Decide whether they announce the same thing: the same event, deadline or piece of information. '
    + 'One may be a translation of the other (French / English), and small details may differ or contain a mistake (for example a wrong end time); that still counts as the same thing. '
    + 'Different events, different dates for different sessions, or different topics are NOT the same. Answer with exactly one word: YES or NO.\n'
    + 'Example: "Information Session: Mobility in London, Monday 30 November, 12:30 pm" and "Réunion d\'information mobilité à Londres le 30 novembre à 12h30" → YES.\n'
    + 'Example: "Football training Tuesday 18h" and "Basketball tryouts Tuesday 18h" → NO.';
  async function aiSameThing(a, b) {
    const Q = '"""';
    const cut = t => ((t.title ? t.title + '\n' : '') + String(t.text || '')).slice(0, 2400);
    const r = await aiCall('summarize', { model: aiCfg().model, maxTokens: 4, messages: [{ role: 'system', content: DUP_PROMPT }, { role: 'user', content: 'Post A (' + a.community + '):\n' + Q + '\n' + cut(a) + '\n' + Q + '\n\nPost B (' + b.community + '):\n' + Q + '\n' + cut(b) + '\n' + Q + '\n\nSame thing? YES or NO.' }] });
    const ans = String(r.text || '').trim().toLowerCase().replace(/[.!"'\s]+$/g, '');
    return ans === 'yes' || ans === 'oui';            // anything other than a plain YES counts as NO
  }
  const pendingDupChecks = () => { nw._src = null; allThreads(); return (nw.dupQueue || []).slice(); };
  const pendingThreads = () => liveThreads().filter(t => !nw.sums[sumKey(t)] && !quickSum(t));
  function pruneSums() { const keep = {}; allThreads().concat(dvlThreads()).forEach(t => { const k = sumKey(t); if (nw.sums[k]) keep[k] = nw.sums[k]; }); return keep; }
  async function loadSaved() {
    if (nw.loaded) return; nw.loaded = true;
    if (!nw.data) nw.data = await store.get('fs.engage');
    nw.sums = Object.assign(await store.get('fs.sums') || {}, nw.sums);
    nw.dupv = Object.assign(await store.get('fs.dupv') || {}, nw.dupv);
  }

  // --- time estimate, learnt from this computer's real speed
  const STATS = 'fellowship.aistats';
  const DEFAULT_MS = { 'Qwen2.5-3B-Instruct-q4f16_1-MLC': 9000, 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC': 5000 };
  const SIZE_MB = { 'Qwen2.5-3B-Instruct-q4f16_1-MLC': 2000, 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC': 1000 };
  const readStats = () => { try { return JSON.parse(FS_LS.getItem(STATS)) || {}; } catch (e) { return {}; } };
  function learn(model, ms) { const s = readStats(), o = s[model]; s[model] = o ? Math.round(o * 0.7 + ms * 0.3) : ms; try { FS_LS.setItem(STATS, JSON.stringify(s)); } catch (e) {} }
  const perPost = () => readStats()[aiCfg().model] || DEFAULT_MS[aiCfg().model] || 8000;
  const loadMs = (cached, ready) => ready ? 0 : cached ? 25000 : (SIZE_MB[aiCfg().model] || 2000) / 8 * 1000 + 30000;
  const fmtDur = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m <= 1 ? 'about a minute' : m < 60 ? 'about ' + m + ' minutes' : 'about ' + Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };

  // --- notification (bottom corner, every page of the portal)
  function toast(html, hideAfter) {
    const host = $('#fs'); if (!host) return;
    // with Mallow on, he gives the message in his bubble; otherwise the usual box in the corner
    if (window.FS_MALLOW && window.FS_MALLOW.active() && window.FS_MALLOW.say(html, hideAfter, () => { if (nw.job) nw.job.toastHidden = true; })) { const old = $('#fs-toast'); if (old) old.hidden = true; return; }
    let el = $('#fs-toast');
    if (!el) { el = document.createElement('div'); el.id = 'fs-toast'; el.className = 'fs-toast'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); host.appendChild(el); }
    el.hidden = false;
    el.innerHTML = '<div class="fs-tmsg">' + html + '</div><button type="button" class="fs-tclose" data-tclose aria-label="Hide this message">' + ic('close', 16) + '</button>';
    clearTimeout(toast.t); if (hideAfter) toast.t = setTimeout(() => { el.hidden = true; }, hideAfter);
  }

  // ---------- Sign-in needed: one friendly message (from Mallow when he's on) instead of error messages ----------
  const SIGNIN = {
    portal: { name: 'my.devinci.fr', url: () => classicURL('/'), what: FR ? 'votre emploi du temps, vos notes et le reste du portail' : 'your timetable, grades and the rest of the portal', same: true },
    engage: { name: 'Viva Engage', url: () => 'https://engage.cloud.microsoft/', what: FR ? 'les actus du campus' : 'campus news' },
    dvl: { name: 'De Vinci Learning', url: () => 'https://learning.devinci.fr/', what: FR ? 'les annonces et documents de vos cours' : 'your course announcements and documents' },
    outlook: { name: 'Outlook', url: () => 'https://outlook.office.com/calendar/', what: FR ? 'ajouter des événements à votre calendrier' : 'add events to your calendar' }
  };
  const needs = new Set();
  function signInHTML() {
    const list = [...needs].map(k => SIGNIN[k]);
    if (!list.length) return '';
    const names = list.map(s => s.name), joined = names.length > 1 ? names.slice(0, -1).join(', ') + (FR ? ' et ' : ' and ') + names[names.length - 1] : names[0];
    return '<b>' + ic('link', 18) + ' ' + (FR ? 'Une connexion est nécessaire' : 'A connection is needed') + '</b>'
      + '<p>' + (FR ? (list.length > 1 ? 'Vos sessions ' + esc(joined) + ' ont expiré. ' : 'Votre session ' + esc(joined) + ' a expiré. ') : 'Your ' + esc(joined) + (list.length > 1 ? ' sessions have' : ' session has') + ' expired. ')
      + (window.FS_MALLOW && window.FS_MALLOW.active() ? (FR ? 'Reconnectez-vous et je m’occupe du reste : ' : 'Sign in again and I’ll take it from there: ') : (FR ? 'Reconnectez-vous, la mise à jour reprend toute seule : ' : 'Sign in again and it picks up by itself: ')) + esc(list.map(s => s.what).join(', ')) + '.</p>'
      + '<p class="fs-signin">' + list.map(s => '<a class="fs-btn fs-btn-s" href="' + esc(s.url()) + '"' + (s.same ? '' : ' target="_blank" rel="noopener"') + '>' + esc((FR ? 'Se connecter à ' : 'Sign in to ') + s.name) + '</a>').join(' ') + '</p>';
  }
  function needSignIn(site) {
    if (!SIGNIN[site]) return;
    const fresh = !needs.has(site); needs.add(site);
    if (fresh || !(window.FS_MALLOW && window.FS_MALLOW.active())) toast(signInHTML(), 0);
  }
  F.needSignIn = needSignIn;
  // when you come back to this tab (after signing in elsewhere), try again quietly
  // Focus can fire many times in a row (dragging a tab or a file over the window, switching windows quickly): a retry
  // opens a hidden Viva Engage tab, so it runs only after you were really away (3 s+) and at most once every 45 s.
  // A retry that fails leaves the sign-in message as it is instead of drawing it again (that made it flash).
  let retrying = false, lastRetry = 0, awayAt = 0;
  async function retrySignIns() {
    if (retrying || !needs.size || document.hidden) return;
    if (Date.now() - lastRetry < 45000) return;
    lastRetry = Date.now(); retrying = true;
    const before = [...needs].sort().join();
    let anyOk = false;
    try {
      for (const site of [...needs]) {
        let ok = false;
        // with the AI off, Campus news and course announcements aren't loaded automatically: no retry, no message
        if (site === 'engage') { needs.delete('engage'); if (!aiCfg().on) continue; ok = await refreshNews(); if (ok) runSummaries(); }
        else if (site === 'dvl') { needs.delete('dvl'); if (!aiCfg().on) continue; ok = await refreshDvl(); if (ok) runSummaries(); }
        else if (site === 'portal') { try { F.clear(); await F.dashboard(); ok = true; needs.delete('portal'); const v = F.viewFor(location.href); if (v) show(v); } catch (e) {} }
        else if (site === 'outlook') { needs.delete('outlook'); ok = true; }      // nothing to fetch: the next add/remove will just work
        if (!ok) needs.add(site); else anyOk = true;
      }
      if (!needs.size) { if (anyOk) toast('<b>' + ic('check', 18) + ' ' + (FR ? 'Connecté, merci ! Tout est à jour.' : 'Connected, thanks! Everything is up to date.') + '</b>', 4000); }
      else if ([...needs].sort().join() !== before) toast(signInHTML(), 0);
    } finally { retrying = false; }
  }
  const back = () => { if (Date.now() - awayAt > 3000) setTimeout(retrySignIns, 800); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) awayAt = Date.now(); else back(); });
  window.addEventListener('blur', () => { awayAt = Date.now(); });
  window.addEventListener('focus', back);
  function drawJob() {
    const j = nw.job; if (!j) return;
    if (j.toastHidden) { drawAiBar(); return; }
    if (j.phase === 'dups') {
      const pc = nw.ai.state === 'loading' ? nw.ai.pct : Math.round(j.checked / Math.max(j.checks, 1) * 100);
      toast('<b>' + ic('quiz', 18) + ' Updating Campus news</b><p>The AI is comparing posts that may be the same news in French and English (' + j.checked + ' of ' + j.checks + '), then it will summarize the new ones. <b>Please keep this tab open for ' + fmtDur(Math.max(j.est - (Date.now() - j.start), 30000)) + '.</b></p><span class="fs-prog"><i style="width:' + pc + '%"></i></span>'
        + (nw.ai.state === 'loading' ? '<p class="fs-muted fs-ntiny">' + (j.cached ? 'Starting the AI… ' : 'Downloading the AI model (once only)… ') + nw.ai.pct + '%</p>' : ''));
      drawAiBar(); return;
    }
    let left;
    if (j.done) left = (Date.now() - j.t1) / j.done * (j.total - j.done);
    else if (nw.ai.state === 'loading' && nw.ai.pct >= 3) left = (Date.now() - j.start) / nw.ai.pct * (100 - nw.ai.pct) + j.total * perPost();
    else left = Math.max(j.est - (Date.now() - j.start), 30000);
    const pct = nw.ai.state === 'loading' ? nw.ai.pct : Math.round(j.done / j.total * 100);
    toast('<b>' + ic('quiz', 18) + ' Updating Campus news</b>'
      + '<p>The AI is summarizing ' + j.total + ' new post' + (j.total === 1 ? '' : 's') + ' on this computer. <b>Please keep this tab open for ' + fmtDur(left) + '.</b> You can keep using the portal in it.</p>'
      + '<span class="fs-prog"><i style="width:' + pct + '%"></i></span>'
      + '<p class="fs-muted fs-ntiny">' + (nw.ai.state === 'loading' ? (j.cached ? 'Starting the AI… ' : 'Downloading the AI model (once only)… ') + nw.ai.pct + '%' : j.done + ' of ' + j.total + ' done') + '</p>');
    drawAiBar();
  }

  // --- one summary
  async function summarizeOne(t) {
    const t0 = Date.now(), raw = await aiSummary(t);
    learn(aiCfg().model, Date.now() - t0);
    const v = verify(raw, [t.community, t.by, t.title, t.text].join('\n'));
    return v.kept && v.text.length > 25 ? { kind: 'ai', text: v.text, removed: v.dropped.length }
      : { kind: 'extract', text: extractive(t.text), note: 'The AI summary didn’t match the post closely enough, so the post’s own first lines are shown.' };
  }

  const NOGPU_KEY = 'fellowship.nogpu';
  const NOGPU_TEXT = 'your browser can’t use your graphics card for the AI (WebGPU found no graphics adapter). In Chrome or Edge, turn on “Use graphics acceleration when available” (Settings → System), restart the browser, then click Try again. Until then, long posts show their opening lines.';
  // remembered for 3 days, or until the browser is updated
  const noGpu = () => { try { const v = JSON.parse(FS_LS.getItem(NOGPU_KEY)); return !!v && v.ua === navigator.userAgent && Date.now() - v.at < 3 * 864e5; } catch (e) { return false; } };

  // --- graphics check: WebGPU in the portal page, in the AI frame and in an extension tab
  async function gpuProbeHere() {
    const r = { has: !!navigator.gpu };
    if (!r.has) return r;
    try { const a = await navigator.gpu.requestAdapter(); r.adapter = !!a; if (a) { const i = a.info || {}; r.info = [i.vendor, i.architecture, i.description].filter(Boolean).join(' · '); } } catch (e) { r.err = String(e && e.message || e); }
    return r;
  }
  const gpuLine = (label, r) => '<li><b>' + T(label) + '</b>: ' + (!r ? T('checking…') : r.pending ? T('waiting for the tab…') : !r.has ? T('no WebGPU') : r.adapter ? '<span class="fs-gpuok">' + T('works') + '</span>' + (r.info ? ' (' + esc(r.info) + ')' : '') : '<span class="fs-nerr">' + T('no graphics adapter') + '</span>') + (r && r.err ? ' · ' + esc(r.err) : '') + '</li>';
  const gpuRes = {};
  function drawGpu() {
    const b = $('#fs-gpures'); if (!b) return;
    const p = gpuRes.page, f = gpuRes.frame, t = gpuRes.tab;
    let verdict = '';
    if (p && f && t && !t.pending) {
      if (f.adapter) verdict = T('WebGPU works where the AI runs. Click Try again on the Campus news page.');
      else if (t.adapter || p.adapter) verdict = T('WebGPU works in this browser but not in the hidden AI frame. Send this result to the developer.');
      else verdict = T('This browser gives no graphics adapter at all, even though opera://gpu (or chrome://gpu) may say WebGPU is on. Try updating the graphics driver, or turning on the “Unsafe WebGPU Support” flag (opera://flags/#enable-unsafe-webgpu), then restart the browser.');
    }
    b.innerHTML = '<ul class="fs-gpulist">' + gpuLine('Portal page', p) + gpuLine('AI frame', f) + gpuLine('Extension tab', t) + '</ul>' + (verdict ? '<p><b>' + verdict + '</b></p>' : '')
      + '<p class="fs-muted">' + esc(navigator.userAgent) + '</p>';
  }
  async function gpuCheck() {
    Object.keys(gpuRes).forEach(k => delete gpuRes[k]); drawGpu();
    try { FS_LS.removeItem(NOGPU_KEY); } catch (e) {}
    gpuRes.page = await gpuProbeHere(); drawGpu();
    try { const st = await aiCall('status', { model: aiCfg().model }, 20000); gpuRes.frame = { has: st.why !== 'no-webgpu', adapter: !!st.webgpu, info: st.info, err: st.err }; }
    catch (e) { gpuRes.frame = { has: false, err: e.message }; }
    drawGpu();
    gpuRes.tab = { pending: true }; drawGpu();
    const started = Date.now();
    const onCh = (ch, area) => { if (area === 'local' && ch['fs.gpucheck'] && ch['fs.gpucheck'].newValue && ch['fs.gpucheck'].newValue.at >= started) { gpuRes.tab = ch['fs.gpucheck'].newValue; drawGpu(); chrome.storage.onChanged.removeListener(onCh); } };
    chrome.storage.onChanged.addListener(onCh);
    sendBg({ fs: 'open-gpucheck' });
    setTimeout(() => { if (gpuRes.tab && gpuRes.tab.pending) { gpuRes.tab = { has: false, err: T('the check tab didn’t answer') }; drawGpu(); } }, 30000);
  }
  // --- the summarizing job (daily, or when you ask for it)
  let job = null;
  function runSummaries() {
    if (job) { nw.again = true; return job; }
    job = (async () => {
      await loadSaved();
      await loadDvl();
      const checks = aiCfg().on ? pendingDupChecks() : [];
      let todo = pendingThreads().concat(pendingDvl());
      if (!aiCfg().on || (!todo.length && !checks.length)) return true;
      // Each check makes Chrome log "No available adapters." when there's no usable GPU, so a failed check is remembered
      if (noGpu()) { nw.ai = { state: 'error', pct: 0, text: NOGPU_TEXT, gpu: true }; drawAiBar(); return false; }
      let st = {};
      try { st = await aiCall('status', { model: aiCfg().model }, 20000); } catch (e) { st = { webgpu: false, error: e.message }; }
      if (!st.webgpu && !st.error && st.why === 'no-adapter') { try { FS_LS.setItem(NOGPU_KEY, JSON.stringify({ at: Date.now(), ua: navigator.userAgent })); } catch (e) {} st.error = NOGPU_TEXT; }
      if (!st.webgpu) { nw.ai = { state: 'error', pct: 0, text: st.error || 'this browser has no WebGPU. Use a recent Chrome, Edge, Brave, Opera, Firefox (Windows) or Safari, with hardware acceleration on.' }; toast('<b>AI summaries are paused</b><p>' + esc(nw.ai.text) + '</p>', 12000); drawAiBar(); return false; }
      nw.job = { total: Math.max(todo.length, 1), done: 0, checks: checks.length, checked: 0, phase: checks.length ? 'dups' : 'sum', start: Date.now(), cached: st.cached || st.ready, est: loadMs(st.cached, st.ready) + todo.length * perPost() + checks.length * perPost() * 0.4 };
      drawJob();
      const tick = setInterval(drawJob, 15000);
      try {
        if (!st.ready) { nw.ai = { state: 'loading', pct: 0, text: '' }; drawJob(); await aiCall('load', { model: aiCfg().model }); }
        nw.ai = { state: 'ready', pct: 100, text: '' };
        // first, the AI reads pairs of posts that may be the same news in two languages
        for (const c of checks) {
          if (!aiCfg().on) return false;
          nw.dupv[c.key] = await aiSameThing(c.a, c.b);
          nw.job.checked++; drawJob();
        }
        if (checks.length) {
          store.set('fs.dupv', nw.dupv); nw._src = null;
          todo = pendingThreads().concat(pendingDvl()); nw.job.total = Math.max(todo.length, 1);
          if (current === 'news') { drawNews(); drawAiBar(); }
          if ($('#fs-hnewsbox')) homeNews().then(h => { const hb = $('#fs-hnewsbox'); if (hb) hb.innerHTML = h; });
        }
        nw.job.phase = 'sum'; nw.job.t1 = Date.now();
        if (!todo.length) { const tt = $('#fs-toast'); if (tt) tt.hidden = true; return true; }
        for (const t of todo) {
          if (!aiCfg().on) return false;
          const k = sumKey(t);
          if (nw.sums[k]) { nw.job.done++; continue; }
          nw.sums[k] = await summarizeOne(t);
          nw.job.done++;
          store.set('fs.sums', pruneSums());
          const el = document.querySelector('[data-sum="' + CSS.escape(t.id) + '"]'); if (el) el.outerHTML = sumHTML(t);
          drawJob();
          if ($('#fs-hnewsbox')) homeNews().then(h => { const hb = $('#fs-hnewsbox'); if (hb) hb.innerHTML = h; });
          if (t.dvl) drawDvlBox();
        }
        toast('<b>' + ic('check', 18) + ' Campus news is up to date</b><p>' + todo.length + ' post' + (todo.length === 1 ? '' : 's') + ' summarized. <a href="' + R.news + '">Open Campus news</a></p>', 8000);
        return true;
      } catch (e) {
        nw.ai = { state: 'error', pct: 0, text: String(e.message || e) };
        toast('<b>The AI stopped</b><p>' + esc(nw.ai.text) + '</p><p class="fs-muted">It will try again the next time you open the portal.</p>', 12000);
        return false;
      } finally { clearInterval(tick); }
    })().finally(() => { job = null; nw.job = null; drawAiBar(); if (nw.again) { nw.again = false; setTimeout(runSummaries, 300); } });
    return job;
  }

  // --- twice a day: on the first visit, and again on the first visit after noon (for the morning's posts):
  // fetch new posts, then summarize them
  // how many automatic updates a day (Settings → Daily update): the first visit of the day, then the first visit
  // after each of these hours
  const DAILY_AT = { 1: [], 2: [12], 3: [12, 17], 4: [10, 13, 17] };
  const DAILY_LABEL = { 1: 'Once a day', 2: 'Twice a day', 3: '3 times a day', 4: '4 times a day' };
  const dailyN = () => DAILY_AT[settings.dailyN] ? +settings.dailyN : 2;
  const dailyWhen = () => [T('First visit of the day')].concat(DAILY_AT[dailyN()].map(h => T('after {h}').replace('{h}', pad(h) + ':00'))).join(' · ');
  const dayKey = () => { const d = new Date(), slot = DAILY_AT[dailyN()].filter(h => d.getHours() >= h).length; return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + '-' + dailyN() + '.' + slot; };
  async function dailyUpdate() {
    if (!HAS_EXT || settings.daily === false || !aiCfg().on) return;      // the daily update only feeds the AI summaries
    const day = dayKey(), d = (await store.get('fs.daily')) || {};
    if (d.day === day && d.done) return;
    const lock = await store.get('fs.dailyLock');
    if (lock && Date.now() - lock < 60000) return;            // another tab is doing it
    const beat = () => store.set('fs.dailyLock', Date.now()); beat();
    const hb = setInterval(beat, 20000);
    try {
      if (d.day !== day) {
        toast('<b>' + ic('refresh', 18) + ' Checking Viva Engage for new posts…</b><p class="fs-muted">A background tab opens for a few seconds.</p>');
        const ok = await refreshNews(true);
        if (aiCfg().on) { try { await refreshDvl(); } catch (e) {} }
        await store.set('fs.daily', { day, fetched: true, done: false });
        if (!ok) { if (!nw.signin) toast('<b>Campus news wasn’t updated</b><p>' + esc(nw.err) + '</p>', 12000); await store.set('fs.daily', { day, fetched: true, done: true }); return; }
        if (!aiCfg().on || !pendingThreads().concat(pendingDvl()).length) { $('#fs-toast') && ($('#fs-toast').hidden = true); }
      }
      const done = await runSummaries();
      if (done) await store.set('fs.daily', { day, fetched: true, done: true });
    } finally { clearInterval(hb); store.set('fs.dailyLock', 0); }
  }
  F.dailyUpdate = dailyUpdate;
  // ---------- ADD TO OUTLOOK (from the prototype's "Add to my schedule") ----------
  // Opens Outlook on the web with the event already filled in; you check it and press Save.
  const ADDED = 'fellowship.added';
  const readAdded = () => { try { return JSON.parse(FS_LS.getItem(ADDED)) || {}; } catch (e) { return {}; } };
  const CALEV = {};
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  function icsText(ev) {
    const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const e8 = x => String(x || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
    const d8 = d => ymd(d).replace(/-/g, '');
    const end1 = new Date(ev.start); end1.setDate(end1.getDate() + 1);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Fellowship portal//EN', 'BEGIN:VEVENT', 'UID:' + ev.key.replace(/[^\w-]/g, '') + '@fellowship', 'DTSTAMP:' + z(new Date()),
      ev.allDay ? 'DTSTART;VALUE=DATE:' + d8(ev.start) : 'DTSTART:' + z(ev.start), ev.allDay ? 'DTEND;VALUE=DATE:' + d8(end1) : 'DTEND:' + z(ev.end),
      'SUMMARY:' + e8(ev.title), 'DESCRIPTION:' + e8(ev.body), ev.location ? 'LOCATION:' + e8(ev.location) : '', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).map(icsFold).join('\r\n');
  }
  // RFC 5545 §3.1: lines longer than 75 bytes are folded (CRLF + space), without cutting a UTF-8 character
  function icsFold(line) {
    const enc = new TextEncoder(); let out = '', cur = '', n = 0;
    for (const ch of line) { const b = enc.encode(ch).length; if (n + b > (out ? 74 : 75)) { out += (out ? '\r\n ' : '') + cur; cur = ''; n = 0; } cur += ch; n += b; }
    return out ? out + '\r\n ' + cur : cur;
  }
  const evWhen = ev => dayLabel(ev.start) + (ev.allDay ? ' · all day' : ' · ' + hm(ev.start) + (ev.end ? ' – ' + hm(ev.end) : ''));
  function calButtons(ev, compact) {
    CALEV[ev.key] = ev;
    const done = !!readAdded()[ev.key], busy = calBusy[ev.key];
    return '<span class="fs-caladd' + (compact ? ' fs-caladd-c' : '') + '">'
      + '<button type="button" class="fs-btn ' + (done ? '' : 'fs-btn-ghost ') + 'fs-btn-s" data-caladd="' + esc(ev.key) + '" aria-pressed="' + done + '"' + (busy ? ' disabled' : '')
      + ' title="' + esc(done ? 'In your Outlook calendar. Click to remove it.' : 'Adds it to your Outlook calendar: ' + evWhen(ev)) + '">'
      + (busy ? '<span class="fs-spin" aria-hidden="true"></span>' + (busy === 'add' ? 'Adding…' : 'Removing… (Outlook opens in a tab for a moment)') : ic(done ? 'check' : 'cal', 16) + (done ? (compact ? 'Added' : 'In my Outlook') : compact ? 'Outlook' : 'Add to Outlook')) + '</button>'
      + (compact ? '' : '<button type="button" class="fs-linkbtn" data-ics="' + esc(ev.key) + '">.ics file</button>') + '</span>';
  }
  const calBusy = {};
  // waits until an add or remove already running for this event has finished (at most ~3 minutes)
  const calIdle = async key => { for (let i = 0; calBusy[key] && i < 360; i++) await new Promise(r => setTimeout(r, 500)); };
  const redrawCal = key => document.querySelectorAll('[data-caladd="' + CSS.escape(key) + '"]').forEach(b => { const wrap = b.closest('.fs-caladd'); if (wrap && CALEV[key]) wrap.outerHTML = calButtons(CALEV[key], wrap.classList.contains('fs-caladd-c')); });
  const sendBg = msg => new Promise(r => { try { chrome.runtime.sendMessage(msg, x => { void chrome.runtime.lastError; r(x || { error: 'no-answer' }); }); } catch (e) { r({ error: String(e) }); } });
  const OUT_ERR = { 'series': 'This event repeats in Outlook. To be safe, the extension only removes single events: delete it there.', 'not-deleted': 'Outlook didn’t confirm the deletion. Check your calendar.', 'no-delete': 'Outlook didn’t show a Delete button for this event.', 'signed-out': 'You’re signed out of Outlook. Sign in at outlook.office.com, then try again.', 'not-found': 'This event wasn’t found in your Outlook calendar (it may have been deleted or moved there).', timeout: 'Outlook took too long to answer.', 'tab-closed': 'The Outlook tab was closed before it finished. Nothing was changed.', 'no-tab': 'The browser couldn’t open an Outlook tab. Try again.', 'cancelled': 'Outlook reloaded during the add, so it was stopped to avoid a duplicate. Check your calendar.', 'form-mismatch': 'Outlook’s form didn’t show this event’s title, so nothing was saved.', 'not-saved': 'Outlook didn’t confirm the save. Check your calendar.', 'bad-request': 'This event’s date or time isn’t valid.' };
  async function toggleOutlook(key) {
    const ev = CALEV[key]; if (!ev || calBusy[key] || !HAS_EXT) return;
    const added = readAdded(), was = added[key];
    calBusy[key] = was ? 'remove' : 'add'; redrawCal(key);
    const plain = e => ({ title: e.title, start: new Date(e.start).toISOString(), end: e.end ? new Date(e.end).toISOString() : null, allDay: !!e.allDay, location: e.location || '', body: e.body || '' });
    const res = await sendBg({ fs: was ? 'outlook-remove' : 'outlook-add', ev: was && was.ev ? was.ev : plain(ev) });
    delete calBusy[key];
    const a2 = readAdded();
    if (res.ok) {
      if (was) delete a2[key]; else a2[key] = { at: Date.now(), ev: plain(ev) };
      try { FS_LS.setItem(ADDED, JSON.stringify(a2)); } catch (e) {}
      toast(was ? '<b>' + ic('check', 18) + ' Removed from your Outlook calendar</b><p>' + esc(ev.title) + '</p>' : '<b>' + ic('check', 18) + ' Added to your Outlook calendar</b><p>' + esc(ev.title) + ' · ' + esc(evWhen(ev)) + '</p>', 5000);
    } else if (res.error === 'signed-out') {
      needSignIn('outlook');
    } else if (!was && (res.error === 'no-form' || res.error === 'timeout')) {
      sendBg({ fs: 'outlook-open', ev: plain(ev) });
      toast('<b>Outlook opened in a new tab</b><p>' + esc(OUT_ERR[res.error] || 'The automatic add didn’t work.') + ' Check the event there and press Save.</p>', 10000);
    } else if (was && res.error === 'not-found') {
      toast('<b>Not found in Outlook</b><p>' + esc(OUT_ERR['not-found']) + '</p><p><button type="button" class="fs-btn fs-btn-s" data-calforget="' + esc(key) + '">Mark as not in Outlook</button></p>', 15000);
    } else toast('<b>Outlook didn’t ' + (was ? 'remove' : 'add') + ' the event</b><p>' + esc(OUT_ERR[res.error] || res.error || 'Unknown error') + '</p>', 9000);
    redrawCal(key);
  }
  function downloadIcs(key) {
    const ev = CALEV[key]; if (!ev) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([icsText(ev)], { type: 'text/calendar' }));
    a.download = ev.title.replace(/[^\w\- ]+/g, '').trim().slice(0, 40) + '.ics';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  // Event details read from a Viva Engage post: date (latest upcoming one named), time, place
  const RE_TFR = /\b([01]?\d|2[0-3])\s*(?:h(?![a-z])|:(?=\d))\s*([0-5]\d)?(?!\d|\s*[ap]\.?m\b)(?:\s*(?:-|–|à|a|to|jusqu'a)\s*([01]?\d|2[0-3])\s*(?:h(?![a-z])|:(?=\d))\s*([0-5]\d)?(?!\d|\s*[ap]\.?m\b))?/g;
  const RE_TEN = /\b(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*(am|pm)\b(?:\s*(?:-|–|to)\s*(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*(am|pm))?/g;
  function postEvent(t) {
    if (isPast(t)) return null;
    const { hits, txt } = postDates(t);
    const today0 = new Date(); today0.setHours(0, 0, 0, 0);
    const fut = hits.filter(h => h.d >= today0);
    if (!fut.length) return null;
    const pick = fut.reduce((a, b) => (b.d > a.d ? b : a));
    const times = [];
    let m;
    RE_TFR.lastIndex = RE_TEN.lastIndex = 0;
    while ((m = RE_TFR.exec(txt))) times.push({ i: m.index, h: +m[1], mi: +(m[2] || 0), eh: m[3] != null ? +m[3] : null, emi: +(m[4] || 0) });
    while ((m = RE_TEN.exec(txt))) { const c = (h, ap) => (+h % 12) + (ap === 'pm' ? 12 : 0); times.push({ i: m.index, h: c(m[1], m[3]), mi: +(m[2] || 0), eh: m[4] ? c(m[4], m[6]) : null, emi: +(m[5] || 0) }); }
    const near = times.filter(x => x.i >= pick.i - 40 && x.i <= pick.i + 90).sort((a, b) => Math.abs(a.i - pick.i) - Math.abs(b.i - pick.i))[0] || (fut.length === 1 && times.length ? times[0] : null);
    const start = new Date(pick.d), title = postTitle(t);
    let end = null, allDay = !near;
    if (near) {
      start.setHours(near.h, near.mi, 0, 0);
      end = new Date(start);
      if (near.eh != null) { end.setHours(near.eh, near.emi, 0, 0); if (end <= start) end.setDate(end.getDate() + 1); } else end.setHours(end.getHours() + 2);
    }
    const raw = (t.title || '') + '\n' + (t.text || '');
    const room = raw.match(/\b(?:salle|room|amphi(?:th[ée]âtre)?)\s+[A-Z]?[\w\-]{1,12}/i);
    const place = raw.match(/\b(?:au|à la|à l’|à l'|at the|at)\s+((?:[A-ZÉ][\w'’\-]+)(?:\s+(?:de|du|des|la|le|of)?\s*[A-ZÉ][\w'’\-]+){0,3})/);
    const s = nw.sums[sumKey(t)];
    return { key: 'engage:' + t.id, title, start, end, allDay, location: room ? room[0] : place ? place[1] : '',
      body: (s && s.text ? s.text + '\n\n' : '') + 'From ' + t.community + ' on Viva Engage: ' + t.url };
  }
  F.newsEvent = postEvent;
  const isFollowed = t => { const f = readFollows().assos, c = fold(t.community); return Object.keys(f).some(n => { const a = fold(n); return a.length > 2 && (c.includes(a) || a.includes(c)); }); };

  // ---------- Flags: posts you flag are pinned in a box at the top of the home page ----------
  const FLAGS = 'fellowship.flags';
  const flagKey = t => (t.dvl || t.communityId === 'dvl' ? 'dvl:' : 'eng:') + t.id;
  const readFlags = () => { try { return JSON.parse(FS_LS.getItem(FLAGS)) || {}; } catch (e) { return {}; } };
  const isFlagged = t => !!readFlags()[flagKey(t)];
  const flagSnippet = t => { const s = shownSum(t), body = s.kind === 'ai' ? s.text : extractive(t.text || ''); return sentences(body || '').slice(0, 2).join(' '); };
  function toggleFlag(key) {
    const f = readFlags();
    if (f[key]) delete f[key];
    else {
      const t = allThreads().concat(dvlThreads()).find(x => flagKey(x) === key);
      if (!t) return;
      f[key] = { at: Date.now(), title: postTitle(t), community: t.community, url: t.url, createdAt: t.createdAt, dvl: key.startsWith('dvl:'), text: flagSnippet(t) };
    }
    try { FS_LS.setItem(FLAGS, JSON.stringify(f)); } catch (e) {}
    redrawFlags();
  }
  const flagBtn = (t, small) => { const on = isFlagged(t); return '<button type="button" class="fs-flagb' + (small ? ' fs-flagb-s' : ' fs-btn fs-btn-ghost fs-btn-s') + (on ? ' on' : '') + '" data-flag="' + esc(flagKey(t)) + '" aria-pressed="' + on + '" title="' + esc(T(on ? 'Unflag: remove it from the top of the home page' : 'Flag: keep it at the top of the home page')) + '">' + ic(on ? 'flagon' : 'flag', small ? 16 : 16) + (small ? '<span class="fs-sr">' + esc(T(on ? 'Unflag' : 'Flag')) + '</span>' : esc(T(on ? 'Flagged' : 'Flag'))) + '</button>'; };
  function flagBoxHTML() {
    const f = readFlags(), keys = Object.keys(f).sort((a, b) => f[b].at - f[a].at);
    if (!keys.length) return '';
    const live = new Map(allThreads().concat(dvlThreads()).map(t => [flagKey(t), t]));
    const clip = (x, n) => x && x.length > n ? x.slice(0, n).replace(/\s+\S*$/, '') + '…' : (x || '');
    return '<section class="fs-card fs-flagged" id="fs-flagbox"><div class="fs-card-h"><h2>' + ic('flagon', 18) + ' ' + esc(T('Flagged')) + '</h2><span class="fs-muted">' + esc(T('Flag a post in Campus news or Course announcements to keep it here.')) + '</span></div><ul class="fs-hnews">'
      + keys.map(k => {
        const t = live.get(k), s = f[k], title = t ? postTitle(t) : s.title, text = t ? flagSnippet(t) : s.text, url = t ? t.url : s.url, comm = t ? t.community : s.community, at = t ? t.createdAt : s.createdAt;
        return '<li class="fs-flagi"><a href="' + esc(url || (s.dvl ? R.dvl : R.news)) + '"' + (/^https?:/.test(url || '') ? ' target="_blank" rel="noopener"' : '') + '><b>' + esc(clip(title, 90)) + '</b><span>' + esc(clip(text, 170)) + '</span><small>' + esc(s.dvl ? 'De Vinci Learning' : 'Viva Engage') + ' · ' + esc(comm || '') + (at ? ' · ' + esc(when(at)) : '') + '</small></a>'
          + '<button type="button" class="fs-flagb fs-flagb-s on" data-flag="' + esc(k) + '" aria-pressed="true" title="' + esc(T('Unflag: remove it from the top of the home page')) + '">' + ic('flagon', 16) + '<span class="fs-sr">' + esc(T('Unflag')) + '</span></button></li>';
      }).join('') + '</ul></section>';
  }
  function redrawFlags() {
    if (current === 'home') {
      if (readHome().some(w => w.t === 'flags')) drawHome();
      const hb = $('#fs-hnewsbox'); if (hb) homeNews().then(h => { const x = $('#fs-hnewsbox'); if (x) x.innerHTML = h; });
      const db = $('#fs-dvlbox'); if (db) db.innerHTML = dvlBoxHTML();
    }
    if (current === 'news') drawNews();
    drawDvlPage();
  }

  // Home page: the 3 most recent AI summaries of things still coming up, one line each
  // a compact home-page entry: title and details on two lines; the summary opens in a drop-down under it
  let hnSeq = 0;
  function hnItem(o) {
    const id = 'fs-hn' + (++hnSeq);
    return '<li class="fs-hn"><div class="fs-hn-b"><a class="fs-hn-t" href="' + esc(o.href) + '"' + (o.ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(o.title) + '</a><small>' + o.meta + '</small>'
      + (o.sum ? '<p class="fs-hn-sum" id="' + id + '" hidden>' + esc(o.sum) + '</p>' : '') + '</div>'
      + (o.sum ? '<button type="button" class="fs-hn-tog" data-hntog aria-expanded="false" aria-controls="' + id + '" aria-label="' + esc(T('Show the summary')) + '" title="' + esc(T('Show the summary')) + '">' + ic('down', 16) + '</button>' : '')
      + (o.extra || '') + '</li>';
  }
  async function homeNews() {
    if (!HAS_EXT) return empty('Campus news needs the extension.');
    await loadSaved();
    const clip = (x, n) => x.length > n ? x.slice(0, n).replace(/\s+\S*$/, '') + '…' : x;
    if (nw.refreshing) return loading(T('Reading Viva Engage…'));
    const top = nw.signin ? '<p class="fs-muted fs-mb">' + esc(T('You’re signed out of Viva Engage.')) + ' <a class="fs-link" href="https://engage.cloud.microsoft/" target="_blank" rel="noopener">' + esc(T('Sign in')) + '</a>, ' + esc(T('then reload.')) + '</p>'
      : nw.err ? '<p class="fs-nerr fs-mb">' + esc(T(nw.err)) + '</p>' : '';
    // newest posts first among those you follow; the AI summary when there is one, otherwise the post's opening lines
    const items = liveThreads().filter(t => !isFlagged(t)).sort((a, b) => isFollowed(b) - isFollowed(a)).slice(0, 10);
    if (!items.length) return top + (nw.data ? empty('No new posts in your communities.')
      : '<p class="fs-muted fs-mb">' + esc(T('Posts from your Viva Engage communities appear here once you load them.')) + '</p><button type="button" class="fs-btn fs-btn-s" data-hreload="news">' + ic('refresh', 16) + esc(T('Load from Viva Engage')) + '</button>');
    return top + '<ul class="fs-hnews">' + items.map(t => {
      const ev = postEvent(t), v = nw.sums[sumKey(t)], ai = v && v.kind === 'ai', line = sentences(ai ? v.text : extractive(t.text))[0] || '';
      return hnItem({ href: R.news, title: clip(postTitle(t), 90), sum: line, meta: esc(t.community) + (isFollowed(t) ? ' · Following' : '') + ' · ' + esc(ev ? evWhen(ev) : when(t.createdAt)) + (ai ? ' · ' + T('AI summary') : ''), extra: (ev ? calButtons(ev, true) : '') + flagBtn(t, true) });
    }).join('') + '</ul>';
  }
  // the reload buttons of the home page's Campus news and De Vinci Learning boxes: each reloads only its own source
  const reloadBtn = k => { const busy = k === 'news' ? nw.refreshing : dvl.busy, l = T(k === 'news' ? 'Reload Campus news' : 'Reload De Vinci Learning');
    return '<button type="button" class="fs-iconbtn fs-hreload' + (busy ? ' fs-busy' : '') + '" data-hreload="' + k + '" aria-label="' + esc(l) + '" title="' + esc(l) + '"' + (busy ? ' disabled' : '') + '>' + ic('refresh', 18) + '</button>'; };
  async function homeReload(k) {
    if (!HAS_EXT) return;
    const setBtn = busy => document.querySelectorAll('.fs-hreload[data-hreload="' + k + '"]').forEach(b => { b.disabled = busy; b.classList.toggle('fs-busy', busy); });
    setBtn(true);
    let ok;
    if (k === 'news') {
      const draw = async () => { const h = await homeNews(), hb = $('#fs-hnewsbox'); if (hb) hb.innerHTML = h; };
      const p = refreshNews(); await draw(); ok = await p; await draw();
    } else ok = await refreshDvl();
    setBtn(false);
    if (ok && aiCfg().on) runSummaries();
  }


  // --- drawing
  const when = d => { const x = new Date(d); if (isNaN(x)) return ''; const days = Math.floor((Date.now() - x) / 864e5); return days < 1 ? (FR ? 'Aujourd’hui, ' : 'Today, ') + x.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }) : days < 2 ? (FR ? 'Hier' : 'Yesterday') : days < 7 ? (FR ? 'il y a ' + days + ' jours' : days + ' days ago') : x.toLocaleDateString(LOC, { day: 'numeric', month: 'short', year: x.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' }); };
  const BADGE = { ai: ['AI summary', 'Written by the AI on this computer and checked against the post: sentences with names, numbers, dates or links not found in the post are removed.'], extract: ['Opening lines', 'The first lines of the post, word for word.'], full: ['Full post', 'Short post, shown in full.'], empty: ['', ''] };
  function sumHTML(t) {
    const s = shownSum(t), b = BADGE[s.kind];
    return '<div class="fs-nsum" data-sum="' + esc(t.id) + '">'
      + (s.text ? '<p>' + esc(s.text).replace(/\n/g, '<br>') + '</p>' : '<p class="fs-muted">This post has no text (it may be a picture, a poll or a file).</p>')
      + (b[0] ? '<span class="fs-nbadge fs-nb-' + s.kind + '" title="' + esc(b[1]) + '">' + esc(b[0]) + (s.off && aiCfg().on && !isPast(t) ? (nw.job ? ' · AI summary coming' : ' · AI summary in the next daily update') : '') + '</span>' : '')
      + (s.note ? '<span class="fs-muted fs-nnote">' + esc(s.note) + '</span>' : '') + '</div>';
  }
  function postHTML(t) {
    const open = !!nw.open[t.id], s = shownSum(t), past = isPast(t), ev = past ? null : postEvent(t);
    return '<article class="fs-npost' + (t.announcement ? ' fs-nann' : '') + (past ? ' fs-npast' : '') + '">'
      + '<div class="fs-nmeta"><span class="fs-chip fs-chip-n">' + esc(t.community) + '</span>'
      + (t._also || []).filter((x, k, l) => x.community !== t.community && l.findIndex(y => y.community === x.community) === k).map(x => '<a class="fs-chip fs-chip-n fs-chip-also" href="' + esc(x.url) + '" target="_blank" rel="noopener" title="' + esc(T('Also posted here')) + '">' + esc(x.community) + ' ↗</a>').join('') + (past ? '<span class="fs-chip">Past</span>' : t.announcement ? '<span class="fs-chip fs-chip-a">Announcement</span>' : '') + (isFollowed(t) ? '<span class="fs-chip fs-chip-f">Following</span>' : '') + (isFlagged(t) ? '<span class="fs-chip fs-chip-flag">' + ic('flagon', 12) + ' ' + esc(T('Flagged')) + '</span>' : '') + '<span class="fs-muted">' + esc(t.by || '') + (t.by ? ' · ' : '') + esc(when(t.createdAt)) + '</span></div>'
      + '<h3>' + esc(postTitle(t)) + '</h3>' + sumHTML(t)
      + '<div class="fs-nfoot">' + flagBtn(t) + (s.kind !== 'full' && t.text ? '<button type="button" class="fs-btn fs-btn-ghost fs-btn-s" data-norig="' + esc(t.id) + '" aria-expanded="' + open + '">' + (open ? 'Hide original' : 'Show original') + '</button>' : '')
      + (ev ? calButtons(ev) + '<span class="fs-muted fs-evwhen">' + ic('cal', 14) + esc(evWhen(ev)) + (ev.location ? ' · ' + esc(ev.location) : '') + '</span>' : '')
      + '<span class="fs-muted">' + (t.replyCount ? t.replyCount + ' repl' + (t.replyCount === 1 ? 'y' : 'ies') : 'No replies') + '</span>'
      + (t._alt ? '<a class="fs-src" href="' + esc(t._alt.url) + '" target="_blank" rel="noopener">Also posted in ' + (t._alt.lang === 'fr' ? 'French' : 'English') + ' ↗</a>' : '')
      + '<a class="fs-src" href="' + esc(t.url) + '" target="_blank" rel="noopener">' + (t.dvl ? 'Open in De Vinci Learning ↗' : 'Open in Viva Engage ↗') + '</a></div>'
      + (open ? '<div class="fs-norig"><p>' + esc(t.text).replace(/\n/g, '<br>') + '</p>' + (t.replies && t.replies.length ? '<h4>Latest replies</h4>' + t.replies.map(r => '<p><b>' + esc(r.by || '') + '</b> ' + esc(r.text) + '</p>').join('') : '') + '</div>' : '')
      + '</article>';
  }
  function drawAiBar() {
    const b = $('#fs-aibar'); if (!b) return;
    const c = aiCfg(), st = nw.ai, m = AI_MODELS.find(x => x.id === c.model) || AI_MODELS[0], j = nw.job;
    const pending = pendingThreads().length + pendingDvl().length;
    let h;
    if (!c.on) h = '<span>' + ic('quiz', 18) + ' AI summaries are off: long posts show their opening lines.</span><button type="button" class="fs-btn fs-btn-s" data-aion>Turn on the AI</button>';
    else if (j) h = '<span>' + ic('quiz', 18) + (st.state === 'loading' ? ' Getting the AI ready… ' + st.pct + '%' : ' Summarizing: ' + j.done + ' of ' + j.total + ' done. Keep this tab open.') + '</span><span class="fs-prog"><i style="width:' + (st.state === 'loading' ? st.pct : Math.round(j.done / j.total * 100)) + '%"></i></span>';
    else if (st.state === 'error') h = '<span class="fs-nerr">The AI couldn’t run: ' + esc(st.text) + '</span><button type="button" class="fs-btn fs-btn-s" data-airun>Try again</button>';
    else h = '<span>' + ic('quiz', 18) + ' AI summaries by ' + esc(m.name) + ', updated ' + dailyN() + '× a day. ' + (pending ? pending + ' new post' + (pending === 1 ? '' : 's') + ' waiting (' + fmtDur(pending * perPost()) + ').' : 'Everything is summarized.') + '</span>'
      + (pending ? '<button type="button" class="fs-btn fs-btn-s" data-airun>Summarize now</button>' : '') + '<a class="fs-src" href="' + R.settings + '#ai">AI settings</a>';
    b.innerHTML = h;
  }
  function drawNews() {
    const box = $('#fs-nlist'); if (!box) return;
    const groups = (nw.data && nw.data.groups) || [];
    const chips = $('#fs-ncoms');
    const live = nw.showPast ? allThreads().filter(t => !t._dupOf) : liveThreads();
    if (chips) chips.innerHTML = ['All'].concat(groups.filter(g => live.some(t => t.communityId === g.id || inCom(t, g.name))).map(g => g.name)).map(c => '<button type="button" class="fs-fchip fs-achip" data-ncom="' + esc(c) + '" aria-pressed="' + (nw.com === c) + '">' + esc(c) + '</button>').join('');
    const q = fold(nw.q.trim());
    const list = live.filter(t => (nw.com === 'All' || inCom(t, nw.com)) && (!q || fold(postTitle(t) + ' ' + t.text + ' ' + t.by + ' ' + t.community + ' ' + (t._also || []).map(x => x.community).join(' ')).includes(q)));
    const nPast = allThreads().filter(t => !t._dupOf && isPast(t)).length;
    const errs = groups.filter(g => g.error);
    box.innerHTML = (errs.length ? '<p class="fs-muted">Couldn’t read ' + errs.length + ' communit' + (errs.length === 1 ? 'y' : 'ies') + ': ' + esc(errs.map(g => g.name || 'unknown').join(', ')) + '.</p>' : '')
      + '<div class="fs-nbar"><p class="fs-count" role="status">' + list.length + ' post' + (list.length === 1 ? '' : 's') + '</p>'
      + (nPast ? '<button type="button" class="fs-linkbtn" data-npast aria-pressed="' + !!nw.showPast + '">' + (nw.showPast ? 'Hide' : 'Show') + ' ' + nPast + ' post' + (nPast === 1 ? '' : 's') + ' about things already over</button>' : '') + '</div>'
      + (list.length ? '<div class="fs-nlist">' + list.map(postHTML).join('') + '</div>' : empty(q ? 'No post matches.' : nw.data ? 'Nothing coming up in your communities.' : 'No posts yet: refresh from Viva Engage.'));
  }
  function newsTop() {
    const at = nw.data && nw.data.at;
    return '<div class="fs-nbar"><span class="fs-muted">' + (nw.refreshing ? '<span class="fs-spin" aria-hidden="true"></span> Reading your Viva Engage communities… (a background tab opens for a moment)' : nw.signin ? esc(T('Waiting for you to sign in to Viva Engage.')) : nw.err ? '<span class="fs-nerr">' + esc(nw.err) + '</span>' : at ? 'Updated ' + esc(when(at)).replace(/^Today, /, 'today at ') : 'Not loaded yet') + '</span>'
      + '<button type="button" class="fs-btn" data-nrefresh' + (nw.refreshing ? ' disabled' : '') + '>' + ic('refresh', 18) + 'Refresh from Viva Engage</button></div>';
  }
  const ENGAGE_ERR = { 'signed-out': 'You’re signed out of Viva Engage. Open engage.cloud.microsoft, sign in with your school account, then refresh Campus news.', 'not-ready': 'Viva Engage didn’t load in time. Check you’re signed in at engage.cloud.microsoft and try again.', 'no-answer': 'Viva Engage didn’t answer. Reload the extension or open engage.cloud.microsoft once, then try again.' };
  async function refreshNews() {
    if (!HAS_EXT || nw.refreshing) return false;
    nw.refreshing = true; nw.err = ''; nw.signin = false; const tb = $('#fs-ntop'); if (tb) tb.innerHTML = newsTop();
    const res = await new Promise(r => { try { chrome.runtime.sendMessage({ fs: 'engage-refresh' }, x => { void chrome.runtime.lastError; r(x || { error: 'no-answer' }); }); } catch (e) { r({ error: String(e) }); } });
    nw.refreshing = false;
    if (res.error === 'signed-out') { nw.err = ''; nw.signin = true; if (aiCfg().on) needSignIn('engage'); }
    else if (res.error) nw.err = ENGAGE_ERR[res.error] || ('Couldn’t read Viva Engage: ' + res.error);
    else { await loadSaved(); nw.data = await store.get('fs.engage'); store.set('fs.sums', pruneSums()); }
    if (current === 'news') { const t2 = $('#fs-ntop'); if (t2) t2.innerHTML = newsTop(); drawNews(); drawAiBar(); }
    return !res.error;
  }
  PAGES.news.render = async () => {
    main().innerHTML = head('Campus news', 'What’s coming up in your Viva Engage communities: one post per thread, summarized on this computer.')
      + '<div id="fs-ntop">' + newsTop() + '</div><div class="fs-aibar" id="fs-aibar"></div>'
      + '<div class="fs-afilter"><input id="fs-nq" type="search" placeholder="Search posts" value="' + esc(nw.q) + '" aria-label="Search posts"><div class="fs-chips" role="group" aria-label="Community" id="fs-ncoms"></div></div>'
      + '<div id="fs-nlist">' + loading('Loading saved posts…') + '</div>';
    if (!HAS_EXT) { $('#fs-nlist').innerHTML = empty('This page needs the extension.'); return; }
    await loadSaved();
    const tp = $('#fs-ntop'); if (tp) tp.innerHTML = newsTop();
    drawAiBar(); drawNews();
    if (!nw.data && !nw.refreshing) { if (await refreshNews()) runSummaries(); }
  };
  if (HAS_EXT && chrome.storage.onChanged) chrome.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch['fs.engage'] && !nw.refreshing) { nw.data = ch['fs.engage'].newValue; if (current === 'news') { drawNews(); drawAiBar(); } } });

  // ---------- DE VINCI LEARNING: announcements from this semester's courses ----------
  const DVL_URL = 'https://learning.devinci.fr';
  const dvl = { data: null, busy: false, err: '' };
  const htmlDoc = h => new DOMParser().parseFromString(h, 'text/html');
  const deent = s => { const d = htmlDoc('<p>' + String(s || '') + '</p>'); return d.body.textContent; };
  function blockText(el) {
    const c = el.cloneNode(true);
    c.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
    c.querySelectorAll('p,div,li,h1,h2,h3,h4,tr').forEach(b => b.append('\n'));
    return c.textContent.replace(/[ \t ]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  }
  async function currentCodes() {
    const ys = await F.courses(); const y = ys[0]; if (!y) return new Set();
    const now = new Date(), terms = [...new Set(y.units.map(u => u.term))];
    const term = terms.find(t => y.units.some(u => u.term === t && u.courses.some(c => { const d = parseFrDate(c.last); return d && d >= now; }))) || terms[terms.length - 1];
    return new Set(y.units.filter(u => u.term === term).flatMap(u => u.courses.map(c => c.code)).filter(Boolean));
  }
  async function refreshDvl() {
    if (!HAS_EXT || dvl.busy) return false;
    dvl.busy = true; dvl.err = ''; dvl.signin = false; drawDvlBox();
    try {
      const codes = await currentCodes();
      const en = await sendBg({ fs: 'dvl-ajax', name: 'core_course_get_enrolled_courses_by_timeline_classification', args: { offset: 0, limit: 0, classification: 'inprogress', sort: 'fullname' } });
      if (en.error) throw new Error(en.error);
      const courses = en.data.courses.filter(c => codes.has(c.shortname) || [...codes].some(k => (c.fullname || '').includes('(' + k + ')')));
      const old = (await store.get('fs.dvl')) || {};
      const forums = old.forums || {}, prev = old.items || [], items = [];
      const since = Date.now() - 60 * 864e5;
      for (const c of courses) {
        const name = deent(c.fullname).replace(/\s*\([A-Z0-9-]+\)\s*$/, '');
        let cm = forums[c.id];
        if (cm === undefined) {
          const p = await sendBg({ fs: 'dvl-get', path: '/course/view.php?id=' + c.id }); if (p.error) throw new Error(p.error);
          const links = [...htmlDoc(p.text).querySelectorAll('a[href*="/mod/forum/view.php?id="]')];
          const a = links.find(x => /annonce|announcement|news|nouvelles/i.test(x.textContent)) || links[0];
          cm = a ? new URL(a.getAttribute('href'), DVL_URL).searchParams.get('id') : null;
          forums[c.id] = cm;
        }
        if (!cm) continue;
        const p = await sendBg({ fs: 'dvl-get', path: '/mod/forum/view.php?id=' + cm }); if (p.error) throw new Error(p.error);
        const rows = [...htmlDoc(p.text).querySelectorAll('[data-region="discussion-list-item"], tr.discussion')].map(r => {
          const a = r.querySelector('a[href*="discuss.php"]'), t = r.querySelector('[data-timestamp]'), tm = r.querySelector('time[datetime]');
          const d = a ? new URL(a.getAttribute('href'), DVL_URL).searchParams.get('d') : null;
          const ts = t ? +t.getAttribute('data-timestamp') : tm ? Math.round(new Date(tm.getAttribute('datetime')) / 1000) : 0;
          return d ? { d, title: a.textContent.replace(/\s+/g, ' ').trim(), ts } : null;
        }).filter(r => r && r.ts * 1000 >= since).sort((a, b) => b.ts - a.ts).slice(0, 8);
        for (const r of rows) {
          let it = prev.find(i => i.d === r.d && i.ts === r.ts);
          if (!it) {
            const q = await sendBg({ fs: 'dvl-get', path: '/mod/forum/discuss.php?d=' + r.d }); if (q.error) throw new Error(q.error);
            const post = htmlDoc(q.text).querySelector('[data-region="post"], .forum-post-container, .forumpost');
            const body = post && (post.querySelector('.post-content-container') || post.querySelector('[data-region-content="forum-post-core"]'));
            const head = post && post.querySelector('header, [data-region-content="forum-post-core-header"]');
            const by = head ? ((/\b(?:par|by)\s+(.+?),\s/.exec(head.textContent.replace(/\s+/g, ' ')) || [])[1] || '') : '';
            it = { d: r.d, ts: r.ts, title: r.title, text: body ? blockText(body).slice(0, 6000) : '', by };
          }
          items.push(Object.assign({}, it, { course: name, code: c.shortname, title: r.title }));
        }
      }
      items.sort((a, b) => b.ts - a.ts);
      // new documents (files, folders, links, pages) from each course's "Recent activity" page.
      // It lists what changed since a date but not when: first run asks for the last 7, 14 and 30 days to place them,
      // then each refresh asks only since the last check, so a new item is dated by when it first appeared.
      const now = Date.now(), docs = (old.docs || []).filter(x => now - x.ts < 30 * 864e5), seenDoc = new Set((old.docSeen || []).concat(docs.map(x => x.id)));
      const first = !old.docsAt, wins = first ? [7, 14, 30] : [Math.max(1, Math.ceil((now - old.docsAt) / 864e5) + 1)];
      for (const c of courses) {
        const name = deent(c.fullname).replace(/\s*\([A-Z0-9-]+\)\s*$/, '');
        for (const days of wins) {
          const p = await sendBg({ fs: 'dvl-get', path: '/course/recent.php?id=' + c.id + '&date=' + Math.floor((first ? now - days * 864e5 : old.docsAt - 3600e3) / 1000) });
          if (p.error) { if (/signed-out/.test(p.error)) throw new Error(p.error); break; }
          htmlDoc(p.text).querySelectorAll('#region-main .box, [role=main] .box').forEach(box => {
            const sec = box.querySelector('h3, h4') ? box.querySelector('h3, h4').textContent.replace(/\s+/g, ' ').trim() : '';
            box.querySelectorAll('li').forEach(li => {
              const a = li.querySelector('a[href*="/mod/"]'); if (!a) return;
              const m = /\/mod\/(resource|folder|url|page|book)\/view\.php\?id=(\d+)/.exec(a.getAttribute('href')); if (!m) return;
              const id = m[2]; if (seenDoc.has(id)) return; seenDoc.add(id);
              const ts = first ? now - (days === 7 ? 3.5 : days === 14 ? 10.5 : 22) * 864e5 : now;
              docs.push({ id, kind: m[1], title: a.textContent.replace(/\s+/g, ' ').trim(), course: name, code: c.shortname, section: sec, url: new URL(a.getAttribute('href'), DVL_URL).href, ts, within: first ? days : 0 });
            });
          });
        }
      }
      docs.sort((a, b) => b.ts - a.ts);
      dvl.data = { at: now, items, courses: courses.length, docs };
      await store.set('fs.dvl', { at: dvl.data.at, items, forums, courses: courses.length, docs, docsAt: now, docSeen: [...seenDoc].slice(-3000) });
      return true;
    } catch (e) {
      // with the AI turned off, course announcements are never summarized: a failed read stays quiet (no message, no
      // sign-in request from Mallow) and the last saved announcements stay on screen
      if (!aiCfg().on) { dvl.err = ''; dvl.signin = false; return false; }
      if (/signed-out/.test(e.message)) { dvl.err = ''; dvl.signin = true; needSignIn('dvl'); }
      else dvl.err = T('Couldn’t read De Vinci Learning:') + ' ' + e.message;
      return false;
    } finally { dvl.busy = false; drawDvlBox(); }
  }
  const dvlThreads = () => ((dvl.data && dvl.data.items) || []).map(i => ({ id: 'dvl-' + i.d, community: i.course, communityId: 'dvl', by: i.by, title: i.title, text: i.text, createdAt: new Date(i.ts * 1000).toISOString(), updatedAt: new Date(i.ts * 1000).toISOString(), url: DVL_URL + '/mod/forum/discuss.php?d=' + i.d, dvl: true }));
  const pendingDvl = () => dvlThreads().filter(t => !nw.sums[sumKey(t)] && !quickSum(t));
  async function loadDvl() { if (!dvl.data && HAS_EXT) dvl.data = await store.get('fs.dvl'); }

  // --- new DVL documents
  const DOC_KIND = { resource: 'File', folder: 'Folder', url: 'Link', page: 'Page', book: 'Book' };
  const docWhen = d => d.within ? T('in the last ' + d.within + ' days') : when(new Date(d.ts).toISOString());
  const dvlDocs = () => (dvl.data && dvl.data.docs) || [];
  const docLI = d => '<li class="fs-ddoc"><a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + ic(d.kind === 'url' ? 'link' : 'doc', 18) + '<span><b>' + esc(d.title) + '</b><small>' + esc(T(DOC_KIND[d.kind] || 'File')) + ' · ' + esc(d.course) + (d.section ? ' · ' + esc(d.section) : '') + ' · ' + esc(docWhen(d)) + '</small></span></a></li>';
  function dvlBoxHTML() {
    if (!HAS_EXT) return empty('This needs the extension.');
    if (dvl.busy) return loading('Reading announcements from De Vinci Learning…');
    const list = dvlThreads().filter(t => Date.now() - new Date(t.createdAt) < 30 * 864e5 && !isPast(t) && !isFlagged(t)).slice(0, 10);
    const clip = (x, n) => x.length > n ? x.slice(0, n).replace(/\s+\S*$/, '') + '…' : x;
    const top = dvl.signin ? '<p class="fs-muted fs-mb">' + esc(T('Waiting for you to sign in to De Vinci Learning.')) + '</p>' : dvl.err ? '<p class="fs-nerr fs-mb">' + esc(dvl.err) + '</p>' : '';
    if (!dvl.data) return top + '<p class="fs-muted fs-mb">' + (aiCfg().on ? T('Announcements from this semester’s courses appear here, summarized by the AI.') : T('Announcements from this semester’s courses appear here once you load them.')) + '</p><button type="button" class="fs-btn fs-btn-s" data-hreload="dvl">' + ic('refresh', 16) + 'Load from De Vinci Learning</button>';
    const docs = dvlDocs().filter(d => Date.now() - d.ts < 14 * 864e5).slice(0, 8);
    const docsHTML = docs.length ? '<h3 class="fs-ddoch">' + T('New documents') + '</h3><ul class="fs-ddocs">' + docs.map(docLI).join('') + '</ul>' : '';
    if (!list.length) return top + empty('No announcements in your courses in the last 30 days.') + docsHTML;
    return top + '<ul class="fs-hnews">' + list.map(t => {
      const s = shownSum(t), body = s.kind === 'ai' ? s.text : extractive(t.text), first = sentences(body).slice(0, 2).join(' ');
      return hnItem({ href: t.url, ext: true, title: clip(t.title, 90), sum: first, meta: esc(t.community) + (t.by ? ' · ' + esc(t.by) : '') + ' · ' + esc(when(t.createdAt)) + (s.kind === 'ai' ? ' · ' + T('AI summary') : ''), extra: flagBtn(t, true) });
    }).join('') + '</ul>' + docsHTML;
  }
  function drawDvlBox() { const b = $('#fs-dvlbox'); if (b) b.innerHTML = dvlBoxHTML(); drawDvlPage(); }


  // ---------- COURSE ANNOUNCEMENTS page (School life): every DVL announcement of this semester ----------
  const dv = { q: '', course: 'All', showPast: false };
  async function refreshAll() {
    const [a, b] = await Promise.all([refreshNews(), refreshDvl()]);
    if (a || b) runSummaries();
  }
  function dvlTop() {
    const at = dvl.data && dvl.data.at;
    return '<div class="fs-nbar"><span class="fs-muted">' + (dvl.busy ? '<span class="fs-spin" aria-hidden="true"></span> ' + T('Reading announcements from De Vinci Learning…') : dvl.signin ? esc(T('Waiting for you to sign in to De Vinci Learning.')) : dvl.err ? '<span class="fs-nerr">' + esc(dvl.err) + '</span>' : at ? 'Updated ' + esc(when(at)).replace(/^Today, /, 'today at ') + ' · with Campus news' : 'Not loaded yet') + '</span>'
      + '<button type="button" class="fs-btn" data-dvlrefresh' + (dvl.busy ? ' disabled' : '') + '>' + ic('refresh', 18) + 'Refresh announcements</button></div>';
  }
  function drawDvlPage() {
    const top = $('#fs-dtop'); if (top) top.innerHTML = dvlTop();
    const box = $('#fs-dlist'); if (!box) return;
    const all = dvlThreads(), live = dv.showPast ? all : all.filter(t => !isPast(t));
    const courses = [...new Set(live.map(t => t.community).concat(dvlDocs().map(d => d.course)))].sort((a, b) => a.localeCompare(b));
    if (!courses.includes(dv.course)) dv.course = 'All';
    const chips = $('#fs-dcourses');
    if (chips) chips.innerHTML = ['All'].concat(courses).map(c => '<button type="button" class="fs-fchip fs-achip" data-dcourse="' + esc(c) + '" aria-pressed="' + (dv.course === c) + '">' + esc(c) + '</button>').join('');
    const q = fold(dv.q.trim());
    const list = live.filter(t => (dv.course === 'All' || t.community === dv.course) && (!q || fold(t.title + ' ' + t.text + ' ' + t.by + ' ' + t.community).includes(q)));
    const nPast = all.filter(isPast).length;
    const docs = dvlDocs().filter(d => (dv.course === 'All' || d.course === dv.course) && (!q || fold(d.title + ' ' + d.course + ' ' + d.section).includes(q)));
    const docsCard = docs.length ? '<section class="fs-card fs-ddocard"><div class="fs-card-h"><h2>' + T('New documents') + '</h2><span class="fs-muted">' + T('Files, folders and links added to your courses in the last 30 days') + '</span></div><ul class="fs-ddocs">' + docs.slice(0, dv.allDocs ? 200 : 8).map(docLI).join('') + '</ul>'
      + (docs.length > 8 && !dv.allDocs ? '<button type="button" class="fs-linkbtn" data-ddocsall>' + T('Show all ' + docs.length + ' documents') + '</button>' : '') + '</section>' : '';
    box.innerHTML = docsCard + '<div class="fs-nbar"><p class="fs-count" role="status">' + list.length + ' announcement' + (list.length === 1 ? '' : 's') + '</p>'
      + (nPast ? '<button type="button" class="fs-linkbtn" data-dpast aria-pressed="' + dv.showPast + '">' + (dv.showPast ? 'Hide' : 'Show') + ' ' + nPast + ' announcement' + (nPast === 1 ? '' : 's') + ' about things already over</button>' : '') + '</div>'
      + (list.length ? '<div class="fs-nlist">' + list.map(postHTML).join('') + '</div>' : empty(q ? 'No announcement matches.' : dvl.data ? 'No announcements in your courses in the last 60 days.' : 'Not loaded yet: use Refresh announcements.'));
  }
  PAGES.dvl.render = async () => {
    main().innerHTML = head('Course announcements', 'Announcements and new documents from this semester’s De Vinci Learning courses, summarized on this computer. They update together with Campus news.', '<a class="fs-btn fs-btn-ghost" href="' + DVL_URL + '/my/courses.php" target="_blank" rel="noopener">' + ic('ext', 16) + 'Open DVL</a>')
      + '<div id="fs-dtop"></div><div class="fs-aibar" id="fs-aibar"></div>'
      + '<div class="fs-afilter"><input id="fs-dq" type="search" placeholder="Search announcements" value="' + esc(dv.q) + '" aria-label="Search announcements"><div class="fs-chips" role="group" aria-label="Course" id="fs-dcourses"></div></div>'
      + '<div id="fs-dlist">' + loading('Loading saved announcements…') + '</div>';
    if (!HAS_EXT) { $('#fs-dlist').innerHTML = empty('This page needs the extension.'); return; }
    await loadSaved(); await loadDvl();
    drawAiBar(); drawDvlPage();
    if (!dvl.data && !dvl.busy) refreshAll();
  };
  if (HAS_EXT && chrome.storage.onChanged) chrome.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch['fs.dvl'] && !dvl.busy) { dvl.data = ch['fs.dvl'].newValue; drawDvlBox(); } });

  // ---------- Search (every portal page from the menu, courses, documents) ----------
  let hits = [], sel = 0;
  async function searchIndex() {
    const out = [], seen = new Set();
    const add = x => { const k = x.t.toLowerCase() + '|' + String(x.href || '').replace(/\/+(\?|$)/, '$1'); if (!seen.has(k)) { seen.add(k); out.push(x); } };
    Object.keys(PAGES).filter(k => k !== 'lantern' || gamesOn().length > 1).forEach(k => add({ t: PAGES[k].label, sub: PAGES[k].group || 'Page', href: R[k], icon: PAGES[k].icon }));
    gamesOn().forEach(id => add({ t: gameName(id), sub: T('Games'), href: gameHref(id), icon: 'lantern' }));
    const sm = sortedMenu();
    sm.groups.forEach(g => { let h = ''; g.items.forEach(it => { if (it.header) h = it.header; else add({ t: it.label, sub: g.label + (h ? ' › ' + h : ''), href: it.href, ext: it.ext, icon: it.ext ? 'ext' : 'link' }); }); });
    sm.account.forEach(it => add({ t: it.label, sub: 'My account', href: it.href, icon: 'user' }));
    QUICK.concat(myQuick()).forEach(q => add({ t: q.label, sub: 'Quick access', href: q.href, ext: q.ext, icon: q.ext ? 'ext' : 'link' }));
    try { await loadDvl(); dvlThreads().filter(t => !isPast(t)).forEach(t => add({ t: t.title, sub: 'Course announcements · ' + t.community, href: R.dvl, icon: 'news' })); } catch (e) {}
    try { if (!nw.data) nw.data = await store.get('fs.engage'); liveThreads().forEach(t => add({ t: postTitle(t), sub: 'Campus news · ' + t.community, href: R.news, icon: 'news' })); } catch (e) {}
    (window.FS_ASSOS || []).forEach(x => add({ t: x.name, sub: 'Association · ' + x.cat, href: R.associations, icon: 'people' }));
    try { (await F.courses())[0].units.forEach(u => u.courses.forEach(c => add({ t: c.name, sub: 'Course · ' + u.name, href: R.courses, icon: 'book' }))); } catch (e) {}
    try { (await F.documents()).forEach(b => (b.groups || []).forEach(g => g.items.forEach(i => add({ t: i.title, sub: 'Document', href: i.href, ext: true, icon: 'doc' })))); } catch (e) {}
    return out;
  }
  async function doSearch() {
    const q = $('#fs-q').value.trim().toLowerCase(), res = $('#fs-results');
    const idx = await searchIndex();
    hits = (q ? idx.map(x => ({ x, s: x.t.toLowerCase().startsWith(q) ? 3 : x.t.toLowerCase().includes(q) ? 2 : x.sub.toLowerCase().includes(q) ? 1 : 0 })).filter(a => a.s).sort((a, b) => b.s - a.s).map(a => a.x) : idx.filter(x => !/^(Course|Document|Campus news ·)/.test(x.sub))).slice(0, 12);
    sel = Math.min(sel, Math.max(0, hits.length - 1));
    res.innerHTML = hits.length ? hits.map((h, i) => '<li role="option" id="fs-r' + i + '" data-i="' + i + '" aria-selected="' + (i === sel) + '">' + ic(h.icon, 18) + '<span>' + esc(h.t) + '</span><small>' + esc(h.sub) + '</small></li>').join('') : '<li class="fs-noresult">Nothing matches.</li>';
    if (hits.length) $('#fs-q').setAttribute('aria-activedescendant', 'fs-r' + sel); else $('#fs-q').removeAttribute('aria-activedescendant');
    const s = $('#fs-r' + sel); if (s) s.scrollIntoView({ block: 'nearest' });
  }
  const openSearch = () => { const p = $('#fs-search'); p.hidden = false; $('#fs-q').value = ''; sel = 0; doSearch(); $('#fs-q').focus(); };
  const closeSearch = () => { const p = $('#fs-search'); if (!p.hidden) { p.hidden = true; $('#fs-search-btn').focus(); } };
  function pick(i) {
    const h = hits[i]; if (!h) return;
    closeSearch();
    if (h.ext) window.open(h.href, '_blank', 'noopener'); else go(h.href);
  }

  // ---------- Navigation ----------
  function go(href, replace) {
    const v = mode === 'native' ? F.viewFor(href) : null;
    if (!v) { location.href = href; return; }
    const u = new URL(href, location.origin);
    history[replace ? 'replaceState' : 'pushState']({ fs: 1 }, '', u.pathname + u.search);
    show(v);
  }
  function show(v) {
    current = v;
    document.title = T(PAGES[v].label) + ' · Mallow for DVHE';
    drawMenus(); setDrawer(false); closeDD(); closePop();
    main().innerHTML = loading();
    PAGES[v].render();
    window.scrollTo(0, 0);
  }

  // ---------- Building the page ----------
  function addHead() {
    const h = document.head || document.documentElement.appendChild(document.createElement('head'));
    if (!document.querySelector('meta[name=viewport]')) { const m = document.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width, initial-scale=1'; h.appendChild(m); }
    const s = document.createElement('style'); s.id = 'fs-style'; s.textContent = (window.FS_FONT_CSS || '') + window.FS_CSS + (mode === 'skin' ? window.FS_SKIN_CSS : ''); h.appendChild(s);
  }
  // ---- French interface: every text node and label the extension draws goes through the translation table
  const I18N_SKIP = '.fs-skinned:not(.fs-rt):not(.fs-rf)';
  const I18N_CONTENT = '.fs-nsum p,.fs-norig,.fs-npost h3,.fs-hnews a > b,.fs-hnews a > span,.fs-ev,.fs-blk,.fs-agi,.fs-mod-h > span,.fs-row > span:first-child,.fs-qlist,.fs-qmine,.fs-rf-room b,.fs-rt-room';
  function i18nNode(n) {
    const el = n.nodeType === 3 ? n.parentElement : n;
    if (!el || el.closest('script,style,textarea,[contenteditable]')) return;
    const inSkin = el.closest('.fs-skinned') && !el.closest('.fs-rt,.fs-rf');
    if (inSkin) return;
    const exactOnly = !!el.closest(I18N_CONTENT), D = window.FS_I18N.fr;
    const one = v => { const k = v.replace(/\s+/g, ' ').trim(); if (!k || !/[A-Za-z]/.test(k)) return null; const out = exactOnly ? (D.E[k] || null) : D.tr(k); return out && out !== k ? v.match(/^\s*/)[0] + out + v.match(/\s*$/)[0] : null; };
    if (n.nodeType === 3) { const r = one(n.textContent); if (r != null) n.textContent = r; return; }
    ['title', 'placeholder', 'aria-label'].forEach(a => { const v = n.getAttribute && n.getAttribute(a); if (v) { const r = one(v); if (r != null) n.setAttribute(a, r); } });
  }
  function i18nTree(root) {
    if (!FR || !window.FS_I18N || !root) return;
    if (root.nodeType === 3) return i18nNode(root);
    if (root.nodeType !== 1 || (root.closest('.fs-skinned') && !root.closest('.fs-rt,.fs-rf') && !root.querySelector('.fs-rt,.fs-rf'))) return;
    i18nNode(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) i18nNode(n);
  }
  function i18nStart() {
    if (!FR || !window.FS_I18N) return;
    const root = $('#fs'); if (!root) return;
    document.documentElement.lang = 'fr';
    i18nTree(root);
    new MutationObserver(list => list.forEach(m => {
      if (m.type === 'childList') m.addedNodes.forEach(i18nTree);
      else if (m.type === 'characterData') i18nNode(m.target);
      else if (m.type === 'attributes') i18nNode(m.target);
    })).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] });
    const tt = document.querySelector('title');
    const fixTitle = () => { const t = T(document.title); if (t !== document.title) document.title = t; };
    fixTitle(); if (tt) new MutationObserver(fixTitle).observe(tt, { childList: true, characterData: true, subtree: true });
  }

  F.onLang = v => { if (v !== LANG && document.getElementById('fs')) { try { FS_LS.removeItem('fellowship.menu'); } catch (e) {} F.clear(); location.reload(); } };
  async function setPortalLang(v) {
    try { await fetch('/student/upload.php', { method: 'POST', credentials: 'include', headers: { 'X-Requested-With': 'XMLHttpRequest' }, body: new URLSearchParams({ act: 'chg_lang', lang: v }) }); } catch (e) {}
    try { FS_LS.setItem('fellowship.lang', v); FS_LS.removeItem('fellowship.menu'); } catch (e) {}
    F.clear(); location.reload();
  }
  // ---------- Class reminders: 15 minutes before each class (or exam), Mallow says what and where ----------
  // Checked every 30 s while a portal page is open; each class is announced once, whichever tab sees it first.
  const REMIND_MIN = 15;
  let remindT = 0;
  async function classReminders() {
    clearTimeout(remindT); remindT = setTimeout(classReminders, 30000);
    if (!HAS_EXT || settings.remind === false || document.hidden && !document.hasFocus()) return;
    let tt; try { tt = await F.timetable(); } catch (e) { return; }
    const now = Date.now(), soon = tt.filter(e => e.kind !== 'mine' && e.start - now > 0 && e.start - now <= REMIND_MIN * 60000);
    if (!soon.length) return;
    const done = (await store.get('fs.reminded')) || {}, e = soon.find(x => !done[x.id + '@' + (+x.start)]);
    if (!e) return;
    Object.keys(done).forEach(k => { if (now - done[k] > 2 * 864e5) delete done[k]; });   // keep the list short
    done[e.id + '@' + (+e.start)] = now; await store.set('fs.reminded', done);
    const mins = Math.max(1, Math.round((e.start - now) / 60000)), online = isOnline(e) && e.kind !== 'exam';
    const where = online ? T('Online') + (e.zoom ? ' · <a href="' + esc(e.zoom) + '" target="_blank" rel="noopener">' + T('Join on Zoom') + '</a>' : '') : e.room ? esc(String(e.room).replace(/,(?=\S)/g, ', ')) : '';
    const html = '<b>' + ic('clock', 18) + ' ' + esc(T(e.kind === 'exam' ? (e.kholle ? 'Kholle in {n} min' : 'Exam in {n} min') : 'Class in {n} min').replace('{n}', mins)) + '</b>'
      + '<p><strong>' + esc(e.title) + '</strong>' + (evType(e) ? ' · ' + esc(evType(e)) : '') + '<br>' + hm(e.start) + ' – ' + hm(e.end) + (where ? ' · ' + where : '') + '</p>';
    if (!(window.FS_MALLOW && window.FS_MALLOW.active() && window.FS_MALLOW.say(html, 120000))) toast(html, 60000);
  }
  F.classReminders = classReminders;
  function wire() {
    loadWallImg();
    applySettings();
    drawQuick();
    i18nStart();
    setTimeout(() => { dailyUpdate().catch(e => console.warn('daily update', e)); }, 1500);
    setTimeout(classReminders, 2500);
    // validated classes from earlier pages, then a quiet look at any "Validate my presence" button that appears
    presLoad().then(d => { if (Object.keys(d).length) document.querySelectorAll('[data-presence]').forEach(b => { if (presDone[b.getAttribute('data-presence')]) b.outerHTML = presChip(); }); }).catch(() => {});
    setInterval(() => { if (document.querySelector('[data-presence-wait]:not([data-presence-late])')) presWatch(); }, 2 * 60e3);
    new MutationObserver(() => { if (document.querySelector('[data-presence], [data-presence-wait]')) presWatch(); }).observe(document.getElementById('fs') || document.body, { childList: true, subtree: true });
    setTimeout(() => { ghCheck().catch(() => {}); }, 6000);
    drawMenus();
    F.dashboard().then(d => { const a = $('#fs-avatar'); a.textContent = initials(d.name); a.setAttribute('aria-label', d.name + ' · my account'); a.title = d.name; }).catch(() => {});
    F.menu().then(m => { if (m && m.groups.length) { MENU = m; drawMenus(); } }).catch(() => {});
    const root = $('#fs');
    root.addEventListener('input', e => {
      const bp = e.target.closest && e.target.closest('[data-bannerpick]'); if (!bp) return;
      settings.banner = bp.value; saveSettings();
      document.querySelectorAll('.fs-bannerb').forEach(b => b.setAttribute('aria-checked', String(b.classList.contains('fs-bcustom')))); refreshSetSum();
    });
    root.addEventListener('change', e => {
      const wf = e.target.closest && e.target.closest('[data-wallfile]'); if (wf && wf.files[0]) { setWallImage(wf.files[0]); return; }
      const pf = e.target.closest && e.target.closest('[data-packfile]'); if (pf && pf.files[0]) { importPack(pf.files[0]); pf.value = ''; return; }
      const lf = e.target.closest && e.target.closest('[data-lpfile]'); if (lf && lf.files[0]) { importLantern(lf.files[0]); lf.value = ''; return; }
      const ls = e.target.closest && e.target.closest('[data-lpsave]'); if (ls && ls.files[0]) { lanternImportSave(ls.files[0]); ls.value = ''; return; }
      const p = e.target.closest && e.target.closest('[data-qpick]'); if (!p) return;
      const o = p.form.querySelector('[data-qother]'), other = p.value === 'url';
      o.hidden = !other; p.form.querySelector('[data-qerr]').hidden = true;
      if (other) p.form.label.focus();
    });
    root.addEventListener('submit', e => {
      const f = e.target.closest('[data-qform]'); if (!f) return;
      e.preventDefault();
      const err = f.querySelector('[data-qerr]'), pick = f.pick ? f.pick.value : 'url';
      let item;
      if (pick === 'url') {
        const href = normURL(f.href.value), label = f.label.value.trim();
        if (!href || !label) { err.textContent = T(!label ? 'Give the link a name.' : 'Enter a web address, for example https://devinci.jobteaser.com'); err.hidden = false; return; }
        item = { label, href };
      } else if (pick !== '' && QOPTS[+pick]) { const o = QOPTS[+pick]; item = { label: T(o.label).slice(0, 40), href: normURL(o.href) || o.href, group: o.group }; }
      else { err.textContent = T('Choose a page in the list.'); err.hidden = false; return; }
      err.hidden = true;
      saveQuick(readQuick().concat([item])); drawQuick();
      if (current === 'settings' && mode === 'native') { PAGES.settings.render(); const q = $('#quick'); if (q) q.scrollIntoView({ block: 'start' }); const n = $('[data-qform] [name=pick]'); if (n) n.focus({ preventScroll: true }); }
    });
    root.addEventListener('click', e => { if (current === 'home') homeClick(e); });
    root.addEventListener('change', e => { if (current === 'home') homeChange(e); });
    root.addEventListener('pointerdown', homeDown); root.addEventListener('pointermove', homeMove);
    root.addEventListener('pointerup', homeUp); root.addEventListener('pointercancel', homeUp);
    root.addEventListener('keydown', e => { if (current === 'home') homeKey(e); });
    root.addEventListener('click', e => {
      const t = e.target;
      const dd = t.closest('[data-dd]');
      if (dd) { const open = dd.getAttribute('aria-expanded') !== 'true'; closeDD(dd); dd.setAttribute('aria-expanded', String(open)); $('#' + dd.getAttribute('aria-controls')).hidden = !open; return; }
      if (!t.closest('.fs-ddmenu')) closeDD();
      const a = t.closest('a[href]');
      if (a && !a.target && !e.metaKey && !e.ctrlKey && !e.shiftKey && a.getAttribute('href') !== '#' && mode === 'native' && F.viewFor(a.href)) { e.preventDefault(); go(a.href); return; }
      if (t.closest('#fs-menu') || t.closest('#fs-more')) setDrawer(true);
      else if (t.closest('#fs-scrim') || t.closest('[data-close-drawer]')) setDrawer(false);
      else if (t.closest('#fs-search-btn')) openSearch();
      else if (t.id === 'fs-search') closeSearch();
      else if (t.closest('#fs-refresh')) { F.clear(); if (mode === 'native') show(current); else location.reload(); }
      else if (t.closest('#fs-mallowsw')) { const b = t.closest('#fs-mallowsw'), on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on)); settings.mallow = on; saveSettings(); if (window.FS_MALLOW) window.FS_MALLOW.setEnabled(on); }
      else if (t.closest('button[data-banner]')) { settings.banner = t.closest('button[data-banner]').dataset.banner; saveSettings(); document.querySelectorAll('.fs-bannerb').forEach(b => b.setAttribute('aria-checked', String(b.dataset && b.dataset.banner === settings.banner))); refreshSetSum(); }
      else if (t.closest('button[data-bstyle]')) { settings.bannerStyle = t.closest('button[data-bstyle]').dataset.bstyle; saveSettings(); document.querySelectorAll('[data-bstyle]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bstyle === settings.bannerStyle))); refreshSetSum(); }
      else if (t.closest('[data-egg]')) { if (window.FS_MALLOW_RUN) window.FS_MALLOW_RUN.open({ T, coat: settings.mallowCoat || 'havana' }); }
      else if (t.closest('[data-packadd]')) { const f = $('[data-packfile]'); if (f) f.click(); }
      else if (t.closest('[data-lpadd]')) { const f = $('[data-lpfile]'); if (f) f.click(); }
      else if (t.closest('[data-lpexp]')) lanternExport(t.closest('[data-lpexp]').dataset.lpexp);
      else if (t.closest('[data-lpimp]')) { importFor = t.closest('[data-lpimp]').dataset.lpimp; const f = $('[data-lpsave]'); if (f) f.click(); }
      else if (t.closest('[data-lpreset]') || t.closest('[data-lprest]')) {
        const b = t.closest('[data-lpreset], [data-lprest]'), reset = b.hasAttribute('data-lpreset'), gid = b.dataset.lpreset || b.dataset.lprest;
        if (b.dataset.armed) { if (reset) lanternReset(gid); else lanternRestore(gid); return; }
        const sp = b.querySelector('span'), was = sp.textContent; b.dataset.armed = '1'; b.classList.add('fs-btn-warn'); sp.textContent = T(reset ? 'Click again to reset' : 'Click again to restore');
        setTimeout(() => { if (!b.isConnected) return; delete b.dataset.armed; b.classList.remove('fs-btn-warn'); sp.textContent = was; }, 4000);
      }
      else if (t.closest('[data-lpdel]')) {
        const b = t.closest('[data-lpdel]');
        if (b.dataset.armed) { deleteLantern(b.dataset.lpdel); return; }
        b.dataset.armed = '1'; b.classList.add('fs-btn-warn'); b.querySelector('span').textContent = T('Click again to delete');
        setTimeout(() => { if (!b.isConnected) return; delete b.dataset.armed; b.classList.remove('fs-btn-warn'); b.querySelector('span').textContent = T('Delete the game'); }, 4000);
      }
      else if (t.closest('[data-packdel]')) {
        const b = t.closest('[data-packdel]');
        if (b.dataset.armed) { deletePack(); return; }
        b.dataset.armed = '1'; b.classList.add('fs-btn-warn'); b.querySelector('span').textContent = T('Click again to delete');
        setTimeout(() => { if (!b.isConnected) return; delete b.dataset.armed; b.classList.remove('fs-btn-warn'); b.querySelector('span').textContent = T('Delete the Funky pack'); }, 4000);
      }
      else if (t.closest('[data-wall]')) { const id = t.closest('[data-wall]').dataset.wall; if (id === 'custom' && !wallImg) { $('[data-wallfile]').click(); return; } settings.wall = id; saveSettings(); document.querySelectorAll('[data-wall]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.wall === id))); refreshSetSum(); if (id === 'custom') $('[data-wallfile]').click(); }
      else if (t.closest('button[data-glass]')) { settings.glass = t.closest('button[data-glass]').dataset.glass; saveSettings(); document.querySelectorAll('button[data-glass]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.glass === settings.glass))); refreshSetSum(); }
      else if (t.closest('button[data-msize]')) { const k = t.closest('button[data-msize]').dataset.msize; settings.mallowSize = k; saveSettings(); document.querySelectorAll('button[data-msize]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.msize === k))); if (window.FS_MALLOW && window.FS_MALLOW.setSize) window.FS_MALLOW.setSize(k); refreshSetSum(); }
      else if (t.closest('[data-coat]')) { const id = t.closest('[data-coat]').dataset.coat; settings.mallowCoat = id; saveSettings(); document.querySelectorAll('[data-coat]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.coat === id))); if (window.FS_MALLOW) window.FS_MALLOW.setCoat(id); refreshSetSum(); }
      else if (t.closest('[data-mallowintro]')) { settings.mallow = true; saveSettings(); const sw = $('#fs-mallowsw'); if (sw) sw.setAttribute('aria-checked', 'true'); if (window.FS_MALLOW) window.FS_MALLOW.intro(); }
      else if (t.closest('[data-openupd]')) { try { chrome.runtime.sendMessage({ fs: 'open-updater' }, () => void chrome.runtime.lastError); } catch (e) {} }
      else if (t.closest('[data-lang]')) { const v = t.closest('[data-lang]').dataset.lang; if (v !== LANG) { t.closest('[data-lang]').textContent = '…'; setPortalLang(v); } }
      else if (t.closest('[data-qdel]')) { const q = readQuick(); q.splice(+t.closest('[data-qdel]').dataset.qdel, 1); saveQuick(q); drawQuick(); if (current === 'settings' && mode === 'native') PAGES.settings.render(); }
      else if (t.closest('[data-qmove]')) { const b = t.closest('[data-qmove]'), q = readQuick(), i = +b.dataset.qi, j = i + (+b.dataset.qmove); if (j >= 0 && j < q.length) { [q[i], q[j]] = [q[j], q[i]]; saveQuick(q); drawQuick(); PAGES.settings.render(); } }
      else if (mode !== 'native') return;
      else if (t.closest('[data-cal]')) {
        const k = t.closest('[data-cal]').dataset.cal, step = cal.view === 'month' ? 'm' : cal.view === 'agenda' ? 14 : 7;
        cal.mini = null;
        if (k === 'today') cal.anchor = new Date();
        else { const s = k === 'next' ? 1 : -1; cal.anchor = step === 'm' ? new Date(cal.anchor.getFullYear(), cal.anchor.getMonth() + s, 1) : addDays(cal.anchor, s * step); }
        drawCal();
      }
      else if (t.closest('[data-view]')) { cal.view = t.closest('[data-view]').dataset.view; drawCal(); }
      else if (t.closest('[data-mini]')) { const b = t.closest('[data-mini]'), cur = cal.mini || cal.miniShown || new Date(); cal.mini = new Date(cur.getFullYear(), cur.getMonth() + (+b.dataset.mini), 1); drawCal(); const n = $('[data-mini="' + b.dataset.mini + '"]'); if (n) n.focus(); }
      else if (t.closest('[data-mday]')) { const d = new Date(+t.closest('[data-mday]').dataset.mday); cal.anchor = d; cal.mini = new Date(d.getFullYear(), d.getMonth(), 1); drawCal(); const n = $('[data-mday="' + (+d) + '"]'); if (n) n.focus(); }
      else if (t.closest('[data-kind]')) { const b = t.closest('[data-kind]'); cal.on[b.dataset.kind] = !cal.on[b.dataset.kind]; b.setAttribute('aria-pressed', String(cal.on[b.dataset.kind])); drawCal(); }
      else if (t.closest('[data-day]')) { cal.anchor = new Date(+t.closest('[data-day]').dataset.day); cal.view = 'week'; drawCal(); }
      else if (t.closest('[data-mynew]')) { $('#fs-pop')._back = t.closest('[data-mynew]'); myForm(null); }
      else if (t.closest('[data-mysave]')) mySave(t.closest('[data-mysave]').dataset.mysave);
      else if (t.closest('[data-myedit]')) { const m = readMine().find(x => x.id === t.closest('[data-myedit]').dataset.myedit); if (m) myForm(m); }
      else if (t.closest('[data-mydel]')) {
        const b = t.closest('[data-mydel]');
        if (b.dataset.armed) myDelete(b.dataset.mydel);
        else { b.dataset.armed = '1'; b.classList.add('fs-btn-warn'); b.querySelector('span').textContent = T('Click again to delete'); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.classList.remove('fs-btn-warn'); b.querySelector('span').textContent = T('Delete'); } }, 4000); }
      }
      else if (t.classList && t.classList.contains('fs-day') && t.dataset.slot) {
        // empty slot in the week view: start a new event there, on the half hour
        const r = t.getBoundingClientRect(), hrs = START + Math.floor((e.clientY - r.top) / PX * 2) / 2;
        const d = new Date(+t.dataset.slot); d.setHours(Math.floor(hrs), (hrs % 1) * 60, 0, 0);
        $('#fs-pop')._back = t; myForm(null, d);
      }
      else if (t.closest('[data-ev]') && !t.closest('a')) { const b = t.closest('[data-ev]'); showEvent(b.dataset.ev, b); }
      else if (t.closest('[data-close]') || t.id === 'fs-pop') closePop();
      else if (t.closest('[data-cy]')) { st.cy = +t.closest('[data-cy]').dataset.cy; st.cterm = null; PAGES.courses.render(); }
      else if (t.closest('[data-cterm]')) { st.cterm = t.closest('[data-cterm]').dataset.cterm; PAGES.courses.render(); }
      else if (t.closest('[data-gy]')) { st.gy = +t.closest('[data-gy]').dataset.gy; st.gsem = 0; PAGES.grades.render(); }
      else if (t.closest('[data-gsem]')) { st.gsem = +t.closest('[data-gsem]').dataset.gsem; PAGES.grades.render(); }
      else if (t.closest('[data-ay]')) { st.ay = +t.closest('[data-ay]').dataset.ay; PAGES.attendance.render(); }
      else if (t.closest('[data-look]')) { settings.look = t.closest('[data-look]').dataset.look; saveSettings(); document.querySelectorAll('[data-look]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.look === settings.look))); refreshSetSum(); }
      else if (t.closest('#fs-dark')) { settings.dark = !settings.dark; saveSettings(); t.closest('#fs-dark').setAttribute('aria-checked', String(settings.dark)); refreshSetSum(); }
      else if (t.closest('#fs-bycolor')) { const b = t.closest('#fs-bycolor'); settings.byBuilding = settings.byBuilding !== true; saveSettings(); b.setAttribute('aria-checked', String(settings.byBuilding)); refreshSetSum(); }
      else if (t.closest('#fs-ghsw')) { settings.ghcheck = settings.ghcheck === false; saveSettings(); t.closest('#fs-ghsw').setAttribute('aria-checked', String(settings.ghcheck)); }
      else if (t.closest('[data-ghnow]')) {
        const b = t.closest('[data-ghnow]'), out = $('#fs-ghres'); b.disabled = true; if (out) out.textContent = T('Checking…');
        ghLatest(true).then(st => { const L = st.latest; b.disabled = false; if (!out) return;
          if (!st.ok) out.textContent = T('GitHub couldn’t be reached. Try again later.');
          else if (L && isNewer(L.version, myVersion())) out.innerHTML = ghMessage(L);
          else out.textContent = T('You have the latest version.'); });
      }
      else if (t.closest('#fs-remindsw')) { settings.remind = settings.remind === false; saveSettings(); t.closest('#fs-remindsw').setAttribute('aria-checked', String(settings.remind)); }
      else if (t.closest('[data-dailyn]')) { const n = +t.closest('[data-dailyn]').dataset.dailyn; settings.dailyN = n; saveSettings(); document.querySelectorAll('[data-dailyn]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.dailyn === n))); const w = $('.fs-dailywhen'); if (w) w.textContent = dailyWhen(); refreshSetSum(); }
      else if (t.closest('#fs-dailysw')) { settings.daily = settings.daily === false; saveSettings(); t.closest('#fs-dailysw').setAttribute('aria-checked', String(settings.daily)); refreshSetSum(); }
      else if (t.closest('#fs-every')) { settings.everywhere = settings.everywhere === false; saveSettings(); t.closest('#fs-every').setAttribute('aria-checked', String(settings.everywhere)); }
      else if (t.closest('[data-theme-id]')) { settings.theme = t.closest('[data-theme-id]').dataset.themeId; saveSettings(); document.querySelectorAll('[data-theme-id]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.themeId === settings.theme))); refreshSetSum(); const sw = document.querySelector('.fs-bannerb[data-banner=""] .fs-bsw'); if (sw) sw.style.background = theme().brand; }
      else if (t.closest('#fs-clear')) { F.clear(); go(R.home); }
      else if (t.closest('[data-calforget]')) { const k = t.closest('[data-calforget]').dataset.calforget; const a2 = readAdded(); delete a2[k]; try { FS_LS.setItem(ADDED, JSON.stringify(a2)); } catch (e) {} redrawCal(k); const el = $('#fs-toast'); if (el) el.hidden = true; }
      else if (t.closest('[data-ics]')) { const k = t.closest('[data-ics]').dataset.ics; const th = allThreads().find(x => 'engage:' + x.id === k); if (th && postEvent(th)) CALEV[k] = postEvent(th); downloadIcs(k); }
      else if (t.closest('[data-feedback]')) { e.preventDefault(); sendFeedback(); }
      else if (t.closest('button[data-flag]')) { e.preventDefault(); toggleFlag(t.closest('button[data-flag]').dataset.flag); }
      else if (t.closest('[data-caladd]')) { const b = t.closest('[data-caladd]'); const th = b.dataset.caladd.startsWith('engage:') && allThreads().find(x => 'engage:' + x.id === b.dataset.caladd); const ev2 = th && postEvent(th); if (ev2) CALEV[ev2.key] = ev2; toggleOutlook(b.dataset.caladd); }
      else if (t.closest('[data-presence]')) { const b = t.closest('[data-presence]'); if (!b.disabled && !(current === 'home' && home.edit)) presenceStart(b); }
      else if (t.closest('[data-hntog]')) {
        const b = t.closest('[data-hntog]'), p = document.getElementById(b.getAttribute('aria-controls')), open = b.getAttribute('aria-expanded') !== 'true', li = b.closest('.fs-hn'), box = b.closest('.fs-card');
        // one summary at a time, and while it's open the other posts step aside (instead of being pushed out of the box)
        if (box) box.querySelectorAll('[data-hntog][aria-expanded=true]').forEach(o => { if (o !== b) { o.setAttribute('aria-expanded', 'false'); const q = document.getElementById(o.getAttribute('aria-controls')); if (q) q.hidden = true; const ol = o.closest('.fs-hn'); if (ol) ol.classList.remove('fs-hn-open'); } });
        if (li) li.classList.toggle('fs-hn-open', open); if (box) box.classList.toggle('fs-hn-focus', open);
        if (p) p.hidden = !open; b.setAttribute('aria-expanded', String(open)); const l = T(open ? 'Hide the summary' : 'Show the summary'); b.setAttribute('aria-label', l); b.title = l; }
      else if (t.closest('[data-hreload]')) { const b = t.closest('[data-hreload]'); if (!b.disabled) homeReload(b.dataset.hreload); }
      else if (t.closest('[data-dvlrefresh]')) refreshAll();
      else if (t.closest('[data-dcourse]')) { dv.course = t.closest('[data-dcourse]').dataset.dcourse; drawDvlPage(); }
      else if (t.closest('[data-dpast]')) { dv.showPast = !dv.showPast; drawDvlPage(); const b3 = $('[data-dpast]'); if (b3) b3.focus(); }
      else if (t.closest('[data-nrefresh]')) refreshAll();
      else if (t.closest('[data-ncom]')) { nw.com = t.closest('[data-ncom]').dataset.ncom; drawNews(); }
      else if (t.closest('[data-norig]')) { const id = t.closest('[data-norig]').dataset.norig; nw.open[id] = !nw.open[id]; drawNews(); const b = document.querySelector('[data-norig="' + CSS.escape(id) + '"]'); if (b) b.focus(); }
      else if (t.closest('[data-aion]')) { settings.ai = Object.assign(aiCfg(), { on: true }); saveSettings(); nw.ai = { state: 'off', pct: 0, text: '' }; if (current === 'settings') PAGES.settings.render(); drawAiBar(); runSummaries(); }
      else if (t.closest('[data-gpucheck]')) gpuCheck();
      else if (t.closest('[data-ddocsall]')) { dv.allDocs = true; drawDvlPage(); }
      else if (t.closest('[data-airun]')) { try { FS_LS.removeItem(NOGPU_KEY); } catch (e) {} nw.ai = { state: 'off', pct: 0, text: '' }; runSummaries(); }
      else if (t.closest('[data-tclose]')) { const el = $('#fs-toast'); if (el) el.hidden = true; if (nw.job) nw.job.toastHidden = true; }
      else if (t.closest('[data-npast]')) { nw.showPast = !nw.showPast; drawNews(); const b2 = $('[data-npast]'); if (b2) b2.focus(); }
      else if (t.closest('#fs-aisw')) { const on = !aiCfg().on; settings.ai = Object.assign(aiCfg(), { on }); saveSettings(); if (!on) { dvl.err = ''; dvl.signin = false; needs.delete('dvl'); needs.delete('engage'); drawDvlBox(); } t.closest('#fs-aisw').setAttribute('aria-checked', String(on)); nw.ai = { state: 'off', pct: 0, text: '' }; if (on) runSummaries(); }
      else if (t.closest('[data-aimodel]')) { settings.ai = Object.assign(aiCfg(), { model: t.closest('[data-aimodel]').dataset.aimodel }); saveSettings(); nw.sums = {}; store.set('fs.sums', {}); nw.ai = { state: 'off', pct: 0, text: '' }; PAGES.settings.render(); if (aiCfg().on) runSummaries(); }
      else if (t.closest('[data-aidel]')) { const b = t.closest('[data-aidel]'); b.disabled = true; aiCall('delete', { model: aiCfg().model }, 60000).then(() => { settings.ai = Object.assign(aiCfg(), { on: false }); saveSettings(); nw.ai = { state: 'off', pct: 0, text: '' }; PAGES.settings.render(); }).catch(e => { b.disabled = false; b.textContent = 'Couldn’t delete: ' + e.message; }); }
      else if (t.closest('[data-sumclear]')) { nw.sums = {}; store.set('fs.sums', {}); t.closest('[data-sumclear]').textContent = 'Summaries cleared'; }
      else if (t.closest('[data-acat]')) { ast.cat = t.closest('[data-acat]').dataset.acat; drawAssos(); }
      else if (t.closest('[data-follow]')) { const b = t.closest('[data-follow]'); const on = toggleFollow(b.dataset.follow); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Following' : 'Follow'; if (current === 'associations' && ast.cat === 'Following') drawAssos(); }
      else if (t.closest('[data-qa]')) { qz.answers.push(+t.closest('[data-qa]').dataset.qa); qz.step++; PAGES.quiz.render(); const h = $('#fs-qq') || $('.fs-qres'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }
      else if (t.closest('[data-qback]')) { qz.step--; qz.answers.pop(); PAGES.quiz.render(); }
      else if (t.closest('[data-qrestart]')) { qz.step = 0; qz.answers = []; PAGES.quiz.render(); }
      else if (t.closest('[data-qsee]')) { ast.cat = t.closest('[data-qsee]').dataset.qsee; ast.q = ''; go(R.associations); }
    });
    root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.fs-agi')) { e.preventDefault(); showEvent(e.target.dataset.ev, e.target); } });
    root.addEventListener('input', e => {
      if (e.target.id === 'fs-docq') { docq.q = e.target.value; drawDocs(); }
      else if (e.target.id === 'fs-ctq') { ct.q = e.target.value; drawContacts(); }
      else if (e.target.id === 'fs-dq') { dv.q = e.target.value; drawDvlPage(); }
      else if (e.target.id === 'fs-nq') { nw.q = e.target.value; drawNews(); }
      else if (e.target.id === 'fs-aq') { ast.q = e.target.value; drawAssos(); }
      else if (e.target.id === 'fs-q') { sel = 0; doSearch(); }
    });
    root.addEventListener('submit', async e => {
      if (e.target.id !== 'fs-offers') return;
      e.preventDefault();
      const fd = new FormData(e.target); offer.values = {}; fd.forEach((v, k) => { offer.values[k] = String(v); });
      offer.result = { loading: true }; drawOffers();
      try { offer.result = await F.searchOffers(offer.values); } catch (err) { offer.result = { error: err }; }
      drawOffers();
    });
    root.addEventListener('reset', e => { if (e.target.id === 'fs-offers') { offer.values = {}; offer.result = null; const b = $('#fs-offres'); if (b) b.innerHTML = ''; } });
    const q = $('#fs-q');
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(sel + 1, hits.length - 1); doSearch(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(sel - 1, 0); doSearch(); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
    });
    $('#fs-results').addEventListener('mousedown', e => { const li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); pick(+li.dataset.i); } });
    document.addEventListener('click', e => { if (!e.target.closest('.fs-dd')) closeDD(); }, true);
    document.addEventListener('keydown', e => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if (e.key === '/' && !typing) { e.preventDefault(); openSearch(); }
      if (e.key === 'Escape') { closeDD(); setDrawer(false); closePop(); closeSearch(); }
    });
  }

  // Native mode: the page is replaced by our view, data comes from the portal in the background
  F.boot = view => {
    mode = 'native';
    try { window.stop(); } catch (e) {}
    const html = document.documentElement || document.appendChild(document.createElement('html'));
    html.innerHTML = '<head><meta charset="utf-8"><title>Mallow for DVHE</title></head><body></body>';
    html.lang = 'en';
    addHead();
    document.body.innerHTML = shellHTML();
    wire();
    window.addEventListener('popstate', () => { const v = F.viewFor(location.href); if (v) show(v); else location.reload(); });
    // tidy old ?fellowship#page addresses
    if (/[?&]fellowship\b/.test(location.search) && !EXTRA.includes(view)) history.replaceState({ fs: 1 }, '', R[view]);
    show(view);
  };

  // Skin mode: the portal page loads normally, then its content is moved inside our header
  F.skin = () => {
    mode = 'skin';
    const pre = document.createElement('style');
    pre.id = 'fs-pre'; pre.textContent = 'html{background:#F4F5F3}body{opacity:0!important}';
    document.documentElement.appendChild(pre);
    const giveUp = () => { pre.remove(); };
    const failsafe = setTimeout(giveUp, 5000);
    const run = () => {
      try {
        const content = document.querySelector('#main') || document.querySelector('body > .page') || document.querySelector('.page');
        if (!content || !document.querySelector('a[href*="LOGOUT"]')) { clearTimeout(failsafe); giveUp(); F.addButton(); return; }
        try { const lv = F.detectLang(document); if (lv && lv !== LANG) { try { FS_LS.removeItem('fellowship.menu'); } catch (e) {} location.reload(); return; } } catch (e) {}
        try { const m = F.parseMenu(document); if (m.groups.length) { MENU = { groups: m.groups, quick: m.quick.length ? m.quick : (MENU.quick || []) }; } } catch (e) {}
        current = null;
        addHead();
        document.body.classList.add('fs-skin-body');
        const wrap = document.createElement('div');
        wrap.innerHTML = shellHTML();
        const shell = wrap.firstElementChild;
        document.body.appendChild(shell);
        content.classList.add('fs-skinned');
        $('#fs-main').appendChild(content);
        // pages without a visible title (some only have a breadcrumb) get one, like the rest of the extension
        if (!content.querySelector('.page-title, h1')) {
          const h2 = content.querySelector('.page-content > h2, #main > h2, .container-fluid > h2');
          const bc = [...content.querySelectorAll('.breadcrumb li')].pop();
          if (h2) h2.classList.add('fs-ptitle');
          else if (bc && bc.textContent.trim()) { const h = document.createElement('h1'); h.className = 'page-title fs-ptitle'; h.textContent = bc.textContent.trim(); (content.querySelector('.page-content') || content).prepend(h); }
        }
        const title = (content.querySelector('.page-title, h3.page-title, .fs-ptitle') || {}).textContent || document.title;
        document.title = title.trim().replace(/\s+/g, ' ').slice(0, 60) + ' · Mallow for DVHE';
        wire();
        repairGrid(content);
        tidyTables(content);
        tutoringPage(content);
        darkenSkin(); watchSkin();
        const again = () => { if (settings.dark) darkenSkin(); };
        window.addEventListener('load', again); setTimeout(again, 800); setTimeout(again, 2500);
      } catch (e) { console.error('Fellowship skin failed', e); }
      clearTimeout(failsafe); giveUp();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  };

  // Some portal pages have missing closing tags (Print: a column inside another column, rows inside a row), which
  // squeezes cards to a few letters wide. Put misplaced columns and rows back where they belong.
  function repairGrid(root) {
    const isCol = el => !!el && String(el.className || '').split(/\s+/).some(c => /^col(-|$)/.test(c));
    const isRow = el => !!el && el.classList.contains('row');
    for (let pass = 0; pass < 8; pass++) {
      let moved = false;
      // last to first, so the moved blocks keep their original order
      [...root.querySelectorAll('.row')].reverse().forEach(r => { if (isRow(r.parentElement)) { r.parentElement.after(r); moved = true; } });
      [...root.querySelectorAll('[class*="col-"]')].reverse().forEach(c => {
        const p = c.parentElement;
        if (isCol(c) && isCol(p) && isRow(p.parentElement)) { p.after(c); moved = true; }
      });
      if (!moved) break;
    }
  }

  // Portal tables are often wider than the card they sit in (Attendance record: time, teacher, Zoom link, DVL button):
  // short cells stay on one line, long links may break anywhere, and a table that still doesn't fit scrolls
  // sideways inside its card instead of being cut off.
  function tidyTables(root) {
    root.querySelectorAll('table').forEach(t => {
      if (t.closest('.fs-tscroll') || t.querySelector('td.slp_stab_cell') || t.closest('.fc, .datepicker, .ui-datepicker')) return;
      t.querySelectorAll(':scope > thead > tr > *, :scope > tbody > tr > *, :scope > tr > *').forEach(c => {
        const txt = c.textContent.replace(/\s+/g, ' ').trim();
        if (txt.length <= 24 && !c.querySelector('table, ul, ol, p, div, input:not([type=checkbox]), select, textarea')) c.classList.add('fs-nw');
      });
      let p = t.parentElement, scrolls = false;
      for (let i = 0; p && i < 3; i++, p = p.parentElement) { if (/(auto|scroll)/.test(getComputedStyle(p).overflowX)) { scrolls = true; break; } }
      if (scrolls) return;
      const w = document.createElement('div');
      w.className = 'fs-tscroll';
      t.before(w); w.appendChild(t);
    });
    fitTables(root);
  }
  // When a table is wider than its half-width column (two cards side by side), let that column take the full row
  // so the table fits instead of being squeezed or scrolled. Re-checked when the window is resized.
  function fitTables(root) {
    const check = () => root.querySelectorAll('.fs-tscroll').forEach(w => {
      const t = w.firstElementChild; if (!t) return;
      const col = w.closest('.row > [class*="col-"], .row-fluid > [class*="span"]');
      if (!col || !col.isConnected) return;
      if (col.classList.contains('fs-colfull')) {
        // give the space back if the window got wide enough
        const sibs = [...col.parentElement.children].filter(c => c.classList.contains('fs-colfull'));
        sibs.forEach(c => c.classList.remove('fs-colfull'));
        if (t.scrollWidth <= w.clientWidth + 2) return;
        sibs.forEach(c => c.classList.add('fs-colfull'));
        return;
      }
      if (t.scrollWidth > w.clientWidth + 2) {
        col.classList.add('fs-colfull');
        // two cards side by side: the other one would be left half-width on its own line, so it goes full width too
        const sibs = [...col.parentElement.children].filter(c => /(^|\s)(col-|span\d)/.test(c.className));
        if (sibs.length === 2) sibs.forEach(c => c.classList.add('fs-colfull'));
      }
    });
    requestAnimationFrame(check);
    if (!fitTables.wired) {
      fitTables.wired = true;
      let tm = 0;
      window.addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(() => { const r = document.querySelector('#fs-main .fs-skinned'); if (r) fitTables(r); }, 200); });
      window.addEventListener('load', () => { const r = document.querySelector('#fs-main .fs-skinned'); if (r) fitTables(r); });
    }
  }

  // Tutoring page: the portal's calendar never marks the days that have sessions (it compares a number with text),
  // so we mark them ourselves from the page's own session list, and say so when a table is empty
  function tutoringPage(root) {
    const cal = root.querySelector('#container_calendar'); if (!cal) return;
    root.classList.add('fs-tut');
    let sess = [];
    for (const sc of document.querySelectorAll('script:not([src])')) {
      const m = /\bsessions\s*=\s*'([\s\S]*?)'\s*;/.exec(sc.textContent);
      if (m) { try { sess = JSON.parse(m[1].replace(/\\'/g, "'")); } catch (e) {} break; }
    }
    const avail = new Set((Array.isArray(sess) ? sess : []).map(x => String(x && x.ts_date || '').split(' ')[0]).filter(Boolean));
    const pad = n => String(n).padStart(2, '0');
    const mark = () => cal.querySelectorAll('td.date-picker').forEach(td => {
      const k = td.dataset.year + '-' + pad(td.dataset.month) + '-' + pad(td.dataset.date);
      td.classList.toggle('fs-tavail', avail.has(k));
      if (avail.has(k)) td.title = T('Tutoring session available'); else td.removeAttribute('title');
    });
    mark();
    const body = cal.querySelector('#calendar_body');
    if (body && window.MutationObserver) new MutationObserver(mark).observe(body, { childList: true });
    if (!cal.querySelector('.fs-tlegend')) cal.insertAdjacentHTML('beforeend', '<div class="fs-tlegend">' + (avail.size ? '<span><i class="a"></i>' + esc(T('Session available')) + '</span>' : '') + '<span><i class="t"></i>' + esc(T('Today')) + '</span><span><i class="s"></i>' + esc(T('Selected day')) + '</span></div>');
    const tables = [...root.querySelectorAll('.panel table.table')];
    const msg = t => t.querySelector('#container_events_session')
      ? (avail.size ? T('No session on this day. Pick a day circled in green.') : T('No tutoring sessions are offered at the moment. Check back later.'))
      : T('You haven’t booked any tutoring session yet.');
    tables.forEach(t => { if (!(t.nextElementSibling && t.nextElementSibling.classList.contains('fs-tempty'))) t.insertAdjacentHTML('afterend', '<p class="fs-tempty">' + esc(msg(t)) + '</p>'); });
  }

  // The portal's own pages hard-code white panels and dark text; in dark mode we tone them down
  const rgb = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); if (p.length > 3 && p[3] < 0.15) return null; return p; };
  const lum = p => (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
  const sat = p => Math.max(p[0], p[1], p[2]) - Math.min(p[0], p[1], p[2]);
  const KEEP = '#calendar,#calendar *,.fs-tempty,.fs-tlegend,.fs-tlegend *,#previous,#next,.btn,.label,.badge,.alert,.nav-tabs > li > a,.fs-pill,.fs-chip,td.slp_stab_cell,td.slp_stab_cell *,.fs-rt,.fs-rt *';
  // Room occupancy: give each booking a coloured box by school (from its icon, or its course code)
  function tagSlots(root) {
    root.querySelectorAll('td.slp_stab_cell:not([data-fs-school])').forEach(td => {
      const img = td.querySelector('img'), src = img ? img.getAttribute('src') || '' : '';
      const code = (td.firstChild && td.firstChild.textContent || td.textContent).trim();
      const sc = /emlv_esilv_iim/.test(src) ? 'all' : /esilv/.test(src) ? 'esilv' : /iim/.test(src) ? 'iim' : /emlv/.test(src) ? 'emlv'
        : /^RESA/i.test(code) ? 'resa' : /^ME/.test(code) ? 'esilv' : /^MI/.test(code) ? 'iim' : /^M[AB]/.test(code) ? 'emlv' : 'other';
      td.setAttribute('data-fs-school', sc);
      if (!td.title) td.title = td.textContent.replace(/\s+/g, ' ').trim();
    });
  }
  // Room occupancy: the portal's table only has columns where something starts or ends, so the
  // time scale jumps (10:00 → 11:00 is as wide as 09:30 → 09:45). Redraw it as a real timeline.
  const toMin = t => { const m = /(\d{1,2})[:h](\d\d)/.exec(t); return m ? +m[1] * 60 + +m[2] : null; };
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  // ---- Find a free room: pick a start time and how long you need it
  const SLOT_STARTS = [8 * 60 + 15, 10 * 60, 11 * 60 + 45, 13 * 60 + 30, 15 * 60 + 15, 17 * 60, 18 * 60 + 45];
  const roomSeats = r => { const m = /\((\d+)\)|\[(\d+)\]/.exec(r.name); return m ? +(m[1] || m[2]) : null; };
  const roomBuilding = r => (r.kind.split(/\s+-\s+/)[0] || r.name.split(/[-\s]/)[0] || '').trim();
  const roomType = r => (r.kind.split(/\s+-\s+/)[1] || '').trim();
  function finderHTML(rooms, lo, hi) {
    const ends = new Set(SLOT_STARTS);
    rooms.forEach(r => r.slots.forEach(s => { if (s.en < hi) ends.add(s.en); }));
    const now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
    const times = [...ends].filter(m => m >= lo && m < hi).sort((a, b) => a - b);
    const def = times.find(m => m >= nm - 10) || times[0];
    const blds = [...new Set(rooms.map(roomBuilding).filter(Boolean))].sort();
    const types = [...new Set(rooms.map(roomType).filter(Boolean))].sort();
    return '<form class="fs-rf" data-rf onsubmit="return false" aria-label="Find a free room">'
      + '<div class="fs-rf-title">' + ic('search', 18) + '<b>Find a free room</b></div>'
      + '<label>From<select data-rf-start>' + times.map(m => '<option value="' + m + '"' + (m === def ? ' selected' : '') + '>' + hhmm(m) + '</option>').join('') + '</select></label>'
      + '<label>For<select data-rf-len><option value="45">45 min</option><option value="90" selected>1 h 30</option><option value="180">3 h</option><option value="0">Rest of the day</option></select></label>'
      + (blds.length > 1 ? '<label>Building<select data-rf-bld><option value="">All</option>' + blds.map(b => '<option>' + esc(b) + '</option>').join('') + '</select></label>' : '')
      + (types.length > 1 ? '<label>Type<select data-rf-type><option value="">All</option>' + types.map(b => '<option>' + esc(b) + '</option>').join('') + '</select></label>' : '')
      + '<label>Seats<input data-rf-seats type="number" min="0" step="5" placeholder="Any" inputmode="numeric"></label>'
      + '<label class="fs-rf-only"><input type="checkbox" data-rf-only> Show only free rooms</label>'
      + '<div class="fs-rf-res" data-rf-res role="status" aria-live="polite"></div></form>';
  }
  function wireFinder(box, rooms, lo, hi, x) {
    const f = box.querySelector('[data-rf]'); if (!f) return;
    const val = sel => { const e = f.querySelector(sel); return e ? e.value : ''; };
    const run = () => {
      const a = +val('[data-rf-start]'), len = +val('[data-rf-len]'), b = len ? a + len : hi;
      const bld = val('[data-rf-bld]'), type = val('[data-rf-type]'), seats = +val('[data-rf-seats]') || 0;
      const only = f.querySelector('[data-rf-only]').checked;
      const free = [];
      rooms.forEach((r, i) => {
        const row = box.querySelector('[data-rt-i="' + i + '"]'); if (!row) return;
        const fits = (!bld || roomBuilding(r) === bld) && (!type || roomType(r) === type) && (!seats || (roomSeats(r) || 0) >= seats);
        const isFree = fits && !r.slots.some(s => s.st < b && s.en > a);
        row.classList.toggle('fs-rt-free', isFree);
        row.classList.toggle('fs-rt-dim', !isFree);
        row.hidden = only && !isFree;
        let band = row.querySelector('.fs-rt-band');
        if (!band) { band = document.createElement('i'); band.className = 'fs-rt-band'; row.querySelector('.fs-rt-track').prepend(band); }
        band.style.left = x(a) + 'px'; band.style.width = (x(b) - x(a)) + 'px';
        if (isFree) { const next = r.slots.filter(s => s.st >= b).sort((p, q) => p.st - q.st)[0]; free.push({ r, i, until: next ? next.st : null }); }
      });
      free.sort((p, q) => roomBuilding(p.r).localeCompare(roomBuilding(q.r)) || p.r.name.localeCompare(q.r.name, undefined, { numeric: true }));
      f.querySelector('[data-rf-res]').innerHTML = '<p><b>' + free.length + '</b> ' + (free.length === 1 ? 'room is' : 'rooms are') + ' free from ' + hhmm(a) + ' to ' + hhmm(b) + '.</p>'
        + (free.length ? '<div class="fs-rf-list">' + free.map(o => '<button type="button" class="fs-rf-room" data-rf-go="' + o.i + '"><b>' + esc(o.r.name.replace(/\s*\[\d+\]\s*$/, '')) + '</b><small>' + (roomSeats(o.r) ? roomSeats(o.r) + ' seats · ' : '') + (o.until ? 'free until ' + hhmm(o.until) : 'free for the rest of the day') + '</small></button>').join('') + '</div>' : '');
    };
    f.addEventListener('change', run); f.addEventListener('input', e => { if (e.target.matches('[data-rf-seats]')) run(); });
    f.addEventListener('click', e => {
      const g = e.target.closest('[data-rf-go]'); if (!g) return;
      const row = box.querySelector('[data-rt-i="' + g.dataset.rfGo + '"]'); if (!row) return;
      row.hidden = false; row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const sc = box.querySelector('.fs-rt-scroll'); sc.scrollLeft = Math.max(0, x(+val('[data-rf-start]')) - 120);
      row.classList.add('fs-rt-flash'); setTimeout(() => row.classList.remove('fs-rt-flash'), 1600);
    });
    run();
  }
  // Room occupancy: date + building on one line, the day shortcuts on one line underneath
  function tidyRoomControls(root) {
    const inp = root.querySelector('#select_day'); if (!inp || inp.dataset.fsTidy) return;
    inp.dataset.fsTidy = '1';
    const row = inp.closest('.row-fluid'), body = row && row.parentElement; if (!body) return;
    const btn = root.querySelector('#select_day_btn'), sel = root.querySelector('#salle_dpt');
    const days = [...row.querySelectorAll(':scope > a.btn'), ...body.querySelectorAll(':scope > a.btn')];
    const bar = document.createElement('div'); bar.className = 'fs-roombar';
    const d1 = document.createElement('div'); d1.className = 'fs-roomdate'; d1.append(inp); if (btn) d1.append(btn);
    bar.append(d1); if (sel) bar.append(sel);
    const strip = document.createElement('div'); strip.className = 'fs-roomdays'; strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', 'Day');
    days.forEach(a => strip.append(a));
    row.replaceWith(bar); bar.after(strip);
    body.querySelectorAll(':scope > br').forEach(b => b.remove());
    if (!days.length) strip.remove();
    const cur = new URLSearchParams(location.search).get('day');
    days.forEach(a => { const d = new URL(a.href, location.href).searchParams.get('day'); if ((cur && d === cur) || (!cur && !d)) a.setAttribute('aria-current', 'date'); });
  }
  function roomTimeline(root) {
    root.querySelectorAll('table:not([data-fs-rt])').forEach(table => {
      if (!table.querySelector('td.slp_stab_cell')) return;
      table.setAttribute('data-fs-rt', '1');
      tagSlots(table);
      const rooms = [];
      let lo = 24 * 60, hi = 0;
      table.querySelectorAll('thead .slp_horaire').forEach(h => { const m = toMin(h.textContent); if (m != null) { lo = Math.min(lo, m); hi = Math.max(hi, m); } });
      table.querySelectorAll('tbody tr').forEach(tr => {
        const th = tr.querySelector('th'); if (!th) return;
        const a = th.querySelector('a'), lab = th.querySelector('.label');
        const room = { name: (a ? a.textContent : th.textContent).replace(/\s+/g, ' ').trim(), href: a ? a.getAttribute('href') : '', kind: lab ? lab.textContent.trim() : '', slots: [] };
        tr.querySelectorAll('td.slp_stab_cell').forEach(td => {
          const t = /(\d{1,2}:\d\d)\s*-\s*(\d{1,2}:\d\d)/.exec(td.textContent); if (!t) return;
          const st = toMin(t[1]), en = toMin(t[2]); if (en <= st) return;
          const first = (td.firstChild && td.firstChild.nodeType === 3 ? td.firstChild.textContent : '').trim();
          room.slots.push({ st, en, code: first && !/^\d{1,2}:\d\d/.test(first) ? first : '', school: td.getAttribute('data-fs-school'), img: (td.querySelector('img') || {}).src || '' });
          lo = Math.min(lo, st); hi = Math.max(hi, en);
        });
        rooms.push(room);
      });
      if (!rooms.length) return;
      lo = Math.floor(lo / 60) * 60; hi = Math.ceil(hi / 60) * 60;
      const PX = 96, LH = 46, W = (hi - lo) / 60 * PX, x = m => (m - lo) / 60 * PX;
      let html = '<div class="fs-rt-row fs-rt-head"><div class="fs-rt-room">Rooms</div><div class="fs-rt-track" style="width:' + W + 'px">';
      for (let m = lo; m <= hi; m += 60) html += '<span class="fs-rt-tick" style="left:' + x(m) + 'px">' + hhmm(m) + '</span>';
      html += '</div></div>';
      rooms.forEach(r => {
        const lanes = [];   // overlapping bookings in one room go on separate lines
        r.slots.sort((a, b) => a.st - b.st).forEach(sl => { let i = lanes.findIndex(end => end <= sl.st); if (i < 0) { i = lanes.length; lanes.push(0); } lanes[i] = sl.en; sl.lane = i; });
        const h = Math.max(1, lanes.length) * LH + 6;
        html += '<div class="fs-rt-row" data-rt-i="' + rooms.indexOf(r) + '"><div class="fs-rt-room">' + (r.href ? '<a href="' + esc(r.href) + '">' + esc(r.name) + '</a>' : esc(r.name)) + (r.kind ? '<small>' + esc(r.kind) + '</small>' : '') + '</div>'
          + '<div class="fs-rt-track" style="width:' + W + 'px;height:' + h + 'px;--px:' + PX + 'px">'
          + r.slots.map(sl => '<div class="fs-rt-slot" data-fs-school="' + esc(sl.school || 'other') + '" style="left:' + (x(sl.st) + 1) + 'px;width:' + Math.max(x(sl.en) - x(sl.st) - 3, 18) + 'px;top:' + (4 + sl.lane * LH) + 'px;height:' + (LH - 5) + 'px" title="' + esc((sl.code ? sl.code + ' · ' : '') + hhmm(sl.st) + '–' + hhmm(sl.en)) + '">'
            + '<b>' + esc(sl.code || (sl.school === 'resa' ? 'Reserved' : 'Booked')) + '</b><span>' + hhmm(sl.st) + '–' + hhmm(sl.en) + '</span></div>').join('')
          + '</div></div>';
      });
      const box = document.createElement('div');
      box.className = 'fs-rt';
      box.innerHTML = finderHTML(rooms, lo, hi) + '<div class="fs-rt-bar"><span class="fs-muted">Same width for every hour · ' + hhmm(lo) + '–' + hhmm(hi) + '</span><span class="fs-rt-legend"><i data-fs-school="esilv"></i>ESILV<i data-fs-school="emlv"></i>EMLV<i data-fs-school="iim"></i>IIM<i data-fs-school="resa"></i>Reservation</span><button type="button" class="fs-linkbtn" data-fs-rt-toggle>Show the portal’s table</button></div><div class="fs-rt-scroll"><div class="fs-rt-grid">' + html + '</div></div>';
      table.parentNode.insertBefore(box, table);
      table.hidden = true;
      box.querySelector('[data-fs-rt-toggle]').addEventListener('click', e => { table.hidden = !table.hidden; e.target.textContent = table.hidden ? 'Show the portal’s table' : 'Hide the portal’s table'; });
      wireFinder(box, rooms, lo, hi, x);
      // start the view near the current time
      const sc = box.querySelector('.fs-rt-scroll'), now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
      if (nm > lo + 60 && nm < hi) requestAnimationFrame(() => { sc.scrollLeft = Math.max(0, x(nm) - 2 * PX); });
    });
  }
  // The gym's opening hours, at the top of the portal's gym page, with whether it's open right now
  const GYM_HOURS = [[11 * 60 + 30, 15 * 60], [17 * 60 + 30, 19 * 60 + 30]];
  const gymText = () => GYM_HOURS.map(([a, b]) => hhmm(a) + '–' + hhmm(b)).join(' · ');
  function gymStatus(d) {
    const m = d.getHours() * 60 + d.getMinutes(), on = GYM_HOURS.find(([a, b]) => m >= a && m < b), next = GYM_HOURS.find(([a]) => m < a);
    return on ? { open: true, text: T('Open now') + ' · ' + T('closes at') + ' ' + hhmm(on[1]) } : { open: false, text: T('Closed') + (next ? ' · ' + T('opens at') + ' ' + hhmm(next[0]) : '') };
  }
  function gymBanner(scope) {
    // only for the whole portal page (the page watcher also passes single new elements, the banner included)
    const root = document.querySelector('#fs-main .fs-skinned'); if (!root || (scope && scope !== root)) return;
    const tEl = root.querySelector('.page-title'), title = tEl ? tEl.textContent : '';
    if (!/^\/salle(\/|$)/.test(location.pathname) && !/salle de sport|\bgym\b/i.test(title)) return;
    // in English the portal's French title becomes "Gym"
    if (tEl && !FR) tEl.childNodes.forEach(n => { if (n.nodeType === 3 && /salle de sport/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/salle de sport/i, 'Gym'); });
    const all = root.querySelectorAll('.fs-gymbar'); all.forEach((x, i) => { if (i) x.remove(); });
    let b = all[0];
    if (!b) { b = document.createElement('div'); b.className = 'fs-gymbar'; if (tEl) tEl.insertAdjacentElement('afterend', b); else root.prepend(b); }
    const st = gymStatus(new Date());
    b.innerHTML = ic('clock', 18) + '<span><b>' + esc(T('Gym hours')) + '</b> ' + esc(gymText()) + '</span><span class="fs-gymst' + (st.open ? ' on' : '') + '">' + esc(st.text) + '</span>';
  }
  // Portal buttons and links that paint their own background (the gym page's big blue links…) keep Mallow's link
  // colour, which can be dark on dark. Any of them whose text is hard to read on its own background gets white or
  // dark text instead, whatever the browser.
  const rgbOf = c => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  const inkLum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const inkRatio = (a, b) => { const x = inkLum(a), y = inkLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function fixInk(root) {
    root.querySelectorAll('[data-fs-ink]').forEach(e => { const o = e.getAttribute('data-fs-ink'); e.style.removeProperty('color'); if (o) e.style.color = o; e.removeAttribute('data-fs-ink'); });
    root.querySelectorAll('a, button, .btn, input[type=submit], input[type=button]').forEach(el => {
      // its own background, or the nearest one behind it (a link drawn inside a coloured pill)
      let bg = null;
      for (let x = el, k = 0; x && x !== root.parentElement && k < 4; x = x.parentElement, k++) { const c = rgbOf(getComputedStyle(x).backgroundColor); if (c && c[3] >= 0.6) { bg = c; break; } }
      if (!bg) return;
      const ink = inkLum(bg) < 0.35 ? [255, 255, 255] : [27, 27, 27], inkCss = 'rgb(' + ink.join(',') + ')';
      [el].concat([...el.querySelectorAll('*')]).forEach(x => {
        const c = rgbOf(getComputedStyle(x).color);
        if (c && inkRatio(c, bg) < 3 && !x.hasAttribute('data-fs-ink')) { x.setAttribute('data-fs-ink', x.style.color || ''); x.style.setProperty('color', inkCss, 'important'); }
      });
    });
  }
  function darkenSkin(scope) {
    const root = scope || document.querySelector('#fs-main .fs-skinned');
    if (!root) return;
    requestAnimationFrame(() => { try { fixInk(root); } catch (e) {} });
    gymBanner(root);
    tidyRoomControls(root);
    roomTimeline(root);
    tagSlots(root);
    if (!settings.dark) {
      root.querySelectorAll('[data-fs-dk]').forEach(el => { el.setAttribute('style', el.dataset.fsDk); if (!el.dataset.fsDk) el.removeAttribute('style'); delete el.dataset.fsDk; });
      return;
    }
    const els = [root].concat([...root.querySelectorAll('*')]);
    const set = (el, prop, val) => { if (!('fsDk' in el.dataset)) el.dataset.fsDk = el.getAttribute('style') || ''; el.style.setProperty(prop, val, 'important'); };
    els.forEach(el => {
      if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml' || /^(SCRIPT|STYLE|IMG|VIDEO|CANVAS|IFRAME)$/.test(el.tagName)) return;
      if (el.matches(KEEP)) return;
      const cs = getComputedStyle(el), bg = rgb(cs.backgroundColor);
      if (bg && lum(bg) > 0.72 && sat(bg) < 60) set(el, 'background-color', lum(bg) > 0.9 ? '#1C2226' : '#242B30');
      if (/gradient/.test(cs.backgroundImage) && /255, 255, 255|#fff/i.test(cs.backgroundImage)) set(el, 'background-image', 'none');
      const bc = rgb(cs.borderTopColor);
      if (bc && parseFloat(cs.borderTopWidth) > 0 && sat(bc) < 40) set(el, 'border-color', '#2E373D');
    });
    // then text: lighten dark text that now sits on a dark background
    const effBg = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const b = rgb(getComputedStyle(e).backgroundColor); if (b) return b; } return [18, 21, 23]; };
    els.forEach(el => {
      if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !el.childNodes.length || el.closest(KEEP)) return;
      const c = rgb(getComputedStyle(el).color); if (!c) return;
      const b = effBg(el);
      if (lum(b) < 0.4 && lum(c) < 0.55) set(el, 'color', sat(c) > 60 && lum(c) > 0.25 ? '#A8C8D4' : '#D8DEE2');
      else if (lum(b) < 0.4 && lum(c) > 0.85 && el.closest('.fs-skinned') && el.matches('h1,h2,h3,h4,h5,p,span,div,td,th,small,label,li') && !el.closest('.btn,button,.label,.badge')) set(el, 'color', '#D8DEE2');
    });
  }
  let darkTimer = null;
  const watchSkin = () => {
    const root = document.querySelector('#fs-main .fs-skinned'); if (!root || !window.MutationObserver) return;
    const pending = new Set();
    const mo = new MutationObserver(list => {
      list.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && !n.classList.contains('fs-tscroll')) pending.add(n); }));
      clearTimeout(darkTimer);
      darkTimer = setTimeout(() => {
        mo.disconnect();
        pending.forEach(n => {
          if (!n.isConnected) return;
          if (n.matches('table') || n.querySelector('table')) tidyTables(n.matches('table') ? n.parentElement : n);
          if (settings.dark) darkenSkin(n);
        });
        pending.clear(); mo.observe(root, { childList: true, subtree: true });
      }, 150);
    });
    mo.observe(root, { childList: true, subtree: true });
  };

  F.addButton = () => {
    const add = () => {
      if (document.getElementById('fs-open') || !document.body) return;
      const u = new URL(location.href);
      u.searchParams.delete('fsclassic');
      if (settings.everywhere === false) u.searchParams.set('fellowship', '');
      const a = document.createElement('a');
      a.id = 'fs-open';
      a.href = u.pathname + u.search + u.hash;
      try { F.detectLang(document); } catch (e) {}
      a.textContent = T('Open new portal');
      a.setAttribute('style', 'position:fixed;right:20px;bottom:20px;z-index:99999;display:flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;background:' + theme().brand + ';color:#fff;font:600 15px/1 "FS Inter",Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(20,35,45,.3)');
      document.body.appendChild(a);
    };
    if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  };
} catch (e) { window.FS_APP_ERR = String(e && e.message || e); try { console.error('Mallow for DVHE: interface failed to load', e); } catch (x) {} } });
