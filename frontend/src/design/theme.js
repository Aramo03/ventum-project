export const THEME_KEY = 'ventum_theme'
export const THEME_EVENT = 'ventum-theme'

export function readThemeChoice() {
  try {
    const value = localStorage.getItem(THEME_KEY)
    if (value === 'light' || value === 'dark' || value === 'system') return value
  } catch {
    /* private mode */
  }
  return 'system'
}

export function resolveTheme(choice) {
  if (choice === 'light' || choice === 'dark') return choice
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(choice) {
  const next = choice === 'light' || choice === 'dark' || choice === 'system' ? choice : 'system'
  const resolved = resolveTheme(next)
  document.documentElement.setAttribute('data-theme', resolved)
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: next }))
  return next
}

export function watchSystemTheme() {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const onChange = () => {
    if (readThemeChoice() === 'system') applyTheme('system')
  }
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

if (typeof window !== 'undefined') {
  watchSystemTheme()
}
