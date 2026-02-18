import { supabaseServer } from "@/lib/supabaseServer"

export const dynamic = "force-dynamic"

export default async function TrustPage({
  params,
}: {
  params: Promise<{ locationId: string }>
}) {
  const { locationId } = await params

  /* ---------- Location ---------- */
  const { data: location } = await supabaseServer
    .from("locations")
    .select("business_name, address, city, phone")
    .eq("id", locationId)
    .single()

  if (!location) {
    return <p style={{ padding: 40 }}>Business not found</p>
  }

  /* ---------- Trust Score (LATEST) ---------- */
  const { data: trust } = await supabaseServer
    .from("location_trust_scores")
    .select("score, calculated_at")
    .eq("location_id", locationId)
    .order("calculated_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  const score = trust?.score ?? 0

  const status =
    score >= 70 ? "Trusted" :
    score >= 40 ? "Needs Attention" :
    "At Risk"

  const color =
    score >= 70 ? "#16a34a" :
    score >= 40 ? "#f59e0b" :
    "#dc2626"

  /* ---------- Reviews ---------- */
  const { data: reviews } = await supabaseServer
    .from("reviews")
    .select("customer_name, rating, comment, created_at")
    .eq("location_id", locationId)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div style={{ padding: 40, maxWidth: 900, margin: "0 auto" }}>
      <h1>{location.business_name}</h1>
      <p>{location.address}, {location.city}</p>
      <p>{location.phone}</p>

      {/* TRUST BADGE */}
      <div
        style={{
          marginTop: 30,
          padding: 20,
          borderRadius: 12,
          border: `2px solid ${color}`,
          background: "#fff",
        }}
      >
        <h2 style={{ color }}>{status}</h2>

        <p style={{ fontSize: 48, fontWeight: 700 }}>
          {score} / 100
        </p>

        {score < 40 && (
          <p style={{ color: "#dc2626", marginTop: 8 }}>
            Score is temporarily reduced due to recent risk signals.
            Improving owner responses and listing accuracy will
            automatically recover the score.
          </p>
        )}

        <small>
          Business Trust Score · Last updated{" "}
          {trust?.calculated_at
            ? new Date(trust.calculated_at).toLocaleDateString()
            : "—"}
        </small>
      </div>

      {/* REVIEWS */}
      <section style={{ marginTop: 30 }}>
        <h3>Recent Customer Reviews</h3>
        {reviews?.map((r, i) => (
          <div key={i}>
            <strong>{r.customer_name}</strong> — ⭐ {r.rating}
            <p>{r.comment}</p>
          </div>
        ))}
      </section>

      {/* MONETIZATION */}
      <section
        style={{
          marginTop: 40,
          padding: 20,
          background: "#f8fafc",
          borderRadius: 12,
        }}
      >
        <h3>Own this score</h3>
        <p>
          Businesses with a verified Business Trust Score see
          higher customer confidence and conversions.
        </p>
        <p style={{ fontWeight: 600 }}>
          🔒 Public badge & website embed available on paid plans
        </p>
      </section>
    </div>
  )
}
