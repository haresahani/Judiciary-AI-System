import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/authStore'
import { INDIAN_LANGUAGES, DEFAULT_LANGUAGE } from '../utils/indianLanguages'
import { setI18nLanguage, STORAGE_KEY } from '../i18n/index.js'

/**
 * Language selector for navbar. Guests: localStorage. Logged-in: PATCH /api/auth/language.
 * @param {'light' | 'dark'} variant — light = white text on blue bar; dark = default input on light bg
 */
const LanguagePicker = ({ variant = 'light' }) => {
  const { t } = useTranslation()
  const { user, updatePreferredLanguage } = useAuthStore()
  const [value, setValue] = useState(DEFAULT_LANGUAGE)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setValue(user.preferredLanguage || DEFAULT_LANGUAGE)
    } else {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored && INDIAN_LANGUAGES.some((l) => l.code === stored)) {
          setValue(stored)
        } else {
          setValue(DEFAULT_LANGUAGE)
        }
      } catch {
        setValue(DEFAULT_LANGUAGE)
      }
    }
  }, [user])

  const handleChange = async (e) => {
    const next = e.target.value
    setValue(next)
    setI18nLanguage(next)

    if (user) {
      setSaving(true)
      await updatePreferredLanguage(next)
      setSaving(false)
    } else {
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        /* ignore */
      }
    }
  }

  const selectClass =
    variant === 'light'
      ? 'text-sm rounded-sm px-2 py-1.5 min-w-[140px] max-w-[220px] bg-white/15 border border-white/40 text-white focus:outline-none focus:ring-2 focus:ring-white/50'
      : 'input-field text-sm py-1.5 min-w-[140px] max-w-[220px]'

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="nav-language" className={variant === 'light' ? 'text-xs text-blue-100 whitespace-nowrap' : 'text-xs text-gray-600 whitespace-nowrap'}>
        {t('common.language')}
      </label>
      <select
        id="nav-language"
        value={value}
        onChange={handleChange}
        disabled={saving}
        className={selectClass}
        aria-label={t('common.language')}
      >
        {INDIAN_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code} className="text-gray-900">
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export { LanguagePicker }
export { STORAGE_KEY } from '../i18n/index.js'
