import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const locationId = searchParams.get("locationId")

  if (!locationId) {
    return NextResponse.json({ error: "Missing locationId" }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()

  const { data } = await supabase
    .from("location_trust_scores")
    .select("score, calculated_at")
    .eq("location_id", locationId)
    .order("calculated_at", { ascending: true })
    .limit(30)

  return NextResponse.json(data || [])
}
