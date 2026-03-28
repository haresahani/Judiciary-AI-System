import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCaseStore } from '../store/caseStore'
import { useAuthStore } from '../store/authStore'
import { 
  FileText, 
  Users, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Search, 
  Filter,
  Eye,
  TrendingUp,
  Calendar
} from 'lucide-react'

const AdminPanel = () => {
  const { user } = useAuthStore()
  const { cases, isLoading, error, fetchAllCases } = useCaseStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    fetchAllCases(currentPage, statusFilter)
  }, [currentPage, statusFilter])

  const getStatusBadge = (status) => {
    const statusClasses = {
      'CREATED': 'status-created',
      'AI_ANALYSIS': 'status-ai-analysis',
      'RESPONSE_PENDING': 'status-response-pending',
      'UNDER_REVIEW': 'status-under-review',
      'RESOLVED': 'status-resolved',
      'ESCALATED': 'status-escalated'
    }
    
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-created'}`}>
        {status.replace('_', ' ')}
      </span>
    )
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'CREATED':
        return <FileText className="w-4 h-4" />
      case 'AI_ANALYSIS':
        return <Clock className="w-4 h-4" />
      case 'RESPONSE_PENDING':
        return <AlertCircle className="w-4 h-4" />
      case 'UNDER_REVIEW':
        return <Eye className="w-4 h-4" />
      case 'RESOLVED':
        return <CheckCircle className="w-4 h-4" />
      case 'ESCALATED':
        return <AlertCircle className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const filteredCases = cases.filter(caseItem => {
    const matchesSearch = searchTerm === '' || 
      caseItem.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.complainant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      caseItem.respondent.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === '' || caseItem.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  // Calculate statistics
  const stats = {
    total: cases.length,
    resolved: cases.filter(c => c.status === 'RESOLVED').length,
    escalated: cases.filter(c => c.status === 'ESCALATED').length,
    pending: cases.filter(c => c.status !== 'RESOLVED' && c.status !== 'ESCALATED').length
  }

  const disputeTypeColors = {
    'CONSUMER_DISPUTE': 'text-blue-600',
    'PROPERTY_DISPUTE': 'text-green-600',
    'EMPLOYMENT_DISPUTE': 'text-purple-600',
    'CONTRACT_DISPUTE': 'text-orange-600',
    'FAMILY_DISPUTE': 'text-pink-600',
    'FINANCIAL_DISPUTE': 'text-red-600',
    'OTHER': 'text-gray-600'
  }

  if (isLoading && cases.length === 0) {
    return (
      <div className="min-h-screen bg-light-gray">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-government-blue"></div>
            <p className="mt-4 text-gray-600">Loading admin dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-light-gray">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Panel</h1>
          <p className="text-gray-600">System administration and case management</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Total Cases</h3>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Pending Cases</h3>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Resolved Cases</h3>
                <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Escalated Cases</h3>
                <p className="text-2xl font-bold text-red-600">{stats.escalated}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">System Performance</h3>
                <p className="text-sm text-gray-600">AI accuracy and processing times</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">User Management</h3>
                <p className="text-sm text-gray-600">Manage system users and permissions</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold">Reports</h3>
                <p className="text-sm text-gray-600">Generate system and case reports</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="card p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by case ID, complainant, or respondent..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>
            <div className="md:w-48">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
              >
                <option value="">All Status</option>
                <option value="CREATED">Created</option>
                <option value="AI_ANALYSIS">AI Analysis</option>
                <option value="RESPONSE_PENDING">Response Pending</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="RESOLVED">Resolved</option>
                <option value="ESCALATED">Escalated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cases Table */}
        <div className="card">
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">All Cases</h2>
            
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm mb-4">
                {error}
              </div>
            )}

            {filteredCases.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No cases found</h3>
                <p className="text-gray-600">
                  {searchTerm || statusFilter ? 'Try adjusting your filters' : 'No cases in the system yet'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="table-header">
                      <th className="px-4 py-3 text-left">Case ID</th>
                      <th className="px-4 py-3 text-left">Complainant</th>
                      <th className="px-4 py-3 text-left">Respondent</th>
                      <th className="px-4 py-3 text-left">Dispute Type</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Created</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCases.map((caseItem) => (
                      <tr key={caseItem._id} className="table-row">
                        <td className="px-4 py-3">
                          <span className="font-medium text-government-blue">
                            {caseItem.caseId}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm">
                            <div className="font-medium">{caseItem.complainant.name}</div>
                            <div className="text-gray-600">{caseItem.complainant.email}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm">
                            <div className="font-medium">{caseItem.respondent.name}</div>
                            <div className="text-gray-600">{caseItem.respondent.email}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-sm font-medium ${disputeTypeColors[caseItem.disputeType]}`}>
                            {caseItem.disputeType.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(caseItem.status)}
                            {getStatusBadge(caseItem.status)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-600">
                            {new Date(caseItem.createdAt).toLocaleDateString('en-IN')}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Link
                            to={`/case/${caseItem._id}`}
                            className="btn-secondary text-sm"
                          >
                            View Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* System Information */}
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">System Information</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">AI Service Status</span>
                  <span className="text-green-600 font-medium">Operational</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Database Status</span>
                  <span className="text-green-600 font-medium">Connected</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Backup</span>
                  <span className="text-gray-900">Today, 2:00 AM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">System Version</span>
                  <span className="text-gray-900">v1.0.0</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="p-6">
              <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
              <div className="space-y-3">
                <div className="text-sm">
                  <div className="font-medium">New case filed</div>
                  <div className="text-gray-600">NYA-2024-123456 - Consumer Dispute</div>
                  <div className="text-xs text-gray-500">2 hours ago</div>
                </div>
                <div className="text-sm">
                  <div className="font-medium">Case resolved</div>
                  <div className="text-gray-600">NYA-2024-123450 - Contract Dispute</div>
                  <div className="text-xs text-gray-500">4 hours ago</div>
                </div>
                <div className="text-sm">
                  <div className="font-medium">Case escalated</div>
                  <div className="text-gray-600">NYA-2024-123445 - Property Dispute</div>
                  <div className="text-xs text-gray-500">6 hours ago</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminPanel
