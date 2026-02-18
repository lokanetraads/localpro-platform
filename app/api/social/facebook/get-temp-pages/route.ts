import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const locationId = searchParams.get("locationId")

  const supabase = getSupabaseAdmin()

  const { data } = await supabase
    .from("facebook_temp_pages")
    .select("*")
    .eq("location_id", locationId)

  return NextResponse.json({ pages: data })
}
