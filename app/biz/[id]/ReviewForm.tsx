"use client"

import { useState } from "react"

export default function ReviewForm({ locationId }: { locationId: string }) {
  const [loading, setLoading] = useState(false)

  return (
    <form
      method="POST"
      action="/api/review"
      onSubmit={() => setLoading(true)}
      style={{
        background: "#fff",
        padding: 20,
        borderRadius: 12,
        marginTop: 24,
        boxShadow: "0 2px 8px rgba(0,0,0,.08)",
      }}
    >
      <h3>Leave a Review</h3>

      <input type="hidden" name="location_id" value={locationId} />

      <input
        name="customer_name"
        placeholder="Your name"
        required
        style={inputStyle}
      />

      <select name="rating" required style={inputStyle}>
        <option value="">Rating</option>
        <option value="5">⭐⭐⭐⭐⭐</option>
        <option value="4">⭐⭐⭐⭐</option>
        <option value="3">⭐⭐⭐</option>
        <option value="2">⭐⭐</option>
        <option value="1">⭐</option>
      </select>

      <textarea
        name="comment"
        placeholder="Your experience"
        required
        style={{ ...inputStyle, height: 80 }}
      />

      <button
        type="submit"
        disabled={loading}
        style={{
          background: "#2563eb",
          color: "#fff",
          padding: "10px 16px",
          borderRadius: 8,
          border: "none",
          cursor: "pointer",
        }}
      >
        {loading ? "Submitting…" : "Submit Review"}
      </button>
    </form>
  )
}

const inputStyle = {
  width: "100%",
  padding: 10,
  marginTop: 10,
  borderRadius: 6,
  border: "1px solid #ccc",
}
