import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function POST(req: Request) {
  try {
    const supabaseAdmin = getSupabaseAdmin()
    const body = await req.json()

    const {
      location_id,
      page_id,
      page_name,
      access_token,
      expires_at
    } = body

    // 1️⃣ Basic validation
    if (!location_id || !page_id || !access_token) {
      return NextResponse.json(
        { success: false, error: "MISSING_REQUIRED_FIELDS" },
        { status: 400 }
      )
    }

    // 2️⃣ Verify location exists
    const { data: location, error: locationError } = await supabaseAdmin
      .from("locations")
      .select("id")
      .eq("id", location_id)
      .single()

    if (locationError || !location) {
      return NextResponse.json(
        { success: false, error: "INVALID_LOCATION" },
        { status: 404 }
      )
    }

    // 3️⃣ Disable previous Facebook connections for this location
    const { error: disableError } = await supabaseAdmin
      .from("social_accounts")
      .update({ connected: false })
      .eq("location_id", location_id)
      .eq("platform", "facebook")

    if (disableError) {
      return NextResponse.json(
        { success: false, error: disableError.message },
        { status: 500 }
      )
    }

    // 4️⃣ Insert new Facebook connection
    const { error: insertError } = await supabaseAdmin
      .from("social_accounts")
      .insert({
        location_id,
        platform: "facebook",
        page_id,
        page_name,
        access_token,
        refresh_token: null,
        token_expires_at: expires_at || null,
        connected: true
      })

    if (insertError) {
      return NextResponse.json(
        { success: false, error: insertError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "FACEBOOK_CONNECTED_SUCCESSFULLY"
    })

  } catch (err: any) {
    console.error("Facebook Save Error:", err)

    return NextResponse.json(
      { success: false, error: "SERVER_ERROR" },
      { status: 500 }
    )
  }
}
