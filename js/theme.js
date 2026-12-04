/* Applies the saved light/dark choice before first paint. Without a choice, the system setting is used. */
try {
  const theme = JSON.parse(localStorage.getItem('micster.prefs') || '{}').theme;
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
} catch { /* storage blocked: follow the system */ }
