import React, { useEffect, useState } from 'react'
import { useAdminStore } from '../../store/adminStore'
import { formatDisplayDate } from '../../utils/timeFormat'

const AdminReports = () => {
  const { reportsDecisions, reportsLoading, fetchReports, error, clearError } = useAdminStore()
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    useAdminStore.getState().fetchReports()
  }, [])

  const load = () => {
    fetchReports(startDate || undefined, endDate || undefined)
  }

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(reportsDecisions, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nyayaai-decisions-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Reports</h2>
        <p className="text-sm text-gray-600">Administrative decision log (from case history).</p>
      </div>

      {error && (
        <div className="border border-red-300 bg-red-50 text-red-800 px-3 py-2 text-sm flex justify-between">
          <span>{error}</span>
          <button type="button" className="underline" onClick={clearError}>
            Dismiss
          </button>
        </div>
      )}

      <div className="border border-border-gray bg-white p-3 flex flex-wrap gap-3 items-end">
        <div>
          <label className="label-field">From date</label>
          <input
            type="date"
            className="input-field w-40"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <label className="label-field">To date</label>
          <input
            type="date"
            className="input-field w-40"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <button type="button" className="btn-primary h-[38px]" onClick={load} disabled={reportsLoading}>
          {reportsLoading ? 'Loading…' : 'Apply filter'}
        </button>
        <button
          type="button"
          className="btn-secondary h-[38px]"
          onClick={() => {
            setStartDate('')
            setEndDate('')
            useAdminStore.getState().fetchReports()
          }}
          disabled={reportsLoading}
        >
          Clear dates
        </button>
        <button
          type="button"
          className="btn-secondary h-[38px]"
          onClick={downloadJson}
          disabled={!reportsDecisions.length}
        >
          Download JSON
        </button>
      </div>

      <div className="border border-border-gray bg-white overflow-x-auto">
        {reportsLoading ? (
          <p className="p-4 text-sm text-gray-600">Loading…</p>
        ) : (
          <table className="min-w-full text-sm">
            <thead>
              <tr className="table-header">
                <th className="px-3 py-2 text-left">Case ID</th>
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">Action</th>
                <th className="px-3 py-2 text-left">Performed by</th>
                <th className="px-3 py-2 text-left">Timestamp</th>
                <th className="px-3 py-2 text-left">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {reportsDecisions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-gray-600">
                    No decision records found.
                  </td>
                </tr>
              )}
              {reportsDecisions.map((row, i) => (
                <tr key={i} className="table-row">
                  <td className="px-3 py-2 font-mono">{row.caseId}</td>
                  <td className="px-3 py-2">{row.caseStatus}</td>
                  <td className="px-3 py-2 font-medium">{row.action}</td>
                  <td className="px-3 py-2">{row.performedBy || '—'}</td>
                  <td className="px-3 py-2 text-xs">{formatDisplayDate(row.timestamp)}</td>
                  <td className="px-3 py-2 max-w-xs truncate" title={row.remarks}>
                    {row.remarks || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default AdminReports
