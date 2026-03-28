import { CASE_STATUSES, DISPUTE_TYPES } from './constants'

// Format date to Indian format
export const formatDate = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

// Format date and time to Indian format
export const formatDateTime = (date) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Format file size
export const formatFileSize = (bytes) => {
  if (!bytes) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Validate mobile number
export const validateMobile = (mobile) => {
  const mobileRegex = /^[6-9]\d{9}$/
  return mobileRegex.test(mobile.toString())
}

// Validate email
export const validateEmail = (email) => {
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
  return emailRegex.test(email)
}

// Generate case ID
export const generateCaseId = () => {
  const year = new Date().getFullYear()
  const random = Math.floor(100000 + Math.random() * 900000)
  return `NYA-${year}-${random}`
}

// Get status display text
export const getStatusText = (status) => {
  return status ? status.replace('_', ' ') : 'Unknown'
}

// Get dispute type display text
export const getDisputeTypeText = (type) => {
  return type ? type.replace('_', ' ') : 'Unknown'
}

// Calculate days between two dates
export const daysBetween = (date1, date2) => {
  const oneDay = 24 * 60 * 60 * 1000
  const firstDate = new Date(date1)
  const secondDate = new Date(date2)
  return Math.round(Math.abs((firstDate - secondDate) / oneDay))
}

// Check if case is old (more than 30 days)
export const isCaseOld = (createdAt) => {
  return daysBetween(createdAt, new Date()) > 30
}

// Truncate text
export const truncateText = (text, maxLength) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substr(0, maxLength) + '...'
}

// Capitalize first letter of each word
export const capitalizeWords = (str) => {
  if (!str) return ''
  return str.replace(/\b\w/g, char => char.toUpperCase())
}

// Get file extension
export const getFileExtension = (filename) => {
  if (!filename) return ''
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2)
}

// Check if file is image
export const isImageFile = (filename) => {
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif']
  const extension = getFileExtension(filename).toLowerCase()
  return imageExtensions.includes(extension)
}

// Check if file is PDF
export const isPdfFile = (filename) => {
  return getFileExtension(filename).toLowerCase() === 'pdf'
}

// Check if file is document
export const isDocumentFile = (filename) => {
  const docExtensions = ['doc', 'docx', 'txt']
  const extension = getFileExtension(filename).toLowerCase()
  return docExtensions.includes(extension)
}

// Get file icon based on type
export const getFileIcon = (filename) => {
  if (isImageFile(filename)) return '🖼️'
  if (isPdfFile(filename)) return '📄'
  if (isDocumentFile(filename)) return '📝'
  return '📎'
}

// Debounce function
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Generate random color
export const generateColor = () => {
  const colors = [
    '#1e3a8a', '#dc2626', '#16a34a', '#ca8a04', '#9333ea',
    '#0891b2', '#ea580c', '#be123c', '#166534', '#7c3aed'
  ]
  return colors[Math.floor(Math.random() * colors.length)]
}

// Copy to clipboard
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    console.error('Failed to copy text: ', err)
    return false
  }
}

// Download file
export const downloadFile = (url, filename) => {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Get initials from name
export const getInitials = (name) => {
  if (!name) return '?'
  const words = name.trim().split(' ')
  if (words.length === 1) {
    return words[0].charAt(0).toUpperCase()
  }
  return words[0].charAt(0).toUpperCase() + words[words.length - 1].charAt(0).toUpperCase()
}

// Validate form field
export const validateField = (value, rules) => {
  const errors = []

  if (rules.required && (!value || value.trim() === '')) {
    errors.push('This field is required')
  }

  if (rules.minLength && value && value.length < rules.minLength) {
    errors.push(`Minimum ${rules.minLength} characters required`)
  }

  if (rules.maxLength && value && value.length > rules.maxLength) {
    errors.push(`Maximum ${rules.maxLength} characters allowed`)
  }

  if (rules.email && value && !validateEmail(value)) {
    errors.push('Invalid email address')
  }

  if (rules.mobile && value && !validateMobile(value)) {
    errors.push('Invalid mobile number')
  }

  if (rules.pattern && value && !rules.pattern.test(value)) {
    errors.push(rules.message || 'Invalid format')
  }

  return errors
}

// Sort array by key
export const sortByKey = (array, key, order = 'asc') => {
  return [...array].sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1
    } else {
      return a[key] < b[key] ? 1 : -1
    }
  })
}

// Filter array by search term
export const filterBySearch = (array, searchTerm, keys) => {
  if (!searchTerm) return array
  
  return array.filter(item => {
    return keys.some(key => {
      const value = item[key]
      return value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    })
  })
}
