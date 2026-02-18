import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  try {
    const supabase = getSupabaseAdmin()
    const { searchParams } = new URL(req.url)
    const locationId = searchParams.get("location_id")

    if (!locationId) {
      return NextResponse.json(
        { success: false, error: "MISSING_LOCATION_ID" },
        { status: 400 }
      )
    }

    const now = new Date()

    /* ========================
       1️⃣ 30-Day Consistency
    ======================== */

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(now.getDate() - 30)

    const { data: posts } = await supabase
      .from("social_posts")
      .select("published_at")
      .eq("location_id", locationId)
      .eq("status", "published")
      .gte("published_at", thirtyDaysAgo.toISOString())

    const count = posts?.length || 0

    let score = 0

    if (count <= 1) score = 10
    else if (count <= 3) score = 30
    else if (count <= 7) score = 60
    else if (count <= 15) score = 85
    else score = 100

    /* ========================
       2️⃣ Weekly Streak (90 Days)
    ======================== */

    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(now.getDate() - 90)

    const { data: allPosts } = await supabase
      .from("social_posts")
      .select("published_at")
      .eq("location_id", locationId)
      .eq("status", "published")
      .gte("published_at", ninetyDaysAgo.toISOString())
      .order("published_at", { ascending: false })

    let streak = 0

    if (allPosts && allPosts.length > 0) {
      const weeksWithPost = new Set<string>()

      allPosts.forEach((p) => {
        if (!p.published_at) return
        const date = new Date(p.published_at)
        const year = date.getFullYear()
        const week = getWeekNumber(date)
        weeksWithPost.add(`${year}-${week}`)
      })

      let current = new Date()

      while (true) {
        const year = current.getFullYear()
        const week = getWeekNumber(current)
        const key = `${year}-${week}`

        if (weeksWithPost.has(key)) {
          streak++
          current.setDate(current.getDate() - 7)
        } else {
          break
        }
      }
    }

    return NextResponse.json({
      success: true,
      postsLast30Days: count,
      score,
      streak
    })

  } catch (err) {
    console.error("Consistency API Error:", err)
    return NextResponse.json(
      { success: false, error: "SERVER_ERROR" },
      { status: 500 }
    )
  }
}

/* ========================
   Week Number Helper
======================== */

function getWeekNumber(date: Date) {
  const temp = new Date(date.getTime())
  temp.setHours(0, 0, 0, 0)
  temp.setDate(temp.getDate() + 3 - ((temp.getDay() + 6) % 7))
  const week1 = new Date(temp.getFullYear(), 0, 4)

  return (
    1 +
    Math.round(
      ((temp.getTime() - week1.getTime()) / 86400000 -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7
    )
  )
}
