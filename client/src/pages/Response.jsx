import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useCaseStore } from '../store/caseStore'
import { Upload, X, FileText, ArrowLeft } from 'lucide-react'

const Response = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentCase, isLoading, error, fetchCase, submitResponse } = useCaseStore()

  const [formData, setFormData] = useState({
    respondentName: '',
    response: ''
  })
  const [evidenceFiles, setEvidenceFiles] = useState([])
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (id) {
      fetchCase(id)
    }
  }, [id])

  useEffect(() => {
    if (currentCase) {
      setFormData(prev => ({
        ...prev,
        respondentName: currentCase.respondent.name
      }))
    }
  }, [currentCase])

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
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

    setEvidenceFiles(prev => [...prev, ...validFiles].slice(0, 3)) // Max 3 files
  }

  const removeFile = (index) => {
    setEvidenceFiles(prev => prev.filter((_, i) => i !== index))
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.respondentName.trim()) {
      newErrors.respondentName = 'Respondent name is required'
    }

    if (!formData.response.trim()) {
      newErrors.response = 'Response is required'
    } else if (formData.response.length > 5000) {
      newErrors.response = 'Response cannot exceed 5000 characters'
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

    const responseData = {
      ...formData,
      evidenceFiles
    }

    const result = await submitResponse(id, responseData)
    if (result.success) {
      navigate(`/case/${id}`)
    }
  }

  if (isLoading && !currentCase) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-government-blue"></div>
            <p className="mt-4 text-gray-600">Loading case details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error && !currentCase) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">
            {error}
          </div>
        </div>
      </div>
    )
  }

  if (!currentCase) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Case not found</h3>
            <Link to="/dashboard" className="btn-primary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (currentCase.status !== 'RESPONSE_PENDING') {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-sm">
            This case is not accepting responses at this time.
          </div>
          <div className="mt-4">
            <Link to={`/case/${id}`} className="btn-primary">
              Back to Case Details
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-light-gray">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link to={`/case/${id}`} className="btn-secondary inline-flex items-center space-x-2 mb-4">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Case Details</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Submit Response - Case {currentCase.caseId}
          </h1>
          <p className="text-gray-600">
            Provide your response to the complaint filed by {currentCase.complainant.name}
          </p>
        </div>

        {/* Case Summary */}
        <div className="card mb-6">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Case Summary</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-sm text-gray-500 mb-1">Complainant</h3>
                <p className="font-medium">{currentCase.complainant.name}</p>
              </div>
              <div>
                <h3 className="font-medium text-sm text-gray-500 mb-1">Dispute Type</h3>
                <p className="font-medium">{currentCase.disputeType.replace('_', ' ')}</p>
              </div>
              <div className="md:col-span-2">
                <h3 className="font-medium text-sm text-gray-500 mb-1">Complaint Summary</h3>
                <p className="text-gray-700 line-clamp-3">{currentCase.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Response Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Your Response</h2>
              <div className="space-y-4">
                <div>
                  <label className="label-field">Your Name *</label>
                  <input
                    type="text"
                    value={formData.respondentName}
                    onChange={(e) => handleChange('respondentName', e.target.value)}
                    className={`input-field ${errors.respondentName ? 'border-red-500' : ''}`}
                    placeholder="Enter your full name"
                    readOnly={!!currentCase.respondent.name}
                  />
                  {errors.respondentName && (
                    <p className="text-red-600 text-sm mt-1">{errors.respondentName}</p>
                  )}
                </div>

                <div>
                  <label className="label-field">Response *</label>
                  <textarea
                    value={formData.response}
                    onChange={(e) => handleChange('response', e.target.value)}
                    className={`input-field ${errors.response ? 'border-red-500' : ''}`}
                    rows={8}
                    placeholder="Provide your detailed response to the complaint. Be clear and specific in your answer."
                    maxLength={5000}
                  />
                  <div className="text-sm text-gray-600 mt-1">
                    {formData.response.length}/5000 characters
                  </div>
                  {errors.response && (
                    <p className="text-red-600 text-sm mt-1">{errors.response}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Supporting Documents */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Supporting Documents (Optional)</h2>
              <div className="space-y-4">
                <div>
                  <label className="label-field">Upload Evidence</label>
                  <div className="border-2 border-dashed border-border-gray rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      PDF, DOC, DOCX, TXT, JPG, PNG, GIF (Max 5MB per file, max 3 files)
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

          {/* Important Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-sm p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Important Notice</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Your response will be reviewed by the AI system and/or administrative staff</li>
              <li>• Provide accurate and truthful information</li>
              <li>• Supporting documents help strengthen your case</li>
              <li>• Once submitted, you cannot modify your response</li>
              <li>• False statements may have legal consequences</li>
            </ul>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">
              {error}
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex space-x-4">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Submitting...' : 'Submit Response'}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/case/${id}`)}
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

export default Response
