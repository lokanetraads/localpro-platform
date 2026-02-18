import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function POST(req: Request) {
  const body = await req.json()
  const { locationId, pageId } = body

  const supabase = getSupabaseAdmin()

  const { data: page } = await supabase
    .from("facebook_temp_pages")
    .select("*")
    .eq("location_id", locationId)
    .eq("page_id", pageId)
    .single()

  if (!page) {
    return NextResponse.json({ error: "PAGE_NOT_FOUND" })
  }

  await supabase.from("social_accounts").upsert({
    location_id: locationId,
    platform: "facebook",
    page_name: page.page_name,
    page_id: page.page_id,
    access_token: page.page_access_token,
    connected: true,
  }, {
    onConflict: "location_id,platform",
  })

  return NextResponse.json({ success: true })
}
