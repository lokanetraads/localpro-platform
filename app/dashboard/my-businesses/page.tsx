"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { supabase } from "@/lib/supabase"

export default function MyBusinessesPage() {
  const [businesses, setBusinesses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchBusinesses()
  }, [])

  const fetchBusinesses = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      window.location.href = "/login"
      return
    }

    const { data, error } = await supabase
      .from("locations")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false })

    if (!error && data) {
      setBusinesses(data)
    }

    setLoading(false)
  }

  if (loading) {
    return <p style={{ padding: "30px" }}>Loading businesses…</p>
  }

  if (businesses.length === 0) {
    return <p style={{ padding: "30px" }}>You have not added any businesses yet.</p>
  }

  return (
    <div style={{ padding: "30px" }}>
      <h1>My Businesses</h1>

      {businesses.map((biz) => (
        <div
          key={biz.id}
          style={{
            padding: "16px",
            marginBottom: "12px",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            background: "#fff",
          }}
        >
          <h3 style={{ marginBottom: "4px" }}>
            {biz.business_name}
            {biz.branch_name && ` — ${biz.branch_name}`}
          </h3>

          <p style={{ color: "#6b7280", marginBottom: "8px" }}>
            {biz.city}
          </p>

          <Link
            href={`/dashboard/business/${biz.id}`}
            style={{
              color: "#2563eb",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Manage →
          </Link>
        </div>
      ))}
    </div>
  )
}
