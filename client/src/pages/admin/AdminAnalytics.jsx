import React, { useEffect } from 'react'
import { useAdminStore } from '../../store/adminStore'

const AdminAnalytics = () => {
  const { stats, error, clearError } = useAdminStore()

  useEffect(() => {
    useAdminStore.getState().fetchStats()
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      useAdminStore.getState().fetchStats()
    }, 30000)
    return () => clearInterval(id)
  }, [])

  if (!stats) {
    return (
      <div className="text-sm text-gray-600 p-4 border border-border-gray bg-white">
        {error ? (
          <div>
            {error}{' '}
            <button type="button" className="underline" onClick={clearError}>
              Dismiss
            </button>
          </div>
        ) : (
          'Loading statistics…'
        )}
      </div>
    )
  }

  const { total, resolved, escalated, pendingHuman, resolutionBreakdown, aiVsHuman } = stats

  const cards = [
    { label: 'Total cases registered', value: total },
    { label: 'Resolved matters', value: resolved },
    { label: 'Escalated matters', value: escalated },
    { label: 'Pending human review queue', value: pendingHuman }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Analytics</h2>
        <p className="text-sm text-gray-600">Summary statistics for NyayaAI dispute resolution.</p>
      </div>

      {error && (
        <div className="border border-red-300 bg-red-50 text-red-800 px-3 py-2 text-sm flex justify-between">
          <span>{error}</span>
          <button type="button" className="underline" onClick={clearError}>
            Dismiss
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="border border-border-gray bg-white p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase">{c.label}</p>
            <p className="text-3xl font-bold mt-2 text-government-blue">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="border border-border-gray bg-white p-4">
          <h3 className="text-sm font-bold border-b border-border-gray pb-2 mb-3">Resolution authority</h3>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="py-2 text-gray-600">User accepted AI outcome</td>
                <td className="py-2 text-right font-mono">{resolutionBreakdown.userAcceptedAI}</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 text-gray-600">Admin approved AI recommendation</td>
                <td className="py-2 text-right font-mono">{resolutionBreakdown.aiApprovedByAdmin}</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-2 text-gray-600">Administrative override / bulk</td>
                <td className="py-2 text-right font-mono">{resolutionBreakdown.adminOverride}</td>
              </tr>
              <tr>
                <td className="py-2 text-gray-600">AI-only (no admin)</td>
                <td className="py-2 text-right font-mono">{resolutionBreakdown.aiOnly}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="border border-border-gray bg-white p-4">
          <h3 className="text-sm font-bold border-b border-border-gray pb-2 mb-3">AI vs human decisions</h3>
          <p className="text-sm text-gray-600 mb-3">
            &quot;AI-influenced&quot; counts outcomes where the AI recommendation was accepted (user or admin).
            &quot;Human administrative&quot; counts overrides and bulk resolutions.
          </p>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="py-2 text-gray-600">AI-influenced outcomes</td>
                <td className="py-2 text-right font-mono font-semibold">{aiVsHuman.aiInfluenced}</td>
              </tr>
              <tr>
                <td className="py-2 text-gray-600">Human administrative decisions</td>
                <td className="py-2 text-right font-mono font-semibold">{aiVsHuman.humanAdministrative}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminAnalytics
