// מודול "הקלטות שיחות": העלאת הקלטה, שליחה לפונקציה בשרת (Gemini), לשונית "שיחות" בכרטיס הליד, שינוי סיסמה.
// המפתח של Gemini לא נמצא כאן ולא בשום קובץ של האפליקציה: הוא שמור רק בשרת (Supabase > Edge Functions > Secrets).
(function () {
  if (!window.LazyApp) return;
  const H = () => LazyApp.helpers;
  const BUCKET = 'call-audio';
  const FN = 'process-call';
  const MAX_MB = 45;
  const intl = p => { const d = String(p || '').replace(/\D/g, ''); return d.startsWith('0') ? '972' + d.slice(1) : d; };

  const css = `<style>
    .rec-cta{display:flex;align-items:center;gap:14px;padding:16px 18px;margin-bottom:14px;border-radius:var(--radius,16px);background:var(--accent);color:#fff;text-decoration:none}
    .rec-cta b{font-size:18px;display:block}.rec-cta small{opacity:.85;font-size:14px}
    .rec-cta .i{width:30px;height:30px;flex:none}
    .ltabs{display:flex;gap:6px;margin:4px 0 12px;background:var(--surface-2,rgba(0,0,0,.05));padding:4px;border-radius:12px}
    .ltabs button{flex:1;border:0;background:transparent;padding:10px 8px;border-radius:9px;font:inherit;font-weight:700;color:inherit;cursor:pointer;min-height:44px}
    .ltabs button.on{background:var(--surface,#fff);box-shadow:0 1px 3px rgba(0,0,0,.12)}
    .app[data-ltab="calls"] .card.fields,.app[data-ltab="calls"] .section:not(.calls-pane){display:none}
    .app:not([data-ltab="calls"]) .calls-pane{display:none}
    .call{padding:14px 16px;display:grid;gap:8px}
    .call__head{display:flex;justify-content:space-between;gap:10px;font-size:14px;color:var(--muted)}
    .call__sum{font-size:16px;line-height:1.6;white-space:pre-wrap}
    .call details summary{cursor:pointer;color:var(--accent);font-weight:700;min-height:32px}
    .call details p{white-space:pre-wrap;line-height:1.7;font-size:15px;max-height:340px;overflow:auto;background:var(--surface-2,rgba(0,0,0,.04));padding:10px 12px;border-radius:10px}
    .call audio{width:100%}
    .up-drop{display:grid;place-items:center;gap:10px;text-align:center;padding:28px 16px;border:2px dashed var(--line,#ccd);border-radius:16px;cursor:pointer}
    .up-drop .i{width:40px;height:40px;color:var(--accent)}
    .up-drop b{font-size:18px}
    .up-q{display:grid;gap:10px;margin-top:14px}
    .up-item{padding:14px 16px;display:grid;gap:6px}
    .up-item__name{font-weight:700;word-break:break-all}
    .up-item__st{font-size:15px;color:var(--muted)}
    .up-item.ok .up-item__st{color:var(--c-green)}.up-item.bad .up-item__st{color:var(--c-red)}
    .up-bar{height:6px;border-radius:3px;background:var(--surface-2,rgba(0,0,0,.08));overflow:hidden}
    .up-bar i{display:block;height:100%;width:0;background:var(--accent);transition:width .4s}
    .up-item.busy .up-bar i{animation:upgo 1.6s ease-in-out infinite;width:40%}
    @keyframes upgo{0%{margin-inline-start:-40%}100%{margin-inline-start:100%}}
    .up-note{font-size:15px;color:var(--muted);line-height:1.6}
  </style>`;

  // ---------- כפתור גדול במסך הבית ----------
  LazyApp.slot('home-top', h => `${css}<a class="rec-cta" href="#/x/upload">${h.icon('mic')}<span><b>העלאת הקלטת שיחה</b><small>תמלול, סיכום ועדכון הליד, לבד</small></span></a>`);

  // ---------- לשונית "שיחות" בכרטיס הליד ----------
  const callsOf = (h, leadId) => (h.rows.calls || []).filter(c => c.lead === leadId).sort((a, b) => String(b.call_date || b.created_at || '').localeCompare(String(a.call_date || a.created_at || '')));
  const whenOf = (h, c) => { const v = c.call_date || c.created_at; if (!v) return ''; const d = new Date(v); return isNaN(d) ? '' : d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit' }) + ' · ' + d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }); };
  const callHtml = (h, c, withLead) => {
    const lead = withLead && c.lead ? (h.rows.leads || []).find(l => l.id === c.lead) : null;
    return `<article class="card call">
      <div class="call__head"><span>${h.esc(whenOf(h, c))}</span><span>${h.esc(c.uploaded_by || '')}</span></div>
      ${lead ? `<a href="#/t/leads/${encodeURIComponent(lead.id)}" style="font-weight:700">${h.esc(lead.name || '')}</a>` : ''}
      <div class="call__sum">${h.esc(c.summary || '')}</div>
      ${c.audio ? `<span data-audio-box><button class="btn btn--ghost btn--sm" data-play-audio="${h.esc(c.audio)}">${h.icon('play')}האזנה להקלטה</button></span>` : ''}
      ${c.transcript ? `<details><summary>התמלול המלא</summary><p>${h.esc(c.transcript)}</p></details>` : ''}
      <a class="muted" style="font-size:14px" href="#/t/calls/${encodeURIComponent(c.id)}">פרטי השיחה</a>
    </article>`;
  };
  LazyApp.slot('detail', (h, t, r) => {
    if (t.id !== 'leads') return '';
    const list = callsOf(h, r.id);
    const tab = sessionStorage.getItem('ltab') || 'info';
    queueMicrotask(() => { const app = document.querySelector('.app'); if (app) app.dataset.ltab = tab; });
    return `${css}<div class="ltabs" role="tablist">
        <button role="tab" data-ltab="info" class="${tab === 'info' ? 'on' : ''}">פרטים</button>
        <button role="tab" data-ltab="calls" class="${tab === 'calls' ? 'on' : ''}">שיחות (${list.length})</button>
      </div>
      <section class="section calls-pane">
        <a class="btn btn--primary" style="width:100%;margin-bottom:12px" href="#/x/upload?lead=${encodeURIComponent(r.id)}">${h.icon('upload')}העלאת הקלטה לליד הזה</a>
        <div class="list" style="display:grid;gap:10px">${list.length ? list.map(c => callHtml(h, c)).join('') : '<div class="empty"><b>עוד אין שיחות מוקלטות</b>מעלים הקלטה, והסיכום מופיע כאן.</div>'}</div>
      </section>`;
  });

  // ---------- מסך העלאת הקלטה ----------
  const Q = []; // התור של הקבצים במסך הזה
  LazyApp.view('upload', (params, h) => {
    const leadId = params.get('lead') || '';
    const lead = leadId ? (h.rows.leads || []).find(l => l.id === leadId) : null;
    const back = lead ? `#/t/leads/${encodeURIComponent(lead.id)}` : '#/';
    const recent = [...(h.rows.calls || [])].sort((a, b) => String(b.call_date || b.created_at || '').localeCompare(String(a.call_date || a.created_at || ''))).slice(0, 5);
    setTimeout(takeShared, 50);
    return `${h.top('העלאת הקלטה', lead ? lead.name : 'שיחה עם לקוח', back)}${css}
      ${h.cloud ? '' : '<p class="demo-note"><b>מצב הדגמה.</b> ההקלטות עובדות אחרי החיבור לענן. כאן אפשר לראות איך המסך נראה.</p>'}
      <label class="card up-drop">${h.icon('upload')}<b>בחירת הקלטה מהטלפון או מהמחשב</b>
        <span class="up-note">אפשר לבחור כמה הקלטות יחד. ${lead ? `ההקלטות ישויכו ל${h.esc(lead.name)}.` : 'המערכת מזהה את הליד לפי מספר הטלפון, ואם אין כזה, פותחת ליד חדש.'}</span>
        <input type="file" accept="audio/*,.m4a,.mp3,.amr,.3gp,.aac,.wav,.ogg,.opus" multiple hidden data-up-file="${h.esc(leadId)}">
      </label>
      <div class="up-q" data-up-q>${Q.map(itemHtml).join('')}</div>
      <p class="up-note" style="margin-top:14px">טיפ: בטלפון אפשר גם לפתוח את ההקלטה, ללחוץ "שיתוף", ולבחור באפליקציה של בול משכנתאות.<br>כל הקלטה לוקחת בערך דקה. אפשר להמשיך לעבוד בינתיים, רק לא לסגור את האפליקציה.</p>
      ${recent.length ? `<section class="section"><div class="section__head"><h2>שיחות אחרונות</h2><a href="#/t/calls">כל השיחות</a></div><div style="display:grid;gap:10px">${recent.map(c => callHtml(h, c, true)).join('')}</div></section>` : ''}`;
  });

  function itemHtml(it) {
    const h = H();
    return `<div class="card up-item ${it.state}" data-up-id="${it.id}">
      <div class="up-item__name">${h.esc(it.name)}</div>
      <div class="up-bar"><i style="width:${it.state === 'ok' ? 100 : it.pct || 0}%"></i></div>
      <div class="up-item__st">${h.esc(it.msg)}</div>
      ${it.leadId ? `<a class="btn btn--ghost btn--sm" href="#/t/leads/${encodeURIComponent(it.leadId)}">${it.created ? 'לליד החדש' : 'לכרטיס הליד'}: ${h.esc(it.leadName || '')}</a>` : ''}
    </div>`;
  }
  function paint(it) {
    const el = document.querySelector(`[data-up-id="${it.id}"]`);
    if (el) el.outerHTML = itemHtml(it);
  }

  // מספר טלפון מתוך שם הקובץ (הקלטות של סמסונג נשמרות עם המספר או שם איש הקשר)
  function phoneFromName(name) {
    const m = String(name).match(/(?:\+?972|0)(?:[\s-]?\d){8,9}/);
    return m ? m[0].replace(/\D/g, '') : '';
  }
  const extOf = f => (f.name.match(/\.([a-z0-9]{2,5})$/i) || [, ''])[1].toLowerCase() || (f.type.split('/')[1] || 'm4a').replace('mpeg', 'mp3').replace('x-m4a', 'm4a');

  async function processFile(file, leadId, phoneHintOverride) {
    const h = H();
    const it = { id: 'u' + Date.now() + Math.random().toString(36).slice(2, 6), name: file.name || 'הקלטה', state: 'busy', msg: 'מעלה את ההקלטה...', pct: 10 };
    Q.unshift(it);
    const box = document.querySelector('[data-up-q]');
    if (box) box.insertAdjacentHTML('afterbegin', itemHtml(it));
    try {
      const c = h.cloud;
      if (!c) throw new Error('ההקלטות עובדות רק אחרי החיבור לענן.');
      if (file.size > MAX_MB * 1024 * 1024) throw new Error(`הקובץ גדול מדי (מעל ${MAX_MB} מגה). נסו הקלטה קצרה יותר.`);
      const ym = new Date().toISOString().slice(0, 7);
      const path = `${c.ws.id}/${ym}/${crypto.randomUUID()}.${extOf(file)}`;
      const up = await c.sb.storage.from(BUCKET).upload(path, file, { contentType: file.type || 'audio/mp4', upsert: false });
      if (up.error) throw new Error('ההעלאה נכשלה. בדקו את החיבור לאינטרנט ונסו שוב.');
      Object.assign(it, { msg: 'מתמלל ומסכם את השיחה... (בערך דקה)', pct: 45 }); paint(it);
      const { data, error } = await c.sb.functions.invoke(FN, {
        body: { path, ws: c.ws.id, fileName: file.name || '', mime: file.type || '', leadId: leadId || '', phoneHint: phoneFromName(file.name || '') || phoneHintOverride || '', callDate: file.lastModified ? new Date(file.lastModified).toISOString() : '' }
      });
      if (error || !data || data.error) {
        let m = data?.error || '';
        try { if (!m && error?.context) m = (await error.context.json()).error; } catch { /* ריק */ }
        throw new Error(m || 'השרת לא הצליח לעבד את ההקלטה. נסו שוב בעוד כמה דקות.');
      }
      Object.assign(it, { state: 'ok', pct: 100, leadId: data.lead_id, leadName: data.lead_name, created: data.created, msg: data.created ? 'נוצר ליד חדש, והשיחה נשמרה בו.' : 'השיחה נשמרה בליד, והפרטים עודכנו.' });
      await h.reload();
    } catch (err) {
      Object.assign(it, { state: 'bad', msg: err.message || 'משהו לא הצליח' });
    }
    paint(it);
  }

  // קובץ ששותף מהטלפון (Share): ה-Service Worker שומר אותו, וכאן אוספים אותו
  async function takeShared() {
    if (!/[?&]shared=1/.test(location.hash) || !('caches' in window)) return;
    try {
      const cache = await caches.open('share-inbox');
      const keys = await cache.keys();
      history.replaceState(null, '', location.href.replace(/[?&]shared=1/, ''));
      for (const k of keys) {
        const res = await cache.match(k);
        await cache.delete(k);
        const blob = await res.blob();
        const name = decodeURIComponent(res.headers.get('x-file-name') || 'הקלטה.m4a');
        processFile(new File([blob], name, { type: blob.type || 'audio/mp4', lastModified: Number(res.headers.get('x-file-date')) || Date.now() }), '');
      }
    } catch (e) { console.error(e); }
  }

  // ---------- חיוג מתוך האפליקציה, ואחרי השיחה: "להעלות את ההקלטה?" ----------
  // לוחצים חיוג בכרטיס ליד, הטלפון מתקשר ומקליט, וכשחוזרים לאפליקציה מחכה חלונית להעלאה בלחיצה אחת.
  const PK = 'bul-pending-call';
  const getPending = () => { try { const p = JSON.parse(localStorage.getItem(PK)); return p && Date.now() - p.at < 6 * 3600e3 ? p : null; } catch { return null; } };
  const clearPending = () => { localStorage.removeItem(PK); document.querySelector('.after-call')?.remove(); };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="tel:"]');
    if (!a) return;
    const m = location.hash.match(/^#\/t\/(leads|clients|partners)\/([^/?]+)/);
    if (m && m[1] === 'partners') return; // שיחה עם שיתוף פעולה: לא שומרים הקלטה
    const h = H();
    const row = m ? (h.rows[m[1]] || []).find(r => r.id === decodeURIComponent(m[2])) : null;
    localStorage.setItem(PK, JSON.stringify({
      at: Date.now(), leadId: m && m[1] === 'leads' && row ? row.id : '',
      name: row?.name || '', phone: a.getAttribute('href').replace(/\D/g, '').replace(/^972/, '0')
    }));
    document.querySelector('.after-call')?.remove();
  }, true);

  function showAfterCall() {
    const p = getPending();
    if (!p || Date.now() - p.at < 4000 || document.querySelector('.after-call') || document.visibilityState !== 'visible') return;
    if (location.hash.startsWith('#/x/upload')) return;
    const h = H();
    const who = p.name ? `עם ${h.esc(p.name)}` : p.phone ? `עם <span class="ltr">${h.esc(p.phone)}</span>` : '';
    const el = document.createElement('div');
    el.className = 'after-call';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'העלאת הקלטה אחרי שיחה');
    el.innerHTML = `<div class="after-call__box">
      <b>השיחה ${who} הסתיימה?</b>
      <p>מעלים את ההקלטה, ותוך דקה יש תמלול וסיכום בכרטיס${p.name ? ' של ' + h.esc(p.name) : ''}.</p>
      <label class="btn btn--primary">${h.icon('upload')}העלאת ההקלטה
        <input type="file" accept="audio/*,.m4a,.mp3,.amr,.3gp,.aac,.wav,.ogg,.opus" hidden data-after-call></label>
      <div class="after-call__row">
        <button type="button" class="btn btn--ghost btn--sm" data-ac-later>אחר כך</button>
        <button type="button" class="btn btn--ghost btn--sm" data-ac-skip>לא הייתה שיחה</button>
      </div></div>`;
    document.body.append(el);
  }
  document.addEventListener('visibilitychange', () => setTimeout(showAfterCall, 600));
  window.addEventListener('focus', () => setTimeout(showAfterCall, 600));
  setTimeout(showAfterCall, 1500);

  document.addEventListener('change', e => {
    const inp = e.target.closest('[data-after-call]');
    if (!inp || !inp.files.length) return;
    const p = getPending() || {};
    const file = inp.files[0];
    clearPending();
    location.hash = p.leadId ? `#/x/upload?lead=${encodeURIComponent(p.leadId)}` : '#/x/upload';
    setTimeout(() => processFile(file, p.leadId || '', p.phone || ''), 150);
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-ac-skip]')) { clearPending(); return; }
    if (e.target.closest('[data-ac-later]')) {
      // נשאר שמור: יופיע שוב בפעם הבאה שחוזרים לאפליקציה
      document.querySelector('.after-call')?.remove();
      const p = getPending(); if (p) localStorage.setItem(PK, JSON.stringify({ ...p, at: Date.now() - 5000 }));
    }
  });
  document.head.insertAdjacentHTML('beforeend', `<style>
    .after-call{position:fixed;inset:auto 0 0 0;z-index:60;padding:12px 12px calc(12px + env(safe-area-inset-bottom));background:rgba(20,33,63,.28);display:flex;justify-content:center}
    .after-call__box{width:min(480px,100%);background:var(--surface,#fff);color:var(--ink,#14213f);border-radius:18px;padding:18px 18px 14px;display:grid;gap:10px;box-shadow:0 10px 30px rgba(0,0,0,.25);text-align:center}
    .after-call__box b{font-size:19px}.after-call__box p{margin:0;font-size:16px;color:var(--muted);line-height:1.5}
    .after-call__box .btn--primary{width:100%;min-height:52px;font-size:17px;justify-content:center}
    .after-call__row{display:flex;gap:8px;justify-content:center}
  </style>`);

  // ---------- שינוי סיסמה ----------
  LazyApp.view('password', (params, h) => `${h.top('שינוי סיסמה', '', '#/settings')}${css}
    <form class="card set" data-pw>
      <div class="f"><label for="pw1">סיסמה חדשה (לפחות 8 תווים)</label><input id="pw1" type="password" minlength="8" required dir="ltr" autocomplete="new-password"></div>
      <div class="f"><label for="pw2">שוב, לאישור</label><input id="pw2" type="password" minlength="8" required dir="ltr" autocomplete="new-password"></div>
      <button class="btn btn--primary" type="submit">שמירת הסיסמה</button>
    </form>`);

  // ---------- אירועים ----------
  document.addEventListener('change', e => {
    const inp = e.target.closest('[data-up-file]');
    if (!inp || !inp.files.length) return;
    const leadId = inp.dataset.upFile;
    [...inp.files].forEach(f => processFile(f, leadId));
    inp.value = '';
  });

  document.addEventListener('submit', async e => {
    const f = e.target.closest('[data-pw]');
    if (!f) return;
    e.preventDefault();
    const h = H(); const c = h.cloud;
    const a = f.querySelector('#pw1').value, b = f.querySelector('#pw2').value;
    if (a !== b) { h.toast('שתי הסיסמאות לא זהות'); return; }
    if (!c) { h.toast('אפשר לשנות סיסמה רק אחרי החיבור לענן'); return; }
    const { error } = await c.sb.auth.updateUser({ password: a });
    if (error) { h.toast('לא הצלחנו לשמור. נסו סיסמה ארוכה יותר.'); return; }
    f.reset(); h.toast('הסיסמה החדשה נשמרה');
  });

  document.addEventListener('click', async e => {
    const tb = e.target.closest('[data-ltab]');
    if (tb && tb.tagName === 'BUTTON') {
      const v = tb.dataset.ltab;
      sessionStorage.setItem('ltab', v);
      const app = document.querySelector('.app'); if (app) app.dataset.ltab = v;
      tb.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === tb));
      return;
    }
    const pb = e.target.closest('[data-play-audio]');
    if (pb) {
      e.preventDefault();
      const h = H(); const c = h.cloud;
      if (!c) { h.toast('ההקלטות נשמעות אחרי החיבור לענן'); return; }
      pb.disabled = true;
      // קישור זמני לשעה: הקבצים לא ציבוריים
      const { data, error } = await c.sb.storage.from(BUCKET).createSignedUrl(pb.dataset.playAudio, 3600);
      if (error || !data) { pb.disabled = false; h.toast('לא הצלחנו לפתוח את ההקלטה'); return; }
      const audio = document.createElement('audio');
      audio.controls = true; audio.autoplay = true; audio.src = data.signedUrl; audio.style.width = '100%';
      pb.closest('[data-audio-box]').replaceChildren(audio);
    }
  });
})();
