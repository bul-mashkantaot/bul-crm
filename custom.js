// קהילות: לכל קהילה מסך נפרד משלה (רשימה, חיפוש, סינון, התקדמות וייצוא),
// והוספת קהילה חדשה עם הדבקת משפחות מאקסל.
(function () {
  const S = { cid: null, q: '', f: '', shown: 60 };
  const DONE_DEFAULT = 'לא התקשרתי';
  const digits = s => String(s || '').replace(/\D/g, '');
  const intl = s => { let d = digits(s); if (d.startsWith('972')) return d; if (d.startsWith('0')) d = d.slice(1); return '972' + d; };

  const css = `<style>
    .cm-wrap{padding:0 16px 130px}
    .cm-card{display:block;text-decoration:none;color:inherit;margin-bottom:12px}
    .cm-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}
    .cm-head h3{margin:0;font-size:20px}
    .cm-sum{margin:6px 0 10px;font-size:16px}
    .cm-sum b{font-size:24px}
    .cm-bar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:var(--line,#e5e7eb)}
    .cm-bar span{height:100%}
    .cm-legend{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:15px}
    .cm-legend i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-inline-end:5px}
    .cm-tools{display:grid;gap:10px;margin:12px 0}
    .cm-tools input[type=search]{font:inherit;font-size:16px;padding:12px 14px;border-radius:14px;border:1px solid var(--line,#e5e7eb);background:var(--surface,#fff);color:inherit;width:100%}
    .cm-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
    .cm-chips button{flex:none;min-height:44px;padding:0 14px;border-radius:22px;border:1px solid var(--line,#e5e7eb);background:var(--surface,#fff);color:inherit;font:inherit;font-size:15px;cursor:pointer}
    .cm-chips button.on{background:var(--accent);color:var(--on-accent,#fff);border-color:var(--accent)}
    .cm-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}
    .cm-form .f{margin-bottom:14px}
    .cm-form label{display:block;font-weight:700;margin-bottom:6px}
    .cm-form input,.cm-form textarea{font:inherit;font-size:16px;width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--line,#e5e7eb);background:var(--surface,#fff);color:inherit}
    .cm-form textarea{min-height:180px}
    .cm-hint{font-size:15px;opacity:.75;margin:4px 0 0}
    .cm-preview{font-size:15px;margin:8px 0}
  </style>`;

  const stOpts = h => h.field(h.table('leads'), 'status').options.map(o => (typeof o === 'string' ? { v: o } : o));
  const stOf = r => r.status || DONE_DEFAULT;

  function progress(h, rows) {
    const opts = stOpts(h);
    const total = rows.length;
    const notYet = rows.filter(r => stOf(r) === DONE_DEFAULT).length;
    const done = total - notYet;
    const pct = total ? Math.round(done / total * 100) : 0;
    const end = new Date(); end.setHours(23, 59, 59, 999);
    const due = rows.filter(r => r.next_call && new Date(r.next_call) <= end && !opts.find(o => o.v === stOf(r) && o.done)).length;
    const counts = opts.map(o => ({ o, n: rows.filter(r => stOf(r) === o.v).length })).filter(x => x.n);
    return `<p class="cm-sum"><b>${pct}%</b> טופלו · ${done} מתוך ${total} משפחות · נשארו ${notYet}${due ? ` · <strong>${due} לחזור היום</strong>` : ''}</p>
      <div class="cm-bar">${counts.map(({ o, n }) => `<span title="${h.esc(o.v)}: ${n}" style="width:${n / total * 100}%;background:var(--c-${o.color || 'gray'})"></span>`).join('')}</div>
      <div class="cm-legend">${counts.map(({ o, n }) => `<span><i style="background:var(--c-${o.color || 'gray'})"></i>${h.esc(o.v)} <b>${n}</b></span>`).join('')}</div>`;
  }

  // ---------- כל הקהילות ----------
  LazyApp.view('communities', (params, h) => {
    const lists = h.rows.lists || [];
    const leads = h.rows.leads || [];
    const cards = lists.map(l => {
      const rows = leads.filter(r => r.list === l.id);
      return `<a class="card set cm-card" href="#/x/community?id=${encodeURIComponent(l.id)}">
        <div class="cm-head"><h3>${h.esc(l.name)}</h3><span>${rows.length} משפחות</span></div>
        ${rows.length ? progress(h, rows) : '<p class="cm-hint">עוד אין משפחות בקהילה הזו. לחצו כדי להוסיף.</p>'}
      </a>`;
    }).join('');
    return `${h.top('קהילות', `${lists.length} קהילות`)}${css}
      <div class="cm-wrap">
        ${cards || '<div class="empty"><b>עוד אין קהילות</b>הוסיפו את הקהילה הראשונה, והדביקו את רשימת המשפחות מאקסל.</div>'}
      </div>
      <a class="fab" href="#/x/community-new">${h.icon('plus')}קהילה חדשה</a>`;
  });

  // ---------- קהילה אחת ----------
  LazyApp.view('community', (params, h) => {
    const id = params.get('id');
    const l = (h.rows.lists || []).find(x => x.id === id);
    if (!l) return `${h.top('קהילה', '', '#/x/communities')}<div class="empty"><b>הקהילה לא נמצאה</b></div>`;
    if (S.cid !== id) { S.cid = id; S.q = ''; S.f = ''; S.shown = 60; }
    const leadsT = h.table('leads');
    const all = (h.rows.leads || []).filter(r => r.list === id);
    const partner = (h.rows.partners || []).find(p => p.id === l.partner);
    const q = S.q.trim();
    const qd = digits(q);
    let rows = q ? all.filter(r => [r.name, r.address, r.wife_name, r.city].some(v => String(v || '').includes(q)) || (qd.length >= 3 && digits((r.phone || '') + (r.wife_phone || '')).includes(qd))) : all;
    const opts = stOpts(h);
    const chips = [`<button data-cf="" class="${S.f ? '' : 'on'}">הכל ${rows.length}</button>`]
      .concat(opts.map(o => { const n = rows.filter(r => stOf(r) === o.v).length; return n ? `<button data-cf="${h.esc(o.v)}" class="${S.f === o.v ? 'on' : ''}">${h.esc(o.v)} ${n}</button>` : ''; })).join('');
    if (S.f) rows = rows.filter(r => stOf(r) === S.f);
    const order = r => { const o = opts.find(x => x.v === stOf(r)); if (o && o.done) return 3; if (r.next_call) return new Date(r.next_call) <= new Date() ? 0 : 1; return 2; };
    rows = [...rows].sort((a, b) => order(a) - order(b));
    const contact = partner && (partner.phone || partner.contact)
      ? `<p class="cm-hint">איש קשר: ${h.esc(partner.contact || '')} ${partner.phone ? `<a class="ltr" href="tel:+${intl(partner.phone)}">${h.esc(partner.phone)}</a>` : ''}</p>` : '';
    return `${h.top(l.name, `${all.length} משפחות`, '#/x/communities')}${css}
      <div class="cm-wrap">
        <section class="card set">${all.length ? progress(h, all) : '<p class="cm-hint">עוד אין משפחות. הדביקו רשימה מאקסל או הוסיפו ליד.</p>'}${contact}</section>
        <div class="cm-actions">
          <a class="btn btn--ghost btn--sm" href="#/x/community-import?id=${encodeURIComponent(id)}">${h.icon('download')}הוספת משפחות מאקסל</a>
          <button class="btn btn--ghost btn--sm" data-cm-export="${h.esc(id)}">${h.icon('download')}ייצוא לאקסל</button>
          <a class="btn btn--ghost btn--sm" href="#/t/lists/${encodeURIComponent(id)}/edit">${h.icon('edit')}עריכת הקהילה</a>
          ${partner ? `<a class="btn btn--ghost btn--sm" href="#/t/partners/${encodeURIComponent(partner.id)}">${h.icon('phone')}טלפונים של הקהילה</a>` : ''}
        </div>
        <div class="cm-tools">
          <input type="search" data-cm-search placeholder="חיפוש לפי שם, רחוב או טלפון" value="${h.esc(S.q)}" autocomplete="off">
          <div class="cm-chips">${chips}</div>
        </div>
        <div class="list">${rows.slice(0, S.shown).map(r => h.itemHtml(leadsT, r)).join('') || '<div class="empty"><b>אין תוצאות</b>נסו חיפוש אחר.</div>'}</div>
        ${rows.length > S.shown ? `<button class="btn btn--ghost" style="width:100%;margin-top:10px" data-cm-more>הצגת עוד (${rows.length - S.shown})</button>` : ''}
      </div>
      <a class="fab" href="#/t/leads/new?list=${encodeURIComponent(id)}${l.partner ? '&partner=' + encodeURIComponent(l.partner) : ''}&source=${encodeURIComponent('רשימת שיחות')}">${h.icon('plus')}משפחה חדשה</a>`;
  });

  // ---------- קהילה חדשה / הוספת משפחות ----------
  const importBox = h => `<div class="f"><label for="cm-paste">רשימת המשפחות (לא חובה)</label>
      <textarea id="cm-paste" data-cm-paste placeholder="מעתיקים מאקסל את העמודות: שם, טלפון, כתובת, ומדביקים כאן"></textarea>
      <p class="cm-hint">כל שורה היא משפחה. אפשר גם לבחור קובץ CSV:</p>
      <input type="file" accept=".csv,.txt" data-cm-file style="margin-top:6px">
      <p class="cm-preview" data-cm-preview></p></div>`;

  LazyApp.view('community-new', (params, h) => `${h.top('קהילה חדשה', '', '#/x/communities')}${css}
    <div class="cm-wrap"><div class="card set cm-form">
      <div class="f"><label for="cm-name">שם הקהילה *</label><input id="cm-name" placeholder="למשל: קהילת ..."></div>
      <div class="f"><label for="cm-contact">איש קשר בקהילה</label><input id="cm-contact"></div>
      <div class="f"><label for="cm-phone">הטלפון של הקהילה</label><input id="cm-phone" type="tel" inputmode="tel" dir="ltr" placeholder="050-0000000"></div>
      <div class="f"><label for="cm-city">עיר</label><input id="cm-city" value="בני ברק"></div>
      ${importBox(h)}
      <button type="button" class="btn btn--primary" style="width:100%" data-cm-create>${h.icon('check')}יצירת הקהילה</button>
    </div></div>`);

  LazyApp.view('community-import', (params, h) => {
    const l = (h.rows.lists || []).find(x => x.id === params.get('id'));
    if (!l) return `${h.top('הוספת משפחות', '', '#/x/communities')}<div class="empty"><b>הקהילה לא נמצאה</b></div>`;
    return `${h.top('הוספת משפחות', l.name, `#/x/community?id=${encodeURIComponent(l.id)}`)}${css}
      <div class="cm-wrap"><div class="card set cm-form">
        ${importBox(h)}
        <button type="button" class="btn btn--primary" style="width:100%" data-cm-import="${h.esc(l.id)}">${h.icon('check')}הוספה לקהילה</button>
      </div></div>`;
  });

  // פענוח רשימה שהודבקה מאקסל: בכל שורה, מה שנראה כמו טלפון הוא טלפון, הטקסט הראשון הוא השם, והשאר כתובת
  function parseRows(text) {
    const isPhone = c => /^[+\d][\d\s\-()]{7,}$/.test(c) && digits(c).length >= 9 && digits(c).length <= 12;
    const out = [];
    for (const line of String(text || '').split(/\r?\n/)) {
      const cells = line.split(/\t|,|;/).map(c => c.trim().replace(/^"|"$/g, '')).filter(Boolean);
      if (!cells.length) continue;
      const phones = cells.filter(isPhone);
      const texts = cells.filter(c => !isPhone(c));
      if (!texts.length) continue;
      if (/^(שם|שם משפחה|משפחה|name)$/i.test(texts[0])) continue; // שורת כותרות
      out.push({ name: texts[0], address: texts.slice(1).join(' '), phone: phones[0] || '', wife_phone: phones[1] || '' });
    }
    return out;
  }
  const preview = () => {
    const box = document.querySelector('[data-cm-paste]');
    const p = document.querySelector('[data-cm-preview]');
    if (!box || !p) return;
    const rows = parseRows(box.value);
    p.textContent = rows.length ? `זוהו ${rows.length} משפחות. לדוגמה: ${rows[0].name}${rows[0].phone ? ', ' + rows[0].phone : ''}` : '';
  };

  async function addFamilies(h, list, text) {
    const city = (h.rows.partners || []).find(p => p.id === list.partner)?.city || '';
    const rows = parseRows(text).map(r => ({ ...r, city, status: DONE_DEFAULT, source: 'רשימת שיחות', list: list.id, partner: list.partner || '' }));
    if (!rows.length) return 0;
    await h.saveMany('leads', rows);
    await h.save('lists', { ...list, total: (h.rows.leads || []).filter(r => r.list === list.id).length });
    return rows.length;
  }

  const H = () => LazyApp.helpers;

  // ---------- הצוות: בעלי העסק מוסיפים מתקשרים לפי מייל ----------
  let team = null;
  async function loadTeam() {
    const c = H().cloud;
    const { data, error } = await c.sb.from('members').select('email, role').eq('workspace_id', c.ws.id).order('created_at');
    team = error ? [] : data;
    H().render();
  }
  LazyApp.view('team', (params, h) => {
    const c = h.cloud;
    if (!c) return `${h.top('הצוות', '', '#/settings')}<div class="empty"><b>הצוות זמין אחרי החיבור לענן</b></div>`;
    if (team === null) { loadTeam(); return `${h.top('הצוות', '', '#/settings')}<div class="empty"><b>טוען...</b></div>`; }
    const label = r => (r === 'owner' ? 'בעלי העסק' : 'מתקשר');
    return `${h.top('הצוות', `${team.length} אנשים`, '#/settings')}${css}
      <div class="cm-wrap">
        <div class="list">${team.map(m => `<div class="item"><span class="item__main"><b class="ltr">${h.esc(m.email)}</b><small>${label(m.role)}</small></span>
          ${m.role !== 'owner' ? `<button class="btn btn--ghost btn--sm" data-team-remove="${h.esc(m.email)}">הסרה</button>` : ''}</div>`).join('')}</div>
        <div class="card set cm-form" style="margin-top:14px">
          <h3>הוספת מתקשר</h3>
          <div class="f"><label for="tm-email">המייל של המתקשר</label><input id="tm-email" type="email" inputmode="email" dir="ltr" placeholder="name@gmail.com"></div>
          <button type="button" class="btn btn--primary" style="width:100%" data-team-add>${h.icon('plus')}הוספה לצוות</button>
          <p class="cm-hint">אחרי ההוספה, המתקשר נכנס לכתובת של המערכת, כותב את המייל שלו ומקבל קישור כניסה. מתקשר יכול לעדכן ולהוסיף, אבל לא לנהל את הצוות.</p>
        </div>
      </div>`;
  });

  document.addEventListener('input', e => {
    if (e.target.matches('[data-cm-search]')) {
      S.q = e.target.value; S.shown = 60;
      const pos = e.target.selectionStart;
      H().render();
      const n = document.querySelector('[data-cm-search]');
      if (n) { n.focus(); n.setSelectionRange(pos, pos); }
    }
    if (e.target.matches('[data-cm-paste]')) preview();
  });

  document.addEventListener('change', e => {
    if (!e.target.matches('[data-cm-file]') || !e.target.files[0]) return;
    const reader = new FileReader();
    reader.onload = () => { document.querySelector('[data-cm-paste]').value = reader.result; preview(); };
    reader.readAsText(e.target.files[0], 'UTF-8');
  });

  document.addEventListener('click', async e => {
    const el = e.target.closest('button');
    if (!el) return;
    const h = H();
    if (el.dataset.cf !== undefined) { S.f = el.dataset.cf; S.shown = 60; h.render(); return; }
    if (el.hasAttribute('data-team-add')) {
      const email = (document.getElementById('tm-email').value || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { h.toast('המייל לא נראה תקין'); return; }
      const c = h.cloud;
      const { error } = await c.sb.from('members').insert({ workspace_id: c.ws.id, email, role: 'member' });
      if (error) { h.toast(/duplicate/.test(error.message) ? 'המייל הזה כבר בצוות' : 'ההוספה נכשלה'); return; }
      h.toast('המתקשר נוסף'); loadTeam(); return;
    }
    if (el.dataset.teamRemove) {
      const c = h.cloud;
      const { error } = await c.sb.from('members').delete().eq('workspace_id', c.ws.id).eq('email', el.dataset.teamRemove);
      h.toast(error ? 'ההסרה נכשלה' : 'הוסר מהצוות'); loadTeam(); return;
    }
    if (el.hasAttribute('data-cm-more')) { S.shown += 60; h.render(); return; }
    if (el.dataset.cmExport) {
      const t = h.table('leads');
      const list = h.rows.lists.find(x => x.id === el.dataset.cmExport);
      const rows = h.rows.leads.filter(r => r.list === list.id);
      const cell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const csv = '﻿' + [t.fields.map(f => cell(f.label)).join(',')].concat(rows.map(r => t.fields.map(f => cell(h.display(t, f, r[f.id]))).join(','))).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = `${list.name}.csv`;
      a.click();
      return;
    }
    if (el.hasAttribute('data-cm-create')) {
      const v = id => (document.getElementById(id)?.value || '').trim();
      const name = v('cm-name');
      if (!name) { h.toast('צריך לכתוב שם לקהילה'); document.getElementById('cm-name').focus(); return; }
      try {
        el.disabled = true;
        const partner = await h.save('partners', { name, kind: 'קהילה', contact: v('cm-contact'), phone: v('cm-phone'), city: v('cm-city'), pstatus: 'פעיל' });
        const list = await h.save('lists', { name, partner: partner.id, lstatus: 'בעבודה', started: new Date().toISOString().slice(0, 10), total: 0 });
        const n = await addFamilies(h, list, document.querySelector('[data-cm-paste]').value);
        location.hash = `#/x/community?id=${encodeURIComponent(list.id)}`;
        setTimeout(() => h.toast(n ? `הקהילה נוצרה, עם ${n} משפחות` : 'הקהילה נוצרה'), 50);
      } catch (err) { el.disabled = false; h.toast(err.message || 'השמירה נכשלה'); }
      return;
    }
    if (el.dataset.cmImport) {
      const list = h.rows.lists.find(x => x.id === el.dataset.cmImport);
      try {
        el.disabled = true;
        const n = await addFamilies(h, list, document.querySelector('[data-cm-paste]').value);
        if (!n) { el.disabled = false; h.toast('לא זוהו משפחות. הדביקו שורות עם שם וטלפון.'); return; }
        location.hash = `#/x/community?id=${encodeURIComponent(list.id)}`;
        setTimeout(() => h.toast(`נוספו ${n} משפחות`), 50);
      } catch (err) { el.disabled = false; h.toast(err.message || 'השמירה נכשלה'); }
    }
  });
})();
