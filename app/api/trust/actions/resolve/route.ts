import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { calculateTrustScore } from "@/lib/trust/calculateTrustScore"
import { detectWarnings } from "@/lib/trust/detectWarnings"

export async function POST(req: Request) {
  const supabase = getSupabaseAdmin()

  try {
    const { actionId, locationId, actionType } = await req.json()

    if (!actionId || !locationId) {
      return NextResponse.json(
        { error: "Missing actionId or locationId" },
        { status: 400 }
      )
    }

    /* =====================================
       1️⃣ RESOLVE ACTION
       ===================================== */
    await supabase
      .from("location_action_recommendations")
      .update({
        resolved: true,
        resolved_at: new Date().toISOString(),
      })
      .eq("id", actionId)

    /* =====================================
       2️⃣ RESOLVE RELATED DRIFTS
       ===================================== */
    if (actionType?.includes("phone")) {
      await supabase
        .from("location_drifts")
        .update({
          resolved: true,
          resolved_at: new Date().toISOString(),
        })
        .eq("location_id", locationId)
        .eq("field", "phone")
        .eq("resolved", false)
    }

    /* =====================================
       3️⃣ CLEAR RELATED WARNINGS
       ===================================== */
    await supabase
      .from("location_warning_signals")
      .update({
        active: false,
        resolved_at: new Date().toISOString(),
      })
      .eq("location_id", locationId)
      .eq("active", true)

    /* =====================================
       4️⃣ RE-DETECT WARNINGS (FRESH)
       ===================================== */
    await detectWarnings(locationId)

    /* =====================================
       5️⃣ RE-CALCULATE TRUST SCORE
       ===================================== */
    const trust = await calculateTrustScore(locationId)

    return NextResponse.json({
      success: true,
      trust,
    })
  } catch (err: any) {
    console.error("Resolve action error:", err)
    return NextResponse.json(
      { error: "Failed to resolve action" },
      { status: 500 }
    )
  }
}
