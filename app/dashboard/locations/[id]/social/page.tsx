"use client"

import { shouldTriggerUpgrade } from "@/lib/upgrade/upgradeEngine"
import { Lock } from "lucide-react"
import { useUpgrade } from "@/context/UpgradeContext"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

import Card from "@/components/ui/Card"
import Badge from "@/components/ui/Badge"
import Alert from "@/components/ui/Alert"

export default function SocialPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { openUpgrade, setUsagePressure } = useUpgrade()

  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)

  const [location, setLocation] = useState<any>(null)
  const [facebookAccount, setFacebookAccount] = useState<any>(null)
  const [googleAccount, setGoogleAccount] = useState<any>(null)

  const [content, setContent] = useState("")
  const [scheduledFor, setScheduledFor] = useState("")
  const [posts, setPosts] = useState<any[]>([])
  const [consistency, setConsistency] = useState<any>(null)
  const [usage, setUsage] = useState<number>(0)
  const [limit, setLimit] = useState<number | null>(null)
  const [plan, setPlan] = useState<string>("free")

  useEffect(() => {
    if (!id) return
    initialize()
  }, [id])

  const initialize = async () => {
    setLoading(true)

    const { data: auth } = await supabase.auth.getUser()
    if (!auth?.user) {
      router.push("/login")
      return
    }

    /* ================= LOCATION ================= */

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
    setPlan(loc.subscription_plan)

    /* ================= USAGE ================= */

    let usageData: any = null

    try {
      const usageRes = await fetch(
        `/api/social/usage?location_id=${id}`
      )
      usageData = await usageRes.json()

      if (usageData.success) {
        setUsage(usageData.usage)
        setLimit(usageData.limit)
      }
    } catch (err) {
      console.error("Usage fetch failed", err)
    }

    /* ================= FACEBOOK ================= */

    const { data: fb } = await supabase
      .from("social_accounts")
      .select("*")
      .eq("location_id", id)
      .eq("platform", "facebook")
      .eq("connected", true)
      .maybeSingle()

    setFacebookAccount(fb)

    /* ================= GOOGLE ================= */

    const { data: google } = await supabase
      .from("social_accounts")
      .select("*")
      .eq("location_id", id)
      .eq("platform", "google")
      .eq("connected", true)
      .maybeSingle()

    setGoogleAccount(google)

    /* ================= POSTS ================= */

    const { data: postData } = await supabase
      .from("social_posts")
      .select("*")
      .eq("location_id", id)
      .order("created_at", { ascending: false })

    setPosts(postData || [])

    /* ================= CONSISTENCY ================= */

    let scoreData: any = null

    try {
      const scoreRes = await fetch(
        `/api/social/consistency?location_id=${id}`
      )
      scoreData = await scoreRes.json()

      if (scoreData.success) {
        setConsistency(scoreData)
      }
    } catch (err) {
      console.error("Consistency fetch failed", err)
    }

    /* ================= INTELLIGENT PRESSURE ================= */

    if (usageData?.success) {
      const trigger = shouldTriggerUpgrade({
        plan: usageData.plan,
        usage: usageData.usage,
        limit: usageData.limit,
        socialScore: scoreData?.score,
      })

      setUsagePressure(trigger)
    }

    setLoading(false)
  }

  if (loading || !location) {
    return <div className="p-10">Loading...</div>
  }

  const isFreePlan = plan === "free"
  const facebookConnected = !!facebookAccount
  const googleConnected = !!googleAccount

  const handleSubmit = async () => {
    if (!content) return

    if (limit !== null && usage >= limit) {
      openUpgrade("HARD_LIMIT")
      return
    }

    setPublishing(true)

    const res = await fetch("/api/social/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location_id: id,
        platform: "facebook",
        content,
        scheduled_for: scheduledFor || null,
      }),
    })

    const data = await res.json()
    setPublishing(false)

    if (data.success) {
      setContent("")
      setScheduledFor("")
      await initialize()
    }
  }

  const statusVariant = (status: string) => {
    if (status === "published") return "success"
    if (status === "failed") return "danger"
    if (status === "scheduled") return "warning"
    return "info"
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">

      {/* FACEBOOK */}
      <Card>
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-500">Facebook</p>
            {facebookConnected ? (
              <Badge variant="success">
                Connected — {facebookAccount.page_name}
              </Badge>
            ) : (
              <Badge variant="danger">Not Connected</Badge>
            )}
          </div>

          {!facebookConnected && (
            <a
              href={`/api/social/facebook/connect?locationId=${id}`}
              className="text-blue-600 text-sm underline"
            >
              Connect
            </a>
          )}
        </div>
      </Card>

      {/* GOOGLE */}
      <Card>
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-500">
              Google Business Profile
            </p>

            {googleConnected ? (
              <Badge variant="success">Connected</Badge>
            ) : (
              <Badge variant="danger">Not Connected</Badge>
            )}
          </div>

          {!googleConnected && (
            <a
              href={`/api/social/google/connect?locationId=${id}`}
              className="text-blue-600 text-sm underline"
            >
              Connect
            </a>
          )}
        </div>
      </Card>

    </div>
  )
}
