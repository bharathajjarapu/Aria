// Apply saved colors before the first paint.
try {
  const prefs = JSON.parse(localStorage.getItem('aria'))
  // New tabs keep focus in the address bar until the tab navigates.
  if (prefs?.focus === true && location.protocol.endsWith('-extension:') && !location.search) {
    location.replace('?focus')
  }
  const root = document.documentElement
  root.dataset.theme = prefs?.theme || 'dark'
  for (const mode of ['light', 'dark']) {
    if (/^#[a-f0-9]{6}$/i.test(prefs?.[mode])) root.style.setProperty('--' + mode, prefs[mode])
  }
  if (!prefs && !localStorage.getItem('aria-intro')) {
    localStorage.setItem('aria-intro', '1')
    root.classList.add('intro')
  }
} catch {}
