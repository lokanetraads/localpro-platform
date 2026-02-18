import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function calculateConsistencyScore(locationId: string) {
  const supabase = getSupabaseAdmin()

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { count } = await supabase
    .from("social_posts")
    .select("*", { count: "exact", head: true })
    .eq("location_id", locationId)
    .eq("status", "published")
    .gte("published_at", thirtyDaysAgo.toISOString())

  const posts = count || 0

  let score = 0

  if (posts >= 12) score = 100
  else if (posts >= 8) score = 75
  else if (posts >= 4) score = 50
  else if (posts >= 2) score = 30
  else score = 10

  return {
    score,
    postsLast30Days: posts
  }
}
