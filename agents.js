// מודול "חדר הסוכנים": כותבים או מקליטים משימה לסוכן מהטלפון, והסוכנים שבמחשב (חדר הסוכנים) מבצעים אותה.
// המשימות נשמרות בטבלה agent_tasks. מצב הסוכנים מגיע מהמחשב (רשומה בטבלה agent_status), כל חצי דקה.
(function () {
  if (!window.LazyApp) return;
  const H = () => LazyApp.helpers;
  const AGENTS = [
    { name: 'שירה', role: 'מזכירה ומועדים', emoji: '📅' },
    { name: 'יואב', role: 'מעקב תיקים', emoji: '📁' },
    { name: 'מאיה', role: 'תוכן לרשתות', emoji: '📣' },
    { name: 'רוני', role: 'קופירייטינג ומכירות', emoji: '✍️' },
    { name: 'טל', role: 'חוקר שוק', emoji: '🔎' }
  ];
  const ST_COLOR = { 'ממתינה': 'orange', 'בעבודה': 'blue', 'לאישור': 'purple', 'אושרה': 'green' };
  const S = { agent: 'רוני', draft: '', status: null, tasks: null, filter: 'open', timer: null, rec: null };

  const css = `<style>
    .ag-cta{display:flex;align-items:center;gap:14px;padding:16px 18px;margin-bottom:14px;border-radius:var(--radius,16px);background:var(--surface,#fff);border:2px solid var(--accent);color:var(--accent);text-decoration:none}
    .ag-cta b{font-size:18px;display:block}.ag-cta small{opacity:.8;font-size:14px;color:var(--muted)}
    .ag-cta .em{font-size:28px}
    .ag-pc{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--muted);margin:0 0 12px}
    .ag-pc i{width:10px;height:10px;border-radius:50%;background:var(--c-gray);display:inline-block}
    .ag-pc.on i{background:var(--c-green)}
    .ag-team{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:14px}
    .ag-card{padding:12px 14px;display:grid;gap:2px;text-align:start;border:2px solid transparent;cursor:pointer;font:inherit;color:inherit}
    .ag-card.sel{border-color:var(--accent)}
    .ag-card .em{font-size:26px}.ag-card b{font-size:17px}.ag-card small{color:var(--muted);font-size:13px}
    .ag-card .st{font-size:12px;font-weight:700;color:var(--muted)}.ag-card .st.work{color:var(--c-green)}
    .ag-box{position:relative}
    .ag-box textarea{width:100%;min-height:110px;font:inherit;font-size:17px;padding:12px 12px 12px 64px;border-radius:12px;border:1px solid var(--line,#ccd);background:var(--surface,#fff);color:inherit;resize:vertical}
    .ag-mic{position:absolute;left:10px;top:10px;width:46px;height:46px;border-radius:50%;border:0;background:var(--accent);color:#fff;font-size:20px;cursor:pointer}
    .ag-mic.rec{background:var(--c-red);animation:agp 1s infinite}
    @keyframes agp{50%{opacity:.6}}
    .ag-hint{font-size:14px;color:var(--muted);margin:6px 0 0;min-height:18px}
    .ag-tabs{display:flex;gap:6px;margin:16px 0 10px}
    .ag-task{padding:14px 16px;display:grid;gap:8px}
    .ag-task__head{display:flex;justify-content:space-between;gap:8px;font-size:14px;color:var(--muted)}
    .ag-task__text{font-size:16px;line-height:1.6;white-space:pre-wrap}
    .ag-task details summary{cursor:pointer;color:var(--accent);font-weight:700;min-height:32px}
    .ag-task details p{white-space:pre-wrap;line-height:1.7;font-size:15px;max-height:360px;overflow:auto;background:var(--surface-2,rgba(0,0,0,.04));padding:10px 12px;border-radius:10px}
    .ag-row{display:flex;gap:8px;flex-wrap:wrap}
  </style>`;

  // ---------- כפתור במסך הבית ----------
  LazyApp.slot('home-top', h => {
    const open = (h.rows.agent_tasks || []).filter(t => t.status === 'לאישור').length;
    return `${css}<a class="ag-cta" href="#/x/agents"><span class="em">🤖</span><span><b>חדר הסוכנים</b><small>${open ? `${open} משימות מחכות לאישור שלך` : 'כתיבה או הקלטה של משימה לסוכנים'}</small></span></a>`;
  });

  // המסך הראשי כבר צויר לפני שהקובץ הזה נטען: מציירים שוב כדי שהכפתור יופיע
  if (!location.hash || location.hash === '#/' || location.hash === '#') setTimeout(() => { try { H().render(); } catch { /* עוד לא מוכן */ } }, 0);

  // ---------- טעינה ישירה מהענן (מהיר, בלי לטעון את כל הלידים מחדש) ----------
  async function load() {
    const h = H(), c = h.cloud;
    if (!c) { S.tasks = h.rows.agent_tasks || []; S.status = null; return; }
    const { data, error } = await c.sb.from('records').select('id, table_name, data, created_at, updated_at')
      .eq('workspace_id', c.ws.id).in('table_name', ['agent_tasks', 'agent_status']);
    if (error) return;
    S.tasks = data.filter(r => r.table_name === 'agent_tasks').map(r => ({ ...r.data, id: r.id, created_at: r.created_at, updated_at: r.updated_at }));
    const st = data.find(r => r.table_name === 'agent_status');
    S.status = st ? { ...st.data, updated_at: st.updated_at } : null;
    h.rows.agent_tasks = S.tasks;
  }
  function startPolling() {
    clearInterval(S.timer);
    S.timer = setInterval(async () => {
      if (!location.hash.startsWith('#/x/agents')) { clearInterval(S.timer); S.timer = null; return; }
      if (document.activeElement && document.activeElement.id === 'ag-text') return; // לא מפריעים בזמן כתיבה
      if (S.rec) return;
      await load(); H().render();
    }, 15000);
  }

  const pcOnline = () => S.status && S.status.at && (Date.now() - new Date(S.status.at).getTime() < 3 * 60 * 1000);
  const agentState = name => { const a = S.status && (S.status.agents || []).find(x => x.name === name); return a ? a.status : null; };
  const when = v => { if (!v) return ''; const d = new Date(v); return isNaN(d) ? '' : d.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }) + ' · ' + d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }); };

  LazyApp.view('agents', (params, h) => {
    if (S.tasks === null) { load().then(() => h.render()); return `${h.top('חדר הסוכנים', '', '#/')}<div class="empty"><b>טוען...</b></div>`; }
    if (!S.timer) startPolling();
    const on = pcOnline();
    const team = AGENTS.map(a => {
      const st = agentState(a.name);
      const work = st === 'working';
      return `<button type="button" class="card ag-card ${S.agent === a.name ? 'sel' : ''}" data-ag-pick="${h.esc(a.name)}">
        <span class="em">${a.emoji}</span><b>${h.esc(a.name)}</b><small>${h.esc(a.role)}</small>
        <span class="st ${work ? 'work' : ''}">${!on ? 'המחשב כבוי' : work ? '● עובד עכשיו' : 'בהפסקה'}</span></button>`;
    }).join('');
    const order = { 'לאישור': 0, 'בעבודה': 1, 'ממתינה': 2, 'אושרה': 3 };
    const list = [...S.tasks].filter(t => S.filter === 'all' || t.status !== 'אושרה')
      .sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9) || String(b.created_at || '').localeCompare(String(a.created_at || '')));
    const tasksHtml = list.map(t => {
      const a = AGENTS.find(x => x.name === t.agent);
      return `<article class="card ag-task">
        <div class="ag-task__head"><span>${a ? a.emoji + ' ' : ''}${h.esc(t.agent || '')} · ${h.esc(when(t.created_at))}</span>
          <span class="status" style="--c:var(--c-${ST_COLOR[t.status] || 'gray'})">${h.esc(t.status || '')}</span></div>
        <div class="ag-task__text">${h.esc(t.text || '')}</div>
        ${t.result ? `<details ${t.status === 'לאישור' ? 'open' : ''}><summary>מה הסוכן החזיר</summary><p>${h.esc(t.result)}</p></details>` : ''}
        <div class="ag-row">
          ${t.status === 'לאישור' ? `<button class="btn btn--primary btn--sm" data-ag-set="${h.esc(t.id)}" data-v="אושרה">${h.icon('check')}אישור</button>
            <button class="btn btn--ghost btn--sm" data-ag-set="${h.esc(t.id)}" data-v="ממתינה">החזרה לעבודה</button>` : ''}
          ${t.result ? `<button class="btn btn--ghost btn--sm" data-ag-copy="${h.esc(t.id)}">העתקה</button>` : ''}
          <button class="btn btn--ghost btn--sm" data-ag-del="${h.esc(t.id)}">${h.icon('trash')}מחיקה</button>
        </div></article>`;
    }).join('') || '<div class="empty"><b>אין משימות</b>כתבו או הקליטו משימה למעלה.</div>';

    return `${h.top('חדר הסוכנים', 'משימות לסוכנים שבמחשב', '#/')}${css}
      <p class="ag-pc ${on ? 'on' : ''}"><i></i>${on ? 'המחשב מחובר. משימה חדשה תתחיל תוך חצי דקה.' : 'המחשב לא מחובר כרגע. המשימות יחכו ויתחילו כשהמחשב ידלק וחדר הסוכנים ייפתח.'}</p>
      <div class="ag-team">${team}</div>
      <section class="card set">
        <h3>משימה ל${h.esc(S.agent)}</h3>
        <div class="ag-box">
          <textarea id="ag-text" placeholder="כתבו או הקליטו במילים שלכם מה צריך לעשות">${h.esc(S.draft)}</textarea>
          <button type="button" class="ag-mic ${S.rec ? 'rec' : ''}" data-ag-mic>${S.rec ? '⏹' : '🎤'}</button>
        </div>
        <p class="ag-hint" id="ag-hint"></p>
        <button type="button" class="btn btn--primary" style="width:100%" data-ag-send>${h.icon('check')}שליחה ל${h.esc(S.agent)}</button>
      </section>
      <div class="ag-tabs">
        <button class="chip-btn ${S.filter === 'open' ? 'on' : ''}" data-ag-filter="open">פתוחות</button>
        <button class="chip-btn ${S.filter === 'all' ? 'on' : ''}" data-ag-filter="all">כולל מאושרות</button>
      </div>
      <div class="list" style="display:grid;gap:10px">${tasksHtml}</div>`;
  });

  // ---------- הקלטה (זיהוי דיבור בעברית של הדפדפן) ----------
  function toggleMic() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const hint = () => document.getElementById('ag-hint');
    if (!SR) { H().toast('הדפדפן לא תומך בהקלטה. פתחו ב-Chrome'); return; }
    if (S.rec) { S.rec.stop(); return; }
    const el = document.getElementById('ag-text');
    const base = el.value ? el.value.replace(/\s*$/, ' ') : '';
    let fin = '';
    const rec = new SR();
    rec.lang = 'he-IL'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) fin += e.results[i][0].transcript + ' '; else interim += e.results[i][0].transcript;
      }
      const box = document.getElementById('ag-text');
      if (box) box.value = base + fin + interim;
      S.draft = base + fin + interim;
    };
    rec.onerror = e => {
      const m = e.error === 'not-allowed' ? 'צריך לאשר גישה למיקרופון.' : e.error === 'no-speech' ? 'לא נשמע דיבור. נסו שוב.' : e.error === 'network' ? 'ההקלטה צריכה חיבור לאינטרנט.' : 'שגיאה בהקלטה: ' + e.error;
      if (hint()) hint().textContent = m;
    };
    rec.onend = () => { S.rec = null; const b = document.querySelector('[data-ag-mic]'); if (b) { b.classList.remove('rec'); b.textContent = '🎤'; } if (hint() && hint().textContent.startsWith('🔴')) hint().textContent = ''; };
    S.rec = rec;
    rec.start();
    const b = document.querySelector('[data-ag-mic]'); if (b) { b.classList.add('rec'); b.textContent = '⏹'; }
    if (hint()) hint().textContent = '🔴 מקליט... לחצו שוב כשסיימתם.';
  }

  // ---------- אירועים ----------
  document.addEventListener('input', e => { if (e.target.id === 'ag-text') S.draft = e.target.value; });
  document.addEventListener('click', async e => {
    const el = e.target.closest('[data-ag-pick],[data-ag-mic],[data-ag-send],[data-ag-set],[data-ag-del],[data-ag-copy],[data-ag-filter]');
    if (!el) return;
    const h = H();
    if (el.dataset.agPick) { S.agent = el.dataset.agPick; h.render(); return; }
    if (el.dataset.agFilter) { S.filter = el.dataset.agFilter; h.render(); return; }
    if (el.hasAttribute('data-ag-mic')) { toggleMic(); return; }
    if (el.hasAttribute('data-ag-send')) {
      if (S.rec) S.rec.stop();
      const text = (document.getElementById('ag-text').value || '').trim();
      if (!text) { h.toast('כתבו או הקליטו משימה'); return; }
      el.disabled = true;
      try {
        const row = await h.save('agent_tasks', { text, agent: S.agent, status: 'ממתינה', created_by: (h.cloud && h.cloud.email) || '' });
        S.tasks = [row, ...(S.tasks || []).filter(t => t.id !== row.id)];
        S.draft = '';
        h.toast(`נשלח ל${S.agent}`);
      } catch (err) { h.toast('השליחה נכשלה. בדקו חיבור לאינטרנט'); }
      h.render(); return;
    }
    if (el.dataset.agSet) {
      const t = (S.tasks || []).find(x => x.id === el.dataset.agSet);
      if (!t) return;
      try { await h.save('agent_tasks', { ...t, status: el.dataset.v }); t.status = el.dataset.v; h.toast(el.dataset.v === 'אושרה' ? 'אושר' : 'הוחזר לעבודה'); }
      catch { h.toast('השמירה נכשלה'); }
      h.render(); return;
    }
    if (el.dataset.agCopy) {
      const t = (S.tasks || []).find(x => x.id === el.dataset.agCopy);
      try { await navigator.clipboard.writeText(t.result || ''); h.toast('הועתק'); } catch { h.toast('ההעתקה לא הצליחה'); }
      return;
    }
    if (el.dataset.agDel) {
      const id = el.dataset.agDel;
      const t = (S.tasks || []).find(x => x.id === id);
      try { await h.remove('agent_tasks', id); S.tasks = S.tasks.filter(x => x.id !== id); h.render(); h.toast('נמחק', async () => { await h.save('agent_tasks', t); S.tasks.unshift(t); h.render(); }); }
      catch { h.toast('המחיקה נכשלה'); }
    }
  });
})();
