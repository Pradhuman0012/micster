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

  let items = read(K.items, null);
  let events = read(K.events, []);
  let favs = read(K.favs, []);
  let recent = read(K.recent, []);
  let prefs = { fontSize: 30, ...read(K.prefs, {}) };
  let seeded = read(K.seeded, null);

  // Seed merging: every built-in entry is added once. Later edits and deletions
  // belong to the user, and new built-ins from app updates still show up.
  if (!Array.isArray(items)) { items = []; seeded = []; }
  else if (!Array.isArray(seeded)) {
    // Library saved by v1 (before seed tracking): its ids are s01–s21 and h01–h20
    const n = (p, count) => Array.from({ length: count }, (_, i) => p + String(i + 1).padStart(2, '0'));
    seeded = [...n('s', 21), ...n('h', 20)];
  }
  const has = (list, id) => list.some(x => x.id === id);
  const freshItems = [...SCRIPT_DATA, ...SHAYARI_DATA, ...EVENT_SEED.items].filter(i => !seeded.includes(i.id) && !has(items, i.id));
  const freshEvents = EVENT_SEED.events.filter(e => !seeded.includes(e.id) && !has(events, e.id));
  items = [...items, ...freshItems];
  events = [...freshEvents, ...events];
  // After merging, every built-in id has been offered once; a later delete stays deleted
  seeded = [...SCRIPT_DATA, ...SHAYARI_DATA, ...EVENT_SEED.items, ...EVENT_SEED.events].map(x => x.id);
  write(K.items, items); write(K.seeded, seeded);

  // Event shape v3: anchors + a separate opening. Older events had the opening as the first run-order item.
  events = events.map(e => {
    // v4: events can belong to a wedding (its functions: Haldi, Mehndi, Sangeet…) and have a start time
    const seed = EVENT_SEED.events.find(x => x.id === e.id);
    const ev = { anchors: [], opening: null, notes: '', time: '', wedding: (seed && seed.wedding) || '', ...e, items: Array.isArray(e.items) ? e.items : [], done: Array.isArray(e.done) ? e.done : [] };
    if (e.opening === undefined && ev.items.length) {
      const first = items.find(i => i.id === ev.items[0]);
      if (first && first.category === 'Opening & Welcome') { ev.opening = first.id; ev.items = ev.items.slice(1); }
    }
    return ev;
  });
  write(K.events, events);

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Backup import: keep only known fields, as strings, so a bad file can't break the app
  const ITEM_FIELDS = ['id', 'type', 'title', 'content', 'category', 'event', 'language', 'tone', 'performers', 'song', 'eventId', 'kind'];
  const EVENT_FIELDS = ['id', 'name', 'type', 'date', 'time', 'wedding', 'venue', 'notes', 'opening'];
  const pick = (obj, fields) => Object.fromEntries(fields.filter(f => obj[f] != null).map(f => [f, String(obj[f])]));
  const strList = (a) => Array.isArray(a) ? a.filter(x => typeof x === 'string') : [];
  const saveAll = () => {
    write(K.items, items); write(K.favs, favs); write(K.recent, recent); write(K.events, events);
  };

  return {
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
      events = events.map(e => ({ ...e, opening: e.opening === id ? null : e.opening, items: e.items.filter(x => x !== id) }));
      saveAll();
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
    deleteEvent(id) {
      // The event's own scripts go with it; library entries stay
      const own = new Set(items.filter(i => i.eventId === id).map(i => i.id));
      items = items.filter(i => !own.has(i.id));
      favs = favs.filter(f => !own.has(f));
      recent = recent.filter(r => !own.has(r));
      events = events.filter(e => e.id !== id);
      saveAll();
    },

    // Preferences
    pref: (key) => prefs[key],
    setPref(key, value) { prefs[key] = value; write(K.prefs, prefs); },

    // Backup
    exportData: () => ({ app: 'MICSTER', version: 3, exportedAt: new Date().toISOString(), items, events, favs, prefs, seeded }),
    importData(data) {
      if (!data || !Array.isArray(data.items) || !Array.isArray(data.events)) throw new Error('Not a MICSTER backup');
      items = data.items.filter(i => i && i.id && i.title && i.content)
        .map(i => ({ ...pick(i, ITEM_FIELDS), type: i.type === 'shayari' ? 'shayari' : 'script', ...(i.custom ? { custom: true } : {}) }));
      events = data.events.filter(e => e && e.id && e.name)
        .map(e => ({ ...pick(e, EVENT_FIELDS), anchors: strList(e.anchors), items: strList(e.items), done: strList(e.done) }));
      favs = strList(data.favs);
      recent = [];
      seeded = strList(data.seeded);
      saveAll();
      write(K.seeded, seeded);
    },

    // Wipe everything back to the built-in content
    reset() {
      Object.values(K).forEach(k => { try { localStorage.removeItem(k); } catch {} });
      location.reload();
    }
  };
})();
