import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const locationId = searchParams.get("locationId")

  if (!locationId) {
    return NextResponse.json(
      { success: false, error: "LOCATION_ID_REQUIRED" },
      { status: 400 }
    )
  }

  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase
    .from("facebook_temp_pages")
    .select("*")
    .eq("location_id", locationId)

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    pages: data,
  })
}
