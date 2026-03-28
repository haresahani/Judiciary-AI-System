import React, { useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useAdminStore } from '../../store/adminStore'

const navLinkClass = ({ isActive }) =>
  `block px-3 py-2 text-sm border-l-2 ${
    isActive
      ? 'border-government-blue bg-gray-100 font-semibold text-gray-900'
      : 'border-transparent text-gray-700 hover:bg-gray-50'
  }`

const AdminLayout = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  useEffect(() => {
    useAdminStore.getState().fetchCases()
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      useAdminStore.getState().fetchCases({ silent: true })
      useAdminStore.getState().refreshSelectedCase()
    }, 10000)
    return () => clearInterval(id)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 text-gray-900">
      <header className="bg-government-blue text-white border-b-4 border-blue-900 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 max-w-[1600px] mx-auto">
          <div>
            <h1 className="text-lg font-bold tracking-wide">NyayaAI</h1>
            <p className="text-xs opacity-90">Level 1+ Judiciary — Administrative Review</p>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:inline">
              Officer: <strong>{user?.name}</strong>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1 bg-blue-900 border border-blue-950 rounded-sm hover:bg-blue-950"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 max-w-[1600px] mx-auto w-full">
        <aside className="w-52 shrink-0 bg-white border-r border-border-gray py-4">
          <p className="px-3 text-xs font-semibold text-gray-500 uppercase mb-2">Menu</p>
          <nav className="space-y-0.5">
            <NavLink to="/admin/queue" className={navLinkClass}>
              Case Queue
            </NavLink>
            <NavLink to="/admin/analytics" className={navLinkClass}>
              Analytics
            </NavLink>
            <NavLink to="/admin/reports" className={navLinkClass}>
              Reports
            </NavLink>
          </nav>
          <div className="mt-8 px-3 pt-4 border-t border-border-gray text-xs text-gray-500">
            Data refreshes every 10 seconds on Queue.
          </div>
        </aside>

        <main className="flex-1 min-w-0 overflow-auto p-4">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
