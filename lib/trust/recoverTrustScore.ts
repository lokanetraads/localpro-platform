import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function recoverTrustScore(locationId: string) {
  const supabaseAdmin = getSupabaseAdmin()

  let recoveryPoints = 0
  const recoveryLog: Record<string, number> = {}

  /* ==============================
     1️⃣ Drift resolved
  ============================== */

  const { data: resolvedDrifts } = await supabaseAdmin
    .from("location_drifts")
    .select("id")
    .eq("location_id", locationId)
    .eq("resolved", true)

  if ((resolvedDrifts?.length || 0) > 0) {
    recoveryPoints += 15
    recoveryLog.drift_recovery = 15
  }

  /* ==============================
     2️⃣ Owner replies
  ============================== */

  const { data: reviews } = await supabaseAdmin
    .from("reviews")
    .select("owner_reply")
    .eq("location_id", locationId)

  const repliedCount =
    reviews?.filter(r => r.owner_reply)?.length || 0

  if (repliedCount >= 3) {
    recoveryPoints += 8
    recoveryLog.reply_recovery = 8
  }

  /* ==============================
     3️⃣ Platform verified
  ============================== */

  const { data: platforms } = await supabaseAdmin
    .from("location_platforms")
    .select("verification_status")
    .eq("location_id", locationId)

  if (
    platforms?.some(p => p.verification_status === "self_verified")
  ) {
    recoveryPoints += 10
    recoveryLog.platform_recovery = 10
  }

  /* ==============================
     4️⃣ Clean warning period (14 days)
  ============================== */

  const fourteenDaysAgo = new Date(
    Date.now() - 14 * 24 * 60 * 60 * 1000
  ).toISOString()

  const { data: recentWarnings } = await supabaseAdmin
    .from("location_warning_signals")
    .select("id")
    .eq("location_id", locationId)
    .eq("active", true)
    .gte("detected_at", fourteenDaysAgo)

  if ((recentWarnings?.length || 0) === 0) {
    recoveryPoints += 12
    recoveryLog.clean_period = 12
  }

  /* ==============================
     5️⃣ Social Consistency Bonus (NEW)
  ============================== */

  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString()

  const { data: socialPosts } = await supabaseAdmin
    .from("social_posts")
    .select("id")
    .eq("location_id", locationId)
    .eq("status", "published")
    .gte("published_at", thirtyDaysAgo)

  const postCount = socialPosts?.length || 0

  let consistencyScore = 0

  if (postCount <= 1) consistencyScore = 10
  else if (postCount <= 3) consistencyScore = 30
  else if (postCount <= 7) consistencyScore = 60
  else if (postCount <= 15) consistencyScore = 85
  else consistencyScore = 100

  const socialBonus = Math.round(consistencyScore * 0.1)

  if (socialBonus > 0) {
    recoveryPoints += socialBonus
    recoveryLog.social_consistency_bonus = socialBonus
  }

  return { recoveryPoints, recoveryLog }
}
