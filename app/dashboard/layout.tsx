"use client"

import { useUpgrade } from "@/context/UpgradeContext"

function DashboardShell({
  children,
}: {
  children: React.ReactNode
}) {
  const { usagePressure, openUpgrade } = useUpgrade()

  return (
    <div className="min-h-screen bg-slate-50">

      {usagePressure && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-b border-yellow-200 px-6 py-3 flex justify-between items-center">
          <span className="text-sm text-yellow-800">
            You are close to your monthly posting limit.
            Upgrade to avoid publishing interruption.
          </span>

          <button
            onClick={() => openUpgrade("NEAR_LIMIT")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm font-medium transition"
          >
            Upgrade
          </button>
        </div>
      )}

      <div className="p-6">
        {children}
      </div>

    </div>
  )
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <DashboardShell>{children}</DashboardShell>
}
