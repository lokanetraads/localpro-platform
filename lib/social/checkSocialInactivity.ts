import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function checkSocialInactivity(locationId: string) {
  const supabaseAdmin = getSupabaseAdmin()

  const fourteenDaysAgo = new Date(
    Date.now() - 14 * 24 * 60 * 60 * 1000
  ).toISOString()

  const { data: recentPosts } = await supabaseAdmin
    .from("social_posts")
    .select("id")
    .eq("location_id", locationId)
    .eq("status", "published")
    .gte("published_at", fourteenDaysAgo)

  const hasRecentActivity = (recentPosts?.length || 0) > 0

  /* =============================
     1️⃣ If no activity → add warning
  ============================= */

  if (!hasRecentActivity) {
    await supabaseAdmin
      .from("location_warning_signals")
      .upsert({
        location_id: locationId,
        type: "social_inactivity",
        severity: "warning",
        active: true,
        detected_at: new Date().toISOString()
      }, {
        onConflict: "location_id,type"
      })

    return { inactive: true }
  }

  /* =============================
     2️⃣ If activity resumed → clear warning
  ============================= */

  await supabaseAdmin
    .from("location_warning_signals")
    .update({ active: false })
    .eq("location_id", locationId)
    .eq("type", "social_inactivity")

  return { inactive: false }
}
