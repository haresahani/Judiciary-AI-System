import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCaseStore } from '../store/caseStore'
import { Upload, X, FileText } from 'lucide-react'

const FileCase = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { createCase, isLoading, error } = useCaseStore()

  const [formData, setFormData] = useState({
    complainant: {
      name: '',
      email: '',
      mobile: '',
      address: ''
    },
    respondent: {
      name: '',
      email: '',
      mobile: '',
      address: ''
    },
    disputeType: '',
    description: ''
  })

  const [evidenceFiles, setEvidenceFiles] = useState([])
  const [errors, setErrors] = useState({})

  const handleChange = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }))
    if (errors[`${section}.${field}`]) {
      setErrors((prev) => ({
        ...prev,
        [`${section}.${field}`]: ''
      }))
    }
  }

  const handleDisputeTypeChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      disputeType: value
    }))
    if (errors.disputeType) {
      setErrors((prev) => ({
        ...prev,
        disputeType: ''
      }))
    }
  }

  const handleDescriptionChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      description: value
    }))
    if (errors.description) {
      setErrors((prev) => ({
        ...prev,
        description: ''
      }))
    }
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    const validFiles = files.filter((file) => {
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain'
      ]
      const isValidType = allowedTypes.includes(file.type)
      const isValidSize = file.size <= 5 * 1024 * 1024

      if (!isValidType) {
        alert(t('fileCase.invalidType', { name: file.name }))
        return false
      }
      if (!isValidSize) {
        alert(t('fileCase.tooLarge', { name: file.name }))
        return false
      }
      return true
    })

    setEvidenceFiles((prev) => [...prev, ...validFiles].slice(0, 5))
  }

  const removeFile = (index) => {
    setEvidenceFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const validateForm = () => {
    const e = {}
    const err = 'fileCase.errors'

    if (!formData.complainant.name.trim()) {
      e['complainant.name'] = t(`${err}.complainantName`)
    }
    if (!formData.complainant.email.trim()) {
      e['complainant.email'] = t(`${err}.complainantEmailReq`)
    } else if (!/\S+@\S+\.\S+/.test(formData.complainant.email)) {
      e['complainant.email'] = t(`${err}.complainantEmailInv`)
    }
    if (!formData.complainant.mobile.trim()) {
      e['complainant.mobile'] = t(`${err}.complainantMobileReq`)
    } else if (!/^[6-9]\d{9}$/.test(formData.complainant.mobile)) {
      e['complainant.mobile'] = t(`${err}.complainantMobileInv`)
    }
    if (!formData.complainant.address.trim()) {
      e['complainant.address'] = t(`${err}.complainantAddr`)
    }

    if (!formData.respondent.name.trim()) {
      e['respondent.name'] = t(`${err}.respondentName`)
    }
    if (!formData.respondent.email.trim()) {
      e['respondent.email'] = t(`${err}.respondentEmailReq`)
    } else if (!/\S+@\S+\.\S+/.test(formData.respondent.email)) {
      e['respondent.email'] = t(`${err}.respondentEmailInv`)
    }
    if (!formData.respondent.mobile.trim()) {
      e['respondent.mobile'] = t(`${err}.respondentMobileReq`)
    } else if (!/^[6-9]\d{9}$/.test(formData.respondent.mobile)) {
      e['respondent.mobile'] = t(`${err}.respondentMobileInv`)
    }
    if (!formData.respondent.address.trim()) {
      e['respondent.address'] = t(`${err}.respondentAddr`)
    }

    if (!formData.disputeType) {
      e.disputeType = t(`${err}.disputeType`)
    }
    if (!formData.description.trim()) {
      e.description = t(`${err}.descriptionReq`)
    } else if (formData.description.length > 5000) {
      e.description = t(`${err}.descriptionLong`)
    }

    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const newErrors = validateForm()
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const caseData = {
      ...formData,
      evidenceFiles
    }

    const result = await createCase(caseData)
    if (result.success) {
      navigate(`/case/${result.case._id}`)
    }
  }

  const getFieldError = (field) => errors[field] || ''

  const disputeCodes = [
    'CONSUMER_DISPUTE',
    'PROPERTY_DISPUTE',
    'EMPLOYMENT_DISPUTE',
    'CONTRACT_DISPUTE',
    'FAMILY_DISPUTE',
    'FINANCIAL_DISPUTE',
    'OTHER'
  ]

  return (
    <div className="min-h-screen bg-light-gray">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('fileCase.title')}</h1>
          <p className="text-gray-600">{t('fileCase.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">{t('fileCase.complainantSection')}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">{t('fileCase.fullName')}</label>
                  <input
                    type="text"
                    value={formData.complainant.name}
                    onChange={(e) => handleChange('complainant', 'name', e.target.value)}
                    className={`input-field ${getFieldError('complainant.name') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderName')}
                  />
                  {getFieldError('complainant.name') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.name')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">{t('fileCase.email')}</label>
                  <input
                    type="email"
                    value={formData.complainant.email}
                    onChange={(e) => handleChange('complainant', 'email', e.target.value)}
                    className={`input-field ${getFieldError('complainant.email') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderEmail')}
                  />
                  {getFieldError('complainant.email') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.email')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">{t('fileCase.mobile')}</label>
                  <input
                    type="tel"
                    value={formData.complainant.mobile}
                    onChange={(e) =>
                      handleChange('complainant', 'mobile', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    className={`input-field ${getFieldError('complainant.mobile') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderMobile')}
                    maxLength={10}
                  />
                  {getFieldError('complainant.mobile') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.mobile')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">{t('fileCase.address')}</label>
                  <input
                    type="text"
                    value={formData.complainant.address}
                    onChange={(e) => handleChange('complainant', 'address', e.target.value)}
                    className={`input-field ${getFieldError('complainant.address') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderAddress')}
                  />
                  {getFieldError('complainant.address') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.address')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">{t('fileCase.respondentSection')}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">{t('fileCase.fullName')}</label>
                  <input
                    type="text"
                    value={formData.respondent.name}
                    onChange={(e) => handleChange('respondent', 'name', e.target.value)}
                    className={`input-field ${getFieldError('respondent.name') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderName')}
                  />
                  {getFieldError('respondent.name') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.name')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">{t('fileCase.email')}</label>
                  <input
                    type="email"
                    value={formData.respondent.email}
                    onChange={(e) => handleChange('respondent', 'email', e.target.value)}
                    className={`input-field ${getFieldError('respondent.email') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderEmail')}
                  />
                  {getFieldError('respondent.email') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.email')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">{t('fileCase.mobile')}</label>
                  <input
                    type="tel"
                    value={formData.respondent.mobile}
                    onChange={(e) =>
                      handleChange('respondent', 'mobile', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    className={`input-field ${getFieldError('respondent.mobile') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderMobile')}
                    maxLength={10}
                  />
                  {getFieldError('respondent.mobile') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.mobile')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">{t('fileCase.address')}</label>
                  <input
                    type="text"
                    value={formData.respondent.address}
                    onChange={(e) => handleChange('respondent', 'address', e.target.value)}
                    className={`input-field ${getFieldError('respondent.address') ? 'border-red-500' : ''}`}
                    placeholder={t('fileCase.placeholderAddress')}
                  />
                  {getFieldError('respondent.address') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.address')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">{t('fileCase.disputeSection')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="label-field">{t('fileCase.disputeType')}</label>
                  <select
                    value={formData.disputeType}
                    onChange={(e) => handleDisputeTypeChange(e.target.value)}
                    className={`input-field ${getFieldError('disputeType') ? 'border-red-500' : ''}`}
                  >
                    <option value="">{t('fileCase.selectDisputeType')}</option>
                    {disputeCodes.map((code) => (
                      <option key={code} value={code}>
                        {t(`disputeTypes.${code}`)}
                      </option>
                    ))}
                  </select>
                  {getFieldError('disputeType') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('disputeType')}</p>
                  )}
                </div>

                <div>
                  <label className="label-field">{t('fileCase.description')}</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    className={`input-field ${getFieldError('description') ? 'border-red-500' : ''}`}
                    rows={6}
                    placeholder={t('fileCase.descPlaceholder')}
                    maxLength={5000}
                  />
                  <div className="text-sm text-gray-600 mt-1">
                    {t('fileCase.chars', { count: formData.description.length })}
                  </div>
                  {getFieldError('description') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('description')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">{t('fileCase.evidenceSection')}</h2>
              <div className="space-y-4">
                <div>
                  <label className="label-field">{t('fileCase.uploadLabel')}</label>
                  <div className="border-2 border-dashed border-border-gray rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">{t('fileCase.uploadHint')}</p>
                    <p className="text-sm text-gray-500 mb-4">{t('fileCase.uploadTypes')}</p>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload" className="btn-secondary cursor-pointer">
                      {t('fileCase.selectFiles')}
                    </label>
                  </div>
                </div>

                {evidenceFiles.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-2">{t('fileCase.selectedFiles')}</h3>
                    <div className="space-y-2">
                      {evidenceFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                          <div className="flex items-center space-x-3">
                            <FileText className="w-5 h-5 text-gray-500" />
                            <div>
                              <p className="font-medium text-sm">{file.name}</p>
                              <p className="text-xs text-gray-500">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">{error}</div>
          )}

          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('fileCase.submitting') : t('fileCase.submitCase')}
            </button>
            <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FileCase
