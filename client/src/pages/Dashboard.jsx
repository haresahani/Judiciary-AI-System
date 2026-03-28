import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCaseStore } from '../store/caseStore'
import { useAuthStore } from '../store/authStore'
import { INDIAN_LANGUAGES, DEFAULT_LANGUAGE, languageLabel } from '../utils/indianLanguages'
import { setI18nLanguage } from '../i18n/index.js'
import { FileText, Eye, Clock, CheckCircle, AlertCircle, Search } from 'lucide-react'

const Dashboard = () => {
  const { t, i18n } = useTranslation()
  const { user, updatePreferredLanguage, isLoading: authBusy } = useAuthStore()
  const [langChoice, setLangChoice] = useState(user?.preferredLanguage || DEFAULT_LANGUAGE)
  const [langSaved, setLangSaved] = useState(false)

  useEffect(() => {
    setLangChoice(user?.preferredLanguage || DEFAULT_LANGUAGE)
  }, [user?.preferredLanguage])

  const { cases, isLoading, error, fetchCases } = useCaseStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    if (user) {
      fetchCases(currentPage, statusFilter)
    }
  }, [currentPage, statusFilter, user])

  const dateLocale = i18n.language === 'hi' ? 'hi-IN' : 'en-IN'

  const getStatusBadge = (status) => {
    const statusClasses = {
      CREATED: 'status-created',
      AI_ANALYSIS: 'status-ai-analysis',
      RESPONSE_PENDING: 'status-response-pending',
      UNDER_REVIEW: 'status-under-review',
      RESOLVED: 'status-resolved',
      ESCALATED: 'status-escalated'
    }

    return (
      <span className={`status-badge ${statusClasses[status] || 'status-created'}`}>
        {t(`caseStatus.${status}`, { defaultValue: status.replace(/_/g, ' ') })}
      </span>
    )
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'CREATED':
        return <FileText className="w-4 h-4" />
      case 'AI_ANALYSIS':
        return <Clock className="w-4 h-4" />
      case 'RESPONSE_PENDING':
        return <AlertCircle className="w-4 h-4" />
      case 'UNDER_REVIEW':
        return <Eye className="w-4 h-4" />
      case 'RESOLVED':
        return <CheckCircle className="w-4 h-4" />
      case 'ESCALATED':
        return <AlertCircle className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const filteredCases = cases.filter((caseItem) => {
    const matchesSearch =
      searchTerm === '' ||
      caseItem.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.complainant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.respondent.name.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === '' || caseItem.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const disputeTypeColors = {
    CONSUMER_DISPUTE: 'text-blue-600',
    PROPERTY_DISPUTE: 'text-green-600',
    EMPLOYMENT_DISPUTE: 'text-purple-600',
    CONTRACT_DISPUTE: 'text-orange-600',
    FAMILY_DISPUTE: 'text-pink-600',
    FINANCIAL_DISPUTE: 'text-red-600',
    OTHER: 'text-gray-600'
  }

  if (isLoading && cases.length === 0) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-government-blue"></div>
            <p className="mt-4 text-gray-600">{t('dashboard.loadingCases')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-light-gray">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('dashboard.title')}</h1>
          <p className="text-gray-600">{t('dashboard.welcome', { name: user?.name || '' })}</p>
          {user?.preferredLanguage && (
            <p className="text-sm text-gray-500 mt-1">
              {t('dashboard.preferredLine', {
                lang: languageLabel(user.preferredLanguage)
              })}
            </p>
          )}
        </div>

        <div className="card p-4 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">{t('dashboard.prefTitle')}</h2>
          <p className="text-xs text-gray-600 mb-3">{t('dashboard.prefHint')}</p>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <select
              className="input-field max-w-md"
              value={langChoice}
              onChange={(e) => {
                const v = e.target.value
                setLangChoice(v)
                setLangSaved(false)
                setI18nLanguage(v)
              }}
              disabled={authBusy}
            >
              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-secondary sm:w-auto w-full"
              disabled={authBusy || langChoice === (user?.preferredLanguage || DEFAULT_LANGUAGE)}
              onClick={async () => {
                const r = await updatePreferredLanguage(langChoice)
                if (r.success) {
                  setLangSaved(true)
                  setTimeout(() => setLangSaved(false), 3000)
                }
              }}
            >
              {authBusy ? t('dashboard.saving') : t('dashboard.savePref')}
            </button>
          </div>
          {langSaved && <p className="text-sm text-green-700 mt-2">{t('dashboard.saved')}</p>}
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link to="/file-case" className="card p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-government-blue text-white rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">{t('dashboard.fileNew')}</h3>
                <p className="text-sm text-gray-600">{t('dashboard.fileNewDesc')}</p>
              </div>
            </div>
          </Link>

          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">{t('dashboard.pending')}</h3>
                <p className="text-sm text-gray-600">
                  {t('dashboard.pendingCount', {
                    count: cases.filter((c) => c.status !== 'RESOLVED').length
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">{t('dashboard.resolved')}</h3>
                <p className="text-sm text-gray-600">
                  {t('dashboard.resolvedCount', {
                    count: cases.filter((c) => c.status === 'RESOLVED').length
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder={t('dashboard.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
              >
                <option value="">{t('dashboard.allStatus')}</option>
                <option value="CREATED">{t('caseStatus.CREATED')}</option>
                <option value="AI_ANALYSIS">{t('caseStatus.AI_ANALYSIS')}</option>
                <option value="RESPONSE_PENDING">{t('caseStatus.RESPONSE_PENDING')}</option>
                <option value="UNDER_REVIEW">{t('caseStatus.UNDER_REVIEW')}</option>
                <option value="RESOLVED">{t('caseStatus.RESOLVED')}</option>
                <option value="ESCALATED">{t('caseStatus.ESCALATED')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">{t('dashboard.yourCases')}</h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm mb-4">
                {error}
              </div>
            )}

            {filteredCases.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">{t('dashboard.noCases')}</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || statusFilter ? t('dashboard.noCasesHint') : t('dashboard.noCasesEmpty')}
                </p>
                {!searchTerm && !statusFilter && (
                  <Link to="/file-case" className="btn-primary">
                    {t('dashboard.fileFirst')}
                  </Link>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="table-header">
                      <th className="px-4 py-3 text-left">{t('dashboard.caseId')}</th>
                      <th className="px-4 py-3 text-left">{t('dashboard.complainant')} / {t('dashboard.respondent')}</th>
                      <th className="px-4 py-3 text-left">{t('dashboard.disputeType')}</th>
                      <th className="px-4 py-3 text-left">{t('dashboard.status')}</th>
                      <th className="px-4 py-3 text-left">{t('dashboard.created')}</th>
                      <th className="px-4 py-3 text-left">{t('dashboard.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCases.map((caseItem) => (
                      <tr key={caseItem._id} className="table-row">
                        <td className="px-4 py-3">
                          <span className="font-medium text-government-blue">{caseItem.caseId}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm">
                            <div className="font-medium">{caseItem.complainant.name}</div>
                            <div className="text-gray-600">vs {caseItem.respondent.name}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-sm font-medium ${disputeTypeColors[caseItem.disputeType]}`}
                          >
                            {t(`disputeTypes.${caseItem.disputeType}`)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(caseItem.status)}
                            {getStatusBadge(caseItem.status)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-600">
                            {new Date(caseItem.createdAt).toLocaleDateString(dateLocale)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Link to={`/case/${caseItem._id}`} className="btn-secondary text-sm">
                            {t('dashboard.viewDetails')}
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
