import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { calculateTrustScore } from "@/lib/trust/calculateTrustScore"

export async function POST(req: Request) {
  try {
    const { driftId, locationId } = await req.json()

    if (!driftId || !locationId) {
      return NextResponse.json(
        { error: "Missing driftId or locationId" },
        { status: 400 }
      )
    }

    const supabaseAdmin = getSupabaseAdmin()

    // 1️⃣ Mark drift as resolved
    const { error } = await supabaseAdmin
      .from("location_drifts")
      .update({
        resolved_at: new Date().toISOString(),
        resolved: true,
      })
      .eq("id", driftId)

    if (error) {
      console.error("Resolve drift error:", error)
      return NextResponse.json(
        { error: "Failed to resolve drift" },
        { status: 500 }
      )
    }

    // 2️⃣ Recalculate trust score
    await calculateTrustScore(locationId)

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error("Resolve drift API error:", err)
    return NextResponse.json(
      { error: err.message || "Server error" },
      { status: 500 }
    )
  }
}
