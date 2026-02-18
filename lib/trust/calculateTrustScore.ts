import { checkSocialInactivity } from "@/lib/social/checkSocialInactivity"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { recoverTrustScore } from "./recoverTrustScore"

export async function calculateTrustScore(locationId: string) {
  const supabaseAdmin = getSupabaseAdmin()

  /* =============================
     🔥 Social Inactivity Check
  ============================= */
  await checkSocialInactivity(locationId)

  /* =============================
     Reviews
  ============================= */

  const { data: reviews } = await supabaseAdmin
    .from("reviews")
    .select("rating, owner_reply")
    .eq("location_id", locationId)

  const reviewCount = reviews?.length || 0

  const avgRating =
    reviewCount === 0
      ? 0
      : reviews!.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
        reviewCount

  const repliedCount =
    reviews?.filter(r => r.owner_reply)?.length || 0

  /* =============================
     Drifts
  ============================= */

  const { data: drifts } = await supabaseAdmin
    .from("location_drifts")
    .select("severity")
    .eq("location_id", locationId)
    .eq("resolved", false)

  /* =============================
     Base Score
  ============================= */

  let score = 0
  const breakdown: Record<string, any> = {}

  // ⭐ Rating (40 max)
  const ratingScore = Math.round((avgRating / 5) * 40)
  score += ratingScore
  breakdown.rating = ratingScore

  // 📊 Review volume (20 max)
  const volumeScore =
    reviewCount >= 50 ? 20 : Math.round((reviewCount / 50) * 20)
  score += volumeScore
  breakdown.volume = volumeScore

  // 💬 Replies (20 max)
  const replyRate =
    reviewCount === 0 ? 0 : repliedCount / reviewCount

  const replyScore = Math.round(replyRate * 20)
  score += replyScore
  breakdown.replies = replyScore

  /* =============================
     Drift Penalty (Capped)
  ============================= */

  let driftPenalty = 0

  drifts?.forEach(d => {
    if (d.severity === "high") driftPenalty += 30
    else if (d.severity === "medium") driftPenalty += 20
    else driftPenalty += 10
  })

  driftPenalty = Math.min(driftPenalty, 60)

  score -= driftPenalty
  breakdown.drift_penalty = driftPenalty

  /* =============================
     Warning Penalty (Capped)
  ============================= */

  const { data: warnings } = await supabaseAdmin
    .from("location_warning_signals")
    .select("severity")
    .eq("location_id", locationId)
    .eq("active", true)

  const criticalCount =
    warnings?.filter(w => w.severity === "critical")?.length || 0

  const warningCount =
    warnings?.filter(w => w.severity === "warning")?.length || 0

  let warningPenalty = 0

  if (criticalCount > 0) warningPenalty += 15
  warningPenalty += warningCount * 5

  if (criticalCount + warningCount >= 2) {
    warningPenalty += 10
  }

  warningPenalty = Math.min(warningPenalty, 40)

  score -= warningPenalty
  breakdown.warning_penalty = warningPenalty

  /* =============================
     Prevent Negative Collapse
  ============================= */

  score = Math.max(score, 0)

  /* =============================
     Trust Recovery Layer
  ============================= */

  if (criticalCount === 0) {
    const recovery = await recoverTrustScore(locationId)

    const maxRecovery = 25
    const appliedRecovery = Math.min(
      recovery.recoveryPoints,
      maxRecovery
    )

    score += appliedRecovery

    breakdown.recovery = {
      ...recovery.recoveryLog,
      applied_recovery: appliedRecovery
    }
  } else {
    breakdown.recovery = "blocked_due_to_critical_warnings"
  }

  /* =============================
     Final Normalization
  ============================= */

  score = Math.max(score, 10)  // never total wipeout
  score = Math.min(score, 100) // upper bound

  /* =============================
     Persist
  ============================= */

  await supabaseAdmin
    .from("location_trust_scores")
    .upsert({
      location_id: locationId,
      score,
      breakdown,
      calculated_at: new Date().toISOString(),
    })

  return {
    score,
    breakdown,
  }
}
