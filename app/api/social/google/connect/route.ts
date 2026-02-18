import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const locationId = searchParams.get("locationId")

  if (!locationId) {
    return NextResponse.json(
      { success: false, error: "MISSING_LOCATION_ID" },
      { status: 400 }
    )
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const redirectUri = process.env.GOOGLE_REDIRECT_URI

  const scope =
    "https://www.googleapis.com/auth/business.manage"

  const authUrl =
    `https://accounts.google.com/o/oauth2/v2/auth` +
    `?client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri!)}` +
    `&response_type=code` +
    `&scope=${encodeURIComponent(scope)}` +
    `&access_type=offline` +
    `&prompt=consent` +
    `&state=${locationId}`

  return NextResponse.redirect(authUrl)
}
