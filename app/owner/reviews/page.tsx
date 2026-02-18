"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"

type Review = {
  id: string
  rating: number
  comment: string
  customer_name: string
  owner_reply: string | null
  created_at: string
  locations: {
    business_name: string
  }
}

export default function OwnerReviewsPage() {
  const router = useRouter()

  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "low" | "high" | "unreplied">("all")

  /* ===============================
     LOAD OWNER REVIEWS
  =============================== */
  const loadReviews = async () => {
    setLoading(true)

    const { data: session } = await supabase.auth.getSession()
    if (!session.session?.user) {
      router.replace("/login")
      return
    }

    const userId = session.session.user.id

    const { data, error } = await supabase
      .from("reviews")
      .select(`
        id,
        rating,
        comment,
        customer_name,
        owner_reply,
        created_at,
        locations!inner (
          business_name,
          owner_id
        )
      `)
      .eq("locations.owner_id", userId)
      .order("created_at", { ascending: false })

    if (!error && data) {
      setReviews(data as Review[])
    }

    setLoading(false)
  }

  /* ===============================
     OWNER REPLY
  =============================== */
  const submitReply = async (reviewId: string, reply: string) => {
    if (!reply.trim()) return

    await supabase
      .from("reviews")
      .update({ owner_reply: reply })
      .eq("id", reviewId)

    await loadReviews()
  }

  useEffect(() => {
    loadReviews()
  }, [])

  /* ===============================
     FILTERED REVIEWS
  =============================== */
  const filteredReviews = reviews.filter((r) => {
    if (filter === "low") return r.rating <= 2
    if (filter === "high") return r.rating >= 4
    if (filter === "unreplied") return !r.owner_reply
    return true
  })

  if (loading) {
    return <p style={{ padding: 32 }}>Loading reviews…</p>
  }

  return (
    <div style={{ padding: 32 }}>
      <h1>Owner Reviews</h1>

      {/* FILTERS */}
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => setFilter("all")}>All</button>{" "}
        <button onClick={() => setFilter("low")}>Low ⭐</button>{" "}
        <button onClick={() => setFilter("high")}>High ⭐</button>{" "}
        <button onClick={() => setFilter("unreplied")}>Unreplied</button>
      </div>

      {filteredReviews.length === 0 && <p>No reviews found.</p>}

      {filteredReviews.map((r) => (
        <div
          key={r.id}
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 10,
            marginBottom: 16,
            boxShadow: "0 2px 6px rgba(0,0,0,.08)",
          }}
        >
          <strong>{r.customer_name}</strong> — ⭐ {r.rating}
          <p style={{ marginTop: 4 }}>{r.comment}</p>

          <p style={{ fontSize: 12, color: "#64748b" }}>
            Business: {r.locations.business_name}
          </p>

          {/* OWNER REPLY */}
          {r.owner_reply ? (
            <div
              style={{
                marginTop: 10,
                background: "#f0fdf4",
                padding: 10,
                borderLeft: "4px solid #16a34a",
                borderRadius: 6,
              }}
            >
              <strong>Owner reply</strong>
              <p>{r.owner_reply}</p>
            </div>
          ) : (
            <ReplyBox onSubmit={(reply) => submitReply(r.id, reply)} />
          )}
        </div>
      ))}
    </div>
  )
}

/* ===============================
   REPLY BOX COMPONENT
=============================== */
function ReplyBox({ onSubmit }: { onSubmit: (reply: string) => void }) {
  const [reply, setReply] = useState("")

  return (
    <div style={{ marginTop: 10 }}>
      <textarea
        placeholder="Reply to customer…"
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        style={{ width: "100%", padding: 8 }}
      />
      <button
        onClick={() => {
          onSubmit(reply)
          setReply("")
        }}
        style={{ marginTop: 6 }}
      >
        Reply
      </button>
    </div>
  )
}
