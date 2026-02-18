import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function POST(req: Request) {
  try {
    const supabase = getSupabaseAdmin()
    const { post_id } = await req.json()

    if (!post_id) {
      return NextResponse.json(
        { success: false, error: "MISSING_POST_ID" },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from("social_posts")
      .update({ status: "draft" })
      .eq("id", post_id)
      .eq("status", "scheduled")

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })

  } catch (err) {
    return NextResponse.json(
      { success: false, error: "SERVER_ERROR" },
      { status: 500 }
    )
  }
}
