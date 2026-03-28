import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/authStore'
import { INDIAN_LANGUAGES, DEFAULT_LANGUAGE } from '../utils/indianLanguages'
import { STORAGE_KEY } from '../i18n/index.js'
import { setI18nLanguage } from '../i18n/index.js'
import { LanguagePicker } from '../components/LanguagePicker'
import { Scale, Eye, EyeOff } from 'lucide-react'

const Register = () => {
  const { t } = useTranslation()
  const initialLang = (() => {
    try {
      const s = localStorage.getItem(STORAGE_KEY)
      if (s && INDIAN_LANGUAGES.some((l) => l.code === s)) return s
    } catch {
      /* ignore */
    }
    return DEFAULT_LANGUAGE
  })()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    preferredLanguage: initialLang
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  const { register, isLoading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
    if (name === 'preferredLanguage') {
      setI18nLanguage(value)
    }
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      })
    }
    if (error) clearError()
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = t('register.errors.name')
    }

    if (!formData.email.trim()) {
      newErrors.email = t('register.errors.emailRequired')
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = t('register.errors.emailInvalid')
    }

    if (!formData.mobile.trim()) {
      newErrors.mobile = t('register.errors.mobileRequired')
    } else if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      newErrors.mobile = t('register.errors.mobileInvalid')
    }

    if (!formData.password) {
      newErrors.password = t('register.errors.passwordRequired')
    } else if (formData.password.length < 6) {
      newErrors.password = t('register.errors.passwordShort')
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('register.errors.confirmMismatch')
    }

    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const newErrors = validateForm()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const { confirmPassword, ...registerData } = formData
    const result = await register({
      ...registerData,
      preferredLanguage: registerData.preferredLanguage || DEFAULT_LANGUAGE
    })
    if (result.success) {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-light-gray flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="flex justify-end mb-4">
          <LanguagePicker variant="dark" />
        </div>
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Scale className="w-10 h-10 text-government-blue" />
            <h1 className="text-2xl font-bold text-government-blue">{t('common.appName')}</h1>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">{t('register.title')}</h2>
          <p className="text-gray-600 mt-2">{t('register.subtitle')}</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="label-field">
                {t('register.fullName')}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                placeholder={t('register.namePlaceholder')}
                required
              />
              {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="email" className="label-field">
                {t('register.email')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                placeholder={t('register.emailPlaceholder')}
                required
              />
              {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="preferredLanguage" className="label-field">
                {t('register.preferredLanguage')}
              </label>
              <select
                id="preferredLanguage"
                name="preferredLanguage"
                value={formData.preferredLanguage}
                onChange={handleChange}
                className="input-field"
              >
                {INDIAN_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">{t('register.langHint')}</p>
            </div>

            <div>
              <label htmlFor="mobile" className="label-field">
                {t('register.mobile')}
              </label>
              <input
                type="tel"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                className={`input-field ${errors.mobile ? 'border-red-500' : ''}`}
                placeholder={t('register.mobilePlaceholder')}
                maxLength={10}
                required
              />
              {errors.mobile && <p className="text-red-600 text-sm mt-1">{errors.mobile}</p>}
            </div>

            <div>
              <label htmlFor="password" className="label-field">
                {t('register.password')}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`input-field pr-10 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder={t('register.passwordPlaceholder')}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label-field">
                {t('register.confirmPassword')}
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={`input-field ${errors.confirmPassword ? 'border-red-500' : ''}`}
                placeholder={t('register.confirmPlaceholder')}
                required
              />
              {errors.confirmPassword && (
                <p className="text-red-600 text-sm mt-1">{errors.confirmPassword}</p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('register.creating') : t('register.createAccount')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {t('register.haveAccount')}{' '}
              <Link to="/login" className="text-government-blue hover:underline font-medium">
                {t('register.signIn')}
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-6 bg-gray-50 border border-border-gray rounded-sm p-4">
          <h3 className="font-semibold text-gray-900 mb-2">{t('register.termsTitle')}</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• {t('register.terms1')}</li>
            <li>• {t('register.terms2')}</li>
            <li>• {t('register.terms3')}</li>
            <li>• {t('register.terms4')}</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Register
