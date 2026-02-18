"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function AnalyticsPage() {
  const router = useRouter()
  const [stats, setStats] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: session } = await supabase.auth.getSession()
      const user = session.session?.user

      if (!user) {
        router.replace("/login")
        return
      }

      // 🔹 owner locations
      const { data: locations } = await supabase
        .from("locations")
        .select("id,business_name")
        .eq("owner_id", user.id)

      const locationIds = locations?.map(l => l.id) ?? []

      if (!locationIds.length) {
        setStats([])
        setLoading(false)
        return
      }

      // 🔹 reviews
      const { data: reviews } = await supabase
        .from("reviews")
        .select("location_id,rating")
        .in("location_id", locationIds)

      // 🔹 compute analytics
      const analytics = locations.map(loc => {
        const r = reviews?.filter(rv => rv.location_id === loc.id) || []
        const avg =
          r.length > 0
            ? (r.reduce((s, x) => s + Number(x.rating), 0) / r.length).toFixed(1)
            : "0.0"

        const dist = { 1:0,2:0,3:0,4:0,5:0 }
        r.forEach(x => dist[x.rating]++)

        return {
          name: loc.business_name,
          total: r.length,
          avg,
          dist,
        }
      })

      setStats(analytics)
      setLoading(false)
    }

    load()
  }, [router])

  if (loading) return <p style={{ padding: 32 }}>Loading analytics…</p>

  return (
    <div style={{ padding: 32 }}>
      <h1>Review Analytics</h1>

      {stats.map(s => (
        <div
          key={s.name}
          style={{
            background: "#fff",
            padding: 20,
            marginBottom: 16,
            borderRadius: 12,
            boxShadow: "0 2px 6px rgba(0,0,0,.08)",
          }}
        >
          <h2>{s.name}</h2>
          <p>⭐ Average Rating: <strong>{s.avg}</strong></p>
          <p>Total Reviews: {s.total}</p>

          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            {[5,4,3,2,1].map(n => (
              <div key={n}>
                ⭐{n}: {s.dist[n]}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
