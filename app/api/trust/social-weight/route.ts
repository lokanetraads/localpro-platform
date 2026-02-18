import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  const supabase = getSupabaseAdmin()

  const { searchParams } = new URL(req.url)
  const locationId = searchParams.get("location_id")

  if (!locationId) {
    return NextResponse.json(
      { success: false, error: "MISSING_LOCATION_ID" },
      { status: 400 }
    )
  }

  // Get consistency score
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { data: posts } = await supabase
    .from("social_posts")
    .select("id")
    .eq("location_id", locationId)
    .eq("status", "published")
    .gte("published_at", thirtyDaysAgo.toISOString())

  const count = posts?.length || 0

  let consistencyScore = 0

  if (count <= 1) consistencyScore = 10
  else if (count <= 3) consistencyScore = 30
  else if (count <= 7) consistencyScore = 60
  else if (count <= 15) consistencyScore = 85
  else consistencyScore = 100

  const trustBonus = Math.round(consistencyScore * 0.1)

  return NextResponse.json({
    success: true,
    consistencyScore,
    trustBonus
  })
}
