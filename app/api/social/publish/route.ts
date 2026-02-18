import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { processPost } from "@/lib/social/publisherEngine"
import { getMonthlyPostUsage } from "@/lib/social/getMonthlyPostUsage"

export async function POST(req: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    const body = await req.json()

    const { location_id, platform, content, scheduled_for } = body

    /* =============================
       1️⃣ Basic Validation
    ============================= */

    if (!location_id || !platform || !content) {
      return NextResponse.json(
        { success: false, error: "MISSING_FIELDS" },
        { status: 400 }
      )
    }

    /* =============================
       2️⃣ Fetch Location Plan
    ============================= */

    const { data: location, error: locationError } =
      await supabaseAdmin
        .from("locations")
        .select("subscription_plan")
        .eq("id", location_id)
        .single()

    if (locationError || !location) {
      return NextResponse.json(
        { success: false, error: "LOCATION_NOT_FOUND" },
        { status: 404 }
      )
    }

    const isFreePlan = location.subscription_plan === "free"

    /* =============================
       3️⃣ Block Scheduling on Free
    ============================= */

    if (scheduled_for && isFreePlan) {
      return NextResponse.json(
        {
          success: false,
          error: "UPGRADE_REQUIRED_FOR_SCHEDULING"
        },
        { status: 403 }
      )
    }

    /* =============================
       4️⃣ Enforce Monthly Limit (Free)
    ============================= */

    if (isFreePlan) {
      const usage = await getMonthlyPostUsage(location_id)

      if (usage >= 5) {
        return NextResponse.json(
          {
            success: false,
            error: "FREE_PLAN_LIMIT_REACHED"
          },
          { status: 403 }
        )
      }
    }

    /* =============================
       5️⃣ Insert Post
    ============================= */

    const { data: post, error: insertError } =
      await supabaseAdmin
        .from("social_posts")
        .insert({
          location_id,
          platform,
          content,
          status: scheduled_for ? "scheduled" : "publishing",
          scheduled_for: scheduled_for || null
        })
        .select()
        .single()

    if (insertError || !post) {
      return NextResponse.json(
        {
          success: false,
          error: insertError?.message || "INSERT_FAILED"
        },
        { status: 500 }
      )
    }

    /* =============================
       6️⃣ Immediate Publish
    ============================= */

    if (!scheduled_for) {
      await processPost(post.id)
    }

    return NextResponse.json({
      success: true,
      message: scheduled_for
        ? "POST_SCHEDULED"
        : "POST_PUBLISHING_STARTED"
    })

  } catch (err) {
    console.error("Publish Route Error:", err)

    return NextResponse.json(
      { success: false, error: "SERVER_ERROR" },
      { status: 500 }
    )
  }
}
