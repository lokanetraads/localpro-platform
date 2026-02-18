import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

const ISSUE_RULES: Record<string, string[]> = {
  service: ["rude", "slow", "staff", "behavior", "service"],
  pricing: ["expensive", "price", "cost", "overcharged"],
  quality: ["poor quality", "bad quality", "defective", "quality"],
  delay: ["late", "delay", "waiting", "wait"],
  cleanliness: ["dirty", "unclean", "hygiene", "hygienic"],
  availability: ["out of stock", "not available", "unavailable"],
}

export async function clusterIssues(locationId: string) {
  const supabaseAdmin = getSupabaseAdmin()

  const { data: reviews } = await supabaseAdmin
    .from("reviews")
    .select("id, comment, rating, created_at")
    .eq("location_id", locationId)
    .lte("rating", 3)

  if (!reviews || reviews.length === 0) {
    return { clusters: [] }
  }

  const clusters: Record<
    string,
    { count: number; samples: any[] }
  > = {}

  for (const r of reviews) {
    const text = (r.comment || "").toLowerCase()

    for (const [issue, keywords] of Object.entries(ISSUE_RULES)) {
      if (keywords.some(k => text.includes(k))) {
        if (!clusters[issue]) {
          clusters[issue] = { count: 0, samples: [] }
        }
        clusters[issue].count += 1

        if (clusters[issue].samples.length < 3) {
          clusters[issue].samples.push({
            id: r.id,
            comment: r.comment,
            rating: r.rating,
          })
        }
      }
    }
  }

  // Persist clusters
  for (const [issue, data] of Object.entries(clusters)) {
    await supabaseAdmin
      .from("location_issue_clusters")
      .upsert({
        location_id: locationId,
        issue,
        count: data.count,
        sample_reviews: data.samples,
        last_detected_at: new Date().toISOString(),
      })
  }

  return { clusters }
}
