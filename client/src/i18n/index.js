import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import en from '../locales/en-IN.json'
import hi from '../locales/hi.json'

export const STORAGE_KEY = 'nyayaai-preferred-language'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      'en-IN': { translation: en },
      hi: { translation: hi }
    },
    fallbackLng: 'en-IN',
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: STORAGE_KEY,
      caches: ['localStorage']
    },
    interpolation: { escapeValue: false },
    react: { useSuspense: false }
  })

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng === 'hi' ? 'hi' : 'en-IN'
})

/** Locales with full UI strings (others fall back to English UI until translated) */
const LOCALIZED_UI = ['en-IN', 'hi']

/** Sync UI language when user profile loads or preference changes */
export function setI18nLanguage(code) {
  if (!code) return
  const lng = LOCALIZED_UI.includes(code) ? code : 'en-IN'
  if (i18n.language !== lng) {
    i18n.changeLanguage(lng)
  }
}

export default i18n
