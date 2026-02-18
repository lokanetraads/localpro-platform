import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function generateActions(locationId: string) {
  const supabaseAdmin = getSupabaseAdmin()
  const actions: any[] = []

  /* ---------- Drift-based actions ---------- */
  const { data: drifts } = await supabaseAdmin
    .from("location_drifts")
    .select("platform, field, severity")
    .eq("location_id", locationId)
    .eq("resolved", false)

  drifts?.forEach(d => {
    actions.push({
      action: `Fix ${d.field} mismatch on ${d.platform}`,
      reason: `Mismatch detected (${d.severity} severity)`,
      priority: d.severity === "high" ? "high" : "medium",
    })
  })

  /* ---------- Warning-based actions ---------- */
  const { data: warnings } = await supabaseAdmin
    .from("location_warning_signals")
    .select("signal, severity")
    .eq("location_id", locationId)
    .eq("active", true)

  warnings?.forEach(w => {
    if (w.signal === "review_spike") {
      actions.push({
        action: "Respond to recent negative reviews",
        reason: "Spike in negative feedback",
        priority: "high",
      })
    }

    if (w.signal === "low_reply_rate") {
      actions.push({
        action: "Increase owner replies to reviews",
        reason: "Low response rate detected",
        priority: "medium",
      })
    }
  })

  /* ---------- Issue-cluster actions ---------- */
  const { data: issues } = await supabaseAdmin
    .from("location_issue_clusters")
    .select("issue, count")
    .eq("location_id", locationId)

  issues?.forEach(i => {
    if (i.count >= 3) {
      actions.push({
        action: `Address recurring ${i.issue} complaints`,
        reason: `${i.count} customers mentioned ${i.issue}`,
        priority: "medium",
      })
    }
  })

  /* ---------- Persist ---------- */
  for (const a of actions) {
    await supabaseAdmin
      .from("location_action_recommendations")
      .upsert({
        location_id: locationId,
        ...a,
      })
  }

  return actions
}
