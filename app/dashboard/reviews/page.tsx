"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

export default function OwnerReviewsPage() {
  const router = useRouter()
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: session } = await supabase.auth.getSession()
      const user = session.session?.user

      if (!user) {
        router.replace("/login")
        return
      }

      // 🔹 get owner locations
      const { data: locations } = await supabase
        .from("locations")
        .select("id,business_name")
        .eq("owner_id", user.id)

      const locationIds = locations?.map(l => l.id) ?? []

      if (!locationIds.length) {
        setReviews([])
        setLoading(false)
        return
      }

      // 🔹 get reviews
      const { data } = await supabase
        .from("reviews")
        .select(`
          id,
          rating,
          comment,
          customer_name,
          owner_reply,
          created_at,
          locations (
            business_name
          )
        `)
        .in("location_id", locationIds)
        .order("created_at", { ascending: false })

      setReviews(data || [])
      setLoading(false)
    }

    load()
  }, [router])

  if (loading) return <p style={{ padding: 32 }}>Loading reviews…</p>

  return (
    <div style={{ padding: 32, maxWidth: 900 }}>
      <h1>Customer Reviews</h1>

      {reviews.length === 0 && <p>No reviews yet.</p>}

      {reviews.map(r => (
        <ReviewCard key={r.id} review={r} onReplied={() => location.reload()} />
      ))}
    </div>
  )
}

/* ───────────────────────────── */

function ReviewCard({ review, onReplied }: any) {
  const [reply, setReply] = useState(review.owner_reply || "")
  const [saving, setSaving] = useState(false)

  const submitReply = async () => {
    setSaving(true)

    await fetch("/api/review/reply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        review_id: review.id,
        reply,
      }),
    })

    setSaving(false)
    onReplied()
  }

  return (
    <div style={{
      background: "#fff",
      padding: 16,
      borderRadius: 10,
      marginBottom: 16,
      boxShadow: "0 2px 6px rgba(0,0,0,.08)"
    }}>
      <strong>{review.customer_name}</strong> — ⭐ {review.rating}
      <p>{review.comment}</p>

      <small>{review.locations?.business_name}</small>

      <div style={{ marginTop: 10 }}>
        <textarea
          value={reply}
          onChange={e => setReply(e.target.value)}
          placeholder="Reply to customer…"
          style={{ width: "100%", minHeight: 70 }}
        />
        <button
          onClick={submitReply}
          disabled={saving}
          style={{ marginTop: 6 }}
        >
          {saving ? "Saving…" : "Save Reply"}
        </button>
      </div>
    </div>
  )
}
