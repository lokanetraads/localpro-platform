import ContactButtons from "@/app/components/ContactButtons"
import ClaimButton from "@/app/components/ClaimButton"
import { createClient } from "@supabase/supabase-js"

export const dynamic = "force-dynamic"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export default async function PublicBusiness(props: {
  params: Promise<{ id: string }>
}) {
  const { id } = await props.params

  if (!id) return <p>Business not found</p>

  const { data: location } = await supabase
    .from("locations")
    .select("*")
    .eq("id", id)
    .single()

  if (!location) return <p>Business not found</p>

  const { data: reviews } = await supabase
  .from("reviews")
  .select(`
    id,
    rating,
    comment,
    customer_name,
    owner_reply,
    created_at
  `)
  .eq("location_id", id)
  .eq("status", "published") // ✅ CRITICAL
  .order("created_at", { ascending: false })


  const avgRating =
    reviews && reviews.length
      ? (
          reviews.reduce((s, r) => s + Number(r.rating), 0) /
          reviews.length
        ).toFixed(1)
      : null

  return (
    <div style={{ padding: 30 }}>
      <h1>{location.business_name}</h1>

      {avgRating && (
        <p>
          ⭐ {avgRating} ({reviews?.length} reviews)
        </p>
      )}

      <p><strong>City:</strong> {location.city}</p>
      <p><strong>Phone:</strong> {location.phone}</p>
      <p><strong>Address:</strong> {location.address}</p>

      <h2 style={{ marginTop: 30 }}>Write a Review</h2>

      <form action="/api/review" method="POST">
        <input type="hidden" name="location_id" value={id} />
        <input name="customer_name" required placeholder="Your name" />
        <select name="rating" required>
          <option value="">Rating</option>
          {[5,4,3,2,1].map(r => (
            <option key={r} value={r}>{r} ⭐</option>
          ))}
        </select>
        <textarea name="comment" required />
        <button type="submit">Submit Review</button>
      </form>

      <h2 style={{ marginTop: 40 }}>Reviews</h2>

      {reviews?.map(r => (
        <div
          key={r.id}
          style={{
            background: "#fff",
            padding: 14,
            borderRadius: 8,
            marginBottom: 12,
            boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
          }}
        >
          <strong>{r.customer_name}</strong> — ⭐ {r.rating}
          <p>{r.comment}</p>

          {r.owner_reply && (
            <>
              <span
                style={{
                  display: "inline-block",
                  marginTop: 6,
                  background: "#16a34a",
                  color: "#fff",
                  padding: "2px 10px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: "bold",
                }}
              >
                ✔ Owner replied
              </span>

              <div
                style={{
                  marginTop: 8,
                  padding: 10,
                  background: "#f0fdf4",
                  borderLeft: "4px solid #16a34a",
                  borderRadius: 6,
                }}
              >
                <strong>Owner response</strong>
                <p>{r.owner_reply}</p>
              </div>
            </>
          )}
        </div>
      ))}

      {!location.claimed && (
        <ClaimButton locationId={id} />
      )}

      <ContactButtons phone={location.phone} id={id} />
    </div>
  )
}
