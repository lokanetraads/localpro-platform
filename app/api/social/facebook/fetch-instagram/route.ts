import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const locationId = searchParams.get("locationId")

    if (!locationId) {
      return NextResponse.json(
        { success: false, error: "MISSING_LOCATION_ID" },
        { status: 400 }
      )
    }

    const supabase = getSupabaseAdmin()

    // Get Facebook connection
    const { data: account, error } = await supabase
      .from("social_accounts")
      .select("*")
      .eq("location_id", locationId)
      .eq("platform", "facebook")
      .eq("connected", true)
      .single()

    if (error || !account) {
      return NextResponse.json({
        success: false,
        error: "FACEBOOK_NOT_CONNECTED",
      })
    }

    const pageId = account.page_id
    const accessToken = account.access_token

    if (!pageId || !accessToken) {
      return NextResponse.json({
        success: false,
        error: "MISSING_PAGE_DATA",
      })
    }

    const igRes = await fetch(
      `https://graph.facebook.com/v18.0/${pageId}?fields=instagram_business_account&access_token=${accessToken}`
    )

    const igData = await igRes.json()

    if (!igData.instagram_business_account?.id) {
      return NextResponse.json({
        success: false,
        error: "INSTAGRAM_NOT_LINKED",
        raw: igData,
      })
    }

    const instagramId = igData.instagram_business_account.id

    await supabase.from("social_accounts").upsert(
      {
        location_id: locationId,
        platform: "instagram",
        page_id: instagramId,
        access_token: accessToken,
        connected: true,
      },
      {
        onConflict: "location_id,platform",
      }
    )

    return NextResponse.json({
      success: true,
      instagram_id: instagramId,
    })

  } catch (err) {
    console.error("Instagram Fetch Error:", err)
    return NextResponse.json(
      { success: false, error: "SERVER_ERROR" },
      { status: 500 }
    )
  }
}
