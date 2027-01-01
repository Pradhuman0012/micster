/* MICSTER — app shell: routing, views, sheets and Live Hosting Mode */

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
  const options = (list, selected) => list.map(v =>
    `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(v)}</option>`).join('');
  const norm = (s) => String(s || '').toLowerCase();
  const matches = (it, q) => !q || [it.title, it.content, it.category, it.event, it.language, it.tone]
    .some(f => norm(f).includes(norm(q.trim())));
  const fmtDate = (d) => d
    ? new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '';
  const fmtTime = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m % 1440 < 720 ? 'am' : 'pm'}`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  // Quick segments an anchor slots into the run order on the spot
  const SEGMENTS = {
    'Game': 'Name of the game, rules, who plays, prize…',
    'Audience Question': 'The question, the answer, a small prize…',
    'Call on Stage': 'Who to call (name, relation) and what you will say…',
    'Intro': 'Who or what you are introducing…',
    'Outro': 'Thank-you and wrap-up lines…',
    'Break / Note': 'Cue for DJ, photographer, food, timing…'
  };
  // Co-anchors: names on the event, who reads each item, and "Name:" lines inside a script
  const ANCHOR_COLORS = ['var(--text)', 'var(--gold)', 'var(--faint)', 'color-mix(in srgb, var(--gold) 55%, var(--faint))'];
  const anchorsOf = (ev) => ev && ev.anchors ? [...new Set(ev.anchors.split(/[,،\/&]+/).map(n => n.trim()).filter(Boolean))].slice(0, 4) : [];
  const meOf = (ev) => { const a = anchorsOf(ev); return ev && a.includes(ev.me) ? ev.me : a[0]; };
  const whoOf = (ev, id) => { const w = ev && ev.assign && ev.assign[id]; return w === 'Both' || anchorsOf(ev).includes(w) ? w : null; };
  const colorOf = (ev, who) => who === 'Both' || !who ? 'var(--muted)' : ANCHOR_COLORS[anchorsOf(ev).indexOf(who)] || 'var(--muted)';
  const BOTH_WORDS = ['both', 'dono', 'donon', 'दोनों', 'all'];
  function speakerOf(ev, prefix) {
    const p = prefix.trim().toLowerCase();
    if (BOTH_WORDS.includes(p)) return 'Both';
    const names = anchorsOf(ev);
    const exact = names.find(n => n.toLowerCase() === p);
    if (exact) return exact;
    const starts = names.filter(n => n.toLowerCase().startsWith(p));
    return starts.length === 1 ? starts[0] : null;
  }
  // Split text into blocks by speaker. Lines with no "Name:" keep the previous speaker.
  // A line starting with # is a section heading (# Intro, # Entry, # Exit).
  function speakerBlocks(ev, text, who = null) {
    const blocks = [];
    text.split('\n').forEach(line => {
      const h = line.match(/^\s*#+\s*(.+?)\s*$/);
      if (h) { blocks.push({ head: h[1] }); return; }
      const m = line.match(/^\s*([^:：\n]{1,20}?)\s*[:：]\s*(.*)$/);
      const w = m && speakerOf(ev, m[1]);
      if (w) { who = w; blocks.push({ who, text: m[2] }); return; }
      const last = blocks[blocks.length - 1];
      if (last && last.who === who) last.text += '\n' + line;
      else blocks.push({ who, text: line });
    });
    return blocks.filter(b => b.head || b.text.trim()).map(b => b.head ? b : { ...b, text: b.text.trim() });
  }
  const anchorEvent = () => Store.events().find(e => anchorsOf(e).length > 1);
  // Headings and spoken paragraphs of a script, in order
  const entryParas = (ev, text, who = null) => speakerBlocks(ev, text, who)
    .flatMap(b => b.head ? [b] : b.text.split(/\n\s*\n/).map(t => ({ who: b.who, text: t.trim() })));
  // Own points win; the shipped ones apply only while the words are still the shipped words
  function pointsOf(it) {
    if (typeof it.myPoints === 'string') return it.myPoints;
    const s = SCRIPT_DATA.find(x => x.id === it.id && x.points);
    return s && splitExit(s.content).entry.trim() === splitExit(it.content).entry.trim() ? s.points : '';
  }
  // Exit part: what the anchor says once the performers finish. It lives in the script text under "# Exit".
  const CALL_UPS = ['Performance Introduction', 'Couple Introduction', 'Family Introduction', 'Call on Stage'];
  const EXIT_HEAD = /^[ \t]*#+[ \t]*[^\n]*(?:exit|after|ke baad|के बाद)[^\n]*$/im;
  const EXIT_PLACEHOLDER = 'Exit script, exit shayari, or a question to ask them before they leave the stage…';
  const EXIT_QUESTIONS = [
    'Dance की तैयारी कितने दिन चली?',
    'सबसे ज़्यादा steps कौन भूला?',
    'ये गाना किसने चुना?',
    'Couple के लिए एक लाइन में क्या कहना चाहेंगे?',
    'एक step दोबारा करके दिखाएँगे?'
  ];
  function splitExit(text) {
    const m = text.match(EXIT_HEAD);
    if (!m) return { entry: text, exit: null };
    const exit = text.slice(m.index + m[0].length).trim();
    // Only headings and bare "Name:" lines means nothing has been written yet
    const written = exit.split('\n').some(l => l.trim() && !/^\s*#/.test(l) && !/^[^:：]{1,20}[:：]\s*$/.test(l));
    return { entry: text.slice(0, m.index).trimEnd(), exit: written ? exit : '' };
  }
  const exitState = (it) => {
    if (it.type !== 'script') return null;
    const { exit } = splitExit(it.content);
    return exit ? 'ready' : exit === '' || CALL_UPS.includes(it.category) || (it.custom && !SEGMENTS[it.category]) ? 'empty' : null;
  };
  const withExit = (entry, exit) => !exit ? entry : EXIT_HEAD.test(entry) ? `${entry}\n\n${exit}` : `${entry}\n\n# Exit\n${exit}`;
  const exitNote = (it) => ({
    ready: ` <span class="exit-note">${icon('check')}Exit</span>`,
    empty: ' <span class="exit-note unwritten">Exit not written</span>'
  })[exitState(it)] || '';
  const whoBadge = (ev, id) => {
    const w = whoOf(ev, id);
    return w ? `<span class="who-dot" style="--c:${colorOf(ev, w)}">${esc(w)}</span>` : '';
  };
  const kindOf = (it) => esc(it.category);
  const TYPE = {
    script: { label: 'Script', plural: 'Scripts', cats: [...SCRIPT_CATEGORIES, ...Object.keys(SEGMENTS)], icon: 'script' },
    shayari: { label: 'Shayari', plural: 'Shayari', cats: SHAYARI_CATEGORIES, icon: 'quote' }
  };

  // ---------- Toast + clipboard ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    // An open sheet is in the browser's top layer; re-showing the popover puts the message above it
    if (t.showPopover) { t.classList.remove('show'); if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); void t.offsetWidth; }
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  async function copyText(text) {
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch { /* Try the legacy clipboard fallback below. */ }

    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.className = 'offscreen';
      document.body.appendChild(ta);
      ta.select();
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      ta.remove();
    }

    toast(copied ? 'Copied to clipboard' : 'Could not copy. Please select the text.');
    return copied;
  }

  function copyItem(id) {
    const it = Store.get(id);
    if (!it) return;
    copyText(`${it.title}\n\n${it.content}`);
    Store.touch(id);
  }

  // ---------- Display preferences ----------
  const themeButton = $('#themeToggle');
  const fullscreenButton = $('#fullscreenToggle');
  function applyTheme(theme) {
    const root = document.documentElement;
    root.classList.add('theme-switch');   // every colour changes at once, never half light and half dark
    root.dataset.theme = theme;
    getComputedStyle(document.body).color;
    setTimeout(() => root.classList.remove('theme-switch'), 50);
    if (themeButton) {
      themeButton.innerHTML = `<svg class="icon"><use href="#i-${theme === 'dark' ? 'sun' : 'moon'}"/></svg>`;
      themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      themeButton.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0b141a' : '#f0f2f5';
  }
  applyTheme(Store.pref('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeButton?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    Store.setPref('theme', next);
    applyTheme(next);
  });
  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch { toast('Fullscreen is not available in this browser'); }
  }
  fullscreenButton?.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', () => {
    if (fullscreenButton) {
      const active = Boolean(document.fullscreenElement);
      fullscreenButton.innerHTML = `<svg class="icon"><use href="#i-${active ? 'minimize' : 'expand'}"/></svg>`;
      fullscreenButton.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
      fullscreenButton.title = active ? 'Exit fullscreen' : 'Enter fullscreen';
    }
  });

  // ---------- Motion ----------
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tick = (ms = 5) => navigator.vibrate && navigator.vibrate(ms);   // Android only; iPhones have no web vibration

  // The words you tap travel to where they sit on the next screen
  function morph(from, to, run) {
    if (!from || !document.startViewTransition || calm.matches) { run(); return; }
    from.style.viewTransitionName = 'morph';
    const t = document.startViewTransition(() => {
      from.style.viewTransitionName = '';
      run();
      const el = $(to);
      if (el) el.style.viewTransitionName = 'morph';
    });
    t.ready.catch(() => {});   // skipped, e.g. tapped twice: the screen still changes
    t.finished.catch(() => {}).then(() => { const el = $(to); if (el) el.style.viewTransitionName = ''; });
  }

  // Counts marked data-roll: only the digits that changed roll over
  const rolled = {};
  function rollNumbers(root) {
    $$('[data-roll]', root).forEach(el => {
      const key = el.dataset.roll, now = el.textContent, was = rolled[key];
      rolled[key] = now;
      if (was === undefined || was === now) return;
      const len = Math.max(now.length, was.length), a = now.padStart(len), b = was.padStart(len);
      el.innerHTML = [...a].map((c, i) => c === b[i] || c === ' ' ? c.trim()
        : `<span class="roll${+now < +was ? ' down' : ''}" data-old="${b[i].trim()}">${c}</span>`).join('');
    });
  }

  // One pill that slides between the tabs
  function movePill() {
    const on = $('.nav-link.active'), pill = $('.nav-pill');
    if (!on) return;
    const gap = innerWidth < 1024 ? 6 : 0;   // the bottom bar's tabs touch its edges, the side bar's do not
    pill.style.cssText = `width:${on.offsetWidth - gap * 2}px;height:${on.offsetHeight - gap * 2}px;transform:translate(${on.offsetLeft + gap}px,${on.offsetTop + gap}px)`;
  }
  addEventListener('resize', movePill);
  { const seen = new ResizeObserver(movePill); $$('.nav-link').forEach(link => seen.observe(link)); } // tabs change width when the font arrives

  // Deleting takes a 1-second hold; letting go early cancels it
  const HOLD_MS = 1000;
  let hold = null;
  function endHold() {
    if (!hold) return;
    clearTimeout(hold.timer);
    hold.el.classList.remove('holding');
    hold = null;
  }
  const HOLD_HINT = 'Hold for 1 second to delete';
  function startHold(e) {
    const el = e.target.closest?.('[data-hold]');
    if (!el || hold || (e.type === 'keydown' ? !['Enter', ' '].includes(e.key) : e.button !== 0)) return;
    if (e.type === 'keydown') e.preventDefault();
    el.classList.add('holding');
    hold = { el, timer: setTimeout(() => { endHold(); tick(15); holdActions[el.dataset.hold](el.dataset.id); }, HOLD_MS) };
  }
  document.addEventListener('keyup', () => { if (hold) toast(HOLD_HINT); });
  document.addEventListener('pointerdown', startHold);
  document.addEventListener('keydown', startHold);
  ['pointerup', 'pointercancel', 'keyup', 'blur'].forEach(t => addEventListener(t, endHold));
  document.addEventListener('pointerout', (e) => { if (hold && !hold.el.contains(e.relatedTarget)) endHold(); });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('[data-hold]')) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('[data-hold]');
    if (!el) return;
    if (e.detail) toast(HOLD_HINT);
    // Screen readers press without holding, so they get a question instead
    else if (confirm('Delete this? It cannot be undone.')) holdActions[el.dataset.hold](el.dataset.id);
  });

  // ---------- Rendering blocks ----------
  const queues = {}; // list key -> ordered ids, used to open Live Mode with prev/next

  // Cards: one big "Read live" action, the rest as icons. Shayari show their full lines, quote-style.
  function card(it) {
    const fav = Store.isFav(it.id);
    const favBtn = `<button class="fav-btn${fav ? ' on' : ''}" data-action="fav" data-id="${it.id}" aria-pressed="${fav}" aria-label="Favourite"><span class="heart">${icon('heart')}${icon('heart', 'icon liquid')}</span></button>`;
    const foot = `
      <div class="card-foot">
        <button class="btn btn-gold btn-sm read-btn" data-action="present" data-id="${it.id}">${icon('play')}<span>Read live</span></button>
        <button class="icon-btn" data-action="copy" data-id="${it.id}" aria-label="Copy" title="Copy">${icon('copy')}</button>
        <button class="icon-btn" data-action="add-to-event" data-id="${it.id}" aria-label="Add to event" title="Add to event">${icon('listplus')}</button>
        <button class="icon-btn" data-action="edit" data-id="${it.id}" aria-label="Edit" title="Edit">${icon('edit')}</button>
      </div>`;
    const meta = [it.type === 'script' && it.event !== 'All Events' ? it.event : null, it.language, it.tone]
      .filter(Boolean).map(esc).join(', ');

    if (it.type === 'shayari') return `
      <article class="card shayari-card" data-id="${it.id}">
        <div class="card-top"><span class="card-tag">${esc(it.category)}</span>${it.custom ? '<span class="mine">Mine</span>' : ''}${favBtn}</div>
        <blockquote class="shayari-text" data-action="present" data-id="${it.id}">${esc(it.content)}</blockquote>
        <p class="shayari-sign">${esc(it.title)}</p>
        ${foot}
      </article>`;

    return `
      <article class="card script-card" data-id="${it.id}">
        <div class="card-top"><span class="card-tag">${esc(it.category)}</span>${it.custom ? '<span class="mine">Mine</span>' : ''}${favBtn}</div>
        <h3 class="card-title"><button class="card-link" data-action="present" data-id="${it.id}">${esc(it.title)}</button></h3>
        <p class="card-text">${esc((exitState(it) ? splitExit(it.content).entry : it.content).replace(/\s*\n\s*/g, ' '))}</p>
        ${exitState(it) ? `<button class="card-exit${exitState(it) === 'ready' ? ' ready' : ''}" data-action="edit-exit" data-id="${it.id}">${icon(exitState(it) === 'ready' ? 'mic' : 'plus')}<span><strong>${exitState(it) === 'ready' ? 'Exit' : 'Exit script / Exit shayari'}</strong>${exitState(it) === 'ready' ? `<small>${esc(splitExit(it.content).exit.replace(/\s*\n\s*/g, ' '))}</small>` : ''}</span></button>` : ''}
        <p class="card-meta">${meta}</p>
        ${foot}
      </article>`;
  }

  function row(it) {
    return `
      <div class="row">
        <button class="row-main" data-action="present" data-id="${it.id}">
          <span class="row-icon">${icon(TYPE[it.type].icon)}</span>
          <span class="row-text"><strong>${esc(it.title)}</strong><small>${esc(it.category)}</small></span>
        </button>
        <button class="icon-btn" data-action="copy" data-id="${it.id}" aria-label="Copy ${esc(it.title)}">${icon('copy')}</button>
      </div>`;
  }

  function list(key, items, render = card) {
    queues[key] = items.map(i => i.id);
    return `<div class="${render === card ? 'cards' : 'rows'}" data-list="${key}">${items.map(render).join('')}</div>`;
  }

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
      <input id="${id}" type="search" placeholder="${placeholder}" value="${esc(value)}" autocomplete="off" aria-label="${placeholder}">
    </label>`;

  // ---------- Views ----------
  let homeQuery = '';

  // Nearest upcoming event; without dates, the first one that still has items left
  function nextEvent(events) {
    const n = new Date();
    const today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
    const ready = events.filter(e => e.items.length && (!e.date || e.date >= today));
    const finished = (e) => doneOf(e).size >= e.items.length;
    return ready.filter(e => e.date).sort((a, b) => a.date.localeCompare(b.date)
      || finished(a) - finished(b) || (a.start || '99').localeCompare(b.start || '99'))[0]   // same day: what is still to host, earliest first, no time set last
      || ready.find(e => doneOf(e).size < e.items.length) || ready[0];
  }
  const progressBar = (ev) => `<div class="progress"><span style="width:${ev.items.length ? Math.round(doneOf(ev).size / ev.items.length * 100) : 0}%"></span></div>`;
  function heroEvent(ev) {
    const next = firstPending(ev);
    const done = doneOf(ev).size;
    const it = Store.get(ev.items[next]);
    return `
      <section class="hero-event">
        <a class="hero-link" href="#event/${ev.id}">
          <span class="tag">${esc(ev.type)}</span>
          <h2>${esc(ev.name)}</h2>
          <p>${[fmtDate(ev.date), ev.venue, anchorsOf(ev).join(' & ')].filter(Boolean).map(esc).join(', ')}</p>
          ${progressBar(ev)}
          <p class="hero-next"><span><span data-roll="done-${ev.id}">${done}</span> of ${ev.items.length} done</span>${done < ev.items.length && it ? `<strong>Up now: ${esc(it.title)}</strong>` : ''}</p>
        </a>
        <button class="btn btn-primary btn-lg btn-block" data-action="host-event" data-id="${ev.id}" data-index="${next}">${icon('mic')}<span>${done && done < ev.items.length ? `Continue from #${next + 1}` : 'Start Hosting'}</span></button>
        <button class="link hero-other" data-action="start-hosting">Host something else</button>
      </section>`;
  }

  function viewHome() {
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const scripts = Store.items('script');
    const favs = Store.favs().slice(0, 4);
    const events = Store.events();
    const up = nextEvent(events);
    const name = meOf(up);
    const kinds = EVENT_TYPES.map(e => [e, scripts.filter(s => s.event === e).length]).filter(([, n]) => n);

    view.innerHTML = `
      <header class="home-head">
        <div class="brand"><span class="brand-mark">${icon('mic')}</span><span class="brand-name">MICSTER</span></div>
        <h1 class="display">${greet}${name ? `, ${esc(name)}` : ''}</h1>
      </header>

      ${searchBox('homeSearch', 'Search scripts, shayari, events…', homeQuery)}
      <div id="homeResults"></div>

      <div id="homeBody">
        ${up ? heroEvent(up) : `<button class="btn btn-primary btn-lg btn-block" data-action="start-hosting">${icon('mic')}<span>Start Hosting</span></button>`}

        <section class="section quick-section">
          <div class="cat-grid home-boxes">
            <button class="cat-box" data-action="browse-event" data-value="All"><strong>Scripts</strong><small>${scripts.length}</small></button>
            <a class="cat-box" href="#shayari"><strong>Shayari</strong><small>${Store.items('shayari').length}</small></a>
            <button class="cat-box" data-action="browse-questions"><strong>Questions</strong><small>${scripts.filter(s => s.category === 'Audience Question').length}</small></button>
            <a class="cat-box" href="#events"><strong>My Events</strong><small>${events.length}</small></a>
            <a class="cat-box" href="#favourites"><strong>Favourites</strong><small>${Store.favs().length}</small></a>
          </div>
        </section>

        <section class="section">
          <h2 class="section-title">Browse by event</h2>
          <div class="cat-grid home-boxes">
            ${kinds.map(([e, n]) => `
              <button class="cat-box" data-action="browse-event" data-value="${esc(e)}">
                <strong>${esc(e)}</strong><small>${n}</small>
              </button>`).join('')}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <h2 class="section-title">Favourites</h2>
            ${favs.length ? '<a class="link" href="#favourites">See all</a>' : ''}
          </div>
          ${favs.length ? list('homeFavs', favs, row)
            : `<p class="hint">Tap the heart on any script or shayari to keep it close.</p>`}
        </section>

        <footer class="foot">
          <p>Everything is saved privately on this device.</p>
          <button class="link" data-action="reset-data">Match the latest app version</button>
          ${Store.hasBackup() ? '<button class="link" data-action="undo-reset">Undo: bring my old data back</button>' : ''}
        </footer>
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
    const events = Store.events().filter(e => norm(e.name + ' ' + e.type + ' ' + (e.venue || '')).includes(norm(q)));
    box.innerHTML = `
      <p class="count">${plural(items.length + events.length, 'result')}</p>
      ${events.map(e => `<a class="event-card compact" href="#event/${e.id}"><span class="tag">${esc(e.type)}</span><strong>${esc(e.name)}</strong></a>`).join('')}
      ${items.length || events.length ? list('search', items)
        : emptyState('search', 'No matches', 'Try another word — a name, a mood or an event.')}`;
  }

  const libState = {
    script: { q: '', cat: 'All', event: 'All', lang: 'All' },
    shayari: { q: '', cat: 'All', event: 'All', lang: 'All' }
  };

  function viewLibrary(type) {
    const T = TYPE[type];
    const f = libState[type];
    view.innerHTML = `
      <header class="page-head library-head">
        <h1>${T.plural}</h1>
        <button class="btn btn-primary library-add" data-action="new-item" data-type="${type}">${icon('plus')}<span>Add ${T.label.toLowerCase()}</span></button>
      </header>
      <div class="library-search">${searchBox('libSearch', `Search ${T.plural.toLowerCase()}…`, f.q)}</div>
      <div class="cat-grid" role="group" aria-label="Category">
        ${['All', ...T.cats].map(c => {
          const n = c === 'All' ? Store.items(type).length : Store.items(type).filter(i => i.category === c).length;
          if (!n && SEGMENTS[c]) return '';
          return `<button class="cat-box${c === f.cat ? ' active' : ''}" data-action="filter-cat" data-type="${type}" data-value="${esc(c)}" aria-pressed="${c === f.cat}">
            <strong>${esc(c === 'All' ? `All ${T.plural.toLowerCase()}` : c.replace(/ Shayari$/, ''))}</strong><small>${n}</small></button>`;
        }).join('')}
      </div>
      <div class="filters library-filters">
        ${type === 'script' ? `<label class="filter-field"><span>Event</span><select class="select" data-filter="event" aria-label="Event">${options(['All', ...EVENT_TYPES], f.event).replace('>All<', '>All events<')}</select></label>` : ''}
        <label class="filter-field"><span>Language</span><select class="select" data-filter="lang" aria-label="Language">${options(['All', ...LANGUAGES], f.lang).replace('>All<', '>All languages<')}</select></label>
      </div>
      <div id="libList"></div>`;

    $('#libSearch').addEventListener('input', (e) => { f.q = e.target.value; drawLibrary(type); });
    $$('[data-filter]', view).forEach(s => s.addEventListener('change', () => { f[s.dataset.filter] = s.value; drawLibrary(type); }));
    drawLibrary(type);
  }

  function drawLibrary(type) {
    const f = libState[type];
    const items = Store.items(type).filter(i =>
      (f.cat === 'All' || i.category === f.cat) &&
      (f.event === 'All' || i.event === f.event || i.event === 'All Events') &&
      (f.lang === 'All' || i.language === f.lang) &&
      matches(i, f.q));
    $('#libList').innerHTML = items.length
      ? `<p class="count">${items.length} ${items.length === 1 ? TYPE[type].label.toLowerCase() : TYPE[type].plural.toLowerCase()}</p>${list('lib-' + type, items)}`
      : emptyState(TYPE[type].icon, 'Nothing here yet', 'Clear a filter, or write your own.',
          `<button class="btn btn-ghost" data-action="new-item" data-type="${type}">${icon('plus')}<span>New ${TYPE[type].label.toLowerCase()}</span></button>`);
  }

  let favTab = 'all';
  function viewFavourites() {
    const all = Store.favs();
    const items = favTab === 'all' ? all : all.filter(i => i.type === favTab);
    view.innerHTML = `
      <header class="page-head">
        <h1>Favourites</h1>
        ${items.length ? `<button class="btn btn-ghost" data-action="host-list" data-value="favs">${icon('play')}<span>Read all</span></button>` : ''}
      </header>
      <div class="chips">
        ${[['all', 'All'], ['script', 'Scripts'], ['shayari', 'Shayari']].map(([v, l]) =>
          `<button class="chip${v === favTab ? ' active' : ''}" data-action="fav-tab" data-value="${v}" aria-pressed="${v === favTab}">${l}</button>`).join('')}
      </div>
      ${items.length ? list('favs', items)
        : emptyState('heart', 'No favourites yet', 'Tap the heart on any script or shayari and it will wait for you here.',
            '<a class="btn btn-ghost" href="#scripts">Browse scripts</a>')}`;
  }

  function viewEvents() {
    const events = Store.events();
    view.innerHTML = `
      <header class="page-head">
        <h1>My Events</h1>
        <button class="btn btn-primary" data-action="new-event">${icon('plus')}<span>New event</span></button>
      </header>
      ${events.length ? `<div class="event-list">${events.map(e => `
        <article class="event-card">
          <a class="event-link" href="#event/${e.id}">
            <span class="tag">${esc(e.type)}</span>
            <h3>${esc(e.name)}</h3>
            <p>${[fmtDate(e.date), e.venue, plural(e.items.length, 'item'), anchorsOf(e).join(' & ')].filter(Boolean).map(esc).join(', ')}</p>
            ${e.items.length ? progressBar(e) : ''}
          </a>
          <button class="btn btn-gold" data-action="host-event" data-id="${e.id}" aria-label="Host ${esc(e.name)}">${icon('play')}<span>Host</span></button>
        </article>`).join('')}</div>`
        : emptyState('calendar', 'No events yet', 'Create an event, add your scripts and shayari in order, and host it from start to finish.',
            `<button class="btn btn-primary" data-action="new-event">${icon('plus')}<span>Create your first event</span></button>`)}
      <div class="more-links">
        <button class="link" data-action="paste-event">${icon('listplus')} Add an event from a shared link</button>
        <button class="link" data-action="reset-data">${icon('refresh')} Match the latest app version</button>
        ${Store.hasBackup() ? `<button class="link" data-action="undo-reset">${icon('undo')} Undo: bring my old data back</button>` : ''}
      </div>`;
  }

  // Event progress: items ticked off during the show
  const doneOf = (ev) => new Set((ev.done || []).filter(id => ev.items.includes(id)));
  const firstPending = (ev) => { const d = doneOf(ev); const i = ev.items.findIndex(id => !d.has(id)); return i < 0 ? 0 : i; };

  function viewEvent(id) {
    const ev = Store.getEvent(id);
    if (!ev) {
      view.innerHTML = emptyState('calendar', 'Event not found', 'It may have been deleted.', '<a class="btn btn-ghost" href="#events">Back to My Events</a>');
      return;
    }
    const items = ev.items.map(Store.get).filter(Boolean);
    const done = doneOf(ev);
    const next = firstPending(ev);
    const times = startTimes(ev);
    const pct = items.length ? Math.round(done.size / items.length * 100) : 0;
    queues['event-' + ev.id] = items.map(i => i.id);
    view.innerHTML = `
      <a class="back" href="#events">${icon('left')}<span>My Events</span></a>
      <header class="event-head">
        <span class="tag">${esc(ev.type)}</span>
        <h1>${esc(ev.name)}</h1>
        <p class="muted">${[fmtDate(ev.date), ev.venue].filter(Boolean).map(esc).join(', ') || 'No date set'}</p>
        ${ev.notes ? `<p class="notes">${esc(ev.notes)}</p>` : ''}
        ${anchorsOf(ev).length > 1 ? `
        <div class="anchors">
          <span>I'm reading as</span>
          ${anchorsOf(ev).map(n => `<button class="anchor-chip${n === meOf(ev) ? ' on' : ''}" style="--c:${colorOf(ev, n)}" data-action="set-me" data-id="${ev.id}" data-value="${esc(n)}" aria-pressed="${n === meOf(ev)}">${esc(n)}</button>`).join('')}
        </div>` : ''}
      </header>

      ${items.length ? `
        <div class="progress-card">
          <div class="progress-top"><strong><span data-roll="done-${ev.id}">${done.size}</span> of ${items.length} done</strong><span><span data-roll="left-${ev.id}">${items.length - done.size}</span> left</span></div>
          <div class="progress"><span style="width:${pct}%"></span></div>
          ${done.size < items.length ? `<p class="progress-next">Up now: <strong>${esc(items[next].title)}</strong></p>` : '<p class="progress-next">Everything is done. Great show!</p>'}
        </div>` : ''}

      <button class="btn btn-primary btn-lg btn-block" data-action="host-event" data-id="${ev.id}" data-index="${next}" ${items.length ? '' : 'disabled'}>${icon('mic')}<span>${done.size && done.size < items.length ? `Continue from #${next + 1}` : 'Start Hosting'}</span></button>
      <div class="btn-row">
        <button class="btn btn-ghost" data-action="edit-event" data-id="${ev.id}">${icon('edit')}<span>Edit</span></button>
        <button class="btn btn-ghost" data-action="quick-shayari">${icon('quote')}<span>Shayari</span></button>
        <button class="btn btn-ghost" data-action="share-event" data-id="${ev.id}" ${items.length ? '' : 'disabled'}>${icon('share')}<span>Share</span></button>
        <button class="btn btn-ghost danger" data-hold="delete-event" data-id="${ev.id}" aria-label="Hold to delete event" title="Hold to delete">${icon('trash')}</button>
      </div>
      ${items.length ? `<button class="option music-open" data-action="music" data-id="${ev.id}"><span class="option-icon">${icon('music')}</span><span><strong>Songs and timing</strong><small>${songCount(ev) ? `${plural(songCount(ev), 'song')} added` : 'Add songs, then send the list to the DJ'}</small></span></button>` : ''}

      <section class="section">
        <div class="section-head">
          <h2 class="section-title">Run order</h2>
          <div class="section-actions">
            <button class="link" data-action="add-segment" data-id="${ev.id}">${icon('plus')} Game / Q / Call</button>
            <button class="link" data-action="open-picker" data-id="${ev.id}">${icon('plus')} Script</button>
          </div>
        </div>
        ${items.length ? `
        ${items.length > 1 ? `<p class="hint small">Tap a row to host from there. Drag ${icon('grip')} to reorder.</p>` : ''}
        <ol class="run" id="runList">${items.map((it, i) => {
          const d = done.has(it.id);
          return `
          <li class="run-row${d ? ' done' : ''}${i === next && !d ? ' now' : ''}">
            <span class="drag-handle" aria-hidden="true" title="Drag to reorder">${icon('grip')}</span>
            <button class="check${d ? ' on' : ''}" data-action="toggle-done" data-id="${ev.id}" data-value="${it.id}" aria-pressed="${d}" aria-label="Mark done">${icon('check')}</button>
            <button class="run-main" data-action="host-event" data-id="${ev.id}" data-index="${i}">
              <span class="run-num">${i + 1}</span>
              <strong>${esc(it.title)}</strong>
              <small>${times[i] !== undefined ? `<b class="run-time">${fmtTime(times[i])}</b> ` : ''}${kindOf(it)}${exitNote(it)}</small>
              ${musicOf(ev, it.id).song ? `<small class="run-song">${icon('music')} ${esc(musicOf(ev, it.id).song)}</small>` : ''}
            </button>
            ${anchorsOf(ev).length > 1 ? (() => { const w = whoOf(ev, it.id); return `<button class="who${w ? '' : ' unset'}" style="--c:${colorOf(ev, w)}" data-action="cycle-who" data-id="${ev.id}" data-value="${it.id}" aria-label="Who reads this">${w ? esc(w) : 'Who?'}</button>`; })() : ''}
            ${i === next && !d ? '<span class="now-tag">Now</span>' : ''}
            <button class="icon-btn sm" data-action="row-menu" data-id="${ev.id}" data-index="${i}" aria-label="More options">${icon('more')}</button>
          </li>`;
        }).join('')}</ol>`
          : emptyState('listplus', 'Build your run order', 'Add scripts and shayari in the order you will read them on stage.',
              `<div class="btn-row center">
                 <button class="btn btn-primary" data-action="open-picker" data-id="${ev.id}">${icon('plus')}<span>Add content</span></button>
                 <button class="btn btn-ghost" data-action="suggest-flow" data-id="${ev.id}">Suggest a flow</button>
               </div>`)}
      </section>`;
    const runList = $('#runList');
    if (runList) enableDrag(runList, (from, to) => { moveTo(ev.id, from, to); rerender(); });
  }

  // Songs and timing live on the event, by item id: { song, cue, mins }
  const DJ_CUES = ['After the introduction', 'During the introduction', 'When they are on stage'];
  const musicOf = (ev, id) => (ev && ev.music && ev.music[id]) || {};
  const songCount = (ev) => ev.items.filter(id => musicOf(ev, id).song).length;
  // Expected start of each item, up to the first one whose minutes are not filled in. The last entry is the finish.
  function startTimes(ev) {
    const [h, m] = (ev.start || '').split(':').map(Number);
    if (!ev.start || isNaN(h + m)) return [];
    const out = [h * 60 + m];
    for (const id of ev.items) {
      const mins = Number(musicOf(ev, id).mins);
      if (!mins) break;
      out.push(out[out.length - 1] + mins);
    }
    return out;
  }
  function djText(ev) {
    const times = startTimes(ev);
    const head = [`*${ev.name}*`, 'DJ list', [fmtDate(ev.date), ev.venue].filter(Boolean).join(', ')].filter(Boolean).join('\n');
    const rows = ev.items.map((id, i) => {
      const { song, cue, mins } = musicOf(ev, id);
      return [`*${i + 1}. ${Store.get(id).title}*`,
        [times[i] !== undefined && fmtTime(times[i]), mins && `${mins} min`].filter(Boolean).join(', '),
        song && `Song: ${song}`, song && cue && `Start: ${cue}`].filter(Boolean).join('\n');
    });
    return [head, ...rows].join('\n\n');
  }
  // One sheet for every item. Each change is saved as it is typed, so closing the sheet loses nothing.
  function openMusic(evId) {
    const ev = Store.getEvent(evId);
    if (!ev) return;
    openSheet('Songs and timing', `
      <form id="musicForm" class="form" novalidate>
        <label class="field"><span>Show starts at</span><input type="time" name="start" value="${esc(ev.start || '')}"></label>
        <ol class="music-list">${ev.items.map((id, i) => {
          const m = musicOf(ev, id);
          return `
          <li class="field" data-item="${id}">
            <strong>${i + 1}. ${esc(Store.get(id).title)}</strong>
            <input name="song" maxlength="200" value="${esc(m.song || '')}" placeholder="Song name or link" aria-label="Song">
            <div class="music-row">
              <select class="select" name="cue" aria-label="When the song starts"><option value="">Song starts…</option>${options(DJ_CUES, m.cue)}</select>
              <input name="mins" type="number" inputmode="numeric" min="1" max="600" value="${esc(m.mins || '')}" placeholder="Min" aria-label="Minutes, with your introduction">
            </div>
          </li>`;
        }).join('')}</ol>
        <p class="hint small" id="musicEnd"></p>
        <div class="sheet-foot">
          <button type="button" class="btn btn-ghost" data-action="close-sheet">Done</button>
          <button type="button" class="btn btn-primary grow" data-action="send-dj" data-id="${evId}">${icon('share')}<span>Send to DJ</span></button>
        </div>
      </form>`);
    const form = $('#musicForm');
    const showEnd = () => {
      const now = Store.getEvent(evId), t = startTimes(now), left = now.items.length - (t.length - 1);
      $('#musicEnd').textContent = !t.length ? 'Fill in the start time and minutes to see when each item begins. Count your introduction in the minutes.'
        : left ? `Minutes still missing for ${plural(now.items.filter(id => !musicOf(now, id).mins).length, 'item')}.` : `The show ends around ${fmtTime(t[t.length - 1])}.`;
    };
    form.addEventListener('input', (e) => {
      const now = Store.getEvent(evId), row = e.target.closest('[data-item]');
      if (row) {
        const mins = Math.min(600, Math.max(0, Math.round(Number($('[name="mins"]', row).value)) || 0));
        const entry = { song: $('[name="song"]', row).value.trim(), cue: $('[name="cue"]', row).value, mins };
        Store.saveEvent({ ...now, music: { ...now.music, [row.dataset.item]: entry } });
      } else Store.saveEvent({ ...now, start: e.target.value });
      sheetState.dirty = true;
      showEnd();
    });
    showEnd();
  }

  function moveTo(evId, from, to) {
    eventItems(evId, (items) => { if (to >= 0 && to < items.length) items.splice(to, 0, items.splice(from, 1)[0]); });
  }

  // Drag by the handle — touch, mouse or pen; auto-scrolls near the screen edges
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
      let pointerY = e.clientY, lastY = e.clientY, tilt = 0, to = from, raf = 0;
      row.classList.add('dragging');
      handle.setPointerCapture(e.pointerId);
      const update = () => {
        const dy = pointerY + scrollY - startY;
        // Leans with the finger's speed and settles when it stops
        tilt += (Math.max(-3, Math.min(3, (pointerY - lastY) * .4)) - tilt) * .2;
        lastY = pointerY;
        row.style.transform = `translateY(${dy}px) rotate(${calm.matches ? 0 : tilt.toFixed(2)}deg)`;
        const was = to;
        to = mids.reduce((n, m, i) => n + (i !== from && mids[from] + dy > m ? 1 : 0), 0);
        if (to !== was) tick();
        rows.forEach((r, i) => {
          if (r === row) return;
          const shift = from < to && i > from && i <= to ? -h : from > to && i >= to && i < from ? h : 0;
          r.style.transform = shift ? `translateY(${shift}px)` : '';
        });
      };
      const frame = () => {
        if (pointerY < 80) scrollBy(0, -8); else if (pointerY > innerHeight - 140) scrollBy(0, 8);
        update();
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      const move = (ev) => { pointerY = ev.clientY; };
      const end = () => {
        cancelAnimationFrame(raf);
        update();
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', end);
        handle.removeEventListener('pointercancel', end);
        rows.forEach(r => { r.style.transform = ''; });
        row.classList.remove('dragging');
        if (to !== from) { onDrop(from, to); if (navigator.vibrate) navigator.vibrate(10); }
      };
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', end);
      handle.addEventListener('pointercancel', end);
    });
  }

  function openRowMenu(evId, index) {
    const ev = Store.getEvent(evId);
    const it = ev && Store.get(ev.items[index]);
    if (!it) return;
    const last = ev.items.length - 1;
    const opt = (action, ic, label, value, disabled = false) =>
      `<button class="option" data-action="${action}" data-id="${evId}" data-index="${index}" ${value !== undefined ? `data-value="${value}"` : ''} ${disabled ? 'disabled' : ''}>
        <span class="option-icon">${icon(ic)}</span><span><strong>${label}</strong></span></button>`;
    openSheet(esc(it.title), `
      <div class="options">
        ${opt('move-to', 'up', 'Move to top', 0, index === 0)}
        ${opt('move-to', 'up', 'Move up', index - 1, index === 0)}
        ${opt('move-to', 'down', 'Move down', index + 1, index === last)}
        ${opt('move-to', 'down', 'Move to end', last, index === last)}
        <button class="option" data-action="edit" data-id="${it.id}"><span class="option-icon">${icon('edit')}</span><span><strong>Edit text</strong></span></button>
        ${exitState(it) ? `<button class="option" data-action="edit-exit" data-id="${it.id}"><span class="option-icon">${icon('mic')}</span><span><strong>${exitState(it) === 'ready' ? 'Edit exit' : 'Write exit'}</strong><small>Lines, shayari or questions after the performance</small></span></button>` : ''}
        ${opt('remove-from-event', 'x', 'Remove from event')}
      </div>`);
  }

  // ---------- Router ----------
  const routes = {
    home: viewHome,
    scripts: () => viewLibrary('script'),
    shayari: () => viewLibrary('shayari'),
    favourites: viewFavourites,
    events: viewEvents,
    event: viewEvent
  };

  function route(keepScroll = false) {
    const [name, arg] = (location.hash.slice(1) || 'home').split('/');
    if (name === 'import') { history.replaceState(null, '', '#events'); route(); openImport(arg || ''); return; }
    const render = routes[name] || viewHome;
    const navKey = name === 'event' ? 'events' : (routes[name] ? name : 'home');
    $$('[data-nav]').forEach(a => {
      const on = a.dataset.nav === navKey;
      a.classList.toggle('active', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    document.body.classList.toggle('on-home', render === viewHome);   // theme/fullscreen buttons live on Home
    render(arg && decodeURIComponent(arg));
    movePill();
    rollNumbers(view);
    if (keepScroll !== true) window.scrollTo(0, 0);
  }
  const rerender = () => route(true);

  // ---------- Sheets ----------
  const sheetState = { dirty: false, refresh: null, live: false };

  function openSheet(title, body) {
    sheet.innerHTML = `
      <div class="sheet-inner">
        <div class="sheet-head">
          <h2>${title}</h2>
          <button class="icon-btn" data-action="close-sheet" aria-label="Close">${icon('x')}</button>
        </div>
        ${body}
      </div>`;
    sheetState.refresh = null;
    sheetState.live = false;
    if (!sheet.open) { view.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`; sheet.showModal(); }
  }
  // Phone keyboards cover the page instead of shrinking it: lift the sheet so the field and its Save button stay in view
  const vv = window.visualViewport;
  function fitKeyboard() {
    const kb = vv.scale > 1.01 ? 0 : Math.max(0, innerHeight - vv.height - vv.offsetTop);
    const open = kb > 120;   // smaller changes are the browser's own bars
    document.documentElement.style.setProperty('--kb', open ? `${Math.round(kb)}px` : '0px');
    if (open && sheet.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'nearest' });
  }
  if (vv) ['resize', 'scroll'].forEach(e => vv.addEventListener(e, fitKeyboard));
  const closeSheet = () => sheet.open && sheet.close();

  sheet.addEventListener('close', () => {
    if (sheetState.dirty) { sheetState.dirty = false; rerender(); }
  });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); }); // backdrop tap

  const sectionsBtn = `<button type="button" class="link" data-action="insert-sections">${icon('plus')} Intro / Entry / Exit</button>`;
  // Template for calling someone up: who they are, how they come on, what to say after
  function currentAnchors() {
    const evHash = (location.hash.match(/^#event\/(.+)/) || [])[1];
    return anchorsOf((live.open && live.evId && Store.getEvent(live.evId)) || (evHash && Store.getEvent(decodeURIComponent(evHash)))
      || Store.events().find(e => anchorsOf(e).length > 1));
  }
  function sectionsTemplate(exitToo) {
    const [a = 'Anchor 1', b = a] = currentAnchors();
    return `# Intro\n${a}: \n\n# Entry\n${b}: ${exitToo ? `\n\n# Exit\n${a}: ` : ''}`;
  }

  function openItemEditor(id, type, fromLive = false) {
    const it = id ? Store.get(id) : {
      type, title: '', content: '', category: TYPE[type].cats[0],
      event: type === 'script' ? 'Wedding' : 'All Events', language: 'Hinglish', tone: 'Formal'
    };
    if (!it) return;
    const T = TYPE[it.type];
    const exitBox = it.type === 'script';
    const parts = exitBox ? splitExit(it.content) : { entry: it.content };
    openSheet(`${id ? 'Edit' : 'New'} ${T.label.toLowerCase()}`, `
      <form id="itemForm" class="form" data-id="${id || ''}" data-type="${it.type}" novalidate>
        <label class="field"><span>Title</span>
          <input name="title" required maxlength="120" value="${esc(it.title)}" placeholder="e.g. Grand couple entry"></label>
        <label class="field"><span>${T.label}</span>
          <textarea name="content" required rows="9" placeholder="Write it exactly as you will say it…">${esc(parts.entry)}</textarea>
          <small class="field-hint">Two anchors? Start a line with the name — <b>Shruti:</b> … or <b>Both:</b> … Each anchor's lines get their own colour on stage. A line like <b># Entry</b> becomes a section heading.</small></label>
        ${exitBox ? sectionsBtn.replace(' / Exit', '') : sectionsBtn}
        ${exitBox ? `<label class="field exit-field"><span>Exit, after the performance</span>
          <textarea name="exit" rows="5" placeholder="${EXIT_PLACEHOLDER}">${esc(parts.exit || '')}</textarea></label>
        <label class="field"><span>Stage points</span>
          <textarea name="points" rows="6" placeholder="A few cue words for each paragraph…">${esc(pointsOf(it))}</textarea>
          <small class="field-hint">One point for each paragraph of the script, in the same order, with an empty line between points. Write <b>FULL</b> to see that paragraph word for word. <b>**words**</b> become bold.</small></label>` : ''}
        <div class="field-grid">
          <label class="field"><span>Category</span><select name="category" class="select">${options(T.cats, it.category)}</select></label>
          <label class="field"><span>Event</span><select name="event" class="select">${options(['All Events', ...EVENT_TYPES], it.event)}</select></label>
          <label class="field"><span>Language</span><select name="language" class="select">${options(LANGUAGES, it.language)}</select></label>
          <label class="field"><span>Tone</span><select name="tone" class="select">${options(TONES, it.tone)}</select></label>
        </div>
        <p class="form-error" hidden>Please add a title and the text.</p>
        <div class="sheet-foot">
          ${id && !fromLive ? `<button type="button" class="btn btn-ghost danger" data-hold="delete-item" data-id="${id}">${icon('trash')}<span>Hold to delete</span></button>` : ''}
          <button type="submit" class="btn btn-primary grow">Save</button>
        </div>
      </form>`);
  }

  function openExitEditor(id) {
    const it = Store.get(id);
    if (!it) return;
    const names = currentAnchors();
    const shayari = Store.items('shayari');
    const cats = [...new Set(shayari.map(s => s.category))];
    openSheet('After the performance', `
      <form id="exitForm" class="form" data-id="${it.id}" novalidate>
        <p class="muted sheet-lead">${esc(it.title)}</p>
        <label class="field"><span>Exit script</span>
          <textarea name="exit" rows="8" placeholder="${EXIT_PLACEHOLDER}">${esc(splitExit(it.content).exit || '')}</textarea></label>
        ${names.length > 1 ? `<div class="btn-row">${[...names, 'Both'].map(n => `<button type="button" class="btn btn-ghost btn-sm" data-action="exit-insert" data-value="${esc(n)}: ">${esc(n)}:</button>`).join('')}</div>` : ''}
        <div class="field-grid">
          <label class="field"><span>Add a shayari</span><select class="select" data-exit-add><option value="">Choose…</option>${cats.map(c => `<optgroup label="${esc(c)}">${shayari.filter(s => s.category === c).map(s => `<option value="${esc(s.content)}">${esc(s.title)}</option>`).join('')}</optgroup>`).join('')}</select></label>
          <label class="field"><span>Add a question</span><select class="select" data-exit-add><option value="">Choose…</option>${EXIT_QUESTIONS.map(q => `<option value="सवाल: ${esc(q)}">${esc(q)}</option>`).join('')}</select></label>
        </div>
        <div class="sheet-foot"><button type="submit" class="btn btn-primary grow">Save exit</button></div>
      </form>`);
    $$('[data-exit-add]', sheet).forEach(sel => sel.addEventListener('change', () => { if (sel.value) insertExit(sel.value); sel.value = ''; }));
  }
  // Adds on a new line, unless the last line is a bare "Name: " waiting for its words
  function insertExit(text) {
    const ta = $('#exitForm textarea');
    const v = ta.value;
    const isName = /: $/.test(text);
    ta.value = !v.trim() ? text : /[:：] *$/.test(v) && !isName ? v.trimEnd() + ' ' + text : `${v.trimEnd()}\n\n${text}`;
    ta.scrollTop = ta.scrollHeight;
    if (isName) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
  }

  function openSegmentForm(evId, at) {
    const kinds = Object.keys(SEGMENTS);
    openSheet('Add to run order', `
      <form id="segForm" class="form" data-id="${evId}" data-at="${at ?? ''}" novalidate>
        <div class="chips seg-kinds">${kinds.map((k, i) => `
          <label class="chip"><input type="radio" name="category" value="${esc(k)}" ${i ? '' : 'checked'}><span>${esc(k)}</span></label>`).join('')}</div>
        <label class="field"><span>Title</span>
          <input name="title" required maxlength="120" placeholder="e.g. Musical chairs — couples round"></label>
        <label class="field"><span>Details <small class="muted">(optional)</small></span>
          <textarea name="content" rows="5" placeholder="${esc(SEGMENTS[kinds[0]])}"></textarea></label>
        ${sectionsBtn}
        <p class="form-error" hidden>Give it a title.</p>
        <div class="sheet-foot"><button type="submit" class="btn btn-primary grow">${icon('plus')}<span>${at == null ? 'Add to the end' : 'Add as next'}</span></button></div>
      </form>`);
    $('#segForm').addEventListener('change', (e) => {
      if (e.target.name === 'category') $('#segForm textarea').placeholder = SEGMENTS[e.target.value];
    });
  }

  function openEventForm(id, withItem) {
    const ev = id ? Store.getEvent(id) : { name: '', type: 'Wedding', date: '', venue: '', notes: '' };
    if (!ev) return;
    openSheet(id ? 'Edit event' : 'New event', `
      <form id="eventForm" class="form" data-id="${id || ''}" data-item="${withItem || ''}" novalidate>
        <label class="field"><span>Event name</span>
          <input name="name" required maxlength="80" value="${esc(ev.name)}" placeholder="Somesh &amp; Pooja Wedding"></label>
        <div class="field-grid">
          <label class="field"><span>Type</span><select name="type" class="select">${options(EVENT_TYPES, ev.type)}</select></label>
          <label class="field"><span>Date</span><input name="date" type="date" value="${esc(ev.date)}"></label>
        </div>
        <label class="field"><span>Venue</span><input name="venue" maxlength="80" value="${esc(ev.venue)}" placeholder="Optional"></label>
        <label class="field"><span>Anchors <small class="muted">(if more than one)</small></span><input name="anchors" maxlength="80" value="${esc(ev.anchors || '')}" placeholder="e.g. Pradhuman, Shruti"></label>
        <label class="field"><span>Notes</span><textarea name="notes" rows="3" placeholder="Names to remember, timings, cues…">${esc(ev.notes)}</textarea></label>
        <p class="form-error" hidden>Please give the event a name.</p>
        <div class="sheet-foot"><button type="submit" class="btn btn-primary grow">${id ? 'Save changes' : 'Create event'}</button></div>
      </form>`);
  }

  // The whole run order as plain text, with each anchor's name — for WhatsApp etc.
  function eventText(ev) {
    const duo = anchorsOf(ev).length > 1;
    const head = [`*${ev.name}*`, [fmtDate(ev.date), ev.venue].filter(Boolean).join(' · '),
      duo ? `Anchors: ${anchorsOf(ev).join(', ')}` : ''].filter(Boolean).join('\n');
    const body = ev.items.map(Store.get).filter(Boolean).map((it, i) => {
      const who = whoOf(ev, it.id);
      const text = duo
        ? speakerBlocks(ev, it.content, who).map(b => b.head ? `_${b.head}_` : b.who && b.who !== who ? `${b.who}: ${b.text}` : b.text).join('\n')
        : it.content;
      return `*${i + 1}. ${it.title}*${who ? ` — ${who}` : ''}\n${text}`;
    });
    return [head, ...body].join('\n\n');
  }
  async function send(data, fallback) {
    if (navigator.share) {
      try { await navigator.share(data); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    copyText(fallback);
  }

  // Event link: the whole event travels inside the link (after #, so it never reaches a server)
  const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));
  const EVENT_KEYS = ['id', 'name', 'type', 'date', 'venue', 'notes', 'anchors'];
  const ITEM_KEYS = ['id', 'type', 'title', 'content', 'category', 'event', 'language', 'tone'];
  async function eventLink(ev) {
    const items = ev.items.map(Store.get).filter(Boolean);
    const data = { event: { ...pick(ev, EVENT_KEYS), assign: ev.assign || {}, start: ev.start, music: ev.music, items: items.map(i => i.id) }, items: items.map(i => ({ ...pick(i, ITEM_KEYS), myPoints: i.myPoints })) };
    let bytes = new TextEncoder().encode(JSON.stringify(data)), kind = 'j';
    if (window.CompressionStream) { bytes = await pipe(bytes, new CompressionStream('deflate')); kind = 'z'; }
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return `${location.href.split('#')[0]}#import/${kind}${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  }
  // Links can come from anyone: keep only known fields, as plain text, with safe ids
  async function readEventLink(code) {
    let bytes = Uint8Array.from(atob(code.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    if (code[0] === 'z') bytes = await pipe(bytes, new DecompressionStream('deflate'));
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    const okId = (id) => typeof id === 'string' && /^[\w-]{1,40}$/.test(id);
    const clean = (o, keys) => Object.fromEntries(keys.map(k => [k, String(o[k] ?? '')]));
    const items = raw.items.filter(i => okId(i.id) && TYPE[i.type] && i.title && i.content)
      .map(i => ({ ...clean(i, ITEM_KEYS), myPoints: typeof i.myPoints === 'string' ? i.myPoints : undefined }));
    const ids = new Set(items.map(i => i.id));
    if (!okId(raw.event.id) || !raw.event.name) throw new Error('bad event');
    const event = { ...clean(raw.event, EVENT_KEYS), items: raw.event.items.filter(id => ids.has(id)) };
    event.assign = Object.fromEntries(Object.entries(raw.event.assign || {}).filter(([id, w]) => ids.has(id) && typeof w === 'string'));
    // Links made before songs existed must not wipe the ones on this phone
    if (/^\d\d:\d\d$/.test(raw.event.start)) event.start = raw.event.start;
    if (raw.event.music && typeof raw.event.music === 'object') event.music = Object.fromEntries(Object.entries(raw.event.music)
      .filter(([id, m]) => ids.has(id) && m && typeof m === 'object')
      .map(([id, m]) => [id, { song: String(m.song ?? '').slice(0, 200), cue: DJ_CUES.includes(m.cue) ? m.cue : '', mins: Math.min(600, Math.max(0, Math.round(Number(m.mins)) || 0)) }]));
    return { event, items };
  }

  async function shareEvent(evId) {
    const ev = Store.getEvent(evId);
    if (!ev) return;
    const link = await eventLink(ev);
    openSheet('Share event', `
      <div class="options">
        <button class="option" id="shareLink"><span class="option-icon">${icon('calendar')}</span><span><strong>Send the event</strong><small>Opens in MICSTER on the other phone, with every script</small></span></button>
        <button class="option" id="shareText"><span class="option-icon">${icon('script')}</span><span><strong>Send as text</strong><small>Plain text to read in WhatsApp</small></span></button>
        <button class="option" data-action="send-dj" data-id="${ev.id}"><span class="option-icon">${icon('music')}</span><span><strong>Send to DJ</strong><small>Only the order, songs and times, no scripts</small></span></button>
      </div>
      <p class="hint small">The other phone gets a copy. After you change something, send it again to update theirs.</p>`);
    $('#shareLink').onclick = () => { closeSheet(); send({ title: ev.name, url: link }, link); };
    $('#shareText').onclick = () => { closeSheet(); send({ title: ev.name, text: eventText(ev) }, eventText(ev)); };
  }

  async function openImport(code) {
    let got;
    try { got = await readEventLink(code); }
    catch { toast('This link is incomplete. Ask for it again.'); return; }
    const { event, items } = got;
    const have = Store.getEvent(event.id);
    openSheet(have ? 'Update this event?' : 'Add this event?', `
      <p class="muted sheet-lead"><strong>${esc(event.name)}</strong>, ${plural(event.items.length, 'item')}${event.anchors ? `, ${esc(event.anchors)}` : ''}</p>
      <ol class="import-list">${items.map(i => `<li>${esc(i.title)}</li>`).join('')}</ol>
      ${have ? '<p class="hint small">You already have this event. Its run order and scripts will be replaced with the shared version. Your ticks stay.</p>' : ''}
      <div class="sheet-foot"><button class="btn btn-primary grow" id="importGo">${icon('check')}<span>${have ? 'Update' : 'Add to My Events'}</span></button></div>`);
    $('#importGo').onclick = () => {
      Store.importEvent(event, items);
      closeSheet();
      toast(have ? 'Event updated' : 'Event added');
      if (location.hash === `#event/${event.id}`) rerender(); else location.hash = `#event/${event.id}`;
    };
  }

  function openHostSheet() {
    const events = Store.events();
    const favs = Store.favs();
    openSheet('Start Hosting', `
      <p class="muted sheet-lead">Pick what you'll read on stage. Your screen stays awake.</p>
      <div class="options">
        ${events.map(e => `
          <button class="option" data-action="host-event" data-id="${e.id}">
            <span class="option-icon">${icon('calendar')}</span>
            <span><strong>${esc(e.name)}</strong><small>${[e.type, plural(e.items.length, 'item')].join(', ')}</small></span>
          </button>`).join('')}
        <button class="option" data-action="host-list" data-value="favs">
          <span class="option-icon">${icon('heart')}</span>
          <span><strong>Favourites</strong><small>${plural(favs.length, 'item')}</small></span>
        </button>
        <button class="option" data-action="host-list" data-value="opening">
          <span class="option-icon">${icon('script')}</span>
          <span><strong>Quick start</strong><small>All opening &amp; welcome scripts</small></span>
        </button>
        <button class="option" data-action="new-event">
          <span class="option-icon">${icon('plus')}</span>
          <span><strong>Plan a new event</strong><small>Build a run order first</small></span>
        </button>
      </div>`);
  }

  function openAddToEvent(itemId) {
    const it = Store.get(itemId);
    if (!it) return;
    const draw = () => Store.events().map(e => {
      const on = e.items.includes(itemId);
      return `
        <button class="option${on ? ' on' : ''}" data-action="toggle-in-event" data-id="${e.id}" data-value="${itemId}" aria-pressed="${on}">
          <span class="option-icon">${icon(on ? 'check' : 'calendar')}</span>
          <span><strong>${esc(e.name)}</strong><small>${on ? 'Added' : plural(e.items.length, 'item')}</small></span>
        </button>`;
    }).join('');
    openSheet('Add to event', `
      <p class="muted sheet-lead">“${esc(it.title)}”</p>
      <div class="options" id="eventOptions">${draw()}</div>
      <div class="sheet-foot">
        <button class="btn btn-ghost grow" data-action="new-event" data-value="${itemId}">${icon('plus')}<span>New event with this</span></button>
      </div>`);
    sheetState.refresh = () => { $('#eventOptions').innerHTML = draw(); };
  }

  const picker = { evId: null, q: '', tab: 'all' };
  function openPicker(evId) {
    Object.assign(picker, { evId, q: '', tab: 'all' });
    openSheet('Add to run order', `
      ${searchBox('pickSearch', 'Search your library…')}
      <div class="chips" id="pickTabs"></div>
      <div class="pick-list" id="pickList"></div>
      <div class="sheet-foot"><button class="btn btn-primary grow" data-action="close-sheet">Done</button></div>`);
    sheetState.refresh = () => {
      const ev = Store.getEvent(evId);
      $('#pickTabs').innerHTML = [['all', 'All'], ['script', 'Scripts'], ['shayari', 'Shayari']].map(([v, l]) =>
        `<button class="chip${v === picker.tab ? ' active' : ''}" data-action="pick-tab" data-value="${v}">${l}</button>`).join('');
      const items = Store.items(picker.tab === 'all' ? undefined : picker.tab).filter(i => matches(i, picker.q));
      $('#pickList').innerHTML = items.map(i => {
        const on = ev.items.includes(i.id);
        return `
          <button class="pick${on ? ' on' : ''}" data-action="toggle-in-event" data-id="${evId}" data-value="${i.id}" aria-pressed="${on}">
            <span class="pick-check">${icon('check')}</span>
            <span class="pick-text"><strong>${esc(i.title)}</strong><small>${kindOf(i)}</small></span>
          </button>`;
      }).join('') || '<p class="hint">No matches.</p>';
    };
    $('#pickSearch').addEventListener('input', (e) => { picker.q = e.target.value; sheetState.refresh(); });
    sheetState.refresh();
  }

  function suggestFlow(evId) {
    const ev = Store.getEvent(evId);
    const scripts = Store.items('script');
    const pick = (cat) => scripts.find(s => s.category === cat && s.event === ev.type) || scripts.find(s => s.category === cat);
    const ids = SCRIPT_CATEGORIES.map(pick).filter(Boolean).map(s => s.id);
    const taali = Store.items('shayari').find(s => s.category === 'Taali Shayari');
    if (taali) ids.splice(1, 0, taali.id);
    Store.saveEvent({ ...ev, items: [...new Set([...ev.items, ...ids])] });
    toast('Suggested flow added — reorder as you like');
    rerender();
  }

  // ---------- Forms ----------
  document.addEventListener('submit', (e) => {
    const form = e.target;
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    Object.keys(data).forEach(k => { data[k] = String(data[k]).trim(); });

    const fail = (field, msg) => {
      const err = $('.form-error', form);
      if (msg) err.textContent = msg;
      err.hidden = false;
      form.elements[field].focus();
    };

    if (form.id === 'itemForm') {
      if (!data.title || !data.content) { fail(data.title ? 'content' : 'title', 'Please add a title and the text.'); return; }
      const { exit, points, ...fields } = data;
      const old = form.dataset.id && Store.get(form.dataset.id);
      if (points) {
        const paras = entryParas(anchorEvent(), data.content).filter(b => !b.head).length;
        const n = points.split(/\n\s*\n/).length;
        if (n > paras) { fail('points', `There are ${n} points but only ${paras} paragraphs in the script. Remove the extra points.`); return; }
      }
      // Kept as the anchor's own only once points or words change, so untouched scripts follow the app
      if (points !== undefined && (points || (old && pointsOf(old))) &&
        (!old || points !== pointsOf(old).trim() || data.content !== splitExit(old.content).entry.trim())) fields.myPoints = points;
      Store.saveItem({ ...fields, content: withExit(data.content, exit), id: form.dataset.id || undefined, type: form.dataset.type });
      toast(form.dataset.id ? 'Changes saved' : 'Added to your library');
      if (live.open) renderLive();
    }

    if (form.id === 'exitForm') {
      const it = Store.get(form.dataset.id);
      const { entry } = splitExit(it.content);
      Store.saveItem({ ...it, content: withExit(entry, data.exit).trim() });
      toast('Exit saved');
      if (live.open) { const y = $('#liveStage').scrollTop; renderLive(); $('#liveStage').scrollTop = y; }
    }

    if (form.id === 'pasteForm') {
      const m = data.link.match(/#import\/([\w-]+)/);
      if (!m) { fail('link'); return; }
      openImport(m[1]);
      return;
    }

    if (form.id === 'segForm') {
      if (!data.title) { fail('title'); return; }
      const itemId = Store.saveItem({ ...data, content: data.content || data.title, type: 'script',
        event: 'All Events', language: 'Hinglish', tone: 'Fun' });
      const at = form.dataset.at === '' ? null : Number(form.dataset.at);
      eventItems(form.dataset.id, (items) => items.splice(at == null ? items.length : at, 0, itemId));
      if (live.open && live.evId === form.dataset.id) {
        live.queue.splice(at == null ? live.queue.length : at, 0, itemId);
        toast('Added as next');
        closeSheet(); renderLive(); return;
      }
      toast('Added to run order');
    }

    if (form.id === 'eventForm') {
      if (!data.name) { fail('name'); return; }
      const id = form.dataset.id;
      const payload = { ...data, id: id || undefined };
      if (!id && form.dataset.item) payload.items = [form.dataset.item];
      const newId = Store.saveEvent(payload);
      toast(id ? 'Event updated' : 'Event created');
      if (!id) { sheetState.dirty = false; closeSheet(); location.hash = `#event/${newId}`; return; }
    }

    sheetState.dirty = true;
    const btn = $('button[type="submit"]', form);
    if (calm.matches || !btn) { closeSheet(); return; }
    btn.disabled = true;   // also stops a second Enter from saving twice
    btn.classList.add('saved');
    btn.setAttribute('aria-label', 'Saved');
    btn.innerHTML = icon('check');
    setTimeout(() => { if (sheet.contains(form)) closeSheet(); }, 500);
  });

  // ---------- Live Hosting Mode ----------
  const liveEl = $('#live');
  const live = { queue: [], index: 0, open: false, evId: null, interlude: null };
  let wakeLock = null;

  async function keepAwake() {
    if (!('wakeLock' in navigator)) return;
    if (wakeLock && !wakeLock.released) return;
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

  function applyFont() {
    liveEl.style.setProperty('--live-size', Store.pref('fontSize') + 'px');
  }

  function openLive(ids, index = 0, evId = null) {
    ids = ids.filter(id => Store.get(id));
    if (!ids.length) { toast('Nothing to read yet'); return; }
    live.queue = ids;
    live.evId = evId;
    live.interlude = null;
    live.index = Math.min(Math.max(0, index), ids.length - 1);
    closeSheet();
    liveEl.hidden = false;
    document.body.classList.add('live-on');
    if (!live.open) history.pushState({ live: true }, ''); // Back button exits Live Mode
    live.open = true;
    applyFont();
    renderLive();
    keepAwake();
    $('[data-action="live-next"]', liveEl).focus({ preventScroll: true });
  }

  function closeLive(fromHistory = false) {
    if (!live.open) return;
    live.open = false;
    liveEl.hidden = true;
    document.body.classList.remove('live-on');
    releaseAwake();
    if (!fromHistory && history.state && history.state.live) history.back();
    rerender();
  }
  window.addEventListener('popstate', () => closeLive(true));

  const shownId = () => live.interlude || live.queue[live.index];
  function renderLive() {
    const it = Store.get(shownId());
    const main = Store.get(live.queue[live.index]);
    const n = live.queue.length;
    const inter = !!live.interlude;
    $('#liveCounter').innerHTML = `${inter ? (it.type === 'script' ? esc(it.category) : 'Shayari') : `<span data-roll="live">${live.index + 1}</span> / ${n}`} ${icon('down')}`;
    rollNumbers($('#liveCounter'));
    $('#liveResume').hidden = !inter;
    const ev = live.evId && Store.getEvent(live.evId);
    const duo = anchorsOf(ev).length > 1;
    const who = inter ? null : whoOf(ev, it.id);
    $('#liveCategory').innerHTML = (who ? `<span class="who-dot" style="--c:${colorOf(ev, who)}">${esc(who)}</span>` : '') +
      esc(it.category);
    $('#liveTitle').textContent = it.title;
    const { song, cue } = inter ? {} : musicOf(ev, it.id);
    $('#liveSong').hidden = !song;
    $('#liveSong').innerHTML = song ? `${icon('music')} ${esc(song)}${cue ? `, starts ${esc(cue[0].toLowerCase() + cue.slice(1))}` : ''}` : '';
    const solo = duo && Store.pref('solo');
    const me = meOf(ev);
    $('#liveSolo').hidden = !duo;
    $('#liveSolo').textContent = solo ? `Only ${me}` : 'All anchors';
    $('#liveSolo').classList.toggle('on', !!solo);
    const hasExit = !!exitState(it);
    const parts = hasExit ? splitExit(it.content) : { entry: it.content };
    const say = (text) => duo || /^\s*#/m.test(text)
      ? speakerBlocks(ev, text, who).map(b => {
          if (b.head) return `<h3 class="say-head">${esc(b.head)}</h3>`;
          if (!duo) return `<p class="say plain">${esc(b.text)}</p>`;
          const mine = !b.who || b.who === 'Both' || b.who === me;
          return `<p class="say${solo && !mine ? ' other' : ''}" style="--c:${colorOf(ev, b.who)}">${b.who ? `<span class="say-who">${esc(b.who)}</span>` : ''}${esc(b.text)}</p>`;
        }).join('')
      : `<p class="say plain">${esc(text)}</p>`;
    // Points: a few cue words per paragraph, tap one for the full words
    const points = pointsOf(it).split(/\n\s*\n/).filter(p => p.trim());
    const hasPoints = points.length > 0;
    const pointsOn = hasPoints && Store.pref('points') !== false;
    const cueEv = duo ? ev : anchorEvent();
    const cues = () => {
      let i = 0, last = null;
      return entryParas(cueEv, parts.entry, who).map(b => {
        if (b.head) { last = null; return `<h3 class="say-head">${esc(b.head)}</h3>`; }
        const cue = points[i++];
        const dim = solo && b.who && b.who !== 'Both' && b.who !== me ? ' other' : '';
        const attrs = `class="say point${dim}" style="--c:${colorOf(cueEv, b.who)}"`;
        const name = b.who && b.who !== last ? `<span class="say-who">${esc(b.who)}</span>` : '';
        last = b.who;
        return cue && !/^\s*full\s*$/i.test(cue)
          ? `<details ${attrs}><summary>${name}${esc(cue.trim()).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</summary><p>${esc(b.text)}</p></details>`
          : `<p ${attrs}>${name}${esc(b.text)}</p>`;
      }).join('');
    };
    $('#livePoints').hidden = !hasPoints;
    $$('#livePoints button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.value === 'points') === pointsOn));
    $('#liveExitJump').hidden = !hasExit;
    $('#liveText').innerHTML = (pointsOn ? cues() : say(parts.entry)) + (hasExit ? `
      <section class="exit-block" id="liveExit">
        <header><h3>${icon('mic')} After the performance</h3>${parts.exit ? `<button data-action="edit-exit" data-id="${it.id}">${icon('edit')} Edit</button>` : ''}</header>
        ${parts.exit ? say(parts.exit) : `<button class="exit-empty" data-action="edit-exit" data-id="${it.id}"><strong>${icon('plus')} Exit script / Exit shayari</strong><small>${EXIT_PLACEHOLDER}</small></button>`}
      </section>` : '');
    const next = Store.get(live.queue[live.index + 1]);
    $('#liveNext').textContent = inter ? `Back to: ${main.title}` : next ? `Up next: ${next.title}` : 'End of list';
    $('[data-action="live-prev"]', liveEl).disabled = !inter && live.index === 0;
    $('[data-action="live-next"]', liveEl).disabled = !inter && live.index === n - 1;
    const fav = Store.isFav(it.id);
    $('#liveFav').classList.toggle('on', fav);
    $('#liveFav').setAttribute('aria-pressed', fav);
    $('#liveStage').scrollTop = 0;
    Store.touch(it.id);
    if (sheet.open && sheetState.live) sheetState.refresh();
  }

  // Moving forward in an event ticks the item off
  function markDone(evId, id) {
    const ev = Store.getEvent(evId);
    if (ev && !(ev.done || []).includes(id)) Store.saveEvent({ ...ev, done: [...(ev.done || []), id] });
  }

  function step(dir) {
    if (live.interlude) { live.interlude = null; renderLive(); return; }
    const i = live.index + dir;
    if (i < 0 || i >= live.queue.length) return;
    if (dir > 0 && live.evId) markDone(live.evId, live.queue[live.index]);
    live.index = i;
    renderLive();
  }

  // Programme sheet in Live Mode: see everything, jump anywhere, bring an item up next
  function openProgramme() {
    const ev = live.evId && Store.getEvent(live.evId);
    openSheet(ev ? esc(ev.name) : 'Programme', `<ol class="run prog-sheet" id="progSheet"></ol>
      ${ev ? `<button class="btn btn-ghost btn-block" data-action="add-segment" data-id="${ev.id}" data-index="${live.index + 1}">${icon('plus')}<span>Add game / question / call-up next</span></button>` : ''}`);
    sheetState.live = true;
    sheetState.refresh = () => {
      const evNow = live.evId && Store.getEvent(live.evId);
      const done = new Set(evNow ? evNow.done || [] : []);
      $('#progSheet').innerHTML = live.queue.map((id, i) => {
        const it = Store.get(id);
        if (!it) return '';
        const now = i === live.index;
        const d = evNow ? done.has(id) && !now : i < live.index;
        return `
          <li class="run-row${d ? ' done' : ''}${now ? ' now' : ''}">
            <button class="run-main" data-action="live-jump" data-index="${i}">
              <strong>${d ? icon('check') + ' ' : ''}${i + 1}. ${esc(it.title)}</strong>
              <small>${whoBadge(evNow, id)}${kindOf(it)}</small>
            </button>
            ${now ? '<span class="now-tag">Now</span>' : i > live.index + 1 ? `<button class="btn btn-ghost btn-sm" data-action="live-up-next" data-index="${i}">Next</button>` : ''}
          </li>`;
      }).join('');
    };
    sheetState.refresh();
  }

  // Quick shayari: pick by category, read it on stage, then go back to the script
  const quick = { cat: 'All' };
  function openQuickShayari() {
    openSheet('Shayari & questions', `<div class="chips" id="qsTabs"></div><div id="qsList" class="qs-list"></div>`);
    sheetState.refresh = () => {
      const extra = ['Game', 'Audience Question'];
      const all = [...Store.items('script').filter(i => extra.includes(i.category)), ...Store.items('shayari')];
      const cats = ['All', ...[...extra, ...SHAYARI_CATEGORIES].filter(c => all.some(i => i.category === c))];
      $('#qsTabs').innerHTML = cats.map(c => `<button class="chip${c === quick.cat ? ' active' : ''}" data-action="qs-tab" data-value="${esc(c)}">${esc(c.replace(/ Shayari$/, ''))}</button>`).join('');
      const list = all.filter(i => quick.cat === 'All' || i.category === quick.cat);
      $('#qsList').innerHTML = list.map(i => `
        <div class="qs">
          <p class="card-tag">${esc(i.category)}</p>
          <p class="qs-text">${i.type === 'script' ? `<strong>${esc(i.title)}</strong>` : esc(i.content)}</p>
          <div class="qs-actions">
            <button class="btn btn-gold btn-sm" data-action="qs-read" data-id="${i.id}">${icon('play')}<span>Read</span></button>
            <button class="icon-btn" data-action="copy" data-id="${i.id}" aria-label="Copy">${icon('copy')}</button>
          </div>
        </div>`).join('') || emptyState('quote', 'No shayari yet', 'Add your own from the Shayari tab.');
    };
    sheetState.refresh();
  }

  function fontBy(delta) {
    const size = Math.min(64, Math.max(18, Store.pref('fontSize') + delta));
    Store.setPref('fontSize', size);
    applyFont();
  }

  // Pinch gestures adjust reading font size without browser page zoom.
  let pinchStartDistance = null;
  let pinchLastStep = 0;
  const touchDistance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  $('#liveStage').addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      pinchStartDistance = touchDistance(e.touches[0], e.touches[1]);
      pinchLastStep = 0;
    }
  }, { passive: true });
  $('#liveStage').addEventListener('touchmove', (e) => {
    if (e.touches.length !== 2 || pinchStartDistance == null) return;
    e.preventDefault();
    const delta = touchDistance(e.touches[0], e.touches[1]) - pinchStartDistance;
    const step = Math.trunc(delta / 18);
    if (step !== pinchLastStep) {
      fontBy(Math.max(-6, Math.min(6, step - pinchLastStep)) * 2);
      pinchLastStep = step;
    }
  }, { passive: false });
  $('#liveStage').addEventListener('touchend', (e) => {
    if (e.touches.length < 2) { pinchStartDistance = null; pinchLastStep = 0; }
  }, { passive: true });

  // Swipe left/right to move between items
  let touchStart = null;
  $('#liveStage').addEventListener('touchstart', (e) => {
    const t = e.changedTouches[0];
    touchStart = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;   // two fingers = pinch, not a swipe
  }, { passive: true });
  $('#liveStage').addEventListener('touchend', (e) => {
    if (!touchStart || pinchStartDistance != null) { touchStart = null; return; }
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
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

  const holdActions = {
    'delete-item'(id) {
      Store.deleteItem(id);
      sheetState.dirty = true;
      closeSheet();
      toast('Deleted, also from your events');
    },
    'delete-event'(id) {
      Store.deleteEvent(id);
      toast('Event deleted. Your scripts are still in the library.');
      location.hash = '#events';
    }
  };

  const actions = {
    present(el, id) {
      const key = el.closest('[data-list]')?.dataset.list;
      const ids = (key && queues[key]) || [id];
      const box = el.closest('.card, .row');
      const verse = box && $('.shayari-text', box);
      morph(verse || (box && $('.card-title, .row-text strong', box)), verse ? '#liveText' : '#liveTitle', () => openLive(ids, ids.indexOf(id)));
    },
    copy: (el, id) => copyItem(id),
    fav(el, id) {
      const on = Store.toggleFav(id);
      $$(`[data-action="fav"][data-id="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.classList.toggle('pop', on); b.setAttribute('aria-pressed', on); });
      toast(on ? 'Added to favourites' : 'Removed from favourites');
      if (location.hash === '#favourites') rerender();
    },
    edit: (el, id) => openItemEditor(id),
    'new-item': (el) => openItemEditor(null, el.dataset.type),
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
      sheetState.refresh && sheetState.refresh();
      toast(added ? 'Added to event' : 'Removed from event');
    },
    'filter-cat'(el, id, value) {
      libState[el.dataset.type].cat = value;
      $$('.cat-box', el.parentElement).forEach(c => {
        c.classList.toggle('active', c === el);
        c.setAttribute('aria-pressed', c === el);
      });
      drawLibrary(el.dataset.type);
      $('#libList').scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'browse-event'(el, id, value) {
      Object.assign(libState.script, { event: value, lang: 'All', cat: 'All', q: '' });
      location.hash = '#scripts';
    },
    'browse-questions'() {
      Object.assign(libState.script, { event: 'All', lang: 'All', cat: 'Audience Question', q: '' });
      location.hash = '#scripts';
    },
    'fav-tab'(el, id, value) { favTab = value; rerender(); },
    'start-hosting': () => openHostSheet(),
    'host-event'(el, id) {
      const ev = Store.getEvent(id);
      if (!ev) return;
      if (!ev.items.length) { closeSheet(); toast('Add content to this event first'); location.hash = `#event/${id}`; return; }
      const from = el.closest('.run-row') ? $('strong', el) : el.closest('.hero-event') ? $('.hero-next strong') : $('.progress-next strong');
      morph(sheet.open ? null : from, '#liveTitle', () => openLive(ev.items, Number(el.dataset.index) || 0, ev.id));
    },
    'host-list'(el, id, value) {
      const items = value === 'favs' ? Store.favs()
        : Store.items('script').filter(s => s.category === 'Opening & Welcome');
      openLive(items.map(i => i.id));
    },
    'new-event': (el, id, value) => openEventForm(null, value),
    'edit-event': (el, id) => openEventForm(id),
    'row-menu': (el, id) => openRowMenu(id, Number(el.dataset.index)),
    'move-to'(el, id, value) { moveTo(id, Number(el.dataset.index), Number(value)); closeSheet(); rerender(); },
    'remove-from-event'(el, id) {
      eventItems(id, (items) => items.splice(Number(el.dataset.index), 1));
      closeSheet();
      rerender();
    },
    'set-me'(el, evId, name) {
      const ev = Store.getEvent(evId);
      if (ev) { Store.saveEvent({ ...ev, me: name }); rerender(); }
    },
    'cycle-who'(el, evId, itemId) {
      const ev = Store.getEvent(evId);
      if (!ev) return;
      const order = [null, ...anchorsOf(ev), 'Both'];
      const nextWho = order[(order.indexOf(whoOf(ev, itemId)) + 1) % order.length];
      const assign = { ...(ev.assign || {}) };
      if (nextWho) assign[itemId] = nextWho; else delete assign[itemId];
      Store.saveEvent({ ...ev, assign });
      rerender();
    },
    'live-points'(el, id, value) { Store.setPref('points', value === 'points'); renderLive(); },
    'live-solo'() { Store.setPref('solo', !Store.pref('solo')); renderLive(); },
    'share-event'(el, evId) { shareEvent(evId); },
    music: (el, evId) => openMusic(evId),
    'send-dj'(el, evId) { const text = djText(Store.getEvent(evId)); closeSheet(); send({ text }, text); },
    'paste-event'() {
      openSheet('Add a shared event', `
        <form id="pasteForm" class="form" novalidate>
          <label class="field"><span>Paste the link you received</span><textarea name="link" rows="4" placeholder="https://…#import/…"></textarea></label>
          <p class="form-error" hidden>This is not a MICSTER event link.</p>
          <div class="sheet-foot"><button type="submit" class="btn btn-primary grow">Open event</button></div>
        </form>`);
    },
    'toggle-done'(el, evId, itemId) {
      const ev = Store.getEvent(evId);
      if (!ev) return;
      const d = ev.done || [];
      Store.saveEvent({ ...ev, done: d.includes(itemId) ? d.filter(x => x !== itemId) : [...d, itemId] });
      if (navigator.vibrate) navigator.vibrate(8);
      rerender();
    },
    'open-picker': (el, id) => openPicker(id),
    'pick-tab'(el, id, value) { picker.tab = value; sheetState.refresh(); },
    'suggest-flow': (el, id) => suggestFlow(id),
    'close-sheet': () => closeSheet(),
    'reset-data'() {
      const own = [...Store.events().filter(e => !EVENT_DATA.some(b => b.id === e.id)).map(e => `Event: ${e.name}`),
        ...Store.items().filter(i => i.custom).map(i => i.title)];
      openSheet('Match the latest version?', `
        <p class="muted sheet-lead">This phone will show exactly the events, scripts and shayari that come with the app, the same as any other phone that does this.</p>
        ${own.length ? `<p class="hint small">These are your own and will be put away. To keep an event, Share it first:</p>
        <ol class="import-list">${own.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` : ''}
        <p class="hint small">Your edits, favourites and ticks are put away too. You can undo this from My Events.</p>
        <div class="sheet-foot"><button class="btn btn-primary grow" id="resetGo">${icon('check')}<span>Match latest version</span></button></div>`);
      $('#resetGo').onclick = () => {
        try { Store.reset(!own.length); } catch { closeSheet(); toast('Could not save a copy of your data, so nothing was changed.'); }
      };
    },
    'undo-reset'() {
      if (confirm('Bring back your old data? Anything added since then will be removed.')) Store.undoReset();
    },

    // Live Mode controls
    'live-close': () => closeLive(),
    'live-prev': () => step(-1),
    'live-next': () => step(1),
    'live-copy': () => copyItem(shownId()),
    'edit-exit': (el, id) => openExitEditor(id),
    'exit-insert': (el, id, value) => insertExit(value),
    'exit-jump': () => $('#liveExit').scrollIntoView({ behavior: 'smooth', block: 'start' }),
    'live-edit': () => openItemEditor(shownId(), null, true),
    'insert-sections'(el) {
      const ta = $('textarea', el.closest('form'));
      const t = sectionsTemplate(!$('[name="exit"]', el.form || el.closest('form')));
      ta.value = ta.value.trim() ? `${ta.value.trimEnd()}\n\n${t}` : t;
      ta.focus();
    },
    'live-fav'() {
      const on = Store.toggleFav(shownId());
      renderLive();
      $('#liveFav').classList.toggle('pop', on);
      toast(on ? 'Added to favourites' : 'Removed from favourites');
    },
    'live-programme': () => openProgramme(),
    'live-jump'(el) { live.index = Number(el.dataset.index); live.interlude = null; closeSheet(); renderLive(); },
    'live-up-next'(el) {
      const [id] = live.queue.splice(Number(el.dataset.index), 1);
      live.queue.splice(live.index + 1, 0, id);
      const ev = live.evId && Store.getEvent(live.evId);
      if (ev && ev.items.length === live.queue.length) Store.saveEvent({ ...ev, items: live.queue.slice() });
      toast('Moved to next');
      renderLive();
    },
    'live-resume': () => { live.interlude = null; renderLive(); },
    'quick-shayari': () => openQuickShayari(),
    'add-segment'(el, id) { openSegmentForm(id, el.dataset.index); },
    'qs-tab'(el, id, value) { quick.cat = value; sheetState.refresh(); },
    'qs-read'(el, id) {
      if (live.open) { live.interlude = id; closeSheet(); renderLive(); }
      else openLive([id]);
    },
    'font-up': () => fontBy(3),
    'font-down': () => fontBy(-3)
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const fn = actions[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    fn(el, el.dataset.id, el.dataset.value);
  });

  // ---------- Boot ----------
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
    let stale = false;
    const hadVersion = !!navigator.serviceWorker.controller;
    const refreshIfIdle = () => { if (stale && !live.open && !sheet.open) location.reload(); };
    navigator.serviceWorker.addEventListener('controllerchange', () => { stale = hadVersion; refreshIfIdle(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      refreshIfIdle();
      navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
    });
  }
  let tapped = null;   // event name just tapped: it becomes the next page's heading
  document.addEventListener('click', (e) => { const a = e.target.closest('.event-link, .hero-link'); tapped = a && $('h2, h3', a); });
  window.addEventListener('hashchange', () => { morph(tapped && tapped.isConnected ? tapped : null, '.event-head h1', () => route()); tapped = null; });
  route();
})();
