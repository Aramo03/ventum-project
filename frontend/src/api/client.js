import axios from 'axios'
import i18n from '../i18n'

const TOKEN_KEY = 'ventum_access_token'

const configuredBase = import.meta.env.VITE_BASE_URL
const baseURL =
  configuredBase == null || configuredBase === '' ? '' : configuredBase

export const api = axios.create({
  baseURL,
})

function sameSiteMediaPath(raw) {
  if (!/^https?:\/\//i.test(raw) || typeof window === 'undefined') return ''

  let url
  try {
    url = new URL(raw)
  } catch {
    return ''
  }

  if (!url.pathname.startsWith('/media/')) return ''
  if (url.hostname !== window.location.hostname) return ''

  const pagePort = window.location.port
  const mediaPort = url.port
  const mediaIsDefault =
    mediaPort === '' || mediaPort === '80' || mediaPort === '443'
  const pageIsDefault = pagePort === '' || pagePort === '80' || pagePort === '443'

  if (mediaIsDefault && !pageIsDefault) {
    return `${url.pathname}${url.search}`
  }

  return ''
}

export function mediaUrl(path) {
  if (typeof path !== 'string') return ''

  const raw = path.trim()
  if (!raw) return ''

  const onThisSite = sameSiteMediaPath(raw)
  if (onThisSite) return onThisSite

  if (/^https?:\/\//i.test(raw)) return raw

  const suffix = raw.startsWith('/') ? raw : `/${raw}`

  return `${baseURL.replace(/\/$/, '')}${suffix}`
}

function currentLanguage() {
  const code = i18n.language || 'en'
  return code.split('-')[0]
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  const method = (config.method || 'get').toLowerCase()

  if (method === 'get') {
    config.params = {
      ...config.params,
      language: config.params?.language ?? currentLanguage(),
    }
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const hadToken = Boolean(localStorage.getItem(TOKEN_KEY))

    if (error.response?.status !== 401 || !original || original._retried || !hadToken) {
      return Promise.reject(error)
    }

    original._retried = true
    setAuthToken(null)
    if (original.headers?.delete) {
      original.headers.delete('Authorization')
    } else if (original.headers) {
      delete original.headers.Authorization
      delete original.headers.authorization
    }

    return api(original)
  },
)

export const AUTH_CHANGED_EVENT = 'ventum-auth'

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT))
  }
}