import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function getMonthlyPostUsage(locationId: string) {
  const supabase = getSupabaseAdmin()

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const { count } = await supabase
    .from("social_posts")
    .select("*", { count: "exact", head: true })
    .eq("location_id", locationId)
    .gte("created_at", startOfMonth.toISOString())

  return count || 0
}
