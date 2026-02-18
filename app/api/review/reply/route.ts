import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const { review_id, reply } = await req.json()

    if (!review_id || !reply) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 })
    }

    const { error } = await supabase
      .from("reviews")
      .update({ owner_reply: reply })
      .eq("id", review_id)

    if (error) {
      console.error("Owner reply error:", error)
      return NextResponse.json({ error: "Reply failed" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (e) {
    console.error("Reply API error:", e)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
