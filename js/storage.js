/* MICSTER — localStorage persistence. Falls back to memory if storage is blocked. */

const Store = (() => {
  const K = {
    items: 'micster.items',
    favs: 'micster.favs',
    recent: 'micster.recent',
    events: 'micster.events',
    prefs: 'micster.prefs',
    seeded: 'micster.seeded'
  };

  const BACKUP = 'micster.backup';

  const read = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (e) { console.warn('MICSTER: could not save', key, e); }
  };

  // Seeding: every built-in entry is offered once. After that the user owns it —
  // edits and deletions stick, and built-ins added in later versions still appear.
  const SEEDS = [...SCRIPT_DATA, ...SHAYARI_DATA];
  let items = read(K.items, null);
  let seeded = read(K.seeded, null);
  if (!Array.isArray(items)) {
    items = [];
    seeded = [];
  } else if (!Array.isArray(seeded)) {
    // Saved before seed tracking: drop old built-in shayari that are no longer shipped
    const shipped = new Set(SEEDS.map(s => s.id));
    items = items.filter(i => i.custom || i.type !== 'shayari' || shipped.has(i.id));
    seeded = items.filter(i => shipped.has(i.id)).map(i => i.id);
    // Only s01–s22 existed back then; anything newer must still be offered
    seeded = [...seeded, ...SCRIPT_DATA.map(s => s.id).filter(id => /^s(0\d|1\d|2[0-2])$/.test(id))];
  }
  const fresh = SEEDS.filter(s => !seeded.includes(s.id) && !items.some(i => i.id === s.id));
  items = [...items, ...fresh];
  // Exits shipped after the script itself: added once, only where the words are untouched and no exit is written
  const lateExits = SCRIPT_DATA.filter(s => s.content.includes('\n\n# Exit\n'));
  lateExits.filter(s => !seeded.includes(`exit-${s.id}`)).forEach(s => {
    const entry = s.content.split('\n\n# Exit\n')[0].trim();
    items = items.map(i => i.id === s.id && i.content.trim() === entry ? { ...i, content: s.content } : i);
  });
  write(K.items, items);
  const storedEvents = read(K.events, []);
  const freshEvents = EVENT_DATA.filter(e => !seeded.includes(e.id) && !storedEvents.some(x => x && x.id === e.id));
  write(K.seeded, [...[...SEEDS, ...EVENT_DATA].map(s => s.id), ...lateExits.map(s => `exit-${s.id}`), 'run-sg01', 'when-e-somesh-pooja']);
  let favs = read(K.favs, []).filter(id => items.some(item => item.id === id));
  let recent = read(K.recent, []).filter(id => items.some(item => item.id === id));
  // Events saved by older versions: anchors were a list, and the opening sat outside the run order
  let events = [...freshEvents, ...storedEvents].filter(e => e && e.id).map(event => {
    const ids = Array.isArray(event.items) ? event.items : [];
    const withOpening = event.opening && !ids.includes(event.opening) ? [event.opening, ...ids] : ids;
    return {
      ...event,
      name: event.name || event.wedding || 'Untitled event',
      anchors: Array.isArray(event.anchors) ? event.anchors.join(', ') : typeof event.anchors === 'string' ? event.anchors : '',
      done: Array.isArray(event.done) ? event.done : [],
      items: withOpening.filter(id => items.some(item => item.id === id))
    };
  });
  // A new built-in opening goes to the top of a matching event's run order (once, when first shipped)
  if (fresh.some(s => s.id === 's23')) events = events.map(e => /mahila|महिला/i.test(`${e.name} ${e.type}`) && !e.items.includes('s23') ? { ...e, items: ['s23', ...e.items] } : e);
  // The couple entry joins the shipped event right after the opening (once, on phones that already have the event)
  if (fresh.some(s => s.id === 'sp06')) events = events.map(e => {
    if (e.id !== 'e-somesh-pooja' || e.items.includes('sp06')) return e;
    const list = [...e.items];
    list.splice(list.indexOf('s23') + 1, 0, 'sp06');
    return { ...e, items: list, assign: { ...e.assign, sp06: 'Both' } };
  });
  // Performances added to a shipped event later go to the end of its run order (once)
  EVENT_DATA.forEach(b => {
    // The game shipped as a script before it joined the run order, so it has its own marker
    const late = b.items.filter(id => id !== 'sp06' && (fresh.some(s => s.id === id) ||
      (id === 'sg01' && !seeded.includes('run-sg01') && items.some(i => i.id === id))));
    events = events.map(e => {
      const add = e.id === b.id ? late.filter(id => !e.items.includes(id)) : [];
      return add.length ? { ...e, items: [...e.items, ...add], assign: { ...e.assign, ...Object.fromEntries(add.map(id => [id, b.assign[id]])) } } : e;
    });
  });
  // Date, start time and place shipped after the event itself: filled in once, only where still empty
  if (!seeded.includes('when-e-somesh-pooja')) EVENT_DATA.forEach(b => {
    events = events.map(e => e.id === b.id ? { ...e, date: e.date || b.date, start: e.start || b.start, venue: e.venue || b.venue } : e);
  });
  write(K.events, events);
  let prefs = { fontSize: 30, ...read(K.prefs, {}) };

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  return {
    uid,

    // Items (scripts + shayari)
    items: (type) => type ? items.filter(i => i.type === type) : items.slice(),
    get: (id) => items.find(i => i.id === id),
    saveItem(item) {
      if (item.id && items.some(i => i.id === item.id)) {
        items = items.map(i => i.id === item.id ? { ...i, ...item } : i);
      } else {
        item = { ...item, id: uid(), custom: true };
        items.unshift(item);
      }
      write(K.items, items);
      return item.id;
    },
    deleteItem(id) {
      items = items.filter(i => i.id !== id);
      favs = favs.filter(f => f !== id);
      recent = recent.filter(r => r !== id);
      events = events.map(e => ({ ...e, items: e.items.filter(x => x !== id) }));
      write(K.items, items); write(K.favs, favs); write(K.recent, recent); write(K.events, events);
    },

    // Favourites
    isFav: (id) => favs.includes(id),
    toggleFav(id) {
      favs = favs.includes(id) ? favs.filter(f => f !== id) : [id, ...favs];
      write(K.favs, favs);
      return favs.includes(id);
    },
    favs: () => favs.map(id => items.find(i => i.id === id)).filter(Boolean),

    // Recently used
    touch(id) {
      recent = [id, ...recent.filter(r => r !== id)].slice(0, 12);
      write(K.recent, recent);
    },
    recent: () => recent.map(id => items.find(i => i.id === id)).filter(Boolean),

    // Events
    events: () => events.slice(),
    getEvent: (id) => events.find(e => e.id === id),
    saveEvent(ev) {
      if (ev.id && events.some(e => e.id === ev.id)) {
        events = events.map(e => e.id === ev.id ? { ...e, ...ev } : e);
      } else {
        ev = { items: [], ...ev, id: uid(), createdAt: Date.now() };
        events.unshift(ev);
      }
      write(K.events, events);
      return ev.id;
    },
    // Shared from another phone: same ids are updated, so sharing again never makes duplicates
    importEvent(ev, incoming) {
      incoming.forEach(it => {
        items = items.some(i => i.id === it.id) ? items.map(i => i.id === it.id ? { ...i, ...it } : i) : [{ ...it, custom: true }, ...items];
      });
      const mine = events.find(e => e.id === ev.id);
      events = mine ? events.map(e => e.id === ev.id ? { ...e, ...ev } : e) : [{ ...ev, done: [], createdAt: Date.now() }, ...events];
      write(K.items, items); write(K.events, events);
    },
    deleteEvent(id) {
      events = events.filter(e => e.id !== id);
      write(K.events, events);
    },

    // Preferences
    pref: (key) => prefs[key],
    setPref(key, value) { prefs[key] = value; write(K.prefs, prefs); },

    // Back to exactly what the app ships with. The old data is kept so it can be undone.
    // Throws if the copy can't be saved, before anything is removed.
    // keepBackup: nothing of the user's own here, so don't overwrite an earlier copy (e.g. tapped twice).
    reset(keepBackup) {
      const keys = Object.values(K).filter(k => k !== K.prefs);
      if (!keepBackup || !localStorage.getItem(BACKUP)) localStorage.setItem(BACKUP, JSON.stringify(Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)]))));
      keys.forEach(k => localStorage.removeItem(k));
      location.reload();
    },
    hasBackup: () => { try { return !!localStorage.getItem(BACKUP); } catch { return false; } },
    undoReset() {
      Object.entries(JSON.parse(localStorage.getItem(BACKUP))).forEach(([k, v]) => v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v));
      localStorage.removeItem(BACKUP);
      location.reload();
    }
  };
})();
