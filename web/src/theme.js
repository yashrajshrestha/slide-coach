// Applies theme + accent CSS variables to the app root element.
// Mirrors the accent-derivation logic from the source design.

export const ACCENT_OPTIONS = ['#6366f1', '#8b5cf6', '#14b8a6', '#f59e0b']

export function applyTheme(el, theme, accent) {
  if (!el) return
  el.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark')
  const a = accent || '#6366f1'
  el.style.setProperty('--accent', a)
  el.style.setProperty('--accent-soft', `color-mix(in srgb, ${a} 16%, transparent)`)
  el.style.setProperty('--accent-border', `color-mix(in srgb, ${a} 38%, transparent)`)
}
