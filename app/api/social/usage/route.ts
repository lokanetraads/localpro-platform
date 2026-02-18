import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { getMonthlyPostUsage } from "@/lib/social/getMonthlyPostUsage"

export async function GET(req: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    const { searchParams } = new URL(req.url)
    const locationId = searchParams.get("location_id")

    if (!locationId) {
      return NextResponse.json(
        { success: false, error: "MISSING_LOCATION_ID" },
        { status: 400 }
      )
    }

    // Get plan
    const { data: location } = await supabaseAdmin
      .from("locations")
      .select("subscription_plan")
      .eq("id", locationId)
      .single()

    if (!location) {
      return NextResponse.json(
        { success: false, error: "LOCATION_NOT_FOUND" },
        { status: 404 }
      )
    }

    const usage = await getMonthlyPostUsage(locationId)

    return NextResponse.json({
      success: true,
      usage,
      limit: location.subscription_plan === "free" ? 5 : null,
      plan: location.subscription_plan
    })

  } catch (err) {
    console.error("Usage API Error:", err)
    return NextResponse.json(
      { success: false, error: "SERVER_ERROR" },
      { status: 500 }
    )
  }
}
