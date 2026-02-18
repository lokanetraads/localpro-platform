"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadReviews = async () => {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Failed to load reviews", error)
        setLoading(false)
        return
      }

      setReviews(data || [])
      setLoading(false)
    }

    loadReviews()
  }, [])



  
  if (loading) {
    return <p style={{ padding: 30 }}>Loading…</p>
  }

  return (
    <div style={{ padding: 30 }}>
      <h1>Admin · Reviews</h1>

      {reviews.length === 0 && (
        <p style={{ color: "#666" }}>No reviews found.</p>
      )}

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

    {/* OWNER REPLY */}
    <div style={{ marginTop: 12 }}>
      <textarea
        defaultValue={r.owner_reply || ""}
        placeholder="Reply to this review…"
        style={{
          width: "100%",
          padding: 8,
          borderRadius: 6,
          border: "1px solid #ccc",
        }}
        onBlur={(e) =>
          replyToReview(r.id, e.target.value)
        }
      />

      {r.owner_reply && (
        <p style={{ marginTop: 6, color: "#16a34a" }}>
          ✔ Replied
        </p>
      )}
    </div>

    {/* FLAG */}
    {!r.flagged && (
      <button
        onClick={() => flagReview(r.id)}
        style={{
          marginTop: 10,
          background: "#fee2e2",
          color: "#991b1b",
          border: "none",
          padding: "6px 10px",
          borderRadius: 6,
          cursor: "pointer",
        }}
      >
        🚩 Flag review
      </button>
    )}

    {r.flagged && (
      <p style={{ color: "#dc2626", marginTop: 8 }}>
        🚩 Flagged for review
      </p>
    )}
  </div>
))}

    </div>
  )
}
