import { NextResponse } from "next/server"
import { processPost } from "@/lib/social/publisherEngine"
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

    await supabase
      .from("social_posts")
      .update({ status: "publishing" })
      .eq("id", post_id)

    await processPost(post_id)

    return NextResponse.json({ success: true })

  } catch (err) {
    return NextResponse.json(
      { success: false, error: "RETRY_FAILED" },
      { status: 500 }
    )
  }
}
