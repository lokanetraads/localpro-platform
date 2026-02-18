import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { processPost } from "@/lib/social/publisherEngine"

export async function GET() {
  try {
    const supabase = getSupabaseAdmin()

    const now = new Date().toISOString()

    const { data: posts } = await supabase
      .from("social_posts")
      .select("*")
      .eq("status", "scheduled")
      .lte("scheduled_for", now)

    if (!posts || posts.length === 0) {
      return NextResponse.json({ success: true, processed: 0 })
    }

    for (const post of posts) {
      await supabase
        .from("social_posts")
        .update({ status: "publishing" })
        .eq("id", post.id)

      await processPost(post.id)
    }

    return NextResponse.json({
      success: true,
      processed: posts.length
    })

  } catch (error) {
    console.error("Cron error:", error)
    return NextResponse.json(
      { success: false },
      { status: 500 }
    )
  }
}
