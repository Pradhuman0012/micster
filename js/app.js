/* MICSTER — app shell: routing, views, sheets, anchor mode and Live Hosting Mode */

(() => {
  'use strict';

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const view = $('#view');
  const sheet = $('#sheet');

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (name, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const logo = (cls = 'logo') => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><use href="#i-logo"/></svg>`;
  const norm = (s) => String(s || '').toLowerCase().trim();
  // Search the stored text and its other-script version, so "shaadi" and "शादी" both find it
  const matches = (it, q) => {
    if (!q) return true;
    const fields = [it.title, it.content, it.category, it.event, it.language, it.tone, it.performers, it.song].map(norm);
    const hay = fields.join('\n');
    return [q, Translit.toDeva(q), Translit.toRoman(q)].some(x => hay.includes(norm(x))
      || norm(Translit.show(it.title + '\n' + it.content, /[\u0900-\u097F]/.test(x) ? 'hi' : 'en', it.language)).includes(norm(x)));
  };

  // ---------- Language ----------
  const lang = () => Store.pref('lang') || (/^hi\b/i.test(navigator.language || '') ? 'hi' : 'en');
  function t(key, vars = {}) {
    const s = (I18N[lang()] || I18N.en)[key] ?? I18N.en[key] ?? key;
    return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  }
  const cnt = (n, key) => t(`${key}.${n === 1 ? 'one' : 'other'}`, { n });
  const tl = (v) => lang() === 'hi' ? (LABELS_HI[v] || v) : v;       // data labels (occasions, categories…)
  const options = (list, selected, label = tl) => list.map(v =>
    `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(label(v))}</option>`).join('');

  const todayISO = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  const fmtDate = (d, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
    d ? new Date(d + 'T00:00').toLocaleDateString(lang() === 'hi' ? 'hi-IN' : 'en-IN', opts) : '';
  function countdown(date) {
    if (!date) return '';
    const days = Math.round((new Date(date + 'T00:00') - new Date(todayISO() + 'T00:00')) / 86400000);
    if (days === 0) return t('when.today');
    if (days === 1) return t('when.tomorrow');
    return days > 1 ? t('when.in', { n: days }) : t('when.done');
  }

  const typeLabel = (type) => t('type.' + type);
  const catsOf = (type) => type === 'script' ? SCRIPT_CATEGORIES : SHAYARI_CATEGORIES;
  const typeIcon = (type) => type === 'script' ? 'script' : 'quote';
  const anchorsText = (ev) => (ev.anchors || []).join(' & ');

  // ---------- Speakers & anchor mode ----------
  // A line on its own ending in ":" is a cue. One- or two-word cues are speakers ("LUCKY:"),
  // longer ones are stage directions ("Performance ke baad:"). "ANCHOR 1:" maps to the event's first anchor.
  const isCue = (line) => /^[^"“”.!?]{1,30}:$/.test(line);
  const isSpeaker = (name) => !/\d/.test(name) && name.split(/\s+/).length <= 2;
  const titleCase = (s) => s.toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
  const resolveName = (name, anchors) => {
    const m = name.match(/^anchor\s*(\d)$/i);
    return m && anchors[m[1] - 1] ? anchors[m[1] - 1] : name;
  };

  function parse(text, anchors = []) {
    const blocks = [];
    let speaker = null;
    let para = [];
    const flush = () => { if (para.length) blocks.push({ kind: 'p', speaker, lines: para }); para = []; };
    String(text).split('\n').forEach(raw => {
      const line = raw.trim();
      if (!line) { flush(); return; }
      if (isCue(line)) {
        flush();
        const name = resolveName(line.slice(0, -1).trim(), anchors);
        if (isSpeaker(name) || /^anchor\s*\d$/i.test(name)) { speaker = name; blocks.push({ kind: 'speaker', speaker: name }); }
        else blocks.push({ kind: 'direction', text: name });
        return;
      }
      para.push(line);
    });
    flush();
    return blocks;
  }

  const speakersOf = (text, anchors = []) => parse(text, anchors).filter(b => b.kind === 'speaker').map(b => titleCase(b.speaker));

  function renderText(text, { anchors = [], view = 'all', item = null } = {}) {
    const cv = (x) => sx(x, item);
    const blocks = parse(text, anchors);
    const v = norm(view);
    const focus = v !== 'all' && blocks.some(b => b.kind === 'speaker' && norm(b.speaker) === v);
    let html = '';
    let collapsed = null;
    blocks.forEach(b => {
      if (b.kind === 'speaker') {
        collapsed = null;
        if (!focus || norm(b.speaker) === v) html += `<p class="cue${focus ? ' mine' : ''}">${esc(b.speaker)}</p>`;
        return;
      }
      if (b.kind === 'direction') { html += `<p class="cue direction">${esc(cv(b.text))}</p>`; return; }
      const other = focus && b.speaker && norm(b.speaker) !== v;
      if (!other) { html += `<p>${b.lines.map(l => esc(cv(l))).join('<br>')}</p>`; return; }
      // Someone else's turn: one faded line so you know your cue is coming
      if (collapsed !== b.speaker) {
        collapsed = b.speaker;
        const words = cv(b.lines.join(' ')).split(/\s+/);
        html += `<p class="other"><span>${esc(titleCase(b.speaker))}</span>${esc(words.slice(0, 7).join(' '))}${words.length > 7 ? '…' : ''}</p>`;
      }
    });
    return html;
  }

  // Text in the reader's script (Hindi app → Devanagari, English app → Roman)
  const sx = (text, it) => Translit.show(text, lang(), it && it.language);

  const preview = (s) => String(s).split('\n').filter(l => !isCue(l.trim())).join(' ').replace(/\s+/g, ' ').trim();
  const currentView = () => Store.pref('view') || Store.pref('me') || 'all';

  // A wedding's functions show as "Somesh & Pooja · Haldi"; standalone events keep their own name
  const evName = (e) => e.wedding ? `${e.wedding} · ${tl(e.type)}` : e.name;
  const fmtTime = (hm) => hm ? new Date(`2000-01-01T${hm}`).toLocaleTimeString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { hour: 'numeric', minute: '2-digit' }) : '';

  // Current event (chosen in Settings): Home becomes its dashboard, the library opens filtered to it
  const curEvent = () => { const id = Store.pref('currentEvent'); return (id && Store.getEvent(id)) || null; };
  function scopeLibrary() {
    const ev = curEvent();
    ['script', 'shayari'].forEach(k => { libState[k].event = ev && EVENT_TYPES.includes(ev.type) ? ev.type : 'All'; });
  }

  // Programme item type → what's left on the night (entries, dances, games…)
  const KIND_EMOJI = { opening: '🙏', entry: '✨', dance: '💃', game: '🎲', question: '❓', speech: '🎤', ritual: '🪔', other: '📌' };
  const kindOf = (it) => it.kind || (it.category === 'Opening & Welcome' ? 'opening' : (it.performers || it.song) ? 'dance' : 'other');
  const kindLabel = (it) => `${KIND_EMOJI[kindOf(it)]} ${t('kind.' + kindOf(it))}`;

  // Library = everything except scripts that belong to one event (the current event's own are included)
  const library = (type) => {
    const ev = curEvent();
    return Store.items(type).filter(i => !i.eventId || (ev && i.eventId === ev.id));
  };

  // ---------- Theme ----------
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const theme = () => document.documentElement.dataset.theme || (systemDark.matches ? 'dark' : 'light');
  function setTheme(choice) {
    if (choice === 'light' || choice === 'dark') document.documentElement.dataset.theme = choice;
    else delete document.documentElement.dataset.theme;
    Store.setPref('theme', choice === 'system' ? '' : choice);
    paintChrome();
  }
  function paintChrome() {
    const dark = theme() === 'dark';
    $('meta[name="theme-color"]').content = dark ? '#09090a' : '#f7f5f1';
    $$('[data-action="toggle-theme"]').forEach(b => {
      b.innerHTML = icon(dark ? 'sun' : 'moon') + (b.dataset.label ? `<span>${t(dark ? 'theme.light' : 'theme.dark')}</span>` : '');
      b.setAttribute('aria-label', t(dark ? 'theme.light' : 'theme.dark'));
    });
    $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    $$('[data-t-label]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.tLabel)); });
    document.documentElement.lang = lang();
  }
  systemDark.addEventListener('change', paintChrome);

  // ---------- Toast + clipboard ----------
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');   // fallback for file:// or older browsers
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.className = 'offscreen';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* nothing else to try */ }
      ta.remove();
    }
    toast(t('toast.copied'));
  }
  function copyItem(id) {
    const it = Store.get(id);
    if (!it) return;
    copyText(sx(it.content, it));
    Store.touch(id);
  }

  // ---------- Building blocks ----------
  const queues = {};     // list key -> ordered ids (for Live Mode prev/next)
  let navQueue = null;   // the list an item was opened from

  function pills(it, { full = false } = {}) {
    const p = [];
    if (it.performers && (full || !norm(it.title).includes(norm(it.performers)))) p.push(`<span class="pill">${icon('users')}${esc(it.performers)}</span>`);
    if (it.song) p.push(`<span class="pill gold">${icon('music')}${esc(it.song)}</span>`);
    if (full || !it.song) {
      if (it.event && it.event !== 'All Events') p.push(`<span class="pill">${esc(tl(it.event))}</span>`);
      if (it.language) p.push(`<span class="pill">${esc(tl(it.language))}</span>`);
    }
    if (full && it.tone) p.push(`<span class="pill">${esc(tl(it.tone))}</span>`);
    return p.length ? `<span class="pills">${p.join('')}</span>` : '';
  }

  function itemRow(it) {
    const fav = Store.isFav(it.id);
    return `
      <div class="item">
        <a class="item-main" href="#item/${it.id}">
          <span class="kicker">${esc(tl(it.category))}${it.custom ? ` · ${t('label.mine')}` : ''}</span>
          <strong class="item-title">${esc(sx(it.title, it))}</strong>
          <span class="item-preview">${esc(sx(preview(it.content), it))}</span>
          ${pills(it)}
        </a>
        <button class="fav-btn${fav ? ' on' : ''}" data-action="fav" data-id="${it.id}" aria-pressed="${fav}" aria-label="${t('action.favourite')}">${icon('heart')}</button>
      </div>`;
  }

  function list(key, items) {
    queues[key] = items.map(i => i.id);
    return `<div class="list" data-list="${key}">${items.map(itemRow).join('')}</div>`;
  }

  function eventRow(e, inWedding = false) {
    const programme = (e.opening ? 1 : 0) + e.items.length;
    const badge = e.date
      ? `<span class="date-badge"><b>${fmtDate(e.date, { day: 'numeric' })}</b><small>${fmtDate(e.date, { month: 'short' })}</small></span>`
      : `<span class="date-badge none">${icon('calendar')}</span>`;
    return `
      <a class="ev-row" href="#event/${e.id}">
        ${badge}
        <span class="ev-text">
          <strong>${esc(inWedding === true ? tl(e.type) : evName(e))}</strong>
          <small>${[inWedding === true ? fmtTime(e.time) : e.wedding ? '' : tl(e.type), anchorsText(e), cnt(programme, 'count.item')].filter(Boolean).map(esc).join(' · ')}</small>
        </span>
        ${e.date && countdown(e.date) !== t('when.done') ? `<span class="soon">${esc(countdown(e.date))}</span>` : ''}
        ${icon('right', 'icon chev')}
      </a>`;
  }
  // Events tab row with a "set current" switch beside it
  function eventPickRow(e, inWedding) {
    const on = curEvent() && curEvent().id === e.id;
    return `
      <div class="ev-pick${on ? ' on' : ''}">
        ${eventRow(e, inWedding)}
        <button class="cur-btn${on ? ' on' : ''}" data-action="set-current" data-value="${on ? '' : e.id}" aria-pressed="${!!on}">${on ? `${icon('check')}<span>${t('events.current')}</span>` : t('events.makeCurrent')}</button>
      </div>`;
  }

  const section = (title, body, { sub = '', action = '' } = {}) => `
    <section class="section">
      <div class="section-head">
        <div><h2 class="section-title">${title}</h2>${sub ? `<p class="section-sub">${sub}</p>` : ''}</div>
        ${action}
      </div>
      ${body}
    </section>`;

  const emptyState = (ic, title, text, extra = '') => `
    <div class="empty">
      <span class="empty-icon">${icon(ic)}</span>
      <h3>${title}</h3>
      <p>${text}</p>
      ${extra}
    </div>`;

  const searchBox = (id, placeholder, value = '') => `
    <label class="search">
      ${icon('search')}
      <input id="${id}" type="search" placeholder="${esc(placeholder)}" value="${esc(value)}" autocomplete="off" aria-label="${esc(placeholder)}">
    </label>`;

  const lockup = () => `<span class="lockup">${logo()}<span class="wordmark">MICSTER</span></span>`;

  function appbar({ back = '', actions = '' } = {}) {
    return `
      <header class="appbar">
        ${back
          ? `<a class="icon-btn back-btn" href="${back}" aria-label="${t('action.back')}">${icon('left')}</a>`
          : `<a class="appbar-brand" href="#home" aria-label="MICSTER">${lockup()}</a>`}
        <div class="appbar-actions">${actions}</div>
      </header>`;
  }

  const pageHead = (kicker, title, lead = '') => `
    <header class="page-head">
      ${kicker ? `<p class="kicker">${kicker}</p>` : ''}
      <h1 class="page-title">${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ''}
    </header>`;

  // Segmented control; each button runs data-action with data-value
  const seg = (action, current, choices, extra = '') => `
    <div class="seg" role="radiogroup">
      ${choices.map(([value, label]) => `<button class="seg-btn${norm(value) === norm(current) ? ' on' : ''}" role="radio" aria-checked="${norm(value) === norm(current)}" data-action="${action}" data-value="${esc(value)}" ${extra}>${esc(label)}</button>`).join('')}
    </div>`;

  // ---------- Views ----------
  function viewWelcome() {
    document.body.classList.add('welcome-on');
    view.innerHTML = `
      <div class="welcome">
        <div class="welcome-mark">${logo('logo logo-xl')}</div>
        <h1 class="wordmark big">MICSTER</h1>
        <p class="tagline">Your Stage. Your Words. Your Moment.</p>

        <div class="welcome-card">
          <p class="field-label">${t('welcome.lang')}</p>
          ${seg('set-lang', lang(), [['en', 'English'], ['hi', 'हिंदी']])}
          <label class="field"><span>${t('welcome.name')}</span>
            <input id="welcomeName" maxlength="30" value="${esc(Store.pref('me') || '')}" placeholder="${t('welcome.namePh')}" autocomplete="nickname"></label>
          <p class="hint small">${t('welcome.nameHint')}</p>
        </div>

        <button class="btn btn-primary btn-lg btn-block" data-action="finish-welcome">${t('welcome.start')}${icon('right')}</button>
      </div>`;
    $('#welcomeName').addEventListener('input', (e) => setMe(e.target.value));
  }

  function setMe(name) {
    const clean = name.trim();
    Store.setPref('me', clean);
    Store.setPref('view', clean || 'all');
  }

  function nextEvent() {
    const today = todayISO();
    const events = Store.events();
    const upcoming = events.filter(e => e.date && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    return upcoming[0] || events.find(e => !e.date) || events[0];
  }

  let homeQuery = '';
  const locale = () => lang() === 'hi' ? 'hi-IN' : 'en-IN';
  const clockNow = () => new Date().toLocaleTimeString(locale(), { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  const dateNow = () => new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' });
  setInterval(() => {
    const c = $('#showClock');
    if (c) { c.textContent = clockNow(); $('#showDate').textContent = dateNow(); }
  }, 1000);
  // A wedding's functions in order: date, then start time
  const functionsOf = (ev) => Store.events().filter(e => ev.wedding && e.wedding === ev.wedding)
    .sort((a, b) => ((a.date || '9') + (a.time || '')).localeCompare((b.date || '9') + (b.time || '')));

  // Home while hosting: only the current event — time, progress, what's on now, what's left
  function viewShow(ev) {
    const queue = hostQueue(ev).map(Store.get);
    const done = new Set(ev.done);
    const pending = queue.filter(i => !done.has(i.id));
    const now = pending[0];
    const nowIdx = now ? queue.indexOf(now) : -1;
    const sub = (it) => [it.performers && !norm(it.title).includes(norm(it.performers)) ? esc(it.performers) : '',
      it.song ? `<span class="run-song">${icon('music')}${esc(it.song)}</span>` : ''].filter(Boolean).join(' · ');

    const kinds = ['opening', ...SEGMENT_KINDS].map(k => {
      const all = queue.filter(i => kindOf(i) === k);
      return all.length ? { k, total: all.length, left: all.filter(i => !done.has(i.id)).length } : null;
    }).filter(Boolean);

    const nowCard = !queue.length ? emptyState('users', t('show.empty'), t('show.emptySub'),
        `<button class="btn btn-primary" data-action="new-performance" data-id="${ev.id}">${icon('plus')}<span>${t('show.add')}</span></button>`)
      : now ? `
      <article class="hero-card now-card">
        <span class="kicker">${t('show.upNow')} · ${kindLabel(now)}</span>
        <h2 class="hero-name">${esc(sx(now.title, now))}</h2>
        ${sub(now) ? `<p class="hero-meta">${sub(now)}</p>` : ''}
        <div class="hero-actions">
          <button class="btn btn-primary grow" data-action="host-event" data-id="${ev.id}" data-index="${nowIdx}">${icon('mic')}<span>${t('show.hostHere')}</span></button>
          <button class="btn btn-glass" data-action="toggle-done" data-id="${ev.id}" data-value="${now.id}">${icon('check')}<span>${t('show.markDone')}</span></button>
        </div>
      </article>` : `
      <article class="hero-card now-card">
        <span class="kicker">✓ ${t('show.allDone')}</span>
        <p class="hero-meta">${t('show.allDoneSub')}</p>
      </article>`;

    const upNext = pending.filter(i => i !== now).slice(0, 3);

    view.innerHTML = `
      ${appbar({ actions: `
        <button class="icon-btn" data-action="toggle-theme"></button>
        <a class="icon-btn" href="#admin" aria-label="${t('nav.admin')}">${icon('gear')}</a>` })}
      ${showHeader(ev, queue, pending)}

      ${nowCard}

      <div class="quick-row">
        <button class="quick" data-action="quick-shayari" data-value="${esc(ev.type)}"><span class="quick-icon">${icon('quote')}</span><span>${t('home.quickShayari')}</span></button>
        <button class="quick" data-action="show-notes" data-id="${ev.id}"><span class="quick-icon${ev.notes ? ' has-dot' : ''}">${icon('edit')}</span><span>${t('show.notes')}</span></button>
        <button class="quick" data-action="new-performance" data-id="${ev.id}"><span class="quick-icon">${icon('plus')}</span><span>${t('show.add')}</span></button>
        <a class="quick" href="#list"><span class="quick-icon">${icon('list')}</span><span>${t('show.fullList')}</span></a>
      </div>

      ${upNext.length ? section(t('show.upNext'), `
        <ol class="list show-list">${upNext.map(it => showRow(ev, it, queue.indexOf(it), done)).join('')}</ol>
        <a class="btn btn-ghost btn-sm add-fn" href="#list">${icon('list')}<span>${t('show.fullList')} · ${queue.length}</span></a>`) : ''}

      ${kinds.length ? section(t('show.overview'), `
        <div class="kind-grid">
          ${kinds.map(x => `
            <div class="kind-chip${x.left ? '' : ' done'}">
              <span class="kind-emoji">${KIND_EMOJI[x.k]}</span>
              <span class="kind-name">${t('kindp.' + x.k)}</span>
              <span class="kind-count">${x.left ? `<strong>${x.left}</strong>/${x.total}` : icon('check')}</span>
            </div>`).join('')}
        </div>`) : ''}`;
  }

  // One header card: couple, live clock, current function (+ the wedding's other functions), progress
  function showHeader(ev, queue, pending) {
    const pct = queue.length ? Math.round((queue.length - pending.length) / queue.length * 100) : 0;
    const fns = functionsOf(ev);
    return `
      <header class="show-card">
        <div class="show-card-top">
          <span class="kicker"><span class="live-dot"></span>${t('show.kicker')}</span>
          <span class="show-clock" title="${t('show.time')}"><b id="showClock">${clockNow()}</b><small id="showDate">${dateNow()}</small></span>
        </div>
        <h1 class="show-name">${esc(ev.wedding || ev.name)}</h1>
        <p class="show-fn-line"><strong>${esc(tl(ev.type))}</strong>${[ev.date ? fmtDate(ev.date, { day: 'numeric', month: 'short' }) : '', ev.time ? t('show.startsAt', { time: fmtTime(ev.time) }) : '', ev.venue].filter(Boolean).map(x => ` · ${esc(x)}`).join('')}</p>
        ${ev.wedding ? `
          <div class="fn-tabs" role="tablist" aria-label="${t('show.functions')}">
            ${fns.map(f => `
              <button class="fn-tab${f.id === ev.id ? ' on' : ''}" role="tab" aria-selected="${f.id === ev.id}" data-action="set-current" data-value="${f.id}" data-quiet="1">
                <strong>${esc(tl(f.type))}</strong>${f.time ? `<small>${esc(fmtTime(f.time))}</small>` : ''}
              </button>`).join('')}
            <button class="fn-tab add" data-action="new-event" data-wedding="${esc(ev.wedding)}" aria-label="${t('show.addFunction')}">${icon('plus')}</button>
          </div>` : ''}
        ${queue.length ? `
          <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
          <p class="progress-text"><strong>${t('show.progress', { done: queue.length - pending.length, total: queue.length })}</strong><span>${t('show.left', { n: pending.length })}</span></p>` : ''}
      </header>`;
  }

  // A programme row: tick it off, tap to host from it, or open its script
  function showRow(ev, it, i, done, isNow = false) {
    const d = done.has(it.id);
    const sub = [kindLabel(it), it.performers && !norm(it.title).includes(norm(it.performers)) ? esc(it.performers) : '',
      it.song ? `<span class="run-song">${icon('music')}${esc(it.song)}</span>` : ''].filter(Boolean).join(' · ');
    return `
      <li class="show-row${d ? ' done' : ''}${isNow ? ' now' : ''}">
        <button class="show-check${d ? ' on' : ''}" data-action="toggle-done" data-id="${ev.id}" data-value="${it.id}" aria-pressed="${d}" aria-label="${t('show.toggle')}">${icon('check')}</button>
        <button class="show-main" data-action="host-event" data-id="${ev.id}" data-index="${i}">
          <strong>${i + 1}. ${esc(sx(it.title, it))}</strong>
          <small>${sub}</small>
        </button>
        ${isNow ? `<span class="run-tag">${t('live.now')}</span>` : ''}
        <a class="icon-btn sm" href="#item/${it.id}" aria-label="${t('show.openScript')}">${icon('script')}</a>
      </li>`;
  }

  // List tab: the current event's whole programme, ready to jump into
  function viewList() {
    const ev = curEvent();
    if (!ev) {
      view.innerHTML = appbar({}) + pageHead(t('nav.list'), t('list.none')) + emptyState('calendar', t('list.none'), t('list.noneSub'),
        `<a class="btn btn-primary" href="#events">${icon('calendar')}<span>${t('nav.events')}</span></a>`);
      return;
    }
    const queue = hostQueue(ev).map(Store.get);
    const done = new Set(ev.done);
    const pending = queue.filter(i => !done.has(i.id));
    view.innerHTML = `
      ${appbar({ actions: `<a class="btn btn-soft btn-sm" href="#event/${ev.id}">${icon('edit')}<span>${t('show.fullPlan')}</span></a>` })}
      ${showHeader(ev, queue, pending)}
      ${queue.length ? `
        <p class="hint small">${t('list.hint')}</p>
        <ol class="list show-list">${queue.map((it, i) => showRow(ev, it, i, done, it === pending[0])).join('')}</ol>`
        : emptyState('users', t('show.empty'), t('show.emptySub'))}
      <div class="btn-pair">
        <button class="btn btn-soft" data-action="new-performance" data-id="${ev.id}">${icon('plus')}<span>${t('show.add')}</span></button>
        <button class="btn btn-primary" data-action="host-event" data-id="${ev.id}" data-index="${Math.max(0, queue.indexOf(pending[0]))}" ${queue.length ? '' : 'disabled'}>${icon('mic')}<span>${t('action.startHosting')}</span></button>
      </div>`;
  }

  function viewHome() {
    const cur = curEvent();
    if (cur) { viewShow(cur); return; }
    const h = new Date().getHours();
    const me = Store.pref('me');
    const greet = t(h < 12 ? 'home.morning' : h < 17 ? 'home.afternoon' : 'home.evening') + (me ? `, ${esc(me)}` : '');
    const ev = Store.events().length ? null : nextEvent();
    const recent = Store.recent().slice(0, 3);
    const scripts = library('script');

    const hero = ev ? `
      <article class="hero-card">
        <div class="hero-top">
          <span class="kicker">${t('home.nextEvent')} · ${esc(tl(ev.type))}</span>
          ${ev.date ? `<span class="badge">${esc(countdown(ev.date))}</span>` : ''}
        </div>
        <h2 class="hero-name">${esc(evName(ev))}</h2>
        <p class="hero-meta">${[fmtDate(ev.date), anchorsText(ev), cnt((ev.opening ? 1 : 0) + ev.items.length, 'count.item')].filter(Boolean).map(esc).join(' · ')}</p>
        <div class="hero-actions">
          <button class="btn btn-primary grow" data-action="host-event" data-id="${ev.id}">${icon('mic')}<span>${t('action.startHosting')}</span></button>
          <a class="btn btn-glass" href="#event/${ev.id}">${t('action.open')}</a>
        </div>
      </article>`
      : Store.events().length ? `
      <article class="hero-card">
        <span class="kicker">${t('show.kicker')}</span>
        <h2 class="hero-name">${t('show.noCurrent')}</h2>
        <p class="hero-meta">${t('show.noCurrentSub')}</p>
        <div class="hero-actions"><a class="btn btn-primary grow" href="#events">${icon('calendar')}<span>${t('show.choose')}</span></a></div>
      </article>` : `
      <article class="hero-card">
        <span class="kicker">${t('home.getStarted')}</span>
        <h2 class="hero-name">${t('home.planFirst')}</h2>
        <p class="hero-meta">${t('home.planFirstSub')}</p>
        <div class="hero-actions"><button class="btn btn-primary grow" data-action="new-event">${icon('plus')}<span>${t('action.newEvent')}</span></button></div>
      </article>`;

    view.innerHTML = `
      ${appbar({ actions: `
        <button class="icon-btn" data-action="toggle-theme"></button>
        <a class="icon-btn" href="#admin" aria-label="${t('nav.admin')}">${icon('gear')}</a>` })}
      <p class="greeting">${greet}</p>
      ${searchBox('homeSearch', t('home.search'), homeQuery)}
      <div id="homeResults"></div>

      <div id="homeBody">
        ${hero}

        <div class="quick-row">
          <button class="quick" data-action="quick-shayari"><span class="quick-icon">${icon('quote')}</span><span>${t('home.quickShayari')}</span></button>
          <button class="quick" data-action="new-event"><span class="quick-icon">${icon('calendar')}</span><span>${t('action.newEvent')}</span></button>
          <button class="quick" data-action="new-item" data-type="script"><span class="quick-icon">${icon('edit')}</span><span>${t('home.newScript')}</span></button>
          <a class="quick" href="#favourites"><span class="quick-icon">${icon('heart')}</span><span>${t('nav.favourites')}</span></a>
        </div>

        ${section(t('home.occasions'), `
          <div class="scroller">
            ${EVENT_TYPES.map(e => `
              <a class="occasion" href="#occasion/${encodeURIComponent(e)}">
                <strong>${esc(tl(e))}</strong>
                <span>${cnt(scripts.filter(s => s.event === e).length, 'count.script')}</span>
              </a>`).join('')}
          </div>`)}

        ${recent.length ? section(t('home.recent'), list('recent', recent)) : ''}
      </div>`;

    const input = $('#homeSearch');
    input.addEventListener('input', () => { homeQuery = input.value; drawHomeResults(); });
    drawHomeResults();
  }

  function drawHomeResults() {
    const q = homeQuery.trim();
    $('#homeBody').hidden = !!q;
    const box = $('#homeResults');
    if (!q) { box.innerHTML = ''; return; }
    const items = Store.items().filter(i => matches(i, q));
    const events = Store.events().filter(e => norm([e.name, e.wedding, e.type, e.venue, e.notes, anchorsText(e)].join(' ')).includes(norm(q)));
    box.innerHTML = `
      <p class="count">${cnt(items.length + events.length, 'count.result')}</p>
      ${events.length ? `<div class="list">${events.map(eventRow).join('')}</div>` : ''}
      ${items.length ? `<div class="gap"></div>${list('search', items)}` : ''}
      ${items.length || events.length ? '' : emptyState('search', t('empty.noMatch'), t('empty.noMatchSub'))}`;
  }

  function viewOccasion(name) {
    if (!EVENT_TYPES.includes(name)) { location.hash = '#home'; return; }
    const scripts = library('script').filter(i => i.event === name);
    const callouts = scripts.filter(i => i.performers || i.song);
    const others = scripts.filter(i => !callouts.includes(i));
    const shayari = library('shayari').filter(i => i.event === name);
    const events = Store.events().filter(e => e.type === name);

    view.innerHTML = `
      ${appbar({ back: '#home', actions: `<button class="icon-btn" data-action="new-item" data-type="script" data-value="${esc(name)}" aria-label="${t('home.newScript')}">${icon('plus')}</button>` })}
      ${pageHead(t('label.occasion'), esc(tl(name)), t('occ.' + name))}
      <div class="btn-pair">
        <button class="btn btn-primary" data-action="quick-shayari" data-value="${esc(name)}">${icon('quote')}<span>${t('home.quickShayari')}</span></button>
        <button class="btn btn-soft" data-action="host-list" data-value="occasion:${esc(name)}" ${scripts.length ? '' : 'disabled'}>${icon('play')}<span>${t('action.readAll')}</span></button>
      </div>
      ${callouts.length ? section(t('occ.couples'), list('occ-callouts', callouts), { sub: t('occ.couplesSub') }) : ''}
      ${section(callouts.length ? t('occ.moreScripts') : t('nav.scripts'), others.length ? list('occ-scripts', others) : `<p class="hint">${t('occ.noScripts')}</p>`)}
      ${shayari.length ? section(t('nav.shayari'), list('occ-shayari', shayari)) : ''}
      ${events.length ? section(t('nav.events'), `<div class="list">${events.map(eventRow).join('')}</div>`) : ''}`;
  }

  const libState = {
    script: { q: '', cat: 'All', event: 'All', lang: 'All' },
    shayari: { q: '', cat: 'All', event: 'All', lang: 'All' }
  };

  function viewLibrary(type) {
    const f = libState[type];
    const allLabel = (v) => v === 'All' ? t('filter.all') : tl(v);
    view.innerHTML = `
      ${appbar({ actions: `<a class="icon-btn" href="#favourites" aria-label="${t('nav.favourites')}">${icon('heart')}</a><button class="btn btn-soft btn-sm" data-action="new-item" data-type="${type}">${icon('plus')}<span>${t('action.new')}</span></button>` })}
      ${pageHead(t('label.library'), t(type === 'script' ? 'nav.scripts' : 'nav.shayari'))}
      ${searchBox('libSearch', t(type === 'script' ? 'lib.searchScripts' : 'lib.searchShayari'), f.q)}
      <div class="chips" role="group">
        ${['All', ...catsOf(type)].map(c => `<button class="chip${c === f.cat ? ' active' : ''}" data-action="filter-cat" data-type="${type}" data-value="${esc(c)}" aria-pressed="${c === f.cat}">${esc(c === 'All' ? t('filter.all') : tl(c).replace(/ Shayari$| शायरी$/, ''))}</button>`).join('')}
      </div>
      <div class="filters">
        <select class="select" data-filter="event" aria-label="${t('label.occasion')}">${options(['All', ...EVENT_TYPES], f.event, (v) => v === 'All' ? t('filter.allOccasions') : tl(v))}</select>
        <select class="select" data-filter="lang" aria-label="${t('label.language')}">${options(['All', ...LANGUAGES], f.lang, (v) => v === 'All' ? t('filter.allLanguages') : allLabel(v))}</select>
      </div>
      ${curEvent() && f.event === curEvent().type ? `<p class="hint small scope-hint">📍 ${esc(evName(curEvent()))} · ${t('show.scope', { occasion: esc(tl(f.event)) })}</p>` : ''}
      <div id="libList"></div>`;
    $('#libSearch').addEventListener('input', (e) => { f.q = e.target.value; drawLibrary(type); });
    $$('[data-filter]', view).forEach(s => s.addEventListener('change', () => { f[s.dataset.filter] = s.value; drawLibrary(type); }));
    drawLibrary(type);
  }

  function drawLibrary(type) {
    const f = libState[type];
    const items = library(type).filter(i =>
      (f.cat === 'All' || i.category === f.cat) &&
      (f.event === 'All' || i.event === f.event || i.event === 'All Events') &&
      (f.lang === 'All' || i.language === f.lang) &&
      matches(i, f.q));
    $('#libList').innerHTML = items.length
      ? `<p class="count">${cnt(items.length, 'count.' + type)}</p>${list('lib-' + type, items)}`
      : emptyState(typeIcon(type), t('empty.nothing'), t('empty.nothingSub'),
          `<button class="btn btn-soft" data-action="new-item" data-type="${type}">${icon('plus')}<span>${t('action.new')}</span></button>`);
  }

  // Anchor chooser: "All" + every speaker in the text(s)
  function viewChooser(speakers, current, action = 'set-view') {
    if (!speakers.length) return '';
    return `
      <div class="view-as">
        <span class="view-as-label">${icon('users')}${t('anchor.readingAs')}</span>
        ${seg(action, speakers.some(s => norm(s) === norm(current)) ? current : 'all', [['all', t('anchor.everyone')], ...speakers.map(s => [s, s])])}
      </div>`;
  }

  let itemBack = '';
  function viewItem(id) {
    const it = Store.get(id);
    if (!it) {
      view.innerHTML = appbar({ back: '#home' }) + emptyState('script', t('empty.notFound'), t('empty.notFoundSub'));
      return;
    }
    const ev = it.eventId && Store.getEvent(it.eventId);
    const anchors = ev ? ev.anchors : [];
    const speakers = [...new Set(speakersOf(it.content, anchors))];
    const back = itemBack || (ev ? `#event/${ev.id}` : it.type === 'script' ? '#scripts' : '#shayari');
    const fav = Store.isFav(id);
    view.innerHTML = `
      ${appbar({ back, actions: `<button class="icon-btn" data-action="edit" data-id="${id}" aria-label="${t('action.edit')}">${icon('edit')}</button>` })}
      <article class="detail">
        <p class="kicker">${typeLabel(it.type)} · ${esc(tl(it.category))}</p>
        <h1 class="detail-title">${esc(sx(it.title, it))}</h1>
        ${ev ? `<a class="event-tag" href="#event/${ev.id}">${icon('calendar')}${esc(evName(ev))}</a>` : ''}
        ${pills(it, { full: true })}
        ${viewChooser(speakers, currentView())}
        <div class="prose">${renderText(it.content, { anchors, view: currentView(), item: it })}</div>
      </article>
      <div class="actionbar">
        <button class="ab-btn" data-action="copy" data-id="${id}">${icon('copy')}<span>${t('action.copy')}</span></button>
        <button class="ab-btn${fav ? ' on' : ''}" data-action="fav" data-id="${id}" aria-pressed="${fav}">${icon('heart')}<span>${t('action.favourite')}</span></button>
        <button class="ab-btn" data-action="add-to-event" data-id="${id}">${icon('listplus')}<span>${t('label.event')}</span></button>
        <button class="btn btn-primary ab-main" data-action="present" data-id="${id}">${icon('play')}<span>${t('action.readLive')}</span></button>
      </div>`;
    Store.touch(id);
  }

  let favTab = 'all';
  function viewFavourites() {
    const all = Store.favs();
    const items = favTab === 'all' ? all : all.filter(i => i.type === favTab);
    view.innerHTML = `
      ${appbar({ actions: items.length ? `<button class="btn btn-soft btn-sm" data-action="host-list" data-value="favs">${icon('play')}<span>${t('action.readAll')}</span></button>` : '' })}
      ${pageHead(t('label.collection'), t('nav.favourites'))}
      <div class="chips">
        ${[['all', t('filter.all')], ['script', t('nav.scripts')], ['shayari', t('nav.shayari')]].map(([v, l]) =>
          `<button class="chip${v === favTab ? ' active' : ''}" data-action="fav-tab" data-value="${v}" aria-pressed="${v === favTab}">${l}</button>`).join('')}
      </div>
      ${items.length ? `<p class="count">${cnt(items.length, 'count.item')}</p>${list('favs', items)}`
        : emptyState('heart', t('empty.noFavs'), t('empty.noFavsSub'), `<a class="btn btn-soft" href="#scripts">${t('nav.scripts')}</a>`)}`;
  }

  let eventsQuery = '';
  function viewEvents() {
    const events = Store.events();
    view.innerHTML = `
      ${appbar({ actions: `<button class="btn btn-soft btn-sm" data-action="new-event">${icon('plus')}<span>${t('action.new')}</span></button>` })}
      ${pageHead(t('label.planner'), t('nav.events'))}
      ${events.length ? `${searchBox('evSearch', t('events.search'), eventsQuery)}<div id="evList"></div>`
        : emptyState('calendar', t('empty.noEvents'), t('empty.noEventsSub'),
            `<button class="btn btn-primary" data-action="new-event">${icon('plus')}<span>${t('action.newEvent')}</span></button>`)}`;
    if (!events.length) return;
    $('#evSearch').addEventListener('input', (e) => { eventsQuery = e.target.value; drawEvents(); });
    drawEvents();
  }

  function drawEvents() {
    const today = todayISO();
    const q = norm(eventsQuery);
    const all = Store.events().filter(e => !q || norm([e.name, e.wedding, e.type, tl(e.type), e.venue, anchorsText(e)].join(' ')).includes(q));
    // Each wedding is one group with its functions in order; other events group by date as before
    const weddings = [...new Set(all.map(e => e.wedding).filter(Boolean))];
    const weddingHtml = weddings.map(w => section(esc(w), `
      <div class="list">${functionsOf({ wedding: w }).filter(e => all.includes(e)).map(e => eventPickRow(e, true)).join('')}</div>
      <button class="btn btn-ghost btn-sm add-fn" data-action="new-event" data-wedding="${esc(w)}">${icon('plus')}<span>${t('show.addFunction')}</span></button>`)).join('');
    const events = all.filter(e => !e.wedding);
    const upcoming = events.filter(e => e.date && e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    const undated = events.filter(e => !e.date);
    const past = events.filter(e => e.date && e.date < today).sort((a, b) => b.date.localeCompare(a.date));
    const group = (title, list) => list.length ? section(title, `<div class="list">${list.map(e => eventPickRow(e)).join('')}</div>`) : '';
    $('#evList').innerHTML = (weddingHtml + group(t('events.upcoming'), upcoming) + group(t('events.undated'), undated) + group(t('events.past'), past))
      || emptyState('search', t('empty.noMatch'), t('empty.noMatchSub'));
  }

  // Event page: details → opening → programme (drag to reorder) → Start Hosting
  const openingOptions = (ev) => {
    const rank = (i) => i.eventId === ev.id ? 0 : i.event === ev.type ? 1 : 2;
    return Store.items('script')
      .filter(i => i.category === 'Opening & Welcome' &&
        (i.eventId === ev.id || (!i.eventId && (i.event === ev.type || i.event === 'All Events'))))
      .sort((a, b) => rank(a) - rank(b));
  };
  const hostQueue = (ev) => [ev.opening, ...ev.items].filter(id => id && Store.get(id));

  function viewEvent(id) {
    const ev = Store.getEvent(id);
    if (!ev) {
      view.innerHTML = appbar({ back: '#events' }) + emptyState('calendar', t('empty.notFound'), t('empty.notFoundSub'));
      return;
    }
    const items = ev.items.map(Store.get).filter(Boolean);
    const op = ev.opening && Store.get(ev.opening);
    const offset = op ? 1 : 0;
    const choices = openingOptions(ev);
    const extras = Store.items().filter(i => i.eventId === ev.id && i.id !== ev.opening && !ev.items.includes(i.id) && i.category !== 'Opening & Welcome');
    queues['event-' + ev.id] = hostQueue(ev);

    const progRow = (it, i) => `
      <li class="prog-row" data-index="${i}">
        <span class="drag-handle" title="${t('event.drag')}">${icon('grip')}</span>
        <span class="run-num">${i + 1}</span>
        <button class="run-main" data-action="host-event" data-id="${ev.id}" data-index="${i + offset}">
          <strong>${esc(sx(it.title, it))}</strong>
          <small>${kindLabel(it)}${it.performers && !norm(it.title).includes(norm(it.performers)) ? ' · ' + esc(it.performers) : ''}${ev.done.includes(it.id) ? ' · ✓' : ''}</small>
          ${it.song ? `<small class="run-song">${icon('music')}${esc(it.song)}</small>` : ''}
        </button>
        <button class="icon-btn sm" data-action="row-menu" data-id="${ev.id}" data-index="${i}" aria-label="${t('action.more')}">${icon('more')}</button>
      </li>`;

    view.innerHTML = `
      ${appbar({ back: '#events', actions: `
        <button class="icon-btn" data-action="edit-event" data-id="${ev.id}" aria-label="${t('action.edit')}">${icon('edit')}</button>
        <button class="icon-btn danger" data-action="delete-event" data-id="${ev.id}" aria-label="${t('action.delete')}">${icon('trash')}</button>` })}
      ${pageHead(esc(tl(ev.type)) + (ev.date ? ` · ${esc(countdown(ev.date))}` : ''), esc(evName(ev)))}

      <div class="details">
        <div class="detail-row">${icon('calendar')}<span>${ev.date ? esc(fmtDate(ev.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) : `<span class="muted">${t('event.noDate')}</span>`}</span></div>
        ${ev.venue ? `<div class="detail-row">${icon('pin')}<span>${esc(ev.venue)}</span></div>` : ''}
        <div class="detail-row">${icon('users')}<span>${ev.anchors.length ? esc(anchorsText(ev)) : `<button class="link" data-action="edit-event" data-id="${ev.id}">${t('event.addAnchors')}</button>`}</span></div>
        ${ev.notes ? `<p class="notes">${esc(ev.notes)}</p>` : ''}
        ${ev.anchors.length > 1 ? viewChooser(ev.anchors, currentView()) : ''}
      </div>

      ${section(`<span class="step">1</span>${t('event.opening')}`, op ? `
        <div class="opening-card">
          <a class="opening-main" href="#item/${op.id}">
            <strong>${esc(sx(op.title, op))}</strong>
            <span class="item-preview">${esc(sx(preview(op.content), op))}</span>
          </a>
          <div class="opening-actions">
            <button class="btn btn-soft btn-sm" data-action="choose-opening" data-id="${ev.id}">${icon('swap')}<span>${t('event.change')}</span></button>
            <button class="btn btn-ghost btn-sm" data-action="edit" data-id="${op.id}">${icon('edit')}<span>${t('action.edit')}</span></button>
          </div>
        </div>` : `
        <button class="choose-card" data-action="choose-opening" data-id="${ev.id}">
          <span class="option-icon">${icon('plus')}</span>
          <span class="option-text"><strong>${t('event.chooseOpening')}</strong><small>${cnt(choices.length, 'count.option')}</small></span>
        </button>`,
        { sub: t('event.openingSub', { n: choices.length }) })}

      ${section(`<span class="step">2</span>${t('event.programme')} <span class="muted">· ${items.length}</span>`,
        items.length ? `<ol class="list prog" id="progList">${items.map(progRow).join('')}</ol>`
          : emptyState('users', t('event.emptyProgramme'), t('event.emptyProgrammeSub'),
              `<button class="btn btn-soft" data-action="suggest-flow" data-id="${ev.id}">${t('event.suggest')}</button>`),
        { sub: items.length > 1 ? t('event.dragHint') : '' })}

      <div class="btn-pair">
        <button class="btn btn-soft" data-action="new-performance" data-id="${ev.id}">${icon('users')}<span>${t('event.addPerformance')}</span></button>
        <button class="btn btn-soft" data-action="open-picker" data-id="${ev.id}">${icon('listplus')}<span>${t('event.fromLibrary')}</span></button>
      </div>

      ${extras.length ? section(t('event.extras'), list('extras-' + ev.id, extras), { sub: t('event.extrasSub') }) : ''}

      <div class="actionbar">
        <button class="ab-btn" data-action="quick-shayari" data-value="${esc(ev.type)}">${icon('quote')}<span>${t('nav.shayari')}</span></button>
        <button class="btn btn-primary ab-main" data-action="host-event" data-id="${ev.id}" ${hostQueue(ev).length ? '' : 'disabled'}>${icon('mic')}<span>${t('action.startHosting')}</span></button>
      </div>`;

    const listEl = $('#progList');
    if (listEl) enableDrag(listEl, (from, to) => moveItem(ev.id, from, to));
  }

  function moveItem(evId, from, to) {
    const ev = Store.getEvent(evId);
    if (!ev || to < 0 || to >= ev.items.length) return;
    const items = ev.items.slice();
    items.splice(to, 0, items.splice(from, 1)[0]);
    Store.saveEvent({ ...ev, items });
    rerender();
  }

  // Drag by the handle. Works with touch, mouse and pen; auto-scrolls near the screen edges.
  function enableDrag(listEl, onDrop) {
    listEl.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest('.drag-handle');
      if (!handle || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      const row = handle.closest('li');
      const rows = [...listEl.children];
      const from = rows.indexOf(row);
      const mids = rows.map(r => { const b = r.getBoundingClientRect(); return b.top + scrollY + b.height / 2; });
      const h = row.getBoundingClientRect().height;
      const startY = e.clientY + scrollY;
      let pointerY = e.clientY;
      let to = from;
      let raf = 0;
      row.classList.add('dragging');
      listEl.classList.add('sorting');
      handle.setPointerCapture(e.pointerId);

      const frame = () => {
        if (pointerY < 90) scrollBy(0, -8);
        else if (pointerY > innerHeight - 170) scrollBy(0, 8);
        const dy = pointerY + scrollY - startY;
        row.style.transform = `translateY(${dy}px)`;
        const center = mids[from] + dy;
        to = mids.reduce((n, m, i) => n + (i !== from && center > m ? 1 : 0), 0);
        rows.forEach((r, i) => {
          if (r === row) return;
          const shift = from < to && i > from && i <= to ? -h : from > to && i >= to && i < from ? h : 0;
          r.style.transform = shift ? `translateY(${shift}px)` : '';
        });
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);

      const move = (ev) => { pointerY = ev.clientY; };
      const end = () => {
        cancelAnimationFrame(raf);
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', end);
        handle.removeEventListener('pointercancel', end);
        rows.forEach(r => { r.style.transform = ''; });
        row.classList.remove('dragging');
        listEl.classList.remove('sorting');
        if (to !== from) { onDrop(from, to); if (navigator.vibrate) navigator.vibrate(10); }
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', end);
      handle.addEventListener('pointercancel', end);
    });
  }

  // ---------- Admin ----------
  function viewAdmin(kind) {
    if (kind) { viewManage(kind); return; }
    const items = Store.items();
    const fontSize = Store.pref('fontSize');
    const themeChoice = Store.pref('theme') || 'system';
    const manageRow = (href, ic, title, sub) => `
      <a class="option" href="${href}">
        <span class="option-icon">${icon(ic)}</span>
        <span class="option-text"><strong>${title}</strong><small>${sub}</small></span>
        ${icon('right', 'icon option-chev')}
      </a>`;

    view.innerHTML = `
      ${appbar({ back: '#home' })}
      ${pageHead(t('admin.kicker'), t('nav.admin'), t('admin.lead'))}

      ${section(t('admin.current'), `
        <div class="list">
          ${[{ id: '', name: t('admin.none') }, ...Store.events()].map(e => {
            const isOn = e.id ? curEvent() && curEvent().id === e.id : !curEvent();
            return `
            <div class="pick-opening${isOn ? ' on' : ''}">
              <button class="pick-main" data-action="set-current" data-value="${e.id}" aria-pressed="${!!isOn}">
                <span class="radio"></span>
                <span class="option-text"><strong>${esc(evName(e))}</strong>${e.id ? `<small>${[tl(e.type), e.date ? fmtDate(e.date) : ''].filter(Boolean).map(esc).join(' · ')}</small>` : ''}</span>
              </button>
            </div>`;
          }).join('')}
        </div>`, { sub: t('admin.currentSub') })}

      ${section(t('admin.profile'), `
        <div class="panel">
          <label class="field"><span>${t('welcome.name')}</span>
            <input id="meInput" maxlength="30" value="${esc(Store.pref('me') || '')}" placeholder="${t('welcome.namePh')}"></label>
          <p class="hint small">${t('welcome.nameHint')}</p>
          <div class="field"><span>${t('admin.language')}</span>${seg('set-lang', lang(), [['en', 'English'], ['hi', 'हिंदी']])}</div>
          <div class="field"><span>${t('admin.theme')}</span>${seg('set-theme', themeChoice, [['system', t('theme.system')], ['light', t('theme.lightShort')], ['dark', t('theme.darkShort')]])}</div>
          <div class="field"><span>${t('admin.textSize')}</span>
            <div class="stepper">
              <button class="icon-btn" data-action="font-down" aria-label="${t('live.smaller')}">${icon('minus')}</button>
              <span class="stepper-value">${fontSize}px</span>
              <button class="icon-btn" data-action="font-up" aria-label="${t('live.larger')}">${icon('plus')}</button>
            </div>
          </div>
        </div>`)}

      ${section(t('admin.manage'), `
        <div class="list">
          ${manageRow('#admin/events', 'calendar', t('nav.events'), cnt(Store.events().length, 'count.event'))}
          ${manageRow('#admin/script', 'script', t('nav.scripts'), cnt(items.filter(i => i.type === 'script').length, 'count.script'))}
          ${manageRow('#admin/shayari', 'quote', t('nav.shayari'), cnt(items.filter(i => i.type === 'shayari').length, 'count.shayari'))}
          ${manageRow('#admin/openings', 'mic', t('admin.openings'), cnt(items.filter(i => i.category === 'Opening & Welcome').length, 'count.option'))}
        </div>`)}

      ${section(t('admin.data'), `
        <div class="list">
          <button class="option" data-action="export-data">
            <span class="option-icon">${icon('download')}</span>
            <span class="option-text"><strong>${t('admin.export')}</strong><small>${t('admin.exportSub')}</small></span>
          </button>
          <label class="option">
            <span class="option-icon">${icon('upload')}</span>
            <span class="option-text"><strong>${t('admin.import')}</strong><small>${t('admin.importSub')}</small></span>
            <input type="file" id="importFile" accept="application/json,.json" class="offscreen">
          </label>
          <button class="option" data-action="reset-data">
            <span class="option-icon danger-bg">${icon('trash')}</span>
            <span class="option-text"><strong class="danger">${t('admin.reset')}</strong><small>${t('admin.resetSub')}</small></span>
          </button>
        </div>`)}

      <p class="about">${lockup()}<span>Your Stage. Your Words. Your Moment.</span></p>`;

    $('#meInput').addEventListener('change', (e) => { setMe(e.target.value); toast(t('toast.saved')); });
    $('#importFile').addEventListener('change', importBackup);
  }

  const manageState = { q: '', mine: false };
  function viewManage(kind) {
    const titles = { events: 'nav.events', script: 'nav.scripts', shayari: 'nav.shayari', openings: 'admin.openings' };
    if (!titles[kind]) { location.hash = '#admin'; return; }
    const addAction = kind === 'events' ? 'data-action="new-event"'
      : kind === 'openings' ? 'data-action="new-item" data-type="script" data-category="Opening & Welcome"'
      : `data-action="new-item" data-type="${kind}"`;
    view.innerHTML = `
      ${appbar({ back: '#admin', actions: `<button class="btn btn-soft btn-sm" ${addAction}>${icon('plus')}<span>${t('action.add')}</span></button>` })}
      ${pageHead(t('nav.admin'), t(titles[kind]))}
      ${searchBox('manageSearch', t('admin.search'), manageState.q)}
      ${kind === 'events' ? '' : `<div class="chips">${seg('manage-mine', manageState.mine ? 'mine' : 'all', [['all', t('filter.all')], ['mine', t('admin.mineOnly')]])}</div>`}
      <div id="manageList"></div>`;
    $('#manageSearch').addEventListener('input', (e) => { manageState.q = e.target.value; drawManage(kind); });
    drawManage(kind);
  }

  function drawManage(kind) {
    const q = norm(manageState.q);
    let rows;
    if (kind === 'events') {
      rows = Store.events().filter(e => !q || norm(evName(e) + ' ' + e.type).includes(q)).map(e => `
        <div class="manage-row">
          <a class="manage-main" href="#event/${e.id}"><strong>${esc(evName(e))}</strong><small>${[tl(e.type), fmtDate(e.date)].filter(Boolean).map(esc).join(' · ')}</small></a>
          <button class="icon-btn sm" data-action="edit-event" data-id="${e.id}" aria-label="${t('action.edit')}">${icon('edit')}</button>
          <button class="icon-btn sm danger" data-action="delete-event" data-id="${e.id}" aria-label="${t('action.delete')}">${icon('trash')}</button>
        </div>`);
    } else {
      const items = (kind === 'openings' ? Store.items('script').filter(i => i.category === 'Opening & Welcome') : Store.items(kind))
        .filter(i => (!manageState.mine || i.custom) && matches(i, q));
      rows = items.map(i => {
        const ev = i.eventId && Store.getEvent(i.eventId);
        return `
          <div class="manage-row">
            <a class="manage-main" href="#item/${i.id}"><strong>${esc(sx(i.title, i))}</strong><small>${[tl(i.category), ev ? evName(ev) : tl(i.event), i.custom ? t('label.mine') : ''].filter(Boolean).map(esc).join(' · ')}</small></a>
            <button class="icon-btn sm" data-action="edit" data-id="${i.id}" aria-label="${t('action.edit')}">${icon('edit')}</button>
            <button class="icon-btn sm danger" data-action="delete-item" data-id="${i.id}" aria-label="${t('action.delete')}">${icon('trash')}</button>
          </div>`;
      });
    }
    $('#manageList').innerHTML = rows.length
      ? `<p class="count">${cnt(rows.length, 'count.item')}</p><div class="list">${rows.join('')}</div>`
      : emptyState('search', t('empty.noMatch'), t('empty.noMatchSub'));
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(Store.exportData(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `micster-backup-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(t('toast.exported'));
  }

  function importBackup(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!confirm(t('confirm.import'))) return;
    file.text().then(text => {
      Store.importData(JSON.parse(text));
      toast(t('toast.imported'));
      setTimeout(() => location.reload(), 600);
    }).catch(() => toast(t('toast.importFailed')));
  }

  // ---------- Router ----------
  const routes = {
    home: viewHome,
    list: viewList,
    scripts: () => viewLibrary('script'),
    shayari: () => viewLibrary('shayari'),
    favourites: viewFavourites,
    events: viewEvents,
    event: viewEvent,
    item: viewItem,
    occasion: viewOccasion,
    admin: viewAdmin
  };

  function route(keepScroll = false) {
    document.body.classList.remove('welcome-on');
    if (!Store.pref('onboarded')) { viewWelcome(); paintChrome(); return; }
    const [name, arg] = (location.hash.slice(1) || 'home').split('/');
    const render = routes[name] || viewHome;
    let navKey = { event: 'events', occasion: 'home', favourites: 'scripts' }[name] || (routes[name] ? name : 'home');
    if (name === 'item') {
      const it = Store.get(decodeURIComponent(arg || ''));
      navKey = it && it.eventId ? 'events' : it && it.type === 'shayari' ? 'shayari' : 'scripts';
    }
    $$('[data-nav]').forEach(a => {
      const on = a.dataset.nav === navKey;
      a.classList.toggle('active', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    render(arg && decodeURIComponent(arg));
    const fnOn = $('.fn-tab.on');   // keep the current function's tab in view
    if (fnOn) fnOn.parentElement.scrollLeft = fnOn.offsetLeft - (fnOn.parentElement.clientWidth - fnOn.offsetWidth) / 2;
    paintChrome();
    if (keepScroll !== true) window.scrollTo(0, 0);
  }
  const rerender = () => route(true);

  let lastHash = location.hash;
  window.addEventListener('hashchange', () => {
    const prev = lastHash;
    lastHash = location.hash;
    if (location.hash.startsWith('#item/') && !prev.startsWith('#item/')) itemBack = prev || '#home';
    route();
  });

  // ---------- Sheets ----------
  const sheetState = { dirty: false, refresh: null };

  function openSheet(title, body) {
    sheet.innerHTML = `
      <div class="sheet-inner">
        <div class="sheet-grab"></div>
        <div class="sheet-head">
          <h2>${title}</h2>
          <button class="icon-btn" data-action="close-sheet" aria-label="${t('action.close')}">${icon('x')}</button>
        </div>
        ${body}
      </div>`;
    sheetState.refresh = null; sheetState.live = false;
    if (!sheet.open) sheet.showModal();
  }
  const closeSheet = () => sheet.open && sheet.close();
  sheet.addEventListener('close', () => {
    if (sheetState.dirty) { sheetState.dirty = false; rerender(); }
  });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); }); // backdrop tap

  function openItemEditor(id, type, preset = {}) {
    const it = id ? Store.get(id) : {
      type, title: '', content: '', performers: '', song: '',
      category: catsOf(type)[0], event: type === 'script' ? 'Wedding' : 'All Events',
      language: 'Hinglish', tone: 'Formal', ...preset
    };
    if (!it) return;
    const role = !id && preset.role ? preset.role : '';
    const heading = id ? t('editor.edit', { type: typeLabel(it.type) })
      : role === 'performance' ? t('event.addPerformance')
      : role === 'opening' ? t('editor.newOpening')
      : t('editor.new', { type: typeLabel(it.type) });
    openSheet(heading, `
      <form id="itemForm" class="form" data-id="${id || ''}" data-type="${it.type}" data-event-id="${esc(it.eventId || '')}" data-role="${role}" novalidate>
        ${it.type === 'script' && it.category !== 'Opening & Welcome' ? `
          <div class="field-grid">
            <label class="field"><span>${t('editor.performers')}</span>
              <input name="performers" maxlength="80" value="${esc(it.performers)}" placeholder="${t('editor.performersPh')}"></label>
            <label class="field"><span>${t('editor.song')}</span>
              <input name="song" maxlength="80" value="${esc(it.song)}" placeholder="${t('editor.songPh')}"></label>
          </div>` : ''}
        ${it.type === 'script' && (it.eventId || role) && role !== 'opening' && it.category !== 'Opening & Welcome' ? `
          <label class="field"><span>${t('editor.kind')}</span>
            <select name="kind" class="select">${options(SEGMENT_KINDS, preset.kind || kindOf(it), (k) => `${KIND_EMOJI[k]} ${t('kind.' + k)}`)}</select></label>` : ''}
        <label class="field"><span>${t('editor.title')}</span>
          <input name="title" maxlength="120" value="${esc(it.title)}" placeholder="${t(it.type === 'script' ? 'editor.titlePhScript' : 'editor.titlePhShayari')}"></label>
        <label class="field"><span>${it.eventId ? t('editor.contentOptional') : role === 'performance' ? t('editor.howToCall') : typeLabel(it.type)}</span>
          <textarea name="content" rows="10" placeholder="${t('editor.contentPh')}">${esc(it.content)}</textarea></label>
        <p class="hint small">${t('editor.speakerHint')}</p>
        <div class="field-grid">
          <label class="field"><span>${t('editor.category')}</span><select name="category" class="select">${options(catsOf(it.type), it.category)}</select></label>
          <label class="field"><span>${t('label.occasion')}</span><select name="event" class="select">${options(['All Events', ...EVENT_TYPES], it.event)}</select></label>
          <label class="field"><span>${t('label.language')}</span><select name="language" class="select">${options(LANGUAGES, it.language)}</select></label>
          <label class="field"><span>${t('editor.tone')}</span><select name="tone" class="select">${options(TONES, it.tone)}</select></label>
        </div>
        <p class="form-error" hidden>${t('editor.error')}</p>
        <div class="sheet-foot">
          ${id ? `<button type="button" class="btn btn-ghost danger" data-action="delete-item" data-id="${id}">${icon('trash')}<span>${t('action.delete')}</span></button>` : ''}
          <button type="submit" class="btn btn-primary grow">${t('action.save')}</button>
        </div>
      </form>`);
  }

  function openEventForm(id, withItem, wedding = '') {
    const base = wedding && Store.events().find(e => e.wedding === wedding);
    const ev = id ? Store.getEvent(id) : { name: '', wedding, type: 'Haldi', date: base ? base.date : '', time: '', venue: base ? base.venue : '', notes: '',
      anchors: base ? base.anchors : Store.pref('me') ? [Store.pref('me')] : [] };
    const weddings = [...new Set(Store.events().map(e => e.wedding).filter(Boolean))];
    if (!ev) return;
    openSheet(id ? t('eventForm.edit') : t('action.newEvent'), `
      <form id="eventForm" class="form" data-id="${id || ''}" data-item="${withItem || ''}" novalidate>
        <label class="field"><span>${t('eventForm.wedding')}</span>
          <input name="wedding" maxlength="60" list="weddingList" value="${esc(ev.wedding || '')}" placeholder="Somesh &amp; Pooja"></label>
        <datalist id="weddingList">${weddings.map(w => `<option value="${esc(w)}">`).join('')}</datalist>
        <p class="hint small">${t('eventForm.weddingHint')}</p>
        <label class="field"><span>${t('eventForm.function')}</span><select name="type" class="select">${options(EVENT_TYPES, ev.type)}</select></label>
        <div class="field-grid">
          <label class="field"><span>${t('eventForm.date')}</span><input name="date" type="date" value="${esc(ev.date)}"></label>
          <label class="field"><span>${t('eventForm.time')}</span><input name="time" type="time" value="${esc(ev.time || '')}"></label>
        </div>
        <label class="field"><span>${t('eventForm.name')}</span>
          <input name="name" maxlength="80" value="${esc(ev.wedding ? '' : ev.name)}" placeholder="${t('eventForm.namePh')}"></label>
        <label class="field"><span>${t('eventForm.anchors')}</span>
          <input name="anchors" maxlength="80" value="${esc((ev.anchors || []).join(', '))}" placeholder="Lucky, Shruti"></label>
        <p class="hint small">${t('eventForm.anchorsHint')}</p>
        <label class="field"><span>${t('eventForm.venue')}</span><input name="venue" maxlength="80" value="${esc(ev.venue)}" placeholder="${t('eventForm.optional')}"></label>
        <label class="field"><span>${t('eventForm.notes')}</span><textarea name="notes" rows="3" placeholder="${t('eventForm.notesPh')}">${esc(ev.notes)}</textarea></label>
        <p class="form-error" hidden>${t('eventForm.error')}</p>
        <div class="sheet-foot"><button type="submit" class="btn btn-primary grow">${id ? t('action.save') : t('eventForm.create')}</button></div>
      </form>`);
  }

  const option = (action, ic, title, sub, attrs = '', extraCls = '') => `
    <button class="option ${extraCls}" data-action="${action}" ${attrs}>
      <span class="option-icon">${icon(ic)}</span>
      <span class="option-text"><strong>${title}</strong><small>${sub}</small></span>
    </button>`;

  function openHostSheet() {
    openSheet(t('action.startHosting'), `
      <p class="muted sheet-lead">${t('host.lead')}</p>
      <div class="list">
        ${Store.events().map(e => option('host-event', 'calendar', esc(evName(e)), `${esc(tl(e.type))} · ${cnt(hostQueue(e).length, 'count.item')}`, `data-id="${e.id}"`)).join('')}
        ${option('host-list', 'heart', t('nav.favourites'), cnt(Store.favs().length, 'count.item'), 'data-value="favs"')}
        ${option('quick-shayari', 'quote', t('home.quickShayari'), t('host.quickSub'))}
      </div>`);
  }

  function openOpeningPicker(evId) {
    const draw = () => {
      const ev = Store.getEvent(evId);
      return openingOptions(ev).map(i => {
        const on = ev.opening === i.id;
        return `
          <div class="pick-opening${on ? ' on' : ''}">
            <button class="pick-main" data-action="set-opening" data-id="${evId}" data-value="${i.id}" aria-pressed="${on}">
              <span class="radio"></span>
              <span class="option-text">
                <strong>${esc(sx(i.title, i))}</strong>
                <small>${i.eventId ? esc(t('label.thisEvent')) : esc(i.event === 'All Events' ? t('label.anyOccasion') : tl(i.event))} · ${esc(tl(i.language))}</small>
                <span class="item-preview">${esc(sx(preview(i.content), i))}</span>
              </span>
            </button>
            <button class="icon-btn sm" data-action="edit" data-id="${i.id}" aria-label="${t('action.edit')}">${icon('edit')}</button>
          </div>`;
      }).join('');
    };
    openSheet(t('event.chooseOpening'), `
      <p class="muted sheet-lead">${t('event.openingPickLead')}</p>
      <div class="list" id="openingList">${draw()}</div>
      <div class="sheet-foot">
        <button class="btn btn-soft grow" data-action="new-opening" data-id="${evId}">${icon('plus')}<span>${t('editor.newOpening')}</span></button>
      </div>`);
    sheetState.refresh = () => { $('#openingList').innerHTML = draw(); };
  }

  function openRowMenu(evId, index) {
    const ev = Store.getEvent(evId);
    const it = ev && Store.get(ev.items[index]);
    if (!it) return;
    openSheet(esc(sx(it.title, it)), `
      <div class="list">
        <a class="option" href="#item/${it.id}"><span class="option-icon">${icon('script')}</span><span class="option-text"><strong>${t('action.open')}</strong><small>${t('menu.openSub')}</small></span></a>
        ${option('edit', 'edit', t('action.edit'), t('menu.editSub'), `data-id="${it.id}"`)}
        ${index > 0 ? option('move-to', 'up', t('menu.up'), t('menu.upSub'), `data-id="${evId}" data-index="${index}" data-value="${index - 1}"`) : ''}
        ${index < ev.items.length - 1 ? option('move-to', 'down', t('menu.down'), t('menu.downSub'), `data-id="${evId}" data-index="${index}" data-value="${index + 1}"`) : ''}
        ${option('remove-from-event', 'x', t('menu.remove'), t('menu.removeSub'), `data-id="${evId}" data-index="${index}"`, 'danger')}
      </div>`);
  }

  function openAddToEvent(itemId) {
    const it = Store.get(itemId);
    if (!it) return;
    const draw = () => Store.events().map(e => {
      const on = e.items.includes(itemId) || e.opening === itemId;
      return `
        <button class="option${on ? ' on' : ''}" data-action="toggle-in-event" data-id="${e.id}" data-value="${itemId}" aria-pressed="${on}">
          <span class="option-icon">${icon(on ? 'check' : 'calendar')}</span>
          <span class="option-text"><strong>${esc(evName(e))}</strong><small>${on ? t('addTo.inProgramme') : cnt(e.items.length, 'count.item')}</small></span>
        </button>`;
    }).join('');
    openSheet(t('addTo.title'), `
      <p class="muted sheet-lead">“${esc(sx(it.title, it))}”</p>
      <div class="list" id="eventOptions">${draw()}</div>
      <div class="sheet-foot">
        <button class="btn btn-soft grow" data-action="new-event" data-value="${itemId}">${icon('plus')}<span>${t('addTo.newWith')}</span></button>
      </div>`);
    sheetState.refresh = () => { $('#eventOptions').innerHTML = draw(); };
  }

  const picker = { evId: null, q: '', tab: 'all' };
  function openPicker(evId) {
    Object.assign(picker, { evId, q: '', tab: 'all' });
    openSheet(t('picker.title'), `
      ${searchBox('pickSearch', t('admin.search'))}
      <div class="chips" id="pickTabs"></div>
      <div class="list" id="pickList"></div>
      <div class="sheet-foot"><button class="btn btn-primary grow" data-action="close-sheet">${t('action.done')}</button></div>`);
    sheetState.refresh = () => {
      const ev = Store.getEvent(evId);
      $('#pickTabs').innerHTML = [['all', t('filter.all')], ['script', t('nav.scripts')], ['shayari', t('nav.shayari')]].map(([v, l]) =>
        `<button class="chip${v === picker.tab ? ' active' : ''}" data-action="pick-tab" data-value="${v}">${l}</button>`).join('');
      const items = Store.items(picker.tab === 'all' ? undefined : picker.tab)
        .filter(i => (!i.eventId || i.eventId === evId) && i.id !== ev.opening && matches(i, picker.q));
      $('#pickList').innerHTML = items.map(i => {
        const on = ev.items.includes(i.id);
        return `
          <button class="pick${on ? ' on' : ''}" data-action="toggle-in-event" data-id="${evId}" data-value="${i.id}" aria-pressed="${on}">
            <span class="pick-check">${icon('check')}</span>
            <span class="option-text"><strong>${esc(sx(i.title, i))}</strong><small>${typeLabel(i.type)} · ${esc(tl(i.category))}</small></span>
          </button>`;
      }).join('') || `<p class="hint pad">${t('empty.noMatch')}</p>`;
    };
    $('#pickSearch').addEventListener('input', (e) => { picker.q = e.target.value; sheetState.refresh(); });
    sheetState.refresh();
  }

  // Quick Shayari: occasion picks first, then Taali / audience lines, then the rest
  const quick = { occasion: '', cat: 'All' };
  function openQuickShayari(occasion = '') {
    Object.assign(quick, { occasion: EVENT_TYPES.includes(occasion) ? occasion : '', cat: 'All' });
    const rank = (i) => (quick.occasion && i.event === quick.occasion) ? 0
      : ['Call-up Shayari', 'Taali Shayari', 'Audience Engagement'].includes(i.category) ? 1 : 2;
    const all = library('shayari').sort((a, b) => rank(a) - rank(b));
    const cats = ['All', ...SHAYARI_CATEGORIES.filter(c => all.some(i => i.category === c))];
    openSheet(t('home.quickShayari'), `
      ${quick.occasion ? `<p class="muted sheet-lead">${t('quick.lead', { occasion: tl(quick.occasion) })}</p>` : ''}
      <div class="chips" id="qsTabs"></div>
      <div class="list" id="qsList"></div>`);
    sheetState.refresh = () => {
      $('#qsTabs').innerHTML = cats.map(c =>
        `<button class="chip${c === quick.cat ? ' active' : ''}" data-action="qs-tab" data-value="${esc(c)}">${esc(c === 'All' ? t('filter.all') : tl(c).replace(/ Shayari$| शायरी$/, ''))}</button>`).join('');
      $('#qsList').innerHTML = all.filter(i => quick.cat === 'All' || i.category === quick.cat).map(i => {
        const fav = Store.isFav(i.id);
        return `
          <div class="qs">
            <p class="kicker">${esc(tl(i.category))}${i.event !== 'All Events' ? ` · ${esc(tl(i.event))}` : ''}</p>
            <p class="qs-text">${esc(sx(i.content, i))}</p>
            <div class="qs-actions">
              <button class="btn btn-soft btn-sm" data-action="qs-read" data-id="${i.id}">${icon('play')}<span>${t('action.read')}</span></button>
              <button class="btn btn-ghost btn-sm" data-action="copy" data-id="${i.id}">${icon('copy')}<span>${t('action.copy')}</span></button>
              <button class="fav-btn${fav ? ' on' : ''}" data-action="fav" data-id="${i.id}" aria-pressed="${fav}" aria-label="${t('action.favourite')}">${icon('heart')}</button>
            </div>
          </div>`;
      }).join('');
    };
    sheetState.refresh();
  }

  function suggestFlow(evId) {
    const ev = Store.getEvent(evId);
    const scripts = library('script');
    const pick = (cat) => scripts.find(s => s.category === cat && s.event === ev.type) || scripts.find(s => s.category === cat);
    let ids = SCRIPT_CATEGORIES.filter(c => c !== 'Opening & Welcome').map(pick).filter(Boolean).map(s => s.id);
    if (ev.type === 'DJ Night') {   // DJ Night: the couple call-outs are the flow
      const couples = scripts.filter(s => s.event === 'DJ Night' && s.performers).map(s => s.id);
      ids = [...couples, ids[ids.length - 1]];
    }
    const opening = ev.opening || (openingOptions(ev)[0] || {}).id || null;
    Store.saveEvent({ ...ev, opening, items: [...new Set([...ev.items, ...ids])] });
    toast(t('toast.suggested'));
    rerender();
  }

  // ---------- Forms ----------
  document.addEventListener('submit', (e) => {
    const form = e.target;
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    Object.keys(data).forEach(k => { data[k] = String(data[k]).trim(); });

    if (form.id === 'itemForm') {
      data.title = data.title || data.performers || '';
      if (!data.title || (!data.content && !form.dataset.eventId)) { $('.form-error', form).hidden = false; return; }
      const id = form.dataset.id;
      const eventId = form.dataset.eventId;
      const payload = { ...data, type: form.dataset.type };
      if (id) payload.id = id;
      if (eventId) payload.eventId = eventId;
      const newId = Store.saveItem(payload);
      const ev = !id && eventId && Store.getEvent(eventId);
      if (ev && form.dataset.role === 'opening') Store.saveEvent({ ...ev, opening: newId });
      else if (ev) {
        Store.saveEvent({ ...ev, items: [...ev.items, newId] });
        if (live.open && live.evId === ev.id) { live.queue.push(newId); renderLive(); }
      }
      toast(id ? t('toast.saved') : ev ? t('toast.addedToEvent') : t('toast.added'));
    }

    if (form.id === 'eventForm') {
      if (!data.name && !data.wedding) { $('.form-error', form).hidden = false; return; }
      if (!data.name) data.name = `${data.wedding} — ${data.type}`;
      const id = form.dataset.id;
      const payload = { ...data, anchors: data.anchors.split(/[,&]| and | और /).map(s => s.trim()).filter(Boolean) };
      if (id) payload.id = id;
      if (!id && form.dataset.item) payload.items = [form.dataset.item];
      const newId = Store.saveEvent(payload);
      toast(id ? t('toast.saved') : t('toast.eventCreated'));
      if (!id) { sheetState.dirty = false; closeSheet(); location.hash = `#event/${newId}`; return; }
    }

    sheetState.dirty = true;
    closeSheet();
  });

  // ---------- Live Hosting Mode ----------
  const liveEl = $('#live');
  const live = { queue: [], index: 0, open: false, interlude: null, occasion: '', anchors: [], view: 'all', evId: null, showStart: 0, itemStart: 0, lastMain: null };
  let liveTick = null;
  let wakeLock = null;

  async function keepAwake() {
    if (!('wakeLock' in navigator)) return;
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      $('#liveAwake').hidden = false;
      wakeLock.addEventListener('release', () => { $('#liveAwake').hidden = true; });
    } catch { $('#liveAwake').hidden = true; }
  }
  function releaseAwake() {
    if (wakeLock) wakeLock.release().catch(() => {});
    wakeLock = null;
  }
  document.addEventListener('visibilitychange', () => {
    if (live.open && document.visibilityState === 'visible') keepAwake();
  });

  const applyFont = () => liveEl.style.setProperty('--live-size', Store.pref('fontSize') + 'px');
  const shownId = () => live.interlude || live.queue[live.index];

  function openLive(ids, index = 0, ev = null) {
    ids = ids.filter(id => Store.get(id));
    if (!ids.length) { toast(t('toast.nothing')); return; }
    live.queue = ids;
    live.index = Math.min(Math.max(0, index), ids.length - 1);
    live.interlude = null;
    live.anchors = ev ? ev.anchors : [];
    live.evId = ev ? ev.id : null;
    if (!live.open) { live.showStart = Date.now(); clearInterval(liveTick); liveTick = setInterval(tickLive, 1000); }
    live.occasion = ev ? ev.type : (Store.get(ids[live.index]).event || '');
    closeSheet();
    liveEl.hidden = false;
    document.body.classList.add('live-on');
    if (!live.open) history.pushState({ live: true }, ''); // Back button exits Live Mode
    live.open = true;
    applyFont();
    renderLive();
    keepAwake();
  }

  function closeLive(fromHistory = false) {
    if (!live.open) return;
    live.open = false;
    closeSheet();
    liveEl.hidden = true;
    document.body.classList.remove('live-on');
    releaseAwake();
    clearInterval(liveTick);
    if (!fromHistory && history.state && history.state.live) history.back();
    rerender();
  }
  window.addEventListener('popstate', () => closeLive(true));

  function renderLive() {
    const it = Store.get(shownId());
    const main = Store.get(live.queue[live.index]);
    const n = live.queue.length;
    const inter = !!live.interlude;
    // Anchor chooser: every speaker across the whole queue, plus the event's anchors
    const speakers = [...new Map([...live.anchors, ...live.queue.flatMap(id => speakersOf(Store.get(id).content, live.anchors))]
      .map(s => [norm(s), titleCase(s)])).values()];
    if (main.id !== live.lastMain) { live.lastMain = main.id; live.itemStart = Date.now(); }
    $('#liveNotesBtn').classList.toggle('has', !!liveNotes());
    tickLive();
    const view = currentView();
    $('#liveView').innerHTML = speakers.length
      ? seg('set-view', speakers.some(s => norm(s) === norm(view)) ? view : 'all', [['all', t('anchor.everyone')], ...speakers.map(s => [s, s])])
      : '';
    $('#liveCounter').innerHTML = (inter ? esc(t('nav.shayari')) : `${live.index + 1} / ${n}`) + icon('down');
    $('#liveResume').hidden = !inter;
    $('#liveCategory').textContent = `${typeLabel(it.type)} · ${tl(it.category)}`;
    $('#liveTitle').textContent = sx(it.title, it);
    $('#liveMeta').innerHTML = [
      it.performers && !norm(it.title).includes(norm(it.performers)) ? `<span class="pill">${icon('users')}${esc(it.performers)}</span>` : '',
      it.song ? `<span class="pill gold">${icon('music')}${esc(it.song)}</span>` : ''
    ].join('');
    $('#liveText').innerHTML = renderText(it.content, { anchors: live.anchors, view, item: it });
    const next = Store.get(live.queue[live.index + 1]);
    $('#liveNext').textContent = inter ? t('live.backTo', { title: sx(main.title, main) })
      : next ? t('live.upNext', { title: sx(next.title, next) + (next.song ? ` · ♪ ${next.song}` : '') }) : t('live.end');
    if (sheet.open && sheetState.live) sheetState.refresh();
    $('[data-action="live-prev"]', liveEl).disabled = !inter && live.index === 0;
    $('[data-action="live-next"]', liveEl).disabled = !inter && live.index === n - 1;
    const fav = Store.isFav(it.id);
    $('#liveFav').classList.toggle('on', fav);
    $('#liveFav').setAttribute('aria-pressed', fav);
    $('#liveStage').scrollTop = 0;
    if (!inter) Store.touch(it.id);
  }

  // Stage clock: time on the current item, and the whole show in the programme sheet
  const clock = (ms) => {
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return (h ? `${h}:${String(m).padStart(2, '0')}` : m) + ':' + String(s % 60).padStart(2, '0');
  };
  function tickLive() {
    const now = Date.now();
    $('#liveTimer').textContent = '⏱ ' + clock(now - live.itemStart);
    $('#liveTimer').title = t('live.itemTime');
    const total = $('#runTotal');
    if (total) total.textContent = clock(now - live.showStart);
  }

  // Notes: saved on the event while hosting one, otherwise kept as a general scratchpad
  const notesOf = (evId) => { const ev = evId && Store.getEvent(evId); return ev ? ev.notes || '' : Store.pref('liveNotes') || ''; };
  const liveNotes = () => notesOf(live.evId);
  function openLiveNotes(evId = live.evId) {
    openSheet(t('live.notes'), `
      <textarea id="liveNotesBox" class="notes-box" placeholder="${esc(t('live.notesPh'))}">${esc(notesOf(evId))}</textarea>
      <p class="muted sheet-lead">${t('live.notesHint')}</p>`);
    $('#liveNotesBox').addEventListener('input', (e) => {
      const ev = evId && Store.getEvent(evId);
      if (ev) Store.saveEvent({ ...ev, notes: e.target.value });
      else Store.setPref('liveNotes', e.target.value);
      $('#liveNotesBtn').classList.toggle('has', !!e.target.value.trim());
      sheetState.dirty = true;
    });
  }

  // The whole programme on one sheet: what's done, what's on, every song; jump or reorder on the spot
  function openRunSheet() {
    const ev = live.evId && Store.getEvent(live.evId);
    openSheet(ev ? esc(evName(ev)) : t('live.programme'), `
      <p class="run-total">⏱ ${t('live.showTime')} <strong id="runTotal">${clock(Date.now() - live.showStart)}</strong></p>
      <div class="run-tools">
        <button class="btn btn-soft btn-sm" data-action="live-songs">${icon('music')}<span>${t('live.copySongs')}</span></button>
        ${ev ? `<button class="btn btn-ghost btn-sm" data-action="live-add" data-id="${ev.id}">${icon('plus')}<span>${t('live.addPerf')}</span></button>` : ''}
      </div>
      <ol class="run-list" id="runList"></ol>`);
    sheetState.live = true;
    sheetState.refresh = () => {
      $('#runList').innerHTML = live.queue.map((id, i) => {
        const it = Store.get(id);
        if (!it) return '';
        const isDone = ev ? ev.done.includes(id) && i !== live.index : i < live.index;
        const state = i === live.index ? 'now' : isDone ? 'done' : i === live.index + 1 ? 'next' : '';
        const tag = state === 'now' ? t('live.now') : state === 'next' ? t('live.nextTag') : '';
        const sub = [it.performers && !norm(it.title).includes(norm(it.performers)) ? esc(it.performers) : '',
          it.song ? `<span class="run-song">${icon('music')}${esc(it.song)}</span>` : ''].filter(Boolean).join(' · ');
        return `
          <li class="run-row ${state}">
            <button class="run-jump" data-action="live-jump" data-index="${i}">
              <span class="run-num">${state === 'done' ? icon('check') : i + 1}</span>
              <span class="run-body"><strong>${esc(sx(it.title, it))}</strong>${sub ? `<small>${sub}</small>` : ''}</span>
              ${tag ? `<span class="run-tag">${tag}</span>` : ''}
            </button>
            ${i > live.index + 1 ? `<button class="btn btn-ghost btn-sm run-next" data-action="live-up-next" data-index="${i}">${icon('up')}<span>${t('live.playNext')}</span></button>` : ''}
          </li>`;
      }).join('');
    };
    sheetState.refresh();
  }

  // Reorder during the show, and keep the event's own order in step
  function playNext(from) {
    const [id] = live.queue.splice(from, 1);
    live.queue.splice(live.index + 1, 0, id);
    const ev = live.evId && Store.getEvent(live.evId);
    if (ev) Store.saveEvent({ ...ev, items: live.queue.filter(x => x !== ev.opening) });
    toast(t('toast.movedNext'));
    renderLive();
  }

  function markDone(evId, id, on = true) {
    const ev = Store.getEvent(evId);
    if (!ev || ev.done.includes(id) === on) return;
    Store.saveEvent({ ...ev, done: on ? [...ev.done, id] : ev.done.filter(x => x !== id) });
  }

  function step(dir) {
    if (live.interlude) { live.interlude = null; renderLive(); return; }
    const i = live.index + dir;
    if (i < 0 || i >= live.queue.length) return;
    if (dir > 0 && live.evId) markDone(live.evId, live.queue[live.index]);
    live.index = i;
    renderLive();
  }

  function fontBy(delta) {
    Store.setPref('fontSize', Math.min(64, Math.max(18, Store.pref('fontSize') + delta)));
    applyFont();
    const v = $('.stepper-value');
    if (v) v.textContent = Store.pref('fontSize') + 'px';
  }

  // Swipe left/right to move between items
  let touchStart = null;
  $('#liveStage').addEventListener('touchstart', (e) => {
    const p = e.changedTouches[0];
    touchStart = { x: p.clientX, y: p.clientY };
  }, { passive: true });
  $('#liveStage').addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - touchStart.x;
    const dy = p.clientY - touchStart.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });

  // Keyboard + presentation clickers (PageUp/PageDown)
  document.addEventListener('keydown', (e) => {
    if (!live.open || sheet.open) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); step(1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); step(-1); }
    else if (k === 'Escape') closeLive();
    else if (k === '+' || k === '=') fontBy(3);
    else if (k === '-') fontBy(-3);
  });

  // ---------- Actions (single delegated click handler) ----------
  const eventItems = (evId, fn) => {
    const ev = Store.getEvent(evId);
    if (!ev) return;
    const items = ev.items.slice();
    fn(items);
    Store.saveEvent({ ...ev, items });
  };

  const actions = {
    present(el, id) {
      const ids = navQueue && navQueue.includes(id) ? navQueue : [id];
      const it = Store.get(id);
      openLive(ids, ids.indexOf(id), it && it.eventId ? Store.getEvent(it.eventId) : null);
    },
    copy: (el, id) => copyItem(id),
    fav(el, id) {
      const on = Store.toggleFav(id);
      $$(`[data-action="fav"][data-id="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      toast(t(on ? 'toast.faved' : 'toast.unfaved'));
      if (location.hash === '#favourites' && !sheet.open) rerender();
    },
    edit: (el, id) => openItemEditor(id),
    'new-item': (el, id, value) => openItemEditor(null, el.dataset.type, {
      ...(value ? { event: value } : {}),
      ...(el.dataset.category ? { category: el.dataset.category, event: 'All Events' } : {})
    }),
    'new-performance'(el, id) {
      const ev = Store.getEvent(id);
      openItemEditor(null, 'script', { role: 'performance', eventId: id, category: 'Performance Introduction', event: ev ? ev.type : 'Wedding', tone: 'Energetic' });
    },
    'new-opening'(el, id) {
      const ev = Store.getEvent(id);
      openItemEditor(null, 'script', { role: 'opening', eventId: id, category: 'Opening & Welcome', event: ev ? ev.type : 'Wedding' });
    },
    'delete-item'(el, id) {
      if (!confirm(t('confirm.deleteItem'))) return;
      const wasOpen = location.hash === `#item/${id}`;
      Store.deleteItem(id);
      sheetState.dirty = !wasOpen;
      closeSheet();
      toast(t('toast.deleted'));
      if (wasOpen) location.hash = itemBack || '#home';
      else if (!sheet.open) rerender();
    },
    'add-to-event'(el, id) {
      if (!Store.events().length) { openEventForm(null, id); return; }
      openAddToEvent(id);
    },
    'toggle-in-event'(el, evId, itemId) {
      let added;
      eventItems(evId, (items) => {
        const i = items.indexOf(itemId);
        added = i < 0;
        added ? items.push(itemId) : items.splice(i, 1);
      });
      sheetState.dirty = true;
      if (sheetState.refresh) sheetState.refresh();
      toast(t(added ? 'toast.addedToEvent' : 'toast.removedFromEvent'));
    },
    'filter-cat'(el, id, value) {
      libState[el.dataset.type].cat = value;
      $$('.chip', el.parentElement).forEach(c => {
        c.classList.toggle('active', c === el);
        c.setAttribute('aria-pressed', c === el);
      });
      drawLibrary(el.dataset.type);
    },
    'fav-tab'(el, id, value) { favTab = value; rerender(); },
    'toggle-theme': () => setTheme(theme() === 'dark' ? 'light' : 'dark'),
    'set-theme'(el, id, value) { setTheme(value); rerender(); },
    'set-lang'(el, id, value) { Store.setPref('lang', value); rerender(); },
    'set-view'(el, id, value) {
      Store.setPref('view', value);
      if (live.open) renderLive(); else rerender();
    },
    'finish-welcome'() {
      const name = $('#welcomeName');
      if (name) setMe(name.value);
      Store.setPref('lang', lang());
      Store.setPref('onboarded', true);
      location.hash = '#home';
      route();
    },
    'manage-mine'(el, id, value) { manageState.mine = value === 'mine'; rerender(); },
    'start-hosting': () => openHostSheet(),
    'host-event'(el, id) {
      const ev = Store.getEvent(id);
      if (!ev) return;
      const queue = hostQueue(ev);
      if (!queue.length) { closeSheet(); toast(t('toast.addFirst')); location.hash = `#event/${id}`; return; }
      openLive(queue, Number(el.dataset.index) || 0, ev);
    },
    'host-list'(el, id, value) {
      if (value.startsWith('occasion:')) {
        const name = value.slice(9);
        openLive(library('script').filter(s => s.event === name).map(s => s.id));
        return;
      }
      openLive(Store.favs().map(i => i.id));
    },
    'new-event': (el, id, value) => openEventForm(null, value, el.dataset.wedding || ''),
    'edit-event': (el, id) => openEventForm(id),
    'delete-event'(el, id) {
      if (!confirm(t('confirm.deleteEvent'))) return;
      Store.deleteEvent(id);
      toast(t('toast.eventDeleted'));
      if (location.hash.startsWith('#admin')) rerender(); else location.hash = '#events';
    },
    'choose-opening': (el, id) => openOpeningPicker(id),
    'set-opening'(el, evId, itemId) {
      const ev = Store.getEvent(evId);
      Store.saveEvent({ ...ev, opening: itemId, items: ev.items.filter(x => x !== itemId) });
      sheetState.dirty = true;
      closeSheet();
      toast(t('toast.openingSet'));
    },
    'row-menu': (el, id) => openRowMenu(id, Number(el.dataset.index)),
    'move-to'(el, id, value) { closeSheet(); moveItem(id, Number(el.dataset.index), Number(value)); },
    'remove-from-event'(el, id) {
      eventItems(id, (items) => items.splice(Number(el.dataset.index), 1));
      closeSheet();
      rerender();
    },
    'open-picker': (el, id) => openPicker(id),
    'pick-tab'(el, id, value) { picker.tab = value; sheetState.refresh(); },
    'quick-shayari': (el, id, value) => openQuickShayari(value),
    'qs-tab'(el, id, value) { quick.cat = value; sheetState.refresh(); },
    'qs-read'(el, id) {
      if (live.open) { live.interlude = id; closeSheet(); renderLive(); }
      else openLive([id]);
    },
    'suggest-flow': (el, id) => suggestFlow(id),
    'close-sheet': () => closeSheet(),
    'export-data': () => exportBackup(),
    'reset-data'() { if (confirm(t('confirm.reset'))) Store.reset(); },

    // Live Mode controls
    'live-close': () => closeLive(),
    'live-prev': () => step(-1),
    'live-next': () => step(1),
    'live-resume': () => { live.interlude = null; renderLive(); },
    'live-copy': () => copyItem(shownId()),
    'live-shayari': () => openQuickShayari(live.occasion),
    'live-sheet': () => openRunSheet(),
    'live-notes': () => openLiveNotes(),
    'show-notes': (el, id) => openLiveNotes(id),
    'toggle-done'(el, evId, itemId) {
      const ev = Store.getEvent(evId);
      if (!ev) return;
      markDone(evId, itemId, !ev.done.includes(itemId));
      if (navigator.vibrate) navigator.vibrate(8);
      rerender();
    },
    'set-current'(el, id, value) {
      Store.setPref('currentEvent', value || '');
      scopeLibrary();
      if (!el.dataset.quiet) toast(t(value ? 'toast.currentSet' : 'toast.currentCleared'));
      rerender();
    },
    'live-jump'(el) { live.index = Number(el.dataset.index); live.interlude = null; closeSheet(); renderLive(); },
    'live-up-next': (el) => playNext(Number(el.dataset.index)),
    'live-add': (el, id) => actions['new-performance'](el, id),
    'live-songs'() {
      copyText(live.queue.map((id, i) => {
        const it = Store.get(id);
        return `${i + 1}. ${sx(it.title, it)}${it.song ? ` — ${it.song}` : ''}`;
      }).join('\n'));
      toast(t('toast.songsCopied'));
    },
    'live-fav'() {
      const on = Store.toggleFav(shownId());
      renderLive();
      toast(t(on ? 'toast.faved' : 'toast.unfaved'));
    },
    'font-up': () => fontBy(3),
    'font-down': () => fontBy(-3)
  };

  document.addEventListener('click', (e) => {
    // Remember which list an item was opened from, so Read Live can step through it
    const link = e.target.closest('a.item-main, a.opening-main');
    if (link) {
      const key = link.closest('[data-list]')?.dataset.list;
      navQueue = (key && queues[key]) || null;
    }
    if (e.target.closest('#sheet a[href]')) closeSheet();
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    fn(el, el.dataset.id, el.dataset.value);
  });

  // ---------- Boot ----------
  scopeLibrary();
  route();
})();
