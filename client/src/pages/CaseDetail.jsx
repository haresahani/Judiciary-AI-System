import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCaseStore } from '../store/caseStore'
import {
  FileText,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
  Eye,
  ArrowLeft,
  Download,
  Scale
} from 'lucide-react'

const CaseDetail = () => {
  const { t, i18n } = useTranslation()
  const { id } = useParams()
  const { currentCase, isLoading, error, fetchCase, acceptResolution, escalateCase } = useCaseStore()
  const [actionLoading, setActionLoading] = useState(false)

  const dateLocale = i18n.language === 'hi' ? 'hi-IN' : 'en-IN'

  useEffect(() => {
    if (id) {
      fetchCase(id)
    }
  }, [id])

  const handleAcceptResolution = async () => {
    setActionLoading(true)
    const result = await acceptResolution(id)
    setActionLoading(false)
    if (result.success) {
      // Case updated automatically in store
    }
  }

  const handleEscalate = async () => {
    setActionLoading(true)
    const result = await escalateCase(id)
    setActionLoading(false)
    if (result.success) {
      // Case updated automatically in store
    }
  }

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
        return <FileText className="w-5 h-5" />
      case 'AI_ANALYSIS':
        return <Clock className="w-5 h-5" />
      case 'RESPONSE_PENDING':
        return <AlertCircle className="w-5 h-5" />
      case 'UNDER_REVIEW':
        return <Eye className="w-5 h-5" />
      case 'RESOLVED':
        return <CheckCircle className="w-5 h-5" />
      case 'ESCALATED':
        return <AlertCircle className="w-5 h-5" />
      default:
        return <FileText className="w-5 h-5" />
    }
  }

  const resolutionLabel = (key) =>
    t(`caseDetail.resolutionLabels.${key}`, { defaultValue: key.replace(/_/g, ' ') })

  const downloadFile = (file) => {
    alert(t('caseDetail.downloadAlert', { name: file.originalName }))
  }

  if (isLoading && !currentCase) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-government-blue"></div>
            <p className="mt-4 text-gray-600">{t('caseDetail.loading')}</p>
          </div>
        </div>
      </div>
    )
  }

  if (error && !currentCase) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">{error}</div>
        </div>
      </div>
    )
  }

  if (!currentCase) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('caseDetail.notFound')}</h3>
            <Link to="/dashboard" className="btn-primary">
              {t('caseDetail.back')}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const createdDate = new Date(currentCase.createdAt).toLocaleDateString(dateLocale)

  return (
    <div className="min-h-screen bg-light-gray">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link to="/dashboard" className="btn-secondary inline-flex items-center space-x-2 mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span>{t('caseDetail.back')}</span>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {t('caseDetail.caseTitle', { id: currentCase.caseId })}
              </h1>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(currentCase.status)}
                  {getStatusBadge(currentCase.status)}
                </div>
                <span className="text-gray-600">{t('caseDetail.createdOn', { date: createdDate })}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">{t('caseDetail.parties')}</h2>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-government-blue mb-3">{t('caseDetail.complainant')}</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">{currentCase.complainant.name}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p>{currentCase.complainant.email}</p>
                        <p>{currentCase.complainant.mobile}</p>
                        <p>{currentCase.complainant.address}</p>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium text-red-600 mb-3">{t('caseDetail.respondent')}</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="text-sm">{currentCase.respondent.name}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p>{currentCase.respondent.email}</p>
                        <p>{currentCase.respondent.mobile}</p>
                        <p>{currentCase.respondent.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">{t('caseDetail.disputeDetails')}</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">{t('caseDetail.disputeType')}</h3>
                    <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      {t(`disputeTypes.${currentCase.disputeType}`)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-medium mb-2">{t('caseDetail.description')}</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{currentCase.description}</p>
                  </div>
                </div>
              </div>
            </div>

            {currentCase.evidenceFiles && currentCase.evidenceFiles.length > 0 && (
              <div className="card">
                <div className="p-6">
                  <h2 className="text-lg font-semibold mb-4">{t('caseDetail.evidenceDocs')}</h2>
                  <div className="space-y-3">
                    {currentCase.evidenceFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                        <div className="flex items-center space-x-3">
                          <FileText className="w-5 h-5 text-gray-500" />
                          <div>
                            <p className="font-medium text-sm">{file.originalName}</p>
                            <p className="text-xs text-gray-500">
                              {(file.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadFile(file)}
                          className="text-government-blue hover:text-blue-800"
                          aria-label={t('caseDetail.download')}
                        >
                          <Download className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentCase.aiAnalysis && (
              <div className="card">
                <div className="p-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <Scale className="w-5 h-5 text-government-blue" />
                    <h2 className="text-lg font-semibold">{t('caseDetail.aiJudgeTitle')}</h2>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-medium mb-2">{t('caseDetail.summary')}</h3>
                      <p className="text-gray-700">{currentCase.aiAnalysis.summary}</p>
                    </div>
                    <div>
                      <h3 className="font-medium mb-2">{t('caseDetail.recommendation')}</h3>
                      <p className="text-gray-700">{currentCase.aiAnalysis.decision}</p>
                    </div>
                    <div>
                      <h3 className="font-medium mb-2">{t('caseDetail.resolutionType')}</h3>
                      <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                        {resolutionLabel(currentCase.aiAnalysis.resolution)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium mb-2">{t('caseDetail.confidenceScore')}</h3>
                      <div className="flex items-center space-x-3">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-government-blue h-2 rounded-full"
                            style={{ width: `${currentCase.aiAnalysis.confidence}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{currentCase.aiAnalysis.confidence}%</span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {t('caseDetail.analyzedOn', {
                        date: new Date(currentCase.aiAnalysis.analyzedAt).toLocaleString(dateLocale)
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentCase.responses && currentCase.responses.length > 0 && (
              <div className="card">
                <div className="p-6">
                  <h2 className="text-lg font-semibold mb-4">{t('caseDetail.responses')}</h2>
                  <div className="space-y-4">
                    {currentCase.responses.map((response, index) => (
                      <div key={index} className="border-l-4 border-government-blue pl-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">{response.respondentName}</h3>
                          <span className="text-sm text-gray-500">
                            {new Date(response.submittedAt).toLocaleDateString(dateLocale)}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-2">{response.response}</p>
                        {response.evidenceFiles && response.evidenceFiles.length > 0 && (
                          <div className="mt-2">
                            <h4 className="text-sm font-medium mb-2">{t('caseDetail.attachedDocs')}</h4>
                            <div className="space-y-2">
                              {response.evidenceFiles.map((file, fileIndex) => (
                                <div key={fileIndex} className="flex items-center space-x-2 text-sm">
                                  <FileText className="w-4 h-4 text-gray-500" />
                                  <span>{file.originalName}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="card">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">{t('caseDetail.caseTimeline')}</h2>
                <div className="space-y-4">
                  {currentCase.timeline.map((event, index) => (
                    <div key={index} className="flex space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-government-blue text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {index + 1}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="bg-gray-50 p-3 rounded">
                          <h4 className="font-medium text-sm">{event.action}</h4>
                          <p className="text-gray-600 text-sm mt-1">{event.description}</p>
                          <div className="text-xs text-gray-500 mt-2">
                            {event.performedBy} • {new Date(event.timestamp).toLocaleString(dateLocale)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {(currentCase.status === 'RESPONSE_PENDING' ||
              (currentCase.aiAnalysis && currentCase.status === 'RESPONSE_PENDING')) && (
              <div className="card">
                <div className="p-6">
                  <h2 className="text-lg font-semibold mb-4">{t('caseDetail.actions')}</h2>
                  <div className="space-y-3">
                    {currentCase.aiAnalysis && (
                      <button
                        type="button"
                        onClick={handleAcceptResolution}
                        disabled={actionLoading}
                        className="w-full btn-success disabled:opacity-50"
                      >
                        {actionLoading ? t('caseDetail.processing') : t('caseDetail.acceptAi')}
                      </button>
                    )}
                    <Link to={`/case/${id}/respond`} className="w-full btn-secondary block text-center">
                      {t('caseDetail.submitResponse')}
                    </Link>
                    {currentCase.aiAnalysis && (
                      <button
                        type="button"
                        onClick={handleEscalate}
                        disabled={actionLoading}
                        className="w-full btn-danger disabled:opacity-50"
                      >
                        {actionLoading ? t('caseDetail.processing') : t('caseDetail.escalateAdmin')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {currentCase.finalDecision && (
              <div className="card">
                <div className="p-6">
                  <h2 className="text-lg font-semibold mb-4">{t('caseDetail.finalDecision')}</h2>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.decisionLabel')}</h3>
                      <p className="font-medium">{currentCase.finalDecision.decision}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.reasoning')}</h3>
                      <p className="text-gray-700 text-sm">{currentCase.finalDecision.reasoning}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.decidedBy')}</h3>
                      <p className="text-sm">{currentCase.finalDecision.decidedBy}</p>
                    </div>
                    <div>
                      <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.date')}</h3>
                      <p className="text-sm">
                        {new Date(currentCase.finalDecision.decidedAt).toLocaleDateString(dateLocale)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="card">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">{t('caseDetail.caseInfo')}</h2>
                <div className="space-y-3">
                  <div>
                    <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.caseId')}</h3>
                    <p className="font-mono">{currentCase.caseId}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.status')}</h3>
                    {getStatusBadge(currentCase.status)}
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.created')}</h3>
                    <p className="text-sm">{new Date(currentCase.createdAt).toLocaleString(dateLocale)}</p>
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-gray-500 mb-1">{t('caseDetail.lastUpdated')}</h3>
                    <p className="text-sm">{new Date(currentCase.updatedAt).toLocaleString(dateLocale)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CaseDetail
