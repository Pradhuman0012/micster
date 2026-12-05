/* Applies the saved light/dark choice before first paint. Without a choice, the system setting is used. */
try {
  const theme = JSON.parse(localStorage.getItem('micster.prefs') || '{}').theme;
  document.documentElement.dataset.theme = theme === 'light' || theme === 'dark' ? theme
    : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
} catch { /* storage blocked: app.js still applies the system theme */ }
