"use client"

import Card from "@/components/ui/Card"

export default function BillingPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8">

      <div>
        <h1 className="text-2xl font-bold">
          Upgrade Your Plan
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Choose a plan that fits your business growth needs.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">

        {/* FREE PLAN */}
        <Card>
          <h2 className="text-lg font-semibold mb-2">
            Free
          </h2>

          <p className="text-3xl font-bold mb-4">
            ₹0<span className="text-sm font-normal">/month</span>
          </p>

          <ul className="text-sm space-y-2 mb-6">
            <li>✔ Basic Trust Score</li>
            <li>✔ Manual Social Posting</li>
            <li>✔ Basic Warnings</li>
            <li>✖ Scheduling</li>
            <li>✖ Advanced Analytics</li>
          </ul>

          <button
            disabled
            className="w-full bg-gray-200 text-gray-600 py-2 rounded-lg text-sm"
          >
            Current Plan
          </button>
        </Card>

        {/* PRO PLAN */}
        <Card className="border-2 border-blue-600">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold">
              Pro
            </h2>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
              Most Popular
            </span>
          </div>

          <p className="text-3xl font-bold mb-4">
            ₹999<span className="text-sm font-normal">/month</span>
          </p>

          <ul className="text-sm space-y-2 mb-6">
            <li>✔ Everything in Free</li>
            <li>✔ Post Scheduling</li>
            <li>✔ Social Performance Score</li>
            <li>✔ Advanced Trust Insights</li>
            <li>✔ Priority Support</li>
          </ul>

          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm font-medium"
          >
            Upgrade to Pro
          </button>
        </Card>

        {/* ENTERPRISE PLAN */}
        <Card>
          <h2 className="text-lg font-semibold mb-2">
            Enterprise
          </h2>

          <p className="text-3xl font-bold mb-4">
            Custom
          </p>

          <ul className="text-sm space-y-2 mb-6">
            <li>✔ Multi-location Management</li>
            <li>✔ Agency Dashboard</li>
            <li>✔ White-label Option</li>
            <li>✔ Dedicated Support</li>
            <li>✔ Custom Integrations</li>
          </ul>

          <button
            className="w-full bg-gray-800 hover:bg-gray-900 text-white py-2 rounded-lg text-sm font-medium"
          >
            Contact Sales
          </button>
        </Card>

      </div>
    </div>
  )
}
