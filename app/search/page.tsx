"use client"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import Link from "next/link"

export default function SearchPage() {
  const [locations, setLocations] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [city, setCity] = useState("")

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    const { data: locs } = await supabase
  .from("locations")
  .select("*")
  .order("is_featured", { ascending: false })   // ⭐ Featured on top
    const { data: revs } = await supabase.from("reviews").select("location_id, rating")

    const ratingMap: any = {}

    revs?.forEach(r => {
      if (!ratingMap[r.location_id]) ratingMap[r.location_id] = []
      ratingMap[r.location_id].push(r.rating)
    })

    const avgRatings: any = {}
    Object.keys(ratingMap).forEach(id => {
      const arr = ratingMap[id]
      avgRatings[id] = (arr.reduce((a: number, b: number) => a + b, 0) / arr.length).toFixed(1)
    })

    const enriched =
      locs?.map(l => ({
        ...l,
        avgRating: avgRatings[l.id] || null,
      })) || []

    setLocations(enriched)
    setFiltered(enriched)
  }

  useEffect(() => {
    let result = locations

    if (search)
      result = result.filter(l =>
        l.business_name.toLowerCase().includes(search.toLowerCase())
      )

    if (city)
      result = result.filter(l =>
        l.city.toLowerCase().includes(city.toLowerCase())
      )

    setFiltered(result)
  }, [search, city, locations])

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>Find Businesses</h1>

      {/* 🔎 SEARCH BAR */}
      <div
        style={{
          marginTop: "25px",
          display: "flex",
          gap: "15px",
          background: "#fff",
          padding: "15px",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          maxWidth: "600px",
        }}
      >
        <input
          placeholder="Search business..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: "10px 14px",
            width: "280px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            outline: "none",
          }}
        />

        <input
          placeholder="Filter by city..."
          value={city}
          onChange={e => setCity(e.target.value)}
          style={{
            padding: "10px 14px",
            width: "220px",
            borderRadius: "8px",
            border: "1px solid #ddd",
            outline: "none",
          }}
        />
      </div>

      {/* 📋 RESULTS */}
      <div style={{ marginTop: "30px", display: "grid", gap: "20px" }}>
        {filtered.map(loc => (
          <Link
            key={loc.id}
            href={`/biz/${loc.id}`}
            style={{ textDecoration: "none", color: "#000" }}
          >
            <div
              style={{
                display: "flex",
                gap: "20px",
                padding: "15px",
                borderRadius: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                alignItems: "center",
              }}
            >
              <img
                src={loc.cover_image || "/no-image.png"}
                onError={(e) => (e.currentTarget.src = "/no-image.png")}
                width="120"
                style={{ borderRadius: "10px", objectFit: "cover" }}
              />

              <div>
               {loc.is_featured && (
  <span style={{
    background: "#ff5722",
    color: "#fff",
    padding: "3px 10px",
    borderRadius: "12px",
    fontSize: "11px",
    fontWeight: "bold"
  }}>
    FEATURED
  </span>
)}

                <p>{loc.city}</p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginTop: "6px",
                  }}
                >
                  {loc.avgRating ? (
                    <span style={{ color: "#f5a623", fontWeight: "bold" }}>
                      ⭐ {loc.avgRating}
                    </span>
                  ) : (
                    <span style={{ color: "#999" }}>New</span>
                  )}

                  {loc.avgRating && Number(loc.avgRating) >= 4.5 && (
                    <span
                      style={{
                        background: "#FFD700",
                        color: "#000",
                        padding: "2px 8px",
                        borderRadius: "12px",
                        fontSize: "11px",
                        fontWeight: "bold",
                      }}
                    >
                      TOP RATED
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
