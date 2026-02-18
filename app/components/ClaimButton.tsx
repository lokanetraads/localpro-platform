"use client"

import { supabase } from "@/lib/supabase"

type Props = {
  locationId: string
}

export default function ClaimButton({ locationId }: Props) {
  const handleClaim = async () => {
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      alert("Please login to claim this business")
      return
    }

    const formData = new FormData()
    formData.append("location_id", locationId)

    await fetch("/api/claim", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
      body: formData,
    })

    window.location.reload()
  }

  return (
  <button
    onClick={handleClaim}
    style={{
      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
      color: "#fff",
      padding: "10px 18px",
      borderRadius: "24px",
      border: "none",
      fontSize: "14px",
      fontWeight: "bold",
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(37,99,235,0.35)",
      transition: "all 0.2s ease",
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = "scale(1.03)"
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = "scale(1)"
    }}
  >
    🏷 Claim This Business
  </button>
)

}
