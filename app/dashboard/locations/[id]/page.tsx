"use client"

import { useUpgrade } from "@/context/UpgradeContext"
import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

import Card from "@/components/ui/Card"
import Badge from "@/components/ui/Badge"
import Alert from "@/components/ui/Alert"

import {
  AlertTriangle,
  CheckCircle,
  MessageSquare,
  Shield,
  Activity,
} from "lucide-react"

export default function LocationProfile() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { openUpgrade } = useUpgrade()
  const [trustHistoryFull, setTrustHistoryFull] = useState<any[]>([])

  const [loading, setLoading] = useState(true)
  const [location, setLocation] = useState<any>(null)
  const [trustScore, setTrustScore] = useState<any>(null)
  const [previousTrust, setPreviousTrust] = useState<any>(null)
  const [warnings, setWarnings] = useState<any[]>([])
  const [actions, setActions] = useState<any[]>([])
  const [timeline, setTimeline] = useState<any[]>([])
  const [socialInactive, setSocialInactive] = useState(false)

  useEffect(() => {
    if (!id) return
    init()
  }, [id])



  
  const init = async () => {
    setLoading(true)

    const { data: auth } = await supabase.auth.getUser()
    if (!auth?.user) {
      router.push("/login")
      return
    }

    const { data: loc } = await supabase
      .from("locations")
      .select("*")
      .eq("id", id)
      .eq("owner_id", auth.user.id)
      .single()

    if (!loc) {
      router.push("/dashboard/locations")
      return
    }

    setLocation(loc)
// Fetch last 30 days trust history
const { data: history30 } = await supabase
  .from("location_trust_scores")
  .select("score, calculated_at")
  .eq("location_id", id)
  .order("calculated_at", { ascending: true })
  .limit(30)

setTrustHistoryFull(history30 || [])

    /* ================= TRUST HISTORY ================= */

    const { data: trustHistory } = await supabase
      .from("location_trust_scores")
      .select("score, breakdown, calculated_at")
      .eq("location_id", id)
      .order("calculated_at", { ascending: false })
      .limit(2)

    const current = trustHistory?.[0] || null
    const prev = trustHistory?.[1] || null

    setTrustScore(current)
    setPreviousTrust(prev)

    /* ================= WARNINGS ================= */

    const { data: warn } = await supabase
      .from("location_warning_signals")
      .select("*")
      .eq("location_id", id)
      .eq("active", true)

    setWarnings(warn || [])

    const socialWarning = warn?.find(
      (w: any) => w.type === "social_inactivity"
    )
    setSocialInactive(!!socialWarning)

    /* ================= ACTIONS ================= */

    const { data: acts } = await supabase
      .from("location_action_recommendations")
      .select("*")
      .eq("location_id", id)
      .eq("resolved", false)
      .order("priority", { ascending: false })

    setActions(acts || [])

    /* ================= TIMELINE ================= */

    const events: any[] = []

    // Social Posts
    const { data: posts } = await supabase
      .from("social_posts")
      .select("created_at, status")
      .eq("location_id", id)
      .order("created_at", { ascending: false })
      .limit(5)

    posts?.forEach((p: any) => {
      events.push({
        type: "post",
        title: "Social post created",
        date: p.created_at,
        status: p.status,
      })
    })

    // Warnings
    warn?.forEach((w: any) => {
      events.push({
        type: "warning",
        title: w.signal || w.type,
        date: w.detected_at,
        status: w.active ? "Active" : "Resolved",
        severity: w.severity,
      })
    })

    // Trust recalculation
    if (current) {
      events.push({
        type: "trust",
        title: "Trust score recalculated",
        date: current.calculated_at,
        status: "Info",
      })
    }

    events.sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )

    setTimeline(events.slice(0, 10))

    setLoading(false)
  }

  if (loading || !location) {
    return <div className="p-10">Loading...</div>
  }

  /* ================= CALCULATIONS ================= */

  const isFreePlan = location.subscription_plan === "free"
  const breakdown = trustScore?.breakdown || {}

  const trustValue = trustScore?.score || 0
  const growthScore = Math.min(trustValue + 10, 100)

  const riskLevel =
    trustValue < 40
      ? "High"
      : trustValue < 70
      ? "Moderate"
      : "Low"

  const riskVariant =
    riskLevel === "High"
      ? "danger"
      : riskLevel === "Moderate"
      ? "warning"
      : "success"

  const trustDelta =
    previousTrust && trustScore
      ? trustScore.score - previousTrust.score
      : 0

  const trustTrend =
    trustDelta > 0
      ? "up"
      : trustDelta < 0
      ? "down"
      : "stable"

  const trendColor =
    trustTrend === "up"
      ? "text-green-600"
      : trustTrend === "down"
      ? "text-red-600"
      : "text-gray-500"

  const trendSymbol =
    trustTrend === "up"
      ? "↑"
      : trustTrend === "down"
      ? "↓"
      : "→"

  return (
    <div className="max-w-5xl mx-auto space-y-8">




      

      {/* ================= EXECUTIVE SUMMARY ================= */}

           <Card>
            <div className="space-y-6">

              {/* Trust Score Section */}
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">
                  Trust Score
                </p>

                <div className="flex items-center gap-4 mt-2">
                  <p
                    className={`text-4xl font-bold tracking-tight ${
                      trustValue < 40
                        ? "text-red-600"
                        : trustValue < 70
                        ? "text-yellow-600"
                        : "text-green-600"
                    }`}
                  >
                    {trustValue} / 100
                  </p>

                  {previousTrust && (
                    <span className={`text-lg font-semibold ${trendColor}`}>
                      {trendSymbol} {Math.abs(trustDelta)}
                    </span>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-700 ${
                      trustValue < 40
                        ? "bg-red-500"
                        : trustValue < 70
                        ? "bg-yellow-500"
                        : "bg-green-500"
                    }`}
                    style={{ width: `${trustValue}%` }}
                  />
                </div>

                {/* Insight Line */}
                <p className="text-xs text-gray-500 mt-3">
                  {trustValue < 40
                    ? "High visibility risk. Immediate improvement required."
                    : trustValue < 70
                    ? "Performance is moderate. Engagement optimization recommended."
                    : "Strong performance. Maintain consistency to grow further."}
                </p>
              </div>

              {/* Secondary Metrics */}
              <div className="flex flex-wrap gap-6">

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Growth Intelligence
                  </p>
                  <p className="text-lg font-semibold">
                    {growthScore} / 100
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Risk Level
                  </p>
                  <Badge variant={riskVariant as any}>
                    {riskLevel}
                  </Badge>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    Subscription
                  </p>
                  <Badge variant={isFreePlan ? "info" : "success"}>
                    {location.subscription_plan?.toUpperCase()}
                  </Badge>
                </div>

              </div>
            </div>
          </Card>

            {/* 30-Day Performance Summary */}
            <Card>
              <h3 className="text-lg font-semibold mb-4">
                🧠 30-Day Performance Insight
              </h3>

              <div className="text-sm text-gray-600 space-y-3">

                {/* Dynamic Summary */}
                <p>
                  {trustValue < 40
                    ? "Your business visibility has weakened over the last 30 days. Review engagement and listing consistency need attention."
                    : trustValue < 70
                    ? "Your business performance is stable but has growth potential. Improving review responses and consistent posting will increase visibility."
                    : "Your business is performing strongly. Maintain review engagement and social consistency to compound growth."}
                </p>

                {/* Risk Context */}
                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase text-gray-500">
                    Risk Level:
                  </span>
                  <Badge variant={riskVariant as any}>
                    {riskLevel}
                  </Badge>
                </div>

                {/* Upgrade Trigger */}
                {isFreePlan && (
                  <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-4">
                    <p className="text-xs text-gray-700">
                      Unlock detailed growth drivers, engagement trend analysis,
                      and predictive visibility signals with Pro.
                    </p>

                    <button
                      onClick={openUpgrade}
                      className="mt-3 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded-md"
                    >
                      Unlock Full Growth Intelligence
                    </button>
                  </div>
                )}

              </div>
            </Card>

      {/* 7-Day Action Plan */}
      <Card>
        <h3 className="text-lg font-semibold mb-4">
          🎯 Next 7-Day Action Plan
        </h3>

        <div className="space-y-4 text-sm">

          {/* Dynamic Recommendation 1 */}
          {trustValue < 40 && (
            <div className="bg-red-50 border border-red-100 rounded-lg p-4">
              <p className="font-medium text-red-700">
                Improve Visibility Stability
              </p>
              <p className="text-gray-600 mt-1">
                Respond to pending reviews and resolve listing inconsistencies
                within the next 3 days to prevent further score decline.
              </p>
            </div>
          )}

          {trustValue >= 40 && trustValue < 70 && (
            <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4">
              <p className="font-medium text-yellow-700">
                Increase Engagement Momentum
              </p>
              <p className="text-gray-600 mt-1">
                Publish at least 2 social posts and respond to all new reviews
                this week to strengthen growth trajectory.
              </p>
            </div>
          )}

          {trustValue >= 70 && (
            <div className="bg-green-50 border border-green-100 rounded-lg p-4">
              <p className="font-medium text-green-700">
                Maintain Performance Leadership
              </p>
              <p className="text-gray-600 mt-1">
                Continue consistent posting and monitor competitor movement
                to sustain visibility advantage.
              </p>
            </div>
          )}

          {/* Social Specific Recommendation */}
          {socialInactive && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
              <p className="font-medium text-blue-700">
                Restore Social Activity
              </p>
              <p className="text-gray-600 mt-1">
                Publish at least one update within the next 48 hours
                to maintain algorithm visibility.
              </p>
            </div>
          )}

          {/* Pro Intelligence */}
          {isFreePlan ? (
            <div className="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-600">
                🔒 Predictive action sequencing and competitor trend analysis
                available in Pro.
              </p>

              <button
                onClick={openUpgrade}
                className="mt-3 bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-2 rounded-md"
              >
                Upgrade for Smart Growth Plan
              </button>
            </div>
          ) : (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">
              <p className="font-medium text-indigo-700">
                AI Growth Optimization Enabled
              </p>
              <p className="text-gray-600 mt-1">
                Your action sequence is optimized based on engagement velocity
                and warning intensity trends.
              </p>
            </div>
          )}

        </div>
      </Card>

          {/* 30-Day Trust Trend */}
            <Card>
                <h3 className="text-lg font-semibold mb-4">
                  📊 30-Day Trust Trend
                </h3>

                {trustHistoryFull.length < 2 ? (
                  <p className="text-sm text-gray-500">
                    Not enough data to generate trend.
                  </p>
                ) : (
                  <div className="flex items-end gap-1 h-32">
                    {trustHistoryFull.map((item, index) => {
                      const height = Math.max(item.score, 5)

                      return (
                        <div
                          key={index}
                          className="flex-1 bg-blue-500 rounded-t transition-all duration-500 hover:bg-blue-600"
                          style={{ height: `${height}%` }}
                          title={`${item.score} - ${new Date(
                            item.calculated_at
                          ).toLocaleDateString()}`}
                        />
                      )
                    })}
                  </div>
                )}

                <p className="text-xs text-gray-500 mt-4">
                  Shows performance consistency over the last 30 scoring cycles.
                </p>
            </Card>



      {/* ================= SOCIAL ALERT ================= */}

      {socialInactive && (
        <Alert title="⚠ Social Inactive" variant="warning">
          No posts published in the last 14 days.
        </Alert>
      )}

      {/* ================= TRUST BREAKDOWN ================= */}

      {trustScore && (
        <Card>
          <h3 className="font-semibold mb-4">
            🛡 Business Trust Score
          </h3>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>⭐ Rating</span>
              <Badge variant="info">
                {breakdown.rating ?? 0}
              </Badge>
            </div>

            <div className="flex justify-between">
              <span>📝 Review Volume</span>
              <Badge variant="info">
                {breakdown.volume ?? 0}
              </Badge>
            </div>

            <div className="flex justify-between">
              <span>💬 Owner Replies</span>
              <Badge variant="success">
                {breakdown.replies ?? 0}
              </Badge>
            </div>

            <div className="flex justify-between">
              <span>⚠ Drift Penalty</span>
              <Badge variant="danger">
                -{breakdown.drift_penalty ?? 0}
              </Badge>
            </div>

            <div className="flex justify-between">
              <span>🚨 Warning Penalty</span>
              <Badge variant="danger">
                -{breakdown.warning_penalty ?? 0}
              </Badge>
            </div>
          </div>
        </Card>
      )}

      {/* ================= ACTIVITY TIMELINE ================= */}

          <Card>
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            📈 Activity Timeline
          </h3>

          {timeline.length === 0 && (
            <p className="text-sm text-gray-500">
              No recent activity recorded.
            </p>
          )}

          <div className="relative border-l-2 border-gray-200 pl-6 space-y-6">
            {timeline.map((item, index) => (
              <div key={index} className="relative">

                {/* Timeline Dot */}
                <div className="absolute -left-[11px] top-1 w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow" />

                {/* Event Card */}
                <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">

                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium">
                        {item.title}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(item.date).toLocaleDateString()}
                      </p>
                    </div>

                    <Badge
                      variant={
                        item.status === "published"
                          ? "success"
                          : item.status === "failed"
                          ? "danger"
                          : item.status === "warning"
                          ? "warning"
                          : "info"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>

                  {item.description && (
                    <p className="text-xs text-gray-600 mt-2">
                      {item.description}
                    </p>
                  )}

                </div>
              </div>
            ))}
          </div>
        </Card>


      {/* ================= RECOMMENDED ACTIONS ================= */}

      <Card>
        <h3 className="text-lg font-semibold mb-4">
          ✅ Recommended Actions
        </h3>

        {actions.length === 0 && (
          <Badge variant="success">
            No pending actions
          </Badge>
        )}

        {actions.map((a) => (
          <div
            key={a.id}
            className="border border-slate-200 rounded-lg p-3 mb-3"
          >
            <p className="font-medium">{a.action}</p>
            <p className="text-sm text-gray-500 mt-1">
              {a.reason}
            </p>
          </div>
        ))}
      </Card>

    </div>
  )
}
