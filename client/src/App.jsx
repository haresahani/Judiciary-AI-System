import React, { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import FileCase from './pages/FileCase'
import CaseDetail from './pages/CaseDetail'
import Response from './pages/Response'
import AdminLayout from './pages/admin/AdminLayout'
import AdminQueue from './pages/admin/AdminQueue'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminReports from './pages/admin/AdminReports'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const { user, initializeAuth } = useAuthStore()
  const location = useLocation()
  const hideNavbar = location.pathname.startsWith('/admin')

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  return (
    <div className="min-h-screen bg-light-gray">
      {user && !hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/file-case" element={
          <ProtectedRoute>
            <FileCase />
          </ProtectedRoute>
        } />
        <Route path="/case/:id" element={
          <ProtectedRoute>
            <CaseDetail />
          </ProtectedRoute>
        } />
        <Route path="/case/:id/respond" element={
          <ProtectedRoute>
            <Response />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute requireAdmin={true}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="queue" replace />} />
          <Route path="queue" element={<AdminQueue />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
