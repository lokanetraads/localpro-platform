import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function POST(req: Request) {
  try {
    const { warningId } = await req.json()

    if (!warningId) {
      return NextResponse.json(
        { error: "Missing warningId" },
        { status: 400 }
      )
    }

    const supabaseAdmin = getSupabaseAdmin()

    const { error } = await supabaseAdmin
      .from("location_warning_signals")
      .update({
        active: false,
        resolved_at: new Date().toISOString(),
      })
      .eq("id", warningId)

    if (error) {
      console.error("Resolve warning error:", error)
      return NextResponse.json(
        { error: "Failed to resolve warning" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (e: any) {
    console.error(e)
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    )
  }
}
