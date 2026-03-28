import React, { useEffect, useState } from 'react'
import { useAdminStore } from '../../store/adminStore'
import { formatTimeSince, formatDisplayDate } from '../../utils/timeFormat'

function filePublicUrl(storedPath) {
  if (!storedPath) return ''
  const n = String(storedPath).replace(/\\/g, '/')
  const file = n.split('/').pop()
  return `/uploads/${file}`
}

function assignedLevelLabel(c) {
  if (c.status === 'ESCALATED') return 'Escalated (L1+)'
  if (c.assignedTo && (c.assignedTo.name || c.assignedTo.email)) {
    return `Admin: ${c.assignedTo.name || c.assignedTo.email}`
  }
  return 'AI Level 0'
}

function statusBadgeClass(status) {
  const map = {
    CREATED: 'bg-gray-200 text-gray-900',
    AI_ANALYSIS: 'bg-blue-100 text-blue-900',
    RESPONSE_PENDING: 'bg-yellow-100 text-yellow-900',
    UNDER_REVIEW: 'bg-purple-100 text-purple-900',
    RESOLVED: 'bg-green-100 text-green-900',
    ESCALATED: 'bg-red-200 text-red-900 font-semibold'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

function priorityBadgeClass(p) {
  if (p === 'HIGH') return 'bg-red-100 text-red-900 font-semibold border border-red-300'
  if (p === 'MEDIUM') return 'bg-amber-50 text-amber-900 border border-amber-200'
  return 'bg-gray-100 text-gray-800 border border-gray-300'
}

function rowHighlightClass(c) {
  if (c.status === 'ESCALATED') return 'admin-row-escalated'
  if (c.priority === 'HIGH') return 'admin-row-high'
  return ''
}

const AdminQueue = () => {
  const {
    cases,
    pagination,
    filters,
    setFilters,
    fetchCases,
    isLoading,
    error,
    selectedCase,
    selectedCaseId,
    isDetailLoading,
    selectCaseRow,
    submitReview,
    setPriority,
    assignCase,
    bulkAction,
    isActionLoading,
    actionMessage,
    clearError,
    clearActionMessage,
    selectedIdList,
    toggleSelect,
    toggleSelectAllOnPage,
    clearSelection,
    admins,
    fetchAdmins
  } = useAdminStore()

  const [remarks, setRemarks] = useState('')
  const [overrideDecision, setOverrideDecision] = useState('')
  const [overrideReasoning, setOverrideReasoning] = useState('')
  const [resolveDecision, setResolveDecision] = useState('')
  const [resolveReasoning, setResolveReasoning] = useState('')
  const [bulkPriority, setBulkPriority] = useState('MEDIUM')
  const [bulkRemarks, setBulkRemarks] = useState('')

  useEffect(() => {
    fetchAdmins()
  }, [fetchAdmins])

  useEffect(() => {
    if (actionMessage) {
      const t = setTimeout(() => clearActionMessage(), 4000)
      return () => clearTimeout(t)
    }
  }, [actionMessage, clearActionMessage])

  const pageIds = cases.map((c) => c._id)
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selectedIdList.includes(id))

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchCases()
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Case Queue</h2>
        <p className="text-sm text-gray-600">Review escalated and pending matters. Table updates automatically.</p>
      </div>

      {error && (
        <div className="border border-red-300 bg-red-50 text-red-800 px-3 py-2 text-sm flex justify-between items-center">
          <span>{error}</span>
          <button type="button" className="underline text-sm" onClick={clearError}>
            Dismiss
          </button>
        </div>
      )}

      {actionMessage && (
        <div className="border border-green-600 bg-green-50 text-green-900 px-3 py-2 text-sm">{actionMessage}</div>
      )}

      <div className="bg-white border border-border-gray p-3 space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-2 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="label-field">Search (Case ID / Name)</label>
            <input
              className="input-field"
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              placeholder="Search..."
            />
          </div>
          <div className="w-44">
            <label className="label-field">Status</label>
            <select
              className="input-field"
              value={filters.status}
              onChange={(e) => {
                useAdminStore.getState().setFilters({ status: e.target.value })
                useAdminStore.getState().fetchCases()
              }}
            >
              <option value="">All</option>
              <option value="CREATED">Created</option>
              <option value="AI_ANALYSIS">AI Analysis</option>
              <option value="RESPONSE_PENDING">Response Pending</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="ESCALATED">Escalated</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
          <div className="w-40">
            <label className="label-field">Priority</label>
            <select
              className="input-field"
              value={filters.priority}
              onChange={(e) => {
                useAdminStore.getState().setFilters({ priority: e.target.value })
                useAdminStore.getState().fetchCases()
              }}
            >
              <option value="">All</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
          <button type="submit" className="btn-primary h-[38px]">
            Search
          </button>
          <button
            type="button"
            className="btn-secondary h-[38px]"
            onClick={() => {
              useAdminStore.getState().setFilters({ status: '', priority: '', search: '' })
              useAdminStore.getState().fetchCases()
            }}
          >
            Reset
          </button>
        </form>
      </div>

      <div className="flex flex-col xl:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full border border-border-gray bg-white overflow-x-auto">
          {isLoading && !cases.length ? (
            <p className="p-6 text-sm text-gray-600">Loading queue…</p>
          ) : (
            <table className="min-w-full text-sm">
              <thead>
                <tr className="table-header">
                  <th className="px-2 py-2 w-10">
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={() => toggleSelectAllOnPage(pageIds)}
                      aria-label="Select all on page"
                    />
                  </th>
                  <th className="px-2 py-2 text-left">Case ID</th>
                  <th className="px-2 py-2 text-left">Applicant</th>
                  <th className="px-2 py-2 text-left">Status</th>
                  <th className="px-2 py-2 text-left">Priority</th>
                  <th className="px-2 py-2 text-left">Assigned Level</th>
                  <th className="px-2 py-2 text-left">Deadline</th>
                  <th className="px-2 py-2 text-left">Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr
                    key={c._id}
                    className={`table-row cursor-pointer ${selectedCaseId === c._id ? 'bg-blue-50' : ''} ${rowHighlightClass(c)}`}
                    onClick={() => selectCaseRow(c._id)}
                  >
                    <td className="px-2 py-2" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIdList.includes(c._id)}
                        onChange={() => toggleSelect(c._id)}
                        aria-label={`Select ${c.caseId}`}
                      />
                    </td>
                    <td className="px-2 py-2 font-mono text-government-blue font-medium">{c.caseId}</td>
                    <td className="px-2 py-2">{c.complainant?.name || '—'}</td>
                    <td className="px-2 py-2">
                      <span className={`inline-block px-2 py-0.5 text-xs rounded-sm ${statusBadgeClass(c.status)}`}>
                        {c.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-2 py-2">
                      <span className={`inline-block px-2 py-0.5 text-xs rounded-sm ${priorityBadgeClass(c.priority)}`}>
                        {c.priority || 'MEDIUM'}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-xs">{assignedLevelLabel(c)}</td>
                    <td className="px-2 py-2 text-xs">{formatDisplayDate(c.reviewDeadline)}</td>
                    <td className="px-2 py-2 text-xs text-gray-700">{formatTimeSince(c.lastActivityAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-t border-border-gray bg-gray-50 text-sm">
            <span>
              Page {pagination.current} of {pagination.pages} — Total {pagination.total} cases
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-secondary text-sm py-1 px-2"
                disabled={pagination.current <= 1}
                onClick={() => {
                  const s = useAdminStore.getState()
                  s.setPage(s.pagination.current - 1)
                  s.fetchCases()
                }}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn-secondary text-sm py-1 px-2"
                disabled={pagination.current >= pagination.pages}
                onClick={() => {
                  const s = useAdminStore.getState()
                  s.setPage(s.pagination.current + 1)
                  s.fetchCases()
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <div className="w-full xl:w-[400px] shrink-0 space-y-4">
          <div className="border border-border-gray bg-white p-3">
            <h3 className="text-sm font-bold border-b border-border-gray pb-2 mb-2">Case Preview</h3>
            {!selectedCaseId && <p className="text-sm text-gray-600">Select a case from the queue.</p>}
            {isDetailLoading && <p className="text-sm text-gray-600">Loading details…</p>}
            {selectedCase && !isDetailLoading && (
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-500">Case ID</span>
                  <p className="font-mono font-semibold">{selectedCase.caseId}</p>
                </div>
                <div>
                  <span className="text-gray-500">AI Summary</span>
                  <p className="mt-1 whitespace-pre-wrap text-gray-800">
                    {selectedCase.aiAnalysis?.summary || 'No summary available.'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">AI Decision</span>
                  <p className="mt-1 whitespace-pre-wrap">{selectedCase.aiAnalysis?.decision || '—'}</p>
                </div>
                <div>
                  <span className="text-gray-500">AI Confidence</span>
                  <p className="mt-1">
                    {selectedCase.aiAnalysis?.confidence != null
                      ? `${selectedCase.aiAnalysis.confidence}%`
                      : '—'}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Evidence</span>
                  <ul className="mt-1 list-disc list-inside space-y-1">
                    {(selectedCase.evidenceFiles || []).length === 0 && <li className="text-gray-600">None</li>}
                    {(selectedCase.evidenceFiles || []).map((f, i) => (
                      <li key={i}>
                        <a
                          href={filePublicUrl(f.path)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-government-blue underline"
                        >
                          {f.originalName || f.filename || 'File'}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="text-gray-500">Timeline</span>
                  <ul className="mt-1 max-h-40 overflow-y-auto border border-border-gray p-2 bg-gray-50 text-xs space-y-2">
                    {(selectedCase.timeline || []).length === 0 && <li>No entries.</li>}
                    {[...(selectedCase.timeline || [])]
                      .reverse()
                      .map((t, i) => (
                        <li key={i}>
                          <span className="font-semibold">{t.action}</span>
                          <span className="text-gray-500"> — {formatDisplayDate(t.timestamp)}</span>
                          <div>{t.description}</div>
                          <div className="text-gray-500">By: {t.performedBy}</div>
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="border border-border-gray bg-white p-3">
            <h3 className="text-sm font-bold border-b border-border-gray pb-2 mb-2">Assignment & Priority</h3>
            {selectedCase && (
              <div className="space-y-2 text-sm">
                <div>
                  <label className="label-field">Assign to officer</label>
                  <select
                    className="input-field"
                    value={selectedCase.assignedTo?._id || ''}
                    onChange={(e) => assignCase(selectedCase._id, e.target.value || null)}
                    disabled={isActionLoading}
                  >
                    <option value="">Unassigned</option>
                    {admins.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.name} ({a.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="text-gray-600 self-center">Priority:</span>
                  {['LOW', 'MEDIUM', 'HIGH'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`text-xs px-2 py-1 border rounded-sm ${
                        selectedCase.priority === p ? 'bg-government-blue text-white' : 'btn-secondary'
                      }`}
                      disabled={isActionLoading}
                      onClick={() => setPriority(selectedCase._id, p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!selectedCase && <p className="text-sm text-gray-600">Select a case.</p>}
          </div>

          <div className="border border-border-gray bg-white p-3">
            <h3 className="text-sm font-bold border-b border-border-gray pb-2 mb-2">Administrative Action</h3>
            {selectedCase && (
              <div className="space-y-3 text-sm">
                <div>
                  <label className="label-field">Remarks (recorded in history)</label>
                  <textarea
                    className="input-field min-h-[72px]"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Official remarks…"
                    maxLength={5000}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-gray-600">Override requires decision and reasoning below.</p>
                  <input
                    className="input-field"
                    placeholder="Override — final decision text"
                    value={overrideDecision}
                    onChange={(e) => setOverrideDecision(e.target.value)}
                  />
                  <textarea
                    className="input-field min-h-[60px]"
                    placeholder="Override — reasoning"
                    value={overrideReasoning}
                    onChange={(e) => setOverrideReasoning(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-gray-600">Mark resolved (direct):</p>
                  <input
                    className="input-field"
                    placeholder="Resolution decision"
                    value={resolveDecision}
                    onChange={(e) => setResolveDecision(e.target.value)}
                  />
                  <textarea
                    className="input-field min-h-[50px]"
                    placeholder="Reasoning (optional)"
                    value={resolveReasoning}
                    onChange={(e) => setResolveReasoning(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    className="btn-success text-sm"
                    disabled={isActionLoading}
                    onClick={async () => {
                      await submitReview(selectedCase._id, { decision: 'APPROVE_AI', remarks })
                      setRemarks('')
                    }}
                  >
                    Approve AI Decision
                  </button>
                  <button
                    type="button"
                    className="btn-primary text-sm bg-amber-700 hover:bg-amber-800"
                    disabled={isActionLoading}
                    onClick={async () => {
                      await submitReview(selectedCase._id, {
                        decision: 'OVERRIDE',
                        remarks,
                        finalDecision: {
                          decision: overrideDecision,
                          reasoning: overrideReasoning
                        }
                      })
                      setRemarks('')
                      setOverrideDecision('')
                      setOverrideReasoning('')
                    }}
                  >
                    Override Decision
                  </button>
                  <button
                    type="button"
                    className="btn-danger text-sm"
                    disabled={isActionLoading}
                    onClick={async () => {
                      await submitReview(selectedCase._id, { decision: 'ESCALATE', remarks })
                      setRemarks('')
                    }}
                  >
                    Escalate
                  </button>
                  <button
                    type="button"
                    className="btn-secondary text-sm border-green-700 text-green-800"
                    disabled={isActionLoading}
                    onClick={async () => {
                      await submitReview(selectedCase._id, {
                        decision: 'RESOLVE',
                        remarks,
                        finalDecision: {
                          decision: resolveDecision,
                          reasoning: resolveReasoning
                        }
                      })
                      setRemarks('')
                      setResolveDecision('')
                      setResolveReasoning('')
                    }}
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            )}
            {!selectedCase && <p className="text-sm text-gray-600">Select a case to act.</p>}
          </div>
        </div>
      </div>

      <div className="border border-border-gray bg-white p-3">
        <h3 className="text-sm font-bold mb-2">Bulk Actions</h3>
        <p className="text-xs text-gray-600 mb-2">
          Selected: {selectedIdList.length} case(s).{' '}
          <button type="button" className="underline" onClick={clearSelection}>
            Clear selection
          </button>
        </p>
        <div className="flex flex-wrap gap-2 items-end">
          <div>
            <label className="label-field">Priority (for set priority)</label>
            <select
              className="input-field w-40"
              value={bulkPriority}
              onChange={(e) => setBulkPriority(e.target.value)}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="label-field">Bulk remarks (optional)</label>
            <input
              className="input-field"
              value={bulkRemarks}
              onChange={(e) => setBulkRemarks(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn-secondary text-sm"
            disabled={isActionLoading}
            onClick={() => bulkAction({ action: 'SET_PRIORITY', priority: bulkPriority, remarks: bulkRemarks })}
          >
            Set Priority
          </button>
          <button
            type="button"
            className="btn-danger text-sm"
            disabled={isActionLoading}
            onClick={() => bulkAction({ action: 'ESCALATE', remarks: bulkRemarks })}
          >
            Escalate Selected
          </button>
          <button
            type="button"
            className="btn-success text-sm"
            disabled={isActionLoading}
            onClick={() => bulkAction({ action: 'RESOLVE', remarks: bulkRemarks })}
          >
            Resolve Selected
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminQueue
