"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "../../../../lib/supabase"

/* ================= STYLES ================= */

const cardStyle = {
  background: "#ffffff",
  borderRadius: "12px",
  padding: "24px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
}

const sectionTitle = {
  fontSize: "18px",
  fontWeight: 600,
  marginBottom: "16px",
}

const mutedText = {
  color: "#64748b",
  fontSize: "14px",
}

const primaryBtn = {
  background: "#2563eb",
  color: "#fff",
  border: "none",
  padding: "8px 14px",
  borderRadius: "6px",
  cursor: "pointer",
}

const linkBtn = {
  background: "transparent",
  border: "none",
  color: "#2563eb",
  cursor: "pointer",
}

const galleryGrid = {
  display: "flex",
  gap: "16px",
  flexWrap: "wrap" as const,
  marginTop: "16px",
}

const reviewCard = {
  padding: "12px 0",
  borderBottom: "1px solid #e5e7eb",
}

/* ================= COMPONENT ================= */

export default function BusinessManagePage() {
  const params = useParams()
  const router = useRouter()
  const id = params?.id as string

  const [location, setLocation] = useState<any>(null)
  const [images, setImages] = useState<string[]>([])
  const [reviews, setReviews] = useState<any[]>([])

  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)

  /* ================= INIT ================= */

  useEffect(() => {
    if (!id) {
      router.push("/dashboard/locations")
      return
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const init = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push("/login")
      return
    }

    const { data: loc } = await supabase
      .from("locations")
      .select("*")
      .eq("id", id)
      .eq("owner_id", user.id)
      .single()

    if (!loc) {
      alert("Access denied")
      router.push("/dashboard/locations")
      return
    }

    setLocation(loc)

    const { data: revs } = await supabase
      .from("reviews")
      .select("*")
      .eq("location_id", id)
      .order("created_at", { ascending: false })

    if (revs) setReviews(revs)

    await fetchImages()
    setLoading(false)
  }

  /* ================= IMAGES ================= */

  const fetchImages = async () => {
    const { data } = await supabase.storage
      .from("location-images")
      .list(id, { limit: 100 })

    if (!data) return

    const urls = data.map(file =>
      supabase.storage
        .from("location-images")
        .getPublicUrl(`${id}/${file.name}`).data.publicUrl
    )

    setImages(urls)
  }

  const uploadImages = async (files: File[]) => {
    if (files.length === 0) return

    setUploading(true)

    for (const file of files) {
      const path = `${id}/${Date.now()}-${file.name}`
      await supabase.storage
        .from("location-images")
        .upload(path, file)
    }

    await fetchImages()
    setUploading(false)
  }

  const setCover = async (url: string) => {
    if (location.cover_image === url) return

    const { error } = await supabase
      .from("locations")
      .update({ cover_image: url })
      .eq("id", id)

    if (error) {
      alert("Failed to update cover image")
      return
    }

    setLocation({ ...location, cover_image: url })
  }

  const deleteImage = async (url: string) => {
    const parts = url.split("/location-images/")
    if (parts.length < 2) return

    const { error } = await supabase.storage
      .from("location-images")
      .remove([decodeURIComponent(parts[1])])

    if (error) {
      alert("Failed to delete image")
      return
    }

    fetchImages()
  }

  /* ================= HOURS ================= */

  const saveHours = async () => {
    const { error } = await supabase
      .from("locations")
      .update({
        open_time: location.open_time,
        close_time: location.close_time,
      })
      .eq("id", id)

    if (error) {
      alert("Failed to update hours")
      return
    }

    alert("Business hours updated")
  }

  /* ================= REVIEWS ================= */

  const toggleReviewVisibility = async (reviewId: string, hide: boolean) => {
    const { error } = await supabase
      .from("reviews")
      .update({ is_hidden: hide })
      .eq("id", reviewId)

    if (error) {
      alert("Action not permitted")
      return
    }

    setReviews(prev =>
      prev.map(r =>
        r.id === reviewId ? { ...r, is_hidden: hide } : r
      )
    )
  }

  const flagReview = async (reviewId: string) => {
    const { error } = await supabase
      .from("reviews")
      .update({ flagged: true })
      .eq("id", reviewId)

    if (error) {
      alert("Unable to flag review")
      return
    }

    setReviews(prev =>
      prev.map(r =>
        r.id === reviewId ? { ...r, flagged: true } : r
      )
    )
  }

  /* ================= PROFILE ================= */

  const saveProfile = async () => {
    const { error } = await supabase
      .from("locations")
      .update({
        business_name: location.business_name,
        branch_name: location.branch_name,
        address: location.address,
        phone: location.phone,
        city: location.city,
      })
      .eq("id", id)

    if (error) {
      alert("Failed to update profile")
      return
    }

    alert("Business profile updated")
    setEditingProfile(false)
  }

  if (loading) return <p>Loading…</p>

  /* ================= RENDER ================= */

  return (
    <div style={{ padding: "40px 20px", background: "#f8fafc", minHeight: "100vh" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "24px" }}>

        {/* BUSINESS OVERVIEW */}
        <section style={cardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <h2 style={sectionTitle}>Business Overview</h2>

            {!editingProfile ? (
              <button style={linkBtn} onClick={() => setEditingProfile(true)}>
                Edit
              </button>
            ) : (
              <button style={primaryBtn} onClick={saveProfile}>
                Save Changes
              </button>
            )}
          </div>

          {location.cover_image && (
            <img
              src={location.cover_image}
              style={{ width: "100%", maxHeight: "220px", objectFit: "cover", borderRadius: "10px", marginBottom: "16px" }}
            />
          )}

          {editingProfile ? (
            <div style={{ display: "grid", gap: "12px" }}>
              <input value={location.business_name || ""} onChange={e => setLocation({ ...location, business_name: e.target.value })} />
              <input value={location.branch_name || ""} onChange={e => setLocation({ ...location, branch_name: e.target.value })} />
              <input value={location.address || ""} onChange={e => setLocation({ ...location, address: e.target.value })} />
              <input value={location.phone || ""} onChange={e => setLocation({ ...location, phone: e.target.value })} />
              <input value={location.city || ""} onChange={e => setLocation({ ...location, city: e.target.value })} />
            </div>
          ) : (
            <>
              <h1>{location.business_name} — {location.branch_name}</h1>
              <p style={mutedText}>{location.address}</p>
              <p style={mutedText}>{location.city} · {location.phone}</p>
            </>
          )}
        </section>

        {/* BUSINESS HOURS */}
        <section style={cardStyle}>
          <h2 style={sectionTitle}>Business Hours</h2>

          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <input type="time" value={location.open_time || ""} onChange={e => setLocation({ ...location, open_time: e.target.value })} />
            <input type="time" value={location.close_time || ""} onChange={e => setLocation({ ...location, close_time: e.target.value })} />
            <button style={primaryBtn} onClick={saveHours}>Save</button>
          </div>
        </section>

        {/* GALLERY */}
        <section style={cardStyle}>
          <h2 style={sectionTitle}>Gallery & Branding</h2>

          <input type="file" multiple disabled={uploading} onChange={e => uploadImages(Array.from(e.target.files || []))} />

          <div style={galleryGrid}>
            {images.map((url, i) => {
              const isCover = location.cover_image === url

              return (
                <div key={i} style={{ width: "170px", border: isCover ? "2px solid #16a34a" : "1px solid #e5e7eb", borderRadius: "10px", padding: "8px" }}>
                  <img src={url} style={{ width: "100%", height: "120px", objectFit: "cover", borderRadius: "6px" }} />

                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "8px" }}>
                    {!isCover && <button style={linkBtn} onClick={() => setCover(url)}>Set cover</button>}
                    <button style={{ ...linkBtn, color: "#dc2626" }} onClick={() => deleteImage(url)}>Delete</button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* REVIEWS */}
        <section style={cardStyle}>
          <h2 style={sectionTitle}>Customer Reviews</h2>

          {reviews.length === 0 && <p style={mutedText}>No reviews yet</p>}

          {reviews.map(r => (
            <div key={r.id} style={{ ...reviewCard, opacity: r.is_hidden ? 0.5 : 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{r.customer_name} — ⭐ {r.rating}</strong>

                <div style={{ display: "flex", gap: "10px" }}>
                  <button style={linkBtn} onClick={() => toggleReviewVisibility(r.id, !r.is_hidden)}>
                    {r.is_hidden ? "Unhide" : "Hide"}
                  </button>

                  {!r.flagged && (
                    <button style={{ ...linkBtn, color: "#dc2626" }} onClick={() => flagReview(r.id)}>
                      Flag
                    </button>
                  )}
                </div>
              </div>

              <p>{r.comment}</p>
              {r.flagged && <p style={{ fontSize: "12px", color: "#dc2626" }}>⚠ Flagged for admin review</p>}
            </div>
          ))}
        </section>

        <button onClick={() => router.push("/dashboard/locations")} style={linkBtn}>
          ← Back to Locations
        </button>
      </div>
    </div>
  )
}
