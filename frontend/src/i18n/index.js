import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import am from './am.json'
import en from './en.json'
import ru from './ru.json'

const KNOWN_LANGUAGES = ['am', 'en', 'ru']

function languageBase(code) {
  return String(code || '').split('-')[0]
}

function isKnownLanguage(code) {
  return KNOWN_LANGUAGES.includes(languageBase(code))
}

const detector = new LanguageDetector()
const detectLanguage = detector.detect.bind(detector)
const cacheLanguage = detector.cacheUserLanguage.bind(detector)

detector.detect = () => {
  const detected = detectLanguage()
  const found = Array.isArray(detected) ? detected[0] : detected
  if (!found) return 'am'
  const base = languageBase(found)
  return isKnownLanguage(base) ? base : found
}

detector.cacheUserLanguage = (lng) => {
  const next = languageBase(lng)
  if (!isKnownLanguage(next)) {
    cacheLanguage(lng)
    return
  }
  let stored = ''
  try {
    stored = localStorage.getItem('i18nextLng') || ''
  } catch {
    stored = ''
  }
  if (stored && !isKnownLanguage(stored) && next === 'en') return
  cacheLanguage(next)
}

i18n.use(detector).use(initReactI18next).init({
  resources: {
    am: { translation: am },
    en: { translation: en },
    ru: { translation: ru },
  },
  fallbackLng: 'en',
  supportedLngs: KNOWN_LANGUAGES,
  nonExplicitSupportedLngs: true,
  load: 'languageOnly',
  detection: {
    order: ['localStorage'],
    caches: ['localStorage'],
  },
  interpolation: { escapeValue: false },
})

function applyDocumentLang(language) {
  if (typeof document === 'undefined') return
  // The API calls Armenian "am"; browsers and screen readers use ISO 639 "hy".
  const base = languageBase(language || i18n.resolvedLanguage || i18n.language)
  document.documentElement.lang = base === 'am' ? 'hy' : isKnownLanguage(base) ? base : 'en'
}

applyDocumentLang()
i18n.on('languageChanged', applyDocumentLang)

export default i18n
