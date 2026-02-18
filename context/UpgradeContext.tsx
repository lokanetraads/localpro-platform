"use client"

import { createContext, useContext, useState } from "react"

type UpgradeReason =
  | "HARD_LIMIT"
  | "NEAR_LIMIT"
  | "LOW_PERFORMANCE"
  | "SCHEDULING_LOCKED"
  | "ANALYTICS_LOCKED"
  | null

interface UpgradeContextType {
  openUpgrade: (reason?: UpgradeReason) => void
  closeUpgrade: () => void
  showUpgrade: boolean
  usagePressure: boolean
  setUsagePressure: (value: boolean) => void
  upgradeReason: UpgradeReason
}

const UpgradeContext = createContext<UpgradeContextType | undefined>(
  undefined
)

export function UpgradeProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [usagePressure, setUsagePressure] = useState(false)
  const [upgradeReason, setUpgradeReason] =
    useState<UpgradeReason>(null)

  const openUpgrade = (reason?: UpgradeReason) => {
    if (reason) setUpgradeReason(reason)
    setShowUpgrade(true)
  }

  const closeUpgrade = () => {
    setShowUpgrade(false)
    setUpgradeReason(null)
  }

  const getMessage = () => {
    switch (upgradeReason) {
      case "HARD_LIMIT":
        return {
          title: "Publishing Limit Reached",
          description:
            "You have reached your monthly limit. Upgrade to continue publishing.",
        }
      case "NEAR_LIMIT":
        return {
          title: "Almost at Your Limit",
          description:
            "You're close to your monthly limit. Upgrade to avoid disruption.",
        }
      case "LOW_PERFORMANCE":
        return {
          title: "Unlock Growth Intelligence",
          description:
            "Improve visibility using Pro analytics and optimization tools.",
        }
      case "SCHEDULING_LOCKED":
        return {
          title: "Scheduling is a Pro Feature",
          description:
            "Plan and automate posts with advanced scheduling.",
        }
      case "ANALYTICS_LOCKED":
        return {
          title: "Advanced Analytics Locked",
          description:
            "Unlock deep performance analytics in Pro.",
        }
      default:
        return {
          title: "Upgrade to Pro",
          description:
            "Unlock unlimited scheduling, advanced analytics, and predictive growth intelligence.",
        }
    }
  }

  const message = getMessage()

  return (
    <UpgradeContext.Provider
      value={{
        openUpgrade,
        closeUpgrade,
        showUpgrade,
        usagePressure,
        setUsagePressure,
        upgradeReason,
      }}
    >
      {children}

      {showUpgrade && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md space-y-4">

            <h2 className="text-lg font-semibold">
              {message.title}
            </h2>

            <p className="text-sm text-gray-600">
              {message.description}
            </p>

            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={closeUpgrade}
                className="text-sm text-gray-500"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  closeUpgrade()
                  window.location.href = "/dashboard/billing"
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
              >
                View Plans
              </button>
            </div>

          </div>
        </div>
      )}
    </UpgradeContext.Provider>
  )
}

export function useUpgrade() {
  const context = useContext(UpgradeContext)
  if (!context) {
    throw new Error("useUpgrade must be used within UpgradeProvider")
  }
  return context
}
