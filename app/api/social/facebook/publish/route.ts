import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function POST(req: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin()

    const { location_id, message } = await req.json()

    if (!location_id || !message) {
      return NextResponse.json(
        { error: "Missing location_id or message" },
        { status: 400 }
      )
    }

    /* ====================================
       1️⃣ Get Latest Connected Facebook Page
    ==================================== */

    const { data: social, error } = await supabaseAdmin
      .from("social_accounts")
      .select("page_id, access_token, page_name")
      .eq("location_id", location_id)
      .eq("platform", "facebook")
      .eq("connected", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) {
      console.error("DB error:", error)
      return NextResponse.json(
        { error: "Database error" },
        { status: 500 }
      )
    }

    if (!social) {
      return NextResponse.json(
        { error: "Facebook page not connected" },
        { status: 400 }
      )
    }

    /* ====================================
       2️⃣ Publish to Facebook
    ==================================== */

    const fbResponse = await fetch(
      `https://graph.facebook.com/v18.0/${social.page_id}/feed`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          access_token: social.access_token,
        }),
      }
    )

    const fbData = await fbResponse.json()

    if (!fbResponse.ok) {
      console.error("Facebook error:", fbData)
      return NextResponse.json(
        { error: fbData.error?.message || "Facebook publish failed" },
        { status: 500 }
      )
    }

    /* ====================================
       3️⃣ Log Post
    ==================================== */

    await supabaseAdmin
      .from("social_posts")
      .insert({
        location_id,
        platform: "facebook",
        content: message,
        external_post_id: fbData.id,
        status: "published",
        created_at: new Date().toISOString(),
      })

    return NextResponse.json({
      success: true,
      post_id: fbData.id,
    })

  } catch (err) {
    console.error("Publish Error:", err)

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
