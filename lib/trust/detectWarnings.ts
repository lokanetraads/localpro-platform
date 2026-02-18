import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { generateActions } from "@/lib/trust/generateActions"

export async function detectWarnings(locationId: string) {
  const supabaseAdmin = getSupabaseAdmin()
  const now = new Date()
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  const warnings: any[] = []

  /* =================================================
     0️⃣ RESET EXISTING WARNINGS
     ================================================= */
  await supabaseAdmin
    .from("location_warning_signals")
    .update({ active: false })
    .eq("location_id", locationId)
    .eq("active", true)

  /* =================================================
     1️⃣ REVIEW SPIKE
     ================================================= */
  const { data: recentNeg } = await supabaseAdmin
    .from("reviews")
    .select("id")
    .eq("location_id", locationId)
    .lte("rating", 3)
    .gte("created_at", last7Days.toISOString())

  if ((recentNeg?.length || 0) >= 3) {
    warnings.push({
      signal: "review_spike",
      severity: "critical",
      reason: "3+ negative reviews in last 7 days",
    })
  }

  /* =================================================
     2️⃣ ISSUE CLUSTER SURGE
     ================================================= */
  const { data: issues } = await supabaseAdmin
    .from("location_issue_clusters")
    .select("issue, count")
    .eq("location_id", locationId)

  issues?.forEach(i => {
    if (i.count >= 3) {
      warnings.push({
        signal: `issue_${i.issue}`,
        severity: "warning",
        reason: `Recurring ${i.issue} complaints`,
      })
    }
  })

  /* =================================================
     3️⃣ SEVERE DRIFT
     ================================================= */
  const { data: drifts } = await supabaseAdmin
    .from("location_drifts")
    .select("id")
    .eq("location_id", locationId)
    .eq("resolved", false)
    .eq("severity", "high")

  if ((drifts?.length || 0) > 0) {
    warnings.push({
      signal: "severe_drift",
      severity: "critical",
      reason: "High-severity listing mismatch detected",
    })
  }

  /* =================================================
     4️⃣ LOW OWNER REPLY RATE
     ================================================= */
  const { data: reviews } = await supabaseAdmin
    .from("reviews")
    .select("id, owner_reply")
    .eq("location_id", locationId)

  const total = reviews?.length || 0
  const replied = reviews?.filter(r => r.owner_reply).length || 0

  if (total >= 5 && replied / total < 0.3) {
    warnings.push({
      signal: "low_reply_rate",
      severity: "warning",
      reason: "Owner reply rate below 30%",
    })
  }

  /* =================================================
     5️⃣ INSERT CURRENT WARNINGS
     ================================================= */
  for (const w of warnings) {
    await supabaseAdmin
      .from("location_warning_signals")
      .insert({
        location_id: locationId,
        signal: w.signal,
        severity: w.severity,
        reason: w.reason,
        detected_at: now.toISOString(),
        active: true,
      })
  }

  /* =================================================
     6️⃣ AUTO-GENERATE ACTIONS (CRITICAL)
     ================================================= */
  await generateActions(locationId)

  return warnings
}
