import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { processPost } from "@/lib/social/publisherEngine"

export async function GET() {
  const supabase = getSupabaseAdmin()

  try {
    const now = new Date().toISOString()

    /* ==============================
       1️⃣ Get posts ready to publish
    ============================== */

    const { data: posts, error } = await supabase
      .from("social_posts")
      .select("id")
      .eq("status", "scheduled")
      .lte("scheduled_for", now)

    if (error) {
      console.error("Fetch scheduled posts error:", error)
      return NextResponse.json(
        { success: false, error: "FETCH_FAILED" },
        { status: 500 }
      )
    }

    if (!posts || posts.length === 0) {
      return NextResponse.json({
        success: true,
        message: "NO_POSTS_READY"
      })
    }

    /* ==============================
       2️⃣ Process each post safely
    ============================== */

    for (const post of posts) {
      try {
        await processPost(post.id)
      } catch (err) {
        console.error("Post processing error:", err)
      }
    }

    return NextResponse.json({
      success: true,
      processed: posts.length
    })

  } catch (err) {
    console.error("Publisher Route Error:", err)

    return NextResponse.json(
      { success: false, error: "PUBLISHER_FAILED" },
      { status: 500 }
    )
  }
}
