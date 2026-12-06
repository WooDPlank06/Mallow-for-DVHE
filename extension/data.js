/* Fellowship portal — data layer.
   Reads the real portal (my.devinci.fr) with the browser's own session.
   Nothing is sent anywhere else. */
(function () {
  const FS_LS = window.FS_LS;
  const F = (window.FS = window.FS || {});
  const cache = {};
  const txt = el => (el ? el.textContent.replace(/\s+/g, ' ').replace(/\uFFFD/g, 'é').trim() : '');
  const ownText = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('.pull-right,.text-info,.badge,br,.divider-vertical,.clear').forEach(x => x.remove()); return txt(c); };
  const abs = href => { try { return new URL(href, location.origin).href; } catch (e) { return href; } };

  class SignedOut extends Error {}
  F.SignedOut = SignedOut;

  async function page(url, opts) {
    // Firefox: a form sent from an extension script doesn't carry the portal's own origin, and the portal may answer it
    // with its blank form; the page's own fetch (content.fetch) sends it exactly as the portal page would
    let r = null;
    if (opts && opts.method === 'POST' && typeof content !== 'undefined' && content && typeof content.fetch === 'function') {
      try { r = await content.fetch(url, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body: String(opts.body) }); } catch (e) { r = null; }
    }
    if (!r) r = await fetch(url, Object.assign({ credentials: 'include' }, opts || {}));
    const html = await r.text();
    const d = new DOMParser().parseFromString(html, 'text/html');
    if (new URL(r.url).host !== location.host || !d.querySelector('a[href*="LOGOUT"]')) throw new SignedOut();
    d.querySelectorAll('script,style,noscript').forEach(e => e.remove());
    try { F.detectLang(d); } catch (e) {}
    return d;
  }
  F.page = page;
  // The portal shows its current language as a flag in the header (en.png / fr.png)
  F.detectLang = doc => {
    const img = doc.querySelector('a.dropdown-toggle img[src*="/flags/"]');
    if (!img) return null;
    const v = /\/flags\/fr\./.test(img.getAttribute('src')) ? 'fr' : 'en';
    let old = null; try { old = FS_LS.getItem('fellowship.lang'); FS_LS.setItem('fellowship.lang', v); } catch (e) {}
    if (old !== v && F.onLang) F.onLang(v, old);
    return v;
  };

  function once(key, fn) {
    if (!cache[key]) cache[key] = fn().catch(e => { delete cache[key]; throw e; });
    return cache[key];
  }
  F.clear = () => Object.keys(cache).forEach(k => { if (k !== 'menu') delete cache[k]; });

  // ---------- Dashboard: name, exams, notices, news ----------
  F.rootDoc = () => once('root', () => page('/'));

  // ---------- Portal menu (top dropdowns + quick access) ----------
  F.parseMenu = doc => {
    const groups = [];
    doc.querySelectorAll('.site-menu > li.dropdown').forEach(li => {
      const t = txt(li.querySelector(':scope > a .site-menu-title-main'));
      if (!t) return;
      const items = [];
      li.querySelectorAll(':scope > .dropdown-menu li').forEach(x => {
        const a = x.querySelector(':scope > a'); if (!a) return;
        const href = a.getAttribute('href') || '';
        if (/^(javascript:|#?$)/.test(href)) { if (x.classList.contains('has-sub') && txt(a)) items.push({ header: txt(a) }); return; }
        items.push({ label: txt(a), href: abs(href), ext: a.target === '_blank' || /^https?:/.test(href) && new URL(href).host !== location.host });
      });
      if (items.length) groups.push({ label: t, items });
    });
    const quick = [...doc.querySelectorAll('.social-sidebar a[href]')].map(a => ({ label: txt(a), href: abs(a.getAttribute('href')), ext: a.target === '_blank' })).filter(x => x.label && !/^Dashboard$/i.test(x.label));
    return { groups, quick };
  };
  F.menu = () => once('menu', async () => {
    let m = null;
    if (document.querySelector('.site-menu > li.dropdown')) m = F.parseMenu(document);
    if (!m || !m.quick.length) { const r = F.parseMenu(await F.rootDoc()); m = m && m.groups.length ? { groups: m.groups, quick: r.quick } : r; }
    try { FS_LS.setItem('fellowship.menu', JSON.stringify(m)); } catch (e) {}
    return m;
  });
  F.cachedMenu = () => { try { return JSON.parse(FS_LS.getItem('fellowship.menu')); } catch (e) { return null; } };

  F.dashboard = () => once('dash', async () => {
    const d = await F.rootDoc();
    let name = '';
    const side = d.querySelector('.social-sidebar');
    if (side) name = txt(side).split(/\s+Dashboard\b/)[0].trim();
    if (!name) name = txt(d.querySelector('.navbar-inner')).replace(/\s*Profile.*$/, '').trim();
    const exams = [];
    // the portal's "My exams" box: one line per exam with the student's own room. Its title can share the header
    // with a link ("Mes examens  Consignes d'examen"), and the line's wording varies, so it's read loosely:
    // "Algèbre le 05 décembre 2026 de 08:30 à 09:15 : Salle PARC - B302", "… 05/12/2026 08:30 - 09:15 Salle : B302"…
    const examBox = [...d.querySelectorAll('#main .social-box, #main .box, #main .card, #main .panel')].find(b => {
      const h = b.querySelector(':scope > .header, :scope > header, :scope > .card-header, :scope > .panel-heading, :scope > h3, :scope > h4');
      return h && /^\s*(my exams|mes examens)\b/i.test(txt(h));
    });
    if (examBox) {
      const body = examBox.querySelector(':scope > .body, :scope > .card-body, :scope > .panel-body') || examBox;
      let items = [...body.querySelectorAll('li')];
      if (!items.length) items = [...body.querySelectorAll('tr')].filter(tr => tr.querySelector('td'));
      if (!items.length) items = [...body.querySelectorAll('p, .row, .row-fluid')].filter(x => !x.querySelector('p, .row, .row-fluid'));
      items.forEach(li => {
        const t = txt(li); if (!t || /consignes|instructions/i.test(t) && !/\d{1,2}:\d{2}/.test(t)) return;
        const date = (/(\d{1,2}\s+[^\s\d,]+\.?\s+\d{4})/.exec(t) || /(\d{1,2}\/\d{1,2}\/\d{4})/.exec(t) || [])[1] || '';
        const times = [...t.matchAll(/(\d{1,2})\s*[:h]\s*(\d{2})(?::\d{2})?/g)].map(m => m[1].padStart(2, '0') + ':' + m[2]);
        const rm = /(?:Room|Salles?)\s*:?\s*(.+)$/i.exec(t);
        const room = rm ? rm[1].replace(/^[:\s]+/, '').trim() : ((t.match(/\b[A-Z]{2,}\s*-\s*[A-Z]?\d{3}\b/g) || []).join(', '));
        const subject = (/^(.*?)\s+(?:the|le|du|on|-|–)\s+\d/i.exec(t) || /^(.*?)\s+\d/.exec(t) || [, t])[1].trim();
        if (date) exams.push({ subject, date, start: times[0] || '', end: times[1] || '', room });
        else exams.push({ subject: t });
      });
    }
    const notices = [];
    d.querySelectorAll('#main .social-box').forEach(b => {
      const head = txt(b.querySelector(':scope > .header, :scope > header'));
      const body = txt(b.querySelector(':scope > .body'));
      if (!head || /exams|examens|documents/i.test(head) || !body || body.length > 400) return;
      notices.push({ title: head, body });
    });
    const news = []; const seen = new Set();
    d.querySelectorAll('#main a[href^="http"]').forEach(a => {
      const t = txt(a);
      if (t.length < 12 || seen.has(t) || /ical/i.test(a.href)) return;
      seen.add(t); news.push({ title: t, href: a.href });
    });
    const docs = [];
    d.querySelectorAll('#main .social-box').forEach(b => {
      if (!/^Documents$/i.test(txt(b.querySelector(':scope > .header, :scope > header')))) return;
      b.querySelectorAll('a[href]').forEach(a => { if (txt(a)) docs.push({ title: txt(a), href: abs(a.getAttribute('href')) }); });
    });
    const ical = (d.querySelector('a[href*="ical"]') || {}).href || '';
    return { name, exams, notices, news, docs, ical };
  });

  // ---------- Timetable (JSON feed used by the portal's own calendar) ----------
  F.timetable = () => once('tt', async () => {
    const q = encodeURIComponent(JSON.stringify({ type: 'load', requestId: Date.now(), stores: ['events', 'resources', 'assignments', 'dependencies'] }));
    const r = await fetch('/student/data/data.json.php?data=' + q, { credentials: 'include' });
    let j; try { j = await r.json(); } catch (e) { throw new SignedOut(); }
    const rows = (j.events && j.events.rows) || [];
    return rows.map(e => {
      const type = (e.type_cours || '').trim();
      // kholles (oral tests, sometimes written “khôlle” or “colle”) count as exams
      const kholle = /kh[oô]ll|^colles?$/i.test(type) || /\bkh[oô]lles?\b/i.test(e.titre || e.name || '');
      const kind = /exam|rattrap/i.test(type) || kholle ? 'exam' : /^SP$/i.test(type) ? 'sport' : /proj/i.test(type) ? 'project' : 'course';
      return {
        id: e.id, start: new Date(e.startDate), end: new Date(e.endDate),
        title: (e.titre || e.name || '').replace(/\s*\[[^\]]*\]\s*$/, ''), full: e.titre || e.name || '',
        type, kind, kholle, room: e.salles || '', site: e.site || '', teacher: e.intervenant || '',
        group: e.groupe || '', zoom: e.zoom || '', note: e.commentaire || ''
      };
    }).filter(e => !isNaN(e.start)).sort((a, b) => a.start - b.start);
  });

  // ---------- Years tabs helper (grades, absences, courses) ----------
  function years(d) {
    return [...d.querySelectorAll('#main .nav-tabs a[href^="#tab_"]')].map(a => ({
      id: a.getAttribute('href').slice(1), code: txt(a.querySelector('strong')), label: txt(a.querySelector('small')) || txt(a)
    }));
  }

  // ---------- Grades ----------
  const mark = el => {
    const b = el && el.querySelector(':scope > .dd-handle .badge, :scope > .dd-handle .publication');
    if (!b) return null;
    const m = /(-?\d+(?:[.,]\d+)?)\s*\/\s*(\d+)/.exec(txt(b));
    return m ? { value: parseFloat(m[1].replace(',', '.')), out: +m[2], text: txt(b) } : { text: txt(b) };
  };
  F.grades = () => once('grades', async () => {
    const d = await page('/?my=marks');
    return years(d).map(y => {
      const pane = d.getElementById(y.id);
      const sems = [];
      if (pane) pane.querySelectorAll('.notes > .dd > ol.dd-list > li.dd-item').forEach(sl => {
        const sem = { name: ownText(sl.querySelector(':scope > .dd-handle')), avg: mark(sl), units: [] };
        sl.querySelectorAll('li.dd-unite-student').forEach(ul => {
          const unit = { name: ownText(ul.querySelector(':scope > .dd-handle')), avg: mark(ul), modules: [] };
          ul.querySelectorAll('li.dd-module').forEach(ml => {
            const raw = ownText(ml.querySelector(':scope > .dd-handle'));
            const m = /^(\S+)\s+(.*)$/.exec(raw);
            const mod = { code: m ? m[1] : '', name: m ? m[2] : raw, avg: mark(ml), items: [] };
            ml.querySelectorAll('li.entry_elements').forEach(el => {
              const h = el.querySelector(':scope > .dd-handle');
              const r2 = ownText(h); const mm = /^\S+\s+(.*)$/.exec(r2);
              const ca = /([\d.,]+)\s*$/.exec(txt(h.querySelector('.text-info')));
              mod.items.push({ name: mm ? mm[1] : r2, mark: mark(el), classAvg: ca ? parseFloat(ca[1].replace(',', '.')) : null });
            });
            unit.modules.push(mod);
          });
          sem.units.push(unit);
        });
        sems.push(sem);
      });
      return Object.assign({}, y, { semesters: sems });
    });
  });

  // ---------- Absences ----------
  F.absences = () => once('abs', async () => {
    const d = await page('/?my=abs');
    return years(d).map(y => {
      const pane = d.getElementById(y.id);
      const labels = pane ? [...pane.querySelectorAll('header .label')].map(txt) : [];
      const rows = pane ? [...pane.querySelectorAll('tbody tr')].map(tr => {
        const c = [...tr.cells].map(txt);
        const code = txt(tr.cells[2] && tr.cells[2].querySelector('.label'));
        return { period: c[1], code, course: (c[2] || '').replace(code, '').trim(), type: c[3], day: c[4], slot: (c[5] || '').slice(0, 5), duration: (c[6] || '').slice(0, 5), status: c[7], unexcused: tr.classList.contains('warning') };
      }) : [];
      return Object.assign({}, y, { labels, rows });
    });
  });

  // ---------- Attendance records (today) ----------
  F.attendance = () => once('pres', async () => {
    const d = await page('/student/presences/');
    const title = txt(d.querySelector('#main .panel-title'));
    const rows = [...d.querySelectorAll('#body_presences tr, #bloc_presences tbody tr')].map(tr => {
      const c = tr.cells;
      const rec = c[3] && c[3].querySelector('a[href]');
      const zoom = c[4] && c[4].querySelector('a[href]');
      const dvl = c[5] && c[5].querySelector('a[href]');
      return { hours: txt(c[0]), name: txt(c[1]), teacher: txt(c[2]), record: rec ? abs(rec.getAttribute('href')) : '', zoom: zoom ? zoom.href : '', dvl: dvl ? dvl.href : '', state: tr.className.trim() };
    }).filter(r => r.name);
    const info = txt(d.querySelector('#main .alert'));
    return { title, rows, info };
  });

  // ---------- Courses ----------
  F.courses = () => once('courses', async () => {
    const d = await page('/student/cours');
    return years(d).map(y => {
      const pane = d.getElementById(y.id);
      const units = [];
      if (pane) pane.querySelectorAll('.dd-content.collapse_ue').forEach(h => {
        let li = h.parentElement && h.parentElement.closest('li');
        while (li && !li.querySelector(':scope > .collapse_terme')) li = li.parentElement && li.parentElement.closest('li');
        const unit = { name: txt(h), term: li ? txt(li.querySelector(':scope > .collapse_terme')) : '', courses: [] };
        const list = h.nextElementSibling;
        (list ? list.querySelectorAll('table') : []).forEach(t => {
          const heads = [...t.querySelectorAll('thead th')].map(txt);
          t.querySelectorAll('tbody tr').forEach(tr => {
            const c = [...tr.cells];
            if (c.length < 3) return;
            const hours = [];
            heads.forEach((hd, i) => { const v = txt(c[i]); if (/^\d+h\d*$/.test(v) && i > 1) hours.push({ type: hd, h: v }); });
            const iLast = heads.findIndex(x => /last|dernier/i.test(x));
            const links = c[c.length - 1] ? [...c[c.length - 1].querySelectorAll('a[href]')].map(a => ({ href: abs(a.getAttribute('href')), kind: /learning/.test(a.href) ? 'dvl' : /replay/.test(a.href) ? 'replay' : 'link' })) : [];
            const sheet = heads.findIndex(x => /sheet|fiche/i.test(x));
            const sheetA = sheet >= 0 && c[sheet] ? c[sheet].querySelector('a[href]') : null;
            const code = (tr.innerHTML.match(/\b(M[A-Z]{3}[A-Z0-9]{5,10})\b/) || [])[1] || '';
            unit.courses.push({ code, coeff: txt(c[0]), name: txt(c[1]), hours, last: iLast >= 0 ? txt(c[iLast]) : '', links, sheet: sheetA ? abs(sheetA.getAttribute('href')) : '' });
          });
        });
        if (unit.courses.length) units.push(unit);
      });
      return Object.assign({}, y, { units });
    });
  });

  // ---------- Documents ----------
  F.documents = () => once('docs', async () => {
    const d = await page('/?my=docs');
    const boxes = [];
    d.querySelectorAll('#main .social-box').forEach(b => {
      const head = txt(b.querySelector(':scope > header h4, :scope > .header h4, :scope > header'));
      const body = b.querySelector(':scope > .body');
      if (!head || !body) return;
      if (body.querySelector('table')) {
        const rows = [...body.querySelectorAll('tbody tr')].map(tr => {
          const c = tr.cells; const nameCell = c[0] ? c[0].cloneNode(true) : null;
          if (nameCell) nameCell.querySelectorAll('a').forEach(a => a.remove());
          const links = c[2] ? [...c[2].querySelectorAll('a[href]')].map(a => { const img = a.querySelector('img'); return { href: abs(a.getAttribute('href')), label: img && /gb\.png/.test(img.src) ? 'EN' : img && /fr\.png/.test(img.src) ? 'FR' : 'Open' }; }) : [];
          return { name: txt(nameCell), year: txt(c[1]), links, older: tr.classList.contains('older-school-certificate') };
        });
        boxes.push({ title: head, table: rows });
      } else {
        const groups = []; let cur = { name: '', items: [] };
        body.querySelectorAll('h4, a[href]').forEach(n => {
          if (n.tagName === 'H4') { if (cur.items.length) groups.push(cur); cur = { name: txt(n).replace(/^Cat[ée]gories?\s*:\s*/i, ''), items: [] }; }
          else if (txt(n)) cur.items.push({ title: txt(n), href: abs(n.getAttribute('href')) });
        });
        if (cur.items.length) groups.push(cur);
        boxes.push({ title: head, groups });
      }
    });
    return boxes;
  });

  // ---------- School contacts ----------
  F.contacts = () => once('contacts', async () => {
    const d = await page('/?my=contacts');
    return [...d.querySelectorAll('#main .social-box')].map(b => {
      const body = b.querySelector(':scope > .body');
      const blocks = [];
      if (body) body.querySelectorAll('p, li, h4, h5, tr').forEach(n => { const t = txt(n); if (t) blocks.push({ t, tag: n.tagName, links: [...n.querySelectorAll('a[href]')].map(a => ({ href: a.getAttribute('href'), label: txt(a) })) }); });
      if (body && !blocks.length && txt(body)) blocks.push({ t: txt(body), tag: 'P', links: [] });
      return { title: txt(b.querySelector(':scope > header, :scope > .header')), blocks };
    });
  });

  // ---------- Internship offers (portal search form) ----------
  const OFFERS = '/student/stages_offres/?gotx=stage-search';
  F.offerForm = () => once('offerform', async () => {
    const d = await page(OFFERS);
    const form = d.getElementById('offres_form');
    const fields = [], hidden = [];
    if (form) form.querySelectorAll('input, select').forEach(el => {
      if (!el.name) return;
      if (el.type === 'hidden') { hidden.push([el.name, el.value]); return; }
      const row = el.closest('.row-fluid, .control-group');
      const label = txt(row && row.querySelector('label')) || el.name;
      if (el.tagName === 'SELECT') fields.push({ name: el.name, label, type: 'select', multiple: el.multiple, options: [...el.options].map(o => ({ v: o.value, t: txt(o) })) });
      else fields.push({ name: el.name, label, type: /date/.test(el.className + el.name) || /from|to$/.test(el.name) ? 'date' : 'text' });
    });
    return { fields, hidden };
  });
  F.searchOffers = async values => {
    const f = await F.offerForm();
    const body = new URLSearchParams();
    f.hidden.forEach(([k, v]) => body.append(k, v));
    f.fields.forEach(x => body.append(x.name, values[x.name] || (x.type === 'select' && x.name === 'region' ? '-1' : '')));
    const d = await page(OFFERS, { method: 'POST', body });
    const offers = [], seen = new Set();
    // results in a table, wherever it sits on the page (headers in <thead> or in a first row of <th>)
    d.querySelectorAll('table').forEach(t => {
      if (t.closest('#offres_form, form')) return;
      const rows = [...t.rows], headRow = t.tHead ? t.tHead.rows[0] : rows.find(tr => tr.querySelector('th') && !tr.querySelector('td'));
      const heads = headRow ? [...headRow.cells].map(txt) : [];
      rows.forEach(tr => {
        if (tr === headRow || tr.closest('thead') || !tr.querySelector('td')) return;
        const cells = [...tr.cells].map(txt);
        const a = tr.querySelector('a[href]');
        if (cells.filter(Boolean).length >= 2) { const k = cells.join('|'); if (!seen.has(k)) { seen.add(k); offers.push({ heads, cells, href: a ? abs(a.getAttribute('href')) : '' }); } }
      });
    });
    // or as a list of blocks, each with a link to the offer
    if (!offers.length) d.querySelectorAll('a[href*="offre"], a[href*="stage"]').forEach(a => {
      const h = a.getAttribute('href') || ''; if (!/[?&](id|offre|o)=\w|\/\d+\/?$/.test(h) || a.closest('nav, header, .navbar, #sidebar, .sidebar, form')) return;
      const box = a.closest('li, .card, .panel, .well, .media, .row-fluid, .row') || a.parentElement;
      const c = box.cloneNode(true); c.querySelectorAll('br, p, div, li, h1, h2, h3, h4, h5, a').forEach(x => x.after('\n')); const lines = (c.textContent || '').split(/\n+/).map(x => x.trim()).filter(Boolean).slice(0, 6);
      const k = abs(h); if (seen.has(k) || !lines.length) return; seen.add(k);
      offers.push({ heads: [], cells: lines, href: k });
    });
    const msg = [...d.querySelectorAll('#main .alert, .alert')].map(txt).filter(Boolean)[0] || '';
    const m = /(\d[\d\s\u202f]*)\s*(offres?|offers?)/i.exec(msg + ' ' + txt(d.querySelector('#main') || d.body));
    const total = m ? +m[1].replace(/\D/g, '') : null;
    return { offers, msg, total, values: Object.assign({}, values), form: f };
  };
})();
