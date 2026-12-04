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
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  const TYPE = {
    script: { label: 'Script', plural: 'Scripts', cats: SCRIPT_CATEGORIES, icon: 'script' },
    shayari: { label: 'Shayari', plural: 'Shayari', cats: SHAYARI_CATEGORIES, icon: 'quote' }
  };

  // ---------- Toast + clipboard ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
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
    document.documentElement.dataset.theme = theme;
    if (themeButton) {
      themeButton.innerHTML = `<svg class="icon"><use href="#i-${theme === 'dark' ? 'sun' : 'moon'}"/></svg>`;
      themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      themeButton.title = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    }
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#11151c' : '#f5f7fb';
  }
  applyTheme(Store.pref('theme') || 'light');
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

  // ---------- Rendering blocks ----------
  const queues = {}; // list key -> ordered ids, used to open Live Mode with prev/next

  function card(it) {
    const fav = Store.isFav(it.id);
    const meta = [it.type === 'script' ? it.event : null, it.language, it.tone].filter(Boolean);
    return `
      <article class="card" data-id="${it.id}">
        <p class="card-tag">${esc(it.category)}${it.custom ? '<span class="mine">Mine</span>' : ''}</p>
        <h3 class="card-title"><button class="card-link" data-action="present" data-id="${it.id}">${esc(it.title)}</button></h3>
        <p class="card-text">${esc(it.content.replace(/\s*\n\s*/g, ' '))}</p>
        <p class="card-meta">${meta.map(esc).join(' · ')}</p>
        <div class="card-actions">
          <button class="act" data-action="present" data-id="${it.id}">${icon('play')}<span>Read</span></button>
          <button class="act" data-action="copy" data-id="${it.id}">${icon('copy')}<span>Copy</span></button>
          <button class="act${fav ? ' on' : ''}" data-action="fav" data-id="${it.id}" aria-pressed="${fav}">${icon('heart')}<span>Fav</span></button>
          <button class="act" data-action="add-to-event" data-id="${it.id}">${icon('listplus')}<span>Event</span></button>
          <button class="act" data-action="edit" data-id="${it.id}">${icon('edit')}<span>Edit</span></button>
        </div>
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

  function viewHome() {
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const scripts = Store.items('script');
    const recent = Store.recent().slice(0, 4);
    const favs = Store.favs().slice(0, 4);
    const events = Store.events();

    view.innerHTML = `
      <header class="home-head">
        <div class="brand"><span class="brand-mark">${icon('mic')}</span><span class="brand-name">MICSTER</span></div>
        <p class="eyebrow">${greet}, host</p>
        <h1 class="display">Your Stage.<br>Your Words.<br><em>Your Moment.</em></h1>
      </header>

      ${searchBox('homeSearch', 'Search scripts, shayari, events…', homeQuery)}
      <div id="homeResults"></div>

      <div id="homeBody">
        <button class="btn btn-primary btn-lg btn-block" data-action="start-hosting">${icon('mic')}<span>Start Hosting</span></button>

        <section class="section">
          <div class="quick-grid">
            <a class="quick" href="#scripts">${icon('script')}<strong>Scripts</strong><span>${scripts.length} ready</span></a>
            <a class="quick" href="#shayari">${icon('quote')}<strong>Shayari</strong><span>${Store.items('shayari').length} ready</span></a>
            <a class="quick" href="#events">${icon('calendar')}<strong>My Events</strong><span>${plural(events.length, 'event')}</span></a>
            <a class="quick" href="#favourites">${icon('heart')}<strong>Favourites</strong><span>${Store.favs().length} saved</span></a>
          </div>
        </section>

        <section class="section">
          <h2 class="section-title">Browse by event</h2>
          <div class="event-grid">
            ${EVENT_TYPES.map(e => `
              <button class="event-tile" data-action="browse-event" data-value="${esc(e)}">
                <span>${esc(e)}</span><small>${plural(scripts.filter(s => s.event === e).length, 'script')}</small>
              </button>`).join('')}
          </div>
        </section>

        <section class="section">
          <h2 class="section-title">Recently used</h2>
          ${recent.length ? list('recent', recent, row)
            : `<p class="hint">Scripts you read or copy will show up here.</p>`}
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
          <button class="link" data-action="reset-data">Reset library</button>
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
        <div><p class="eyebrow">YOUR LIBRARY</p><h1>${T.plural}</h1><p class="library-subtitle">${type === 'script' ? 'Find the right words for every moment on stage.' : 'Your saved lines, ready when the moment needs them.'}</p></div>
        <button class="btn btn-primary library-add" data-action="new-item" data-type="${type}">${icon('plus')}<span>Add ${T.label}</span></button>
      </header>
      <div class="library-search">${searchBox('libSearch', `Search ${T.plural.toLowerCase()}…`, f.q)}</div>
      <div class="library-filter-label">BROWSE BY CATEGORY</div>
      <div class="chips library-chips" role="group" aria-label="Category">
        ${['All', ...T.cats].map(c => `<button class="chip${c === f.cat ? ' active' : ''}" data-action="filter-cat" data-type="${type}" data-value="${esc(c)}" aria-pressed="${c === f.cat}">${esc(c)}</button>`).join('')}
      </div>
      <div class="filters library-filters">
        ${type === 'script' ? `<label class="filter-field"><span>EVENT</span><select class="select" data-filter="event" aria-label="Event">${options(['All', ...EVENT_TYPES], f.event).replace('>All<', '>All events<')}</select></label>` : ''}
        <label class="filter-field"><span>LANGUAGE</span><select class="select" data-filter="lang" aria-label="Language">${options(['All', ...LANGUAGES], f.lang).replace('>All<', '>All languages<')}</select></label>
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
        <div><p class="eyebrow">Collection</p><h1>Favourites</h1></div>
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
        <div><p class="eyebrow">Planner</p><h1>My Events</h1></div>
        <button class="btn btn-ghost" data-action="new-event">${icon('plus')}<span>New</span></button>
      </header>
      ${events.length ? `<div class="event-list">${events.map(e => `
        <article class="event-card">
          <a class="event-link" href="#event/${e.id}">
            <span class="tag">${esc(e.type)}</span>
            <h3>${esc(e.name)}</h3>
            <p>${[fmtDate(e.date), e.venue, plural(e.items.length, 'item')].filter(Boolean).map(esc).join(' · ')}</p>
          </a>
          <button class="btn btn-gold" data-action="host-event" data-id="${e.id}" aria-label="Host ${esc(e.name)}">${icon('play')}<span>Host</span></button>
        </article>`).join('')}</div>`
        : emptyState('calendar', 'No events yet', 'Create an event, add your scripts and shayari in order, and host it from start to finish.',
            `<button class="btn btn-primary" data-action="new-event">${icon('plus')}<span>Create your first event</span></button>`)}`;
  }

  function viewEvent(id) {
    const ev = Store.getEvent(id);
    if (!ev) {
      view.innerHTML = emptyState('calendar', 'Event not found', 'It may have been deleted.', '<a class="btn btn-ghost" href="#events">Back to My Events</a>');
      return;
    }
    const items = ev.items.map(Store.get).filter(Boolean);
    queues['event-' + ev.id] = items.map(i => i.id);
    view.innerHTML = `
      <a class="back" href="#events">${icon('left')}<span>My Events</span></a>
      <header class="event-head">
        <span class="tag">${esc(ev.type)}</span>
        <h1>${esc(ev.name)}</h1>
        <p class="muted">${[fmtDate(ev.date), ev.venue].filter(Boolean).map(esc).join(' · ') || 'No date set'}</p>
        ${ev.notes ? `<p class="notes">${esc(ev.notes)}</p>` : ''}
      </header>

      <button class="btn btn-primary btn-lg btn-block" data-action="host-event" data-id="${ev.id}" ${items.length ? '' : 'disabled'}>${icon('mic')}<span>Start Hosting</span></button>
      <div class="btn-row">
        <button class="btn btn-ghost" data-action="edit-event" data-id="${ev.id}">${icon('edit')}<span>Edit</span></button>
        <button class="btn btn-ghost danger" data-action="delete-event" data-id="${ev.id}">${icon('trash')}<span>Delete</span></button>
      </div>

      <section class="section">
        <div class="section-head">
          <h2 class="section-title">Run order <span class="muted">· ${items.length}</span></h2>
          <button class="link" data-action="open-picker" data-id="${ev.id}">${icon('plus')} Add</button>
        </div>
        ${items.length ? `<ol class="run">${items.map((it, i) => `
          <li class="run-row">
            <span class="run-num">${i + 1}</span>
            <button class="run-main" data-action="host-event" data-id="${ev.id}" data-index="${i}">
              <strong>${esc(it.title)}</strong>
              <small>${TYPE[it.type].label} · ${esc(it.category)}</small>
            </button>
            <div class="run-ctrl">
              <button class="icon-btn sm" data-action="move" data-id="${ev.id}" data-index="${i}" data-value="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button>
              <button class="icon-btn sm" data-action="move" data-id="${ev.id}" data-index="${i}" data-value="1" aria-label="Move down" ${i === items.length - 1 ? 'disabled' : ''}>${icon('down')}</button>
              <button class="icon-btn sm" data-action="remove-from-event" data-id="${ev.id}" data-index="${i}" aria-label="Remove">${icon('x')}</button>
            </div>
          </li>`).join('')}</ol>`
          : emptyState('listplus', 'Build your run order', 'Add scripts and shayari in the order you will read them on stage.',
              `<div class="btn-row center">
                 <button class="btn btn-primary" data-action="open-picker" data-id="${ev.id}">${icon('plus')}<span>Add content</span></button>
                 <button class="btn btn-ghost" data-action="suggest-flow" data-id="${ev.id}">Suggest a flow</button>
               </div>`)}
      </section>`;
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
    const render = routes[name] || viewHome;
    const navKey = name === 'event' ? 'events' : (routes[name] ? name : 'home');
    $$('[data-nav]').forEach(a => {
      const on = a.dataset.nav === navKey;
      a.classList.toggle('active', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
    render(arg && decodeURIComponent(arg));
    if (keepScroll !== true) window.scrollTo(0, 0);
  }
  const rerender = () => route(true);

  // ---------- Sheets ----------
  const sheetState = { dirty: false, refresh: null };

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
    if (!sheet.open) sheet.showModal();
  }
  const closeSheet = () => sheet.open && sheet.close();

  sheet.addEventListener('close', () => {
    if (sheetState.dirty) { sheetState.dirty = false; rerender(); }
  });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); }); // backdrop tap

  function openItemEditor(id, type) {
    const it = id ? Store.get(id) : {
      type, title: '', content: '', category: TYPE[type].cats[0],
      event: type === 'script' ? 'Wedding' : 'All Events', language: 'Hinglish', tone: 'Formal'
    };
    if (!it) return;
    const T = TYPE[it.type];
    openSheet(`${id ? 'Edit' : 'New'} ${T.label.toLowerCase()}`, `
      <form id="itemForm" class="form" data-id="${id || ''}" data-type="${it.type}" novalidate>
        <label class="field"><span>Title</span>
          <input name="title" required maxlength="120" value="${esc(it.title)}" placeholder="e.g. Grand couple entry"></label>
        <label class="field"><span>${T.label}</span>
          <textarea name="content" required rows="9" placeholder="Write it exactly as you will say it…">${esc(it.content)}</textarea></label>
        <div class="field-grid">
          <label class="field"><span>Category</span><select name="category" class="select">${options(T.cats, it.category)}</select></label>
          <label class="field"><span>Event</span><select name="event" class="select">${options(['All Events', ...EVENT_TYPES], it.event)}</select></label>
          <label class="field"><span>Language</span><select name="language" class="select">${options(LANGUAGES, it.language)}</select></label>
          <label class="field"><span>Tone</span><select name="tone" class="select">${options(TONES, it.tone)}</select></label>
        </div>
        <p class="form-error" hidden>Please add a title and the text.</p>
        <div class="sheet-foot">
          ${id ? `<button type="button" class="btn btn-ghost danger" data-action="delete-item" data-id="${id}">${icon('trash')}<span>Delete</span></button>` : ''}
          <button type="submit" class="btn btn-primary grow">Save</button>
        </div>
      </form>`);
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
        <label class="field"><span>Notes</span><textarea name="notes" rows="3" placeholder="Names to remember, timings, cues…">${esc(ev.notes)}</textarea></label>
        <p class="form-error" hidden>Please give the event a name.</p>
        <div class="sheet-foot"><button type="submit" class="btn btn-primary grow">${id ? 'Save changes' : 'Create event'}</button></div>
      </form>`);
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
            <span><strong>${esc(e.name)}</strong><small>${[e.type, plural(e.items.length, 'item')].join(' · ')}</small></span>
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
            <span class="pick-text"><strong>${esc(i.title)}</strong><small>${TYPE[i.type].label} · ${esc(i.category)}</small></span>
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

    if (form.id === 'itemForm') {
      if (!data.title || !data.content) { $('.form-error', form).hidden = false; return; }
      Store.saveItem({ ...data, id: form.dataset.id || undefined, type: form.dataset.type });
      toast(form.dataset.id ? 'Changes saved' : 'Added to your library');
    }

    if (form.id === 'eventForm') {
      if (!data.name) { $('.form-error', form).hidden = false; return; }
      const id = form.dataset.id;
      const payload = { ...data, id: id || undefined };
      if (!id && form.dataset.item) payload.items = [form.dataset.item];
      const newId = Store.saveEvent(payload);
      toast(id ? 'Event updated' : 'Event created');
      if (!id) { sheetState.dirty = false; closeSheet(); location.hash = `#event/${newId}`; return; }
    }

    sheetState.dirty = true;
    closeSheet();
  });

  // ---------- Live Hosting Mode ----------
  const liveEl = $('#live');
  const live = { queue: [], index: 0, open: false };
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

  function openLive(ids, index = 0) {
    ids = ids.filter(id => Store.get(id));
    if (!ids.length) { toast('Nothing to read yet'); return; }
    live.queue = ids;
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

  function renderLive() {
    const it = Store.get(live.queue[live.index]);
    const n = live.queue.length;
    $('#liveCounter').textContent = `${live.index + 1} / ${n}`;
    $('#liveCategory').textContent = `${TYPE[it.type].label} · ${it.category}`;
    $('#liveTitle').textContent = it.title;
    $('#liveText').textContent = it.content;
    const next = Store.get(live.queue[live.index + 1]);
    $('#liveNext').textContent = next ? `Up next — ${next.title}` : 'End of list';
    $('[data-action="live-prev"]', liveEl).disabled = live.index === 0;
    $('[data-action="live-next"]', liveEl).disabled = live.index === n - 1;
    const fav = Store.isFav(it.id);
    $('#liveFav').classList.toggle('on', fav);
    $('#liveFav').setAttribute('aria-pressed', fav);
    $('#liveStage').scrollTop = 0;
    Store.touch(it.id);
  }

  function step(dir) {
    const i = live.index + dir;
    if (i < 0 || i >= live.queue.length) return;
    live.index = i;
    renderLive();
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
    touchStart = { x: t.clientX, y: t.clientY };
  }, { passive: true });
  $('#liveStage').addEventListener('touchend', (e) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });

  // Keyboard + presentation clickers (PageUp/PageDown)
  document.addEventListener('keydown', (e) => {
    if (!live.open) return;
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
      const key = el.closest('[data-list]')?.dataset.list;
      const ids = (key && queues[key]) || [id];
      openLive(ids, ids.indexOf(id));
    },
    copy: (el, id) => copyItem(id),
    fav(el, id) {
      const on = Store.toggleFav(id);
      $$(`[data-action="fav"][data-id="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      toast(on ? 'Added to favourites' : 'Removed from favourites');
      if (location.hash === '#favourites') rerender();
    },
    edit: (el, id) => openItemEditor(id),
    'new-item': (el) => openItemEditor(null, el.dataset.type),
    'delete-item'(el, id) {
      if (!confirm('Delete this entry? It will also be removed from your events.')) return;
      Store.deleteItem(id);
      sheetState.dirty = true;
      closeSheet();
      toast('Deleted');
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
      sheetState.refresh && sheetState.refresh();
      toast(added ? 'Added to event' : 'Removed from event');
    },
    'filter-cat'(el, id, value) {
      libState[el.dataset.type].cat = value;
      $$('.chip', el.parentElement).forEach(c => {
        c.classList.toggle('active', c === el);
        c.setAttribute('aria-pressed', c === el);
      });
      drawLibrary(el.dataset.type);
    },
    'browse-event'(el, id, value) {
      Object.assign(libState.script, { event: value, cat: 'All', q: '' });
      location.hash = '#scripts';
    },
    'fav-tab'(el, id, value) { favTab = value; rerender(); },
    'start-hosting': () => openHostSheet(),
    'host-event'(el, id) {
      const ev = Store.getEvent(id);
      if (!ev) return;
      if (!ev.items.length) { closeSheet(); toast('Add content to this event first'); location.hash = `#event/${id}`; return; }
      openLive(ev.items, Number(el.dataset.index) || 0);
    },
    'host-list'(el, id, value) {
      const items = value === 'favs' ? Store.favs()
        : Store.items('script').filter(s => s.category === 'Opening & Welcome');
      openLive(items.map(i => i.id));
    },
    'new-event': (el, id, value) => openEventForm(null, value),
    'edit-event': (el, id) => openEventForm(id),
    'delete-event'(el, id) {
      if (!confirm('Delete this event? Your scripts and shayari stay in the library.')) return;
      Store.deleteEvent(id);
      toast('Event deleted');
      location.hash = '#events';
    },
    move(el, id, value) {
      const i = Number(el.dataset.index);
      const j = i + Number(value);
      eventItems(id, (items) => { if (j >= 0 && j < items.length) [items[i], items[j]] = [items[j], items[i]]; });
      rerender();
    },
    'remove-from-event'(el, id) {
      eventItems(id, (items) => items.splice(Number(el.dataset.index), 1));
      rerender();
    },
    'open-picker': (el, id) => openPicker(id),
    'pick-tab'(el, id, value) { picker.tab = value; sheetState.refresh(); },
    'suggest-flow': (el, id) => suggestFlow(id),
    'close-sheet': () => closeSheet(),
    'reset-data'() {
      if (confirm('Reset MICSTER? This removes your own entries, edits, favourites and events, and restores the built-in library.')) Store.reset();
    },

    // Live Mode controls
    'live-close': () => closeLive(),
    'live-prev': () => step(-1),
    'live-next': () => step(1),
    'live-copy': () => copyItem(live.queue[live.index]),
    'live-fav'() {
      const on = Store.toggleFav(live.queue[live.index]);
      renderLive();
      toast(on ? 'Added to favourites' : 'Removed from favourites');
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
  window.addEventListener('hashchange', () => route());
  route();
})();
