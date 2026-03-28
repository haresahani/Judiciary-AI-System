import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/authStore'
import { LanguagePicker } from './LanguagePicker'
import { Scale } from 'lucide-react'

const Navbar = () => {
  const { t } = useTranslation()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const isActive = (path) =>
    path === '/admin' ? location.pathname.startsWith('/admin') : location.pathname === path

  return (
    <header className="header-bar">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Scale className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold">{t('common.appName')}</h1>
                <p className="text-xs opacity-90">{t('common.govt')}</p>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/dashboard"
              className={`px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                isActive('/dashboard')
                  ? 'bg-blue-800 text-white'
                  : 'text-blue-100 hover:bg-blue-700 hover:text-white'
              }`}
            >
              {t('nav.dashboard')}
            </Link>
            <Link
              to="/file-case"
              className={`px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                isActive('/file-case')
                  ? 'bg-blue-800 text-white'
                  : 'text-blue-100 hover:bg-blue-700 hover:text-white'
              }`}
            >
              {t('nav.fileCase')}
            </Link>
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin/queue"
                className={`px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                  isActive('/admin')
                    ? 'bg-blue-800 text-white'
                    : 'text-blue-100 hover:bg-blue-700 hover:text-white'
                }`}
              >
                {t('nav.adminPanel')}
              </Link>
            )}
          </nav>

          <div className="flex items-center space-x-3 sm:space-x-4 flex-wrap justify-end gap-y-2">
            <LanguagePicker variant="light" />
            <div className="flex items-center space-x-2">
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs opacity-75">{user?.role ? t(`roles.${user.role}`) : ''}</p>
              </div>
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm text-blue-100 hover:text-white transition-colors"
            >
              {t('nav.logout')}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
