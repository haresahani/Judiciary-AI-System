import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCaseStore } from '../store/caseStore'
import { Upload, X, FileText } from 'lucide-react'

const FileCase = () => {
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
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }))
    if (errors[`${section}.${field}`]) {
      setErrors(prev => ({
        ...prev,
        [`${section}.${field}`]: ''
      }))
    }
  }

  const handleDisputeTypeChange = (value) => {
    setFormData(prev => ({
      ...prev,
      disputeType: value
    }))
    if (errors.disputeType) {
      setErrors(prev => ({
        ...prev,
        disputeType: ''
      }))
    }
  }

  const handleDescriptionChange = (value) => {
    setFormData(prev => ({
      ...prev,
      description: value
    }))
    if (errors.description) {
      setErrors(prev => ({
        ...prev,
        description: ''
      }))
    }
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    const validFiles = files.filter(file => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 
                           'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                           'text/plain']
      const isValidType = allowedTypes.includes(file.type)
      const isValidSize = file.size <= 5 * 1024 * 1024 // 5MB
      
      if (!isValidType) {
        alert(`${file.name} is not a valid file type. Only images, PDFs, and documents are allowed.`)
        return false
      }
      if (!isValidSize) {
        alert(`${file.name} is too large. Maximum file size is 5MB.`)
        return false
      }
      return true
    })

    setEvidenceFiles(prev => [...prev, ...validFiles].slice(0, 5)) // Max 5 files
  }

  const removeFile = (index) => {
    setEvidenceFiles(prev => prev.filter((_, i) => i !== index))
  }

  const validateForm = () => {
    const newErrors = {}

    // Validate complainant
    if (!formData.complainant.name.trim()) {
      newErrors['complainant.name'] = 'Complainant name is required'
    }
    if (!formData.complainant.email.trim()) {
      newErrors['complainant.email'] = 'Complainant email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.complainant.email)) {
      newErrors['complainant.email'] = 'Complainant email is invalid'
    }
    if (!formData.complainant.mobile.trim()) {
      newErrors['complainant.mobile'] = 'Complainant mobile is required'
    } else if (!/^[6-9]\d{9}$/.test(formData.complainant.mobile)) {
      newErrors['complainant.mobile'] = 'Complainant mobile must be 10 digits'
    }
    if (!formData.complainant.address.trim()) {
      newErrors['complainant.address'] = 'Complainant address is required'
    }

    // Validate respondent
    if (!formData.respondent.name.trim()) {
      newErrors['respondent.name'] = 'Respondent name is required'
    }
    if (!formData.respondent.email.trim()) {
      newErrors['respondent.email'] = 'Respondent email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.respondent.email)) {
      newErrors['respondent.email'] = 'Respondent email is invalid'
    }
    if (!formData.respondent.mobile.trim()) {
      newErrors['respondent.mobile'] = 'Respondent mobile is required'
    } else if (!/^[6-9]\d{9}$/.test(formData.respondent.mobile)) {
      newErrors['respondent.mobile'] = 'Respondent mobile must be 10 digits'
    }
    if (!formData.respondent.address.trim()) {
      newErrors['respondent.address'] = 'Respondent address is required'
    }

    // Validate dispute
    if (!formData.disputeType) {
      newErrors.disputeType = 'Dispute type is required'
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    } else if (formData.description.length > 5000) {
      newErrors.description = 'Description cannot exceed 5000 characters'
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

    const caseData = {
      ...formData,
      evidenceFiles
    }

    const result = await createCase(caseData)
    if (result.success) {
      navigate(`/case/${result.case._id}`)
    }
  }

  const getFieldError = (field) => {
    return errors[field] || ''
  }

  return (
    <div className="min-h-screen bg-light-gray">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">File a New Case</h1>
          <p className="text-gray-600">Please provide complete and accurate information</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Complainant Details */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Complainant Details</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Full Name *</label>
                  <input
                    type="text"
                    value={formData.complainant.name}
                    onChange={(e) => handleChange('complainant', 'name', e.target.value)}
                    className={`input-field ${getFieldError('complainant.name') ? 'border-red-500' : ''}`}
                    placeholder="Enter full name"
                  />
                  {getFieldError('complainant.name') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.name')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">Email Address *</label>
                  <input
                    type="email"
                    value={formData.complainant.email}
                    onChange={(e) => handleChange('complainant', 'email', e.target.value)}
                    className={`input-field ${getFieldError('complainant.email') ? 'border-red-500' : ''}`}
                    placeholder="Enter email address"
                  />
                  {getFieldError('complainant.email') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.email')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">Mobile Number *</label>
                  <input
                    type="tel"
                    value={formData.complainant.mobile}
                    onChange={(e) => handleChange('complainant', 'mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className={`input-field ${getFieldError('complainant.mobile') ? 'border-red-500' : ''}`}
                    placeholder="Enter 10-digit mobile number"
                    maxLength={10}
                  />
                  {getFieldError('complainant.mobile') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.mobile')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">Address *</label>
                  <input
                    type="text"
                    value={formData.complainant.address}
                    onChange={(e) => handleChange('complainant', 'address', e.target.value)}
                    className={`input-field ${getFieldError('complainant.address') ? 'border-red-500' : ''}`}
                    placeholder="Enter complete address"
                  />
                  {getFieldError('complainant.address') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('complainant.address')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Respondent Details */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Respondent Details</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="label-field">Full Name *</label>
                  <input
                    type="text"
                    value={formData.respondent.name}
                    onChange={(e) => handleChange('respondent', 'name', e.target.value)}
                    className={`input-field ${getFieldError('respondent.name') ? 'border-red-500' : ''}`}
                    placeholder="Enter full name"
                  />
                  {getFieldError('respondent.name') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.name')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">Email Address *</label>
                  <input
                    type="email"
                    value={formData.respondent.email}
                    onChange={(e) => handleChange('respondent', 'email', e.target.value)}
                    className={`input-field ${getFieldError('respondent.email') ? 'border-red-500' : ''}`}
                    placeholder="Enter email address"
                  />
                  {getFieldError('respondent.email') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.email')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">Mobile Number *</label>
                  <input
                    type="tel"
                    value={formData.respondent.mobile}
                    onChange={(e) => handleChange('respondent', 'mobile', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className={`input-field ${getFieldError('respondent.mobile') ? 'border-red-500' : ''}`}
                    placeholder="Enter 10-digit mobile number"
                    maxLength={10}
                  />
                  {getFieldError('respondent.mobile') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.mobile')}</p>
                  )}
                </div>
                <div>
                  <label className="label-field">Address *</label>
                  <input
                    type="text"
                    value={formData.respondent.address}
                    onChange={(e) => handleChange('respondent', 'address', e.target.value)}
                    className={`input-field ${getFieldError('respondent.address') ? 'border-red-500' : ''}`}
                    placeholder="Enter complete address"
                  />
                  {getFieldError('respondent.address') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('respondent.address')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Dispute Details */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Dispute Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="label-field">Dispute Type *</label>
                  <select
                    value={formData.disputeType}
                    onChange={(e) => handleDisputeTypeChange(e.target.value)}
                    className={`input-field ${getFieldError('disputeType') ? 'border-red-500' : ''}`}
                  >
                    <option value="">Select dispute type</option>
                    <option value="CONSUMER_DISPUTE">Consumer Dispute</option>
                    <option value="PROPERTY_DISPUTE">Property Dispute</option>
                    <option value="EMPLOYMENT_DISPUTE">Employment Dispute</option>
                    <option value="CONTRACT_DISPUTE">Contract Dispute</option>
                    <option value="FAMILY_DISPUTE">Family Dispute</option>
                    <option value="FINANCIAL_DISPUTE">Financial Dispute</option>
                    <option value="OTHER">Other</option>
                  </select>
                  {getFieldError('disputeType') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('disputeType')}</p>
                  )}
                </div>

                <div>
                  <label className="label-field">Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    className={`input-field ${getFieldError('description') ? 'border-red-500' : ''}`}
                    rows={6}
                    placeholder="Provide detailed description of your dispute (maximum 5000 characters)"
                    maxLength={5000}
                  />
                  <div className="text-sm text-gray-600 mt-1">
                    {formData.description.length}/5000 characters
                  </div>
                  {getFieldError('description') && (
                    <p className="text-red-600 text-sm mt-1">{getFieldError('description')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Evidence Files */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Evidence Documents</h2>
              <div className="space-y-4">
                <div>
                  <label className="label-field">Upload Evidence (Optional)</label>
                  <div className="border-2 border-dashed border-border-gray rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      PDF, DOC, DOCX, TXT, JPG, PNG, GIF (Max 5MB per file, max 5 files)
                    </p>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="btn-secondary cursor-pointer"
                    >
                      Select Files
                    </label>
                  </div>
                </div>

                {evidenceFiles.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-2">Selected Files:</h3>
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

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Submitting...' : 'Submit Case'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FileCase
