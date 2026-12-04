/* MICSTER — localStorage persistence. Falls back to memory if storage is blocked. */

const Store = (() => {
  const K = {
    items: 'micster.items',
    favs: 'micster.favs',
    recent: 'micster.recent',
    events: 'micster.events',
    prefs: 'micster.prefs'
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

  // First run: seed the library. After that the user owns every entry.
  let items = read(K.items, null);
  if (!Array.isArray(items)) {
    items = [...SCRIPT_DATA, ...SHAYARI_DATA];
    write(K.items, items);
  } else {
    // Remove only the old built-in shayari seed entries. User-created entries
    // are marked custom by saveItem() and must remain untouched.
    const removedIds = new Set(
      items
        .filter(item => item.type === 'shayari' && !item.custom)
        .map(item => item.id)
    );
    if (removedIds.size) {
      items = items.filter(item => !removedIds.has(item.id));
      write(K.items, items);
    }
  }
  let favs = read(K.favs, []).filter(id => items.some(item => item.id === id));
  let recent = read(K.recent, []).filter(id => items.some(item => item.id === id));
  let events = read(K.events, []).map(event => ({
    ...event,
    items: (event.items || []).filter(id => items.some(item => item.id === id))
  }));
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
    deleteEvent(id) {
      events = events.filter(e => e.id !== id);
      write(K.events, events);
    },

    // Preferences
    pref: (key) => prefs[key],
    setPref(key, value) { prefs[key] = value; write(K.prefs, prefs); },

    // Wipe everything back to the built-in library
    reset() {
      Object.values(K).forEach(k => { try { localStorage.removeItem(k); } catch {} });
      location.reload();
    }
  };
})();
