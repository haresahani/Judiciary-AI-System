import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Scale, FileText, Users, Shield } from 'lucide-react'

const Navbar = () => {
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
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Scale className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold">NyayaAI</h1>
                <p className="text-xs opacity-90">Government of India</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/dashboard"
              className={`px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                isActive('/dashboard') 
                  ? 'bg-blue-800 text-white' 
                  : 'text-blue-100 hover:bg-blue-700 hover:text-white'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/file-case"
              className={`px-3 py-2 rounded-sm text-sm font-medium transition-colors ${
                isActive('/file-case') 
                  ? 'bg-blue-800 text-white' 
                  : 'text-blue-100 hover:bg-blue-700 hover:text-white'
              }`}
            >
              File Case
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
                Admin Panel
              </Link>
            )}
          </nav>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="text-right">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs opacity-75">{user?.role}</p>
              </div>
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-blue-100 hover:text-white transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
