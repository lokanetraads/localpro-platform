import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const locationId = searchParams.get("locationId")

  if (!locationId) {
    return NextResponse.redirect(
      new URL("/dashboard/locations", req.url)
    )
  }

  const url = new URL("https://www.facebook.com/v19.0/dialog/oauth")

  url.searchParams.set("client_id", process.env.FACEBOOK_APP_ID!)
  url.searchParams.set("redirect_uri", process.env.FACEBOOK_REDIRECT_URI!)
  url.searchParams.set("state", locationId)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("auth_type", "rerequest")

  url.searchParams.set(
    "scope",
    [
      "pages_show_list",
      "pages_read_engagement",
      "pages_manage_posts",
      "instagram_basic",
      "instagram_content_publish"
    ].join(",")
  )

  return NextResponse.redirect(url.toString())
}
