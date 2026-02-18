"use client"

import { useState, useEffect } from "react"
import { supabase } from "../../../lib/supabase"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function Locations() {
  const router = useRouter()

  const [locations, setLocations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // form state
  const [businessName, setBusinessName] = useState("")
  const [branchName, setBranchName] = useState("")
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)

  /* ---------------- INIT ---------------- */
  useEffect(() => {
    init()
  }, [])

  const init = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push("/login")
      return
    }

    await fetchLocations(user.id)
    setLoading(false)
  }

  /* ---------------- FETCH ---------------- */
  const fetchLocations = async (ownerId: string) => {
    const { data, error } = await supabase
      .from("locations")
      .select("id, business_name, branch_name, address, phone, city")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false })

    if (!error && data) {
      setLocations(data)
    }
  }

  /* ---------------- FORM ---------------- */
  const clearForm = () => {
    setBusinessName("")
    setBranchName("")
    setAddress("")
    setPhone("")
    setCity("")
    setEditingId(null)
  }

  const saveLocation = async () => {
    if (!businessName || !city) {
      alert("Business name and city are required")
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    if (editingId) {
      await supabase
        .from("locations")
        .update({
          business_name: businessName,
          branch_name: branchName,
          address,
          phone,
          city,
        })
        .eq("id", editingId)
        .eq("owner_id", user.id)
    } else {
      await supabase.from("locations").insert([
        {
          owner_id: user.id,
          claimed: true,
          business_name: businessName,
          branch_name: branchName,
          address,
          phone,
          city,
        },
      ])
    }

    await fetchLocations(user.id)
    clearForm()
  }

  /* ---------------- EDIT ---------------- */
  const editLocation = (loc: any) => {
    setEditingId(loc.id)
    setBusinessName(loc.business_name || "")
    setBranchName(loc.branch_name || "")
    setAddress(loc.address || "")
    setPhone(loc.phone || "")
    setCity(loc.city || "")
  }

  /* ---------------- DELETE ---------------- */
  const deleteLocation = async (id: string) => {
    if (!window.confirm("Delete this location?")) return

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    await supabase
      .from("locations")
      .delete()
      .eq("id", id)
      .eq("owner_id", user.id)

    await fetchLocations(user.id)
  }

  /* ---------------- UI ---------------- */
  if (loading) {
    return <p style={{ padding: "40px" }}>Loading locations…</p>
  }

  return (
    <main style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1 style={{ marginBottom: "20px" }}>My Businesses</h1>

      {/* FORM */}
      <div
        style={{
          background: "#fff",
          padding: "20px",
          borderRadius: "10px",
          boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
          marginBottom: "30px",
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "12px",
        }}
      >
        <input
          placeholder="Business Name *"
          value={businessName}
          onChange={e => setBusinessName(e.target.value)}
        />
        <input
          placeholder="Branch Name"
          value={branchName}
          onChange={e => setBranchName(e.target.value)}
        />
        <input
          placeholder="Address"
          value={address}
          onChange={e => setAddress(e.target.value)}
        />
        <input
          placeholder="Phone"
          value={phone}
          onChange={e => setPhone(e.target.value)}
        />
        <input
          placeholder="City *"
          value={city}
          onChange={e => setCity(e.target.value)}
        />

        <div style={{ gridColumn: "1 / -1" }}>
          <button onClick={saveLocation}>
            {editingId ? "Update Location" : "Add Location"}
          </button>

          {editingId && (
            <button onClick={clearForm} style={{ marginLeft: "10px" }}>
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* LIST */}
      <h2 style={{ marginBottom: "10px" }}>My Locations</h2>

      {locations.length === 0 && <p>No businesses yet</p>}

      {locations.map(loc => (
        <div
          key={loc.id}
          style={{
            background: "#fff",
            padding: "15px",
            borderRadius: "8px",
            marginBottom: "10px",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          }}
        >
          <strong>
            {loc.business_name} – {loc.branch_name} ({loc.city})
          </strong>

          <div style={{ marginTop: "6px", display: "flex", gap: "12px" }}>
            <Link
              href={`/dashboard/locations/${loc.id}`}
              style={{ color: "#2563eb", fontWeight: 600 }}
            >
              Manage →
            </Link>

            <button onClick={() => editLocation(loc)}>Edit</button>

            <button
              onClick={() => deleteLocation(loc.id)}
              style={{ color: "#dc2626" }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </main>
  )
}
