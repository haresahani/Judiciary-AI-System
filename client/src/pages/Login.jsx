import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Scale, Eye, EyeOff } from 'lucide-react'

const Login = () => {
  const [formData, setFormData] = useState({
    login: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [captcha, setCaptcha] = useState('')
  const [generatedCaptcha, setGeneratedCaptcha] = useState('')
  const [captchaError, setCaptchaError] = useState('')

  const { login, isLoading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  // Generate simple captcha
  React.useEffect(() => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
    let result = ''
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setGeneratedCaptcha(result)
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    if (error) clearError()
    if (captchaError) setCaptchaError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (captcha.toLowerCase() !== generatedCaptcha.toLowerCase()) {
      setCaptchaError('Security code does not match. Please try again.')
      return
    }

    const result = await login(formData)
    if (result.success) {
      navigate('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-light-gray flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Scale className="w-10 h-10 text-government-blue" />
            <h1 className="text-2xl font-bold text-government-blue">NyayaAI</h1>
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Sign In</h2>
          <p className="text-gray-600 mt-2">Government of India Dispute Resolution</p>
        </div>

        {/* Login Form */}
        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email/Mobile */}
            <div>
              <label htmlFor="login" className="label-field">
                Email Address or Mobile Number
              </label>
              <input
                type="text"
                id="login"
                name="login"
                value={formData.login}
                onChange={handleChange}
                className="input-field"
                placeholder="Enter email or mobile number"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="label-field">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pr-10"
                  placeholder="Enter your password"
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
            </div>

            {/* Captcha */}
            <div>
              <label htmlFor="captcha" className="label-field">
                Security Code
              </label>
              <div className="space-y-3">
                <div className="bg-gray-100 p-3 rounded border border-border-gray">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg tracking-wider select-none">
                      {generatedCaptcha}
                    </span>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="text-sm text-government-blue hover:underline"
                    >
                      Refresh
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  id="captcha"
                  value={captcha}
                  onChange={(e) => {
                    setCaptcha(e.target.value)
                    if (captchaError) setCaptchaError('')
                  }}
                  className="input-field"
                  placeholder="Enter the security code above"
                  required
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">
                {error}
              </div>
            )}

            {/* Captcha Error Message */}
            {captchaError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm">
                {captchaError}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          {/* Links */}
          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-government-blue hover:underline font-medium">
                Register here
              </Link>
            </p>
            <p className="text-sm text-gray-600">
              <Link to="/forgot-password" className="text-government-blue hover:underline">
                Forgot Password?
              </Link>
            </p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-sm p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Security Notice</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• This is a secure government portal</li>
            <li>• Your data is protected with encryption</li>
            <li>• Never share your login credentials</li>
            <li>• Always log out after use</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Login
