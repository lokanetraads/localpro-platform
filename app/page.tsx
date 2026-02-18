"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const router = useRouter()

  const [loading, setLoading] = useState(true)
  const [locations, setLocations] = useState<any[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])

  /* ===============================
     LOAD DASHBOARD DATA
     =============================== */
  const loadDashboard = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.replace("/login")
      return
    }

    /* 📍 OWNER LOCATIONS */
    const { data: locs } = await supabase
      .from("locations")
      .select("id, business_name")
      .eq("owner_id", user.id)

    setLocations(locs || [])

    const locationIds = locs?.map((l) => l.id) || []

    /* ⭐ OWNER REVIEWS (IMPORTANT FIX) */
    const { data: revs } = await supabase
      .from("reviews")
      .select(
        `
        id,
        rating,
        comment,
        customer_name,
        created_at,
        owner_reply,
        flagged,
        locations (
          business_name
        )
      `
      )
      .in("location_id", locationIds)
      .order("created_at", { ascending: false }) // newest first
      .limit(20) // you can change this later

    setReviews(revs || [])

    /* 🔔 NOTIFICATIONS */
    const { data: notes } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5)

    setNotifications(notes || [])

    setLoading(false)
  }

  /* ===============================
     INITIAL LOAD + REALTIME
     =============================== */
  useEffect(() => {
    loadDashboard()

    const channel = supabase
      .channel("dashboard-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "reviews" },
        () => loadDashboard()
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        () => loadDashboard()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  if (loading) {
    return <p style={{ padding: 30 }}>Loading dashboard…</p>
  }

  /* ===============================
     KPIs
     =============================== */
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((s, r) => s + Number(r.rating), 0) /
          reviews.length
        ).toFixed(2)
      : "N/A"

  /* ===============================
     OWNER ACTIONS
     =============================== */
  const replyToReview = async (id: string, reply: string) => {
    await supabase
      .from("reviews")
      .update({ owner_reply: reply })
      .eq("id", id)

    loadDashboard()
  }

  const flagReview = async (id: string) => {
    await supabase
      .from("reviews")
      .update({ flagged: true })
      .eq("id", id)

    loadDashboard()
  }

  return (
    <div style={{ padding: 32 }}>
      <h1>Owner Dashboard</h1>
      <p style={{ color: "#64748b" }}>Welcome back 👋</p>

      {/* 🔔 Notifications */}
      {notifications.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <h3>🔔 Notifications</h3>
          {notifications.map((n) => (
            <div
              key={n.id}
              style={{
                background: "#fefce8",
                padding: 12,
                borderRadius: 8,
                marginTop: 8,
              }}
            >
              {n.message}
            </div>
          ))}
        </div>
      )}

      {/* 📊 KPIs */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 16,
          marginTop: 24,
        }}
      >
        <Stat title="Locations" value={locations.length} />
        <Stat title="Reviews" value={reviews.length} />
        <Stat title="Avg Rating" value={avgRating} />
      </div>

      {/* ⭐ Reviews */}
      <h2 style={{ marginTop: 40 }}>Recent Reviews</h2>

      {reviews.map((r) => (
        <div
          key={r.id}
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 8,
            marginBottom: 12,
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          }}
        >
          <strong>{r.customer_name}</strong> ⭐ {r.rating}
          <p>{r.comment}</p>

          <small style={{ color: "#64748b" }}>
            {r.locations?.business_name}
          </small>

          <textarea
            defaultValue={r.owner_reply || ""}
            placeholder="Reply to this review…"
            style={{ width: "100%", marginTop: 10 }}
            onBlur={(e) =>
              replyToReview(r.id, e.target.value)
            }
          />

          {!r.flagged ? (
            <button
              onClick={() => flagReview(r.id)}
              style={{ marginTop: 8 }}
            >
              🚩 Flag
            </button>
          ) : (
            <p style={{ color: "red" }}>🚩 Flagged</p>
          )}
        </div>
      ))}
    </div>
  )
}

function Stat({ title, value }: { title: string; value: any }) {
  return (
    <div style={{ background: "#fff", padding: 20, borderRadius: 12 }}>
      <p style={{ color: "#64748b" }}>{title}</p>
      <h2>{value}</h2>
    </div>
  )
}
