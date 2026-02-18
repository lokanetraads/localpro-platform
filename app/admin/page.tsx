import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

const supabaseAdmin = getSupabaseAdmin()

export default async function AdminDashboard() {
  // 🔢 COUNTS
  const [{ count: businesses }, { count: reviews }, { count: flagged }] =
    await Promise.all([
      supabaseAdmin
        .from("locations")
        .select("*", { count: "exact", head: true }),

      supabaseAdmin
        .from("reviews")
        .select("*", { count: "exact", head: true }),

      supabaseAdmin
        .from("reviews")
        .select("*", { count: "exact", head: true })
        .eq("flagged", true),
    ])

  // ⭐ AVG RATING
  const { data: ratings } = await supabaseAdmin
    .from("reviews")
    .select("rating")

  const avgRating =
    ratings && ratings.length > 0
      ? (
          ratings.reduce((s, r) => s + Number(r.rating), 0) / ratings.length
        ).toFixed(2)
      : "N/A"

  // 🆕 RECENT REVIEWS
  const { data: recentReviews } = await supabaseAdmin
    .from("reviews")
    .select(
      `
      id,
      rating,
      customer_name,
      created_at,
      locations (
        business_name,
        city
      )
    `
    )
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div style={{ padding: "32px", fontFamily: "Arial" }}>
      <h1>Admin Dashboard</h1>
      <p style={{ color: "#64748b", marginBottom: "24px" }}>
        Platform-wide overview
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
          marginBottom: "30px",
        }}
      >
        <Stat title="Businesses" value={businesses ?? 0} />
        <Stat title="Reviews" value={reviews ?? 0} />
        <Stat title="Flagged Reviews" value={flagged ?? 0} />
        <Stat title="Avg Rating" value={avgRating} />
      </div>

      <h2>Recent Reviews</h2>

      {!recentReviews || recentReviews.length === 0 ? (
        <p>No activity yet</p>
      ) : (
        <div style={{ display: "grid", gap: "12px", marginTop: "12px" }}>
          {recentReviews.map((r: any) => (
            <div
              key={r.id}
              style={{
                background: "#fff",
                padding: "14px",
                borderRadius: "8px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
              }}
            >
              <strong>{r.customer_name}</strong> — ⭐ {r.rating}
              <p style={{ fontSize: "13px", color: "#64748b" }}>
                {r.locations?.business_name} · {r.locations?.city}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Stat({ title, value }: { title: string; value: any }) {
  return (
    <div
      style={{
        background: "#fff",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
      }}
    >
      <p style={{ fontSize: "13px", color: "#64748b" }}>{title}</p>
      <h2>{value}</h2>
    </div>
  )
}
