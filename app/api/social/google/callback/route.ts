import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)

    const code = searchParams.get("code")
    const locationId = searchParams.get("state")

    if (!code || !locationId) {
      return NextResponse.redirect(
        new URL("/dashboard/locations", req.url)
      )
    }
console.log("STATE locationId:", locationId)
console.log("Pages count:", pagesData.data.length)

    /* ===============================
       1️⃣ Exchange Code for Token
    =============================== */

    const tokenRes = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?` +
        new URLSearchParams({
          client_id: process.env.FACEBOOK_CLIENT_ID!,
          client_secret: process.env.FACEBOOK_CLIENT_SECRET!,
          redirect_uri: process.env.FACEBOOK_REDIRECT_URI!,
          code,
        })
    )

    const tokenData = await tokenRes.json()

    if (!tokenData.access_token) {
      console.error("Token Exchange Error:", tokenData)
      throw new Error("TOKEN_EXCHANGE_FAILED")
    }

    const userAccessToken = tokenData.access_token

    /* ===============================
       2️⃣ Fetch Pages
    =============================== */

    const pagesRes = await fetch(
      `https://graph.facebook.com/v18.0/me/accounts?fields=id,name,access_token`,
      {
        headers: {
          Authorization: `Bearer ${userAccessToken}`,
        },
      }
    )

    const pagesData = await pagesRes.json()

    if (!pagesData.data?.length) {
      console.error("Pages Response:", pagesData)
      throw new Error("NO_FACEBOOK_PAGES_FOUND")
    }

    console.log("Pages Response:", pagesData)

    const supabase = getSupabaseAdmin()

    /* ===============================
       3️⃣ Clear old temp pages
    =============================== */

    const { error: deleteError } = await supabase
      .from("facebook_temp_pages")
      .delete()
      .eq("location_id", locationId)

    if (deleteError) {
      console.error("Delete Error:", deleteError)
    }

    /* ===============================
       4️⃣ Insert new temp pages
    =============================== */
console.log("Saving for locationId:", locationId)

 for (const page of pagesData.data) {
  const { error } = await supabase
    .from("facebook_temp_pages")
    .insert({
      location_id: locationId,
      page_id: page.id,
      page_name: page.name,
      page_access_token: page.access_token,
    })

  if (error) {
    console.error("INSERT ERROR:", error)
  } else {
    console.log("Inserted page:", page.name)
  }
}

    /* ===============================
       5️⃣ Redirect to selector
    =============================== */

    return NextResponse.redirect(
      new URL(
        `/dashboard/locations/${locationId}/select-facebook-page`,
        req.url
      )
    )
  } catch (err) {
    console.error("Facebook Callback Error:", err)

    return NextResponse.redirect(
      new URL("/dashboard/locations", req.url)
    )
  }
}
