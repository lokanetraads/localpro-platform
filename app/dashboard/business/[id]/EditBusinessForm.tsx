"use client"

import { supabase } from "@/lib/supabase"
import { useState } from "react"

export default function EditBusinessForm({ business }: any) {
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState(business.business_name)
  const [phone, setPhone] = useState(business.phone)
  const [address, setAddress] = useState(business.address)

  const handleSave = async () => {
    setLoading(true)

    await supabase
      .from("locations")
      .update({
        business_name: name,
        phone,
        address,
      })
      .eq("id", business.id)

    setLoading(false)
    alert("Business updated")
  }

  return (
    <div style={{ marginTop: "20px" }}>
      <label>Business Name</label>
      <input value={name} onChange={e => setName(e.target.value)} />

      <label>Phone</label>
      <input value={phone} onChange={e => setPhone(e.target.value)} />

      <label>Address</label>
      <textarea value={address} onChange={e => setAddress(e.target.value)} />

      <button
        onClick={handleSave}
        disabled={loading}
        style={{
          marginTop: "15px",
          background: "#2563eb",
          color: "#fff",
          padding: "10px 16px",
          borderRadius: "8px",
        }}
      >
        {loading ? "Saving..." : "Save Changes"}
      </button>
    </div>
  )
}
