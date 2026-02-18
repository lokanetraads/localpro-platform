"use client"

import { useEffect, useRef, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
  const router = useRouter()
  const channelRef = useRef<any>(null)

  const [ready, setReady] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)

  const [locations, setLocations] = useState<any[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])

  /* ===============================
     LOAD DASHBOARD DATA
  =============================== */
  const loadDashboard = async (uid: string) => {
    /* Owner locations */
    const { data: locs } = await supabase
      .from("locations")
      .select("id, business_name")
      .eq("owner_id", uid)

    const locationIds = locs?.map(l => l.id) || []
    setLocations(locs || [])

    /* Reviews */
    let revs: any[] = []

    if (locationIds.length) {
      const { data } = await supabase
        .from("reviews")
        .select(`
          id,
          customer_name,
          rating,
          comment,
          owner_reply,
          status,
          created_at,
          locations ( business_name )
        `)
        .in("location_id", locationIds)
        .order("created_at", { ascending: false })

      revs = data || []
    }

    /* Notifications */
    const { data: notes } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(10)

    setReviews(revs)
    setNotifications(notes || [])
  }

  /* ===============================
     INIT + REALTIME
  =============================== */
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession()
      if (!data.session?.user) {
        router.replace("/login")
        return
      }

      const uid = data.session.user.id
      setUserId(uid)

      await loadDashboard(uid)
      setReady(true)

      if (!channelRef.current) {
        channelRef.current = supabase
          .channel(`dashboard:${uid}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "notifications",
              filter: `user_id=eq.${uid}`,
            },
            async () => {
              await loadDashboard(uid)
            }
          )
          .subscribe()
      }
    }

    init()

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [router])

  if (!ready) return <p style={{ padding: 30 }}>Loading dashboard…</p>

  const unreadCount = notifications.filter(n => !n.is_read).length

  /* ===============================
     TRUST SCORE RECALC
  =============================== */
  const recalcTrust = async (locationId: string) => {
    await fetch("/api/trust/recalculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locationId }),
    })

    alert("Trust score recalculated")
  }

  return (
    <div style={{ padding: 32 }}>
      <h1>Owner Dashboard</h1>

      {/* 🔔 Notifications */}
      <h3>
        🔔 Notifications{" "}
        {unreadCount > 0 && (
          <span
            style={{
              background: "red",
              color: "#fff",
              padding: "2px 8px",
              borderRadius: 999,
              fontSize: 12,
            }}
          >
            {unreadCount}
          </span>
        )}
      </h3>

      {notifications.map(n => (
        <div
          key={n.id}
          style={{
            background: "#fefce8",
            padding: 10,
            borderRadius: 6,
            marginBottom: 6,
          }}
        >
          {n.message}
        </div>
      ))}

      {/* KPIs */}
      <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
        <Stat title="Locations" value={locations.length} />
        <Stat title="Reviews" value={reviews.length} />
      </div>

      {/* 🧠 TRUST SCORE ACTIONS */}
      <h2 style={{ marginTop: 40 }}>Trust Score</h2>

      {locations.map(loc => (
        <div
          key={loc.id}
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 8,
            marginBottom: 12,
            boxShadow: "0 1px 4px rgba(0,0,0,.08)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <strong>{loc.business_name}</strong>

          <button
            onClick={() => recalcTrust(loc.id)}
            style={{
              background: "#2563eb",
              color: "#fff",
              border: "none",
              padding: "6px 12px",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            🔄 Recalculate Trust
          </button>
        </div>
      ))}

      {/* REVIEWS */}
      <h2 style={{ marginTop: 40 }}>Recent Reviews</h2>

      {reviews.map(r => (
        <div
          key={r.id}
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 8,
            marginBottom: 12,
            boxShadow: "0 1px 4px rgba(0,0,0,.08)",
          }}
        >
          <strong>{r.customer_name}</strong> ⭐ {r.rating}
          <p>{r.comment}</p>

          <small>{r.locations?.business_name}</small>

          {/* OWNER REPLY */}
          {r.owner_reply ? (
            <div style={{ marginTop: 10, background: "#f0fdf4", padding: 8 }}>
              <strong>Owner reply</strong>
              <p>{r.owner_reply}</p>
            </div>
          ) : (
            <textarea
              placeholder="Reply to customer…"
              style={{ width: "100%", marginTop: 8 }}
              onBlur={async e => {
                await supabase
                  .from("reviews")
                  .update({ owner_reply: e.target.value })
                  .eq("id", r.id)

                await loadDashboard(userId!)
              }}
            />
          )}

          {/* HIDE / SHOW */}
          <button
            onClick={async () => {
              await supabase
                .from("reviews")
                .update({
                  status: r.status === "hidden" ? "published" : "hidden",
                })
                .eq("id", r.id)

              await loadDashboard(userId!)
            }}
            style={{
              marginTop: 8,
              background: r.status === "hidden" ? "#dcfce7" : "#fee2e2",
              border: "none",
              padding: "6px 10px",
              borderRadius: 6,
              cursor: "pointer",
            }}
          >
            {r.status === "hidden" ? "👁 Show review" : "🙈 Hide review"}
          </button>
        </div>
      ))}
    </div>
  )
}

function Stat({ title, value }: any) {
  return (
    <div
      style={{
        background: "#fff",
        padding: 20,
        borderRadius: 12,
        boxShadow: "0 2px 6px rgba(0,0,0,.08)",
      }}
    >
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  )
}
