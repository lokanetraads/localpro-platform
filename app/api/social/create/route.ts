import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function POST(req: Request) {
  const supabase = getSupabaseAdmin()

  const { locationId, content, platforms, scheduledAt } =
    await req.json()

  if (!locationId || !content || !platforms) {
    return NextResponse.json(
      { error: "Missing data" },
      { status: 400 }
    )
  }

  const status = scheduledAt ? "scheduled" : "pending"

  const { error } = await supabase
    .from("social_posts")
    .insert({
      location_id: locationId,
      content,
      platforms,
      scheduled_at: scheduledAt,
      status,
    })

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }

  return NextResponse.json({ success: true })
}
