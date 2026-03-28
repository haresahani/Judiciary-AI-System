/** Must match server `server/constants/indianLanguages.js` codes */
export const INDIAN_LANGUAGES = [
  { code: 'en-IN', label: 'English' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml', label: 'Malayalam (മലയാളം)' },
  { code: 'pa', label: 'Punjabi (ਪੰਜਾਬੀ)' },
  { code: 'or', label: 'Odia (ଓଡ଼ିଆ)' },
  { code: 'as', label: 'Assamese (অসমীয়া)' },
  { code: 'ur', label: 'Urdu (اردو)' },
  { code: 'ne', label: 'Nepali (नेपाली)' },
  { code: 'kok', label: 'Konkani' },
  { code: 'mni', label: 'Manipuri (Meitei)' },
  { code: 'sat', label: 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)' },
  { code: 'sd', label: 'Sindhi' },
  { code: 'doi', label: 'Dogri (डोगरी)' },
  { code: 'brx', label: 'Bodo' },
  { code: 'ks', label: 'Kashmiri' },
  { code: 'mai', label: 'Maithili (मैथिली)' }
]

export const DEFAULT_LANGUAGE = 'en-IN'

export function languageLabel(code) {
  const found = INDIAN_LANGUAGES.find((l) => l.code === code)
  return found ? found.label : code || DEFAULT_LANGUAGE
}
