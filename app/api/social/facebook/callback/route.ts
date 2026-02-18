import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)

    const code = searchParams.get("code")
    const locationId = searchParams.get("state")

    if (!code || !locationId) {
      console.log("Missing code or state")
      return NextResponse.redirect(
        new URL("/dashboard/locations", req.url)
      )
    }

    console.log("STATE locationId:", locationId)

    /* ===============================
       1️⃣ Exchange Code for Token
    =============================== */

    const tokenRes = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token?` +
        new URLSearchParams({
          client_id: process.env.FACEBOOK_APP_ID!,
          client_secret: process.env.FACEBOOK_APP_SECRET!,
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
      `https://graph.facebook.com/v19.0/me/accounts?fields=id,name,access_token`,
      {
        headers: {
          Authorization: `Bearer ${userAccessToken}`,
        },
      }
    )

    const pagesData = await pagesRes.json()

    console.log("Pages API Raw Response:", pagesData)

    if (!pagesData.data || pagesData.data.length === 0) {
      console.log("No pages returned from Facebook")
    }

    const supabase = getSupabaseAdmin()

// ... after const pagesData = await pagesRes.json()
console.log("FULL PAGES DATA:", JSON.stringify(pagesData, null, 2));

if (pagesData.error) {
    console.error("FACEBOOK API ERROR:", pagesData.error);
}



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

    if (pagesData.data && pagesData.data.length > 0) {
  const insertData = pagesData.data.map((page: any) => ({
    location_id: locationId,
    page_id: page.id,
    page_name: page.name,
    page_access_token: page.access_token,
  }));

  const { error } = await supabase
    .from("facebook_temp_pages")
    .insert(insertData);

  if (error) console.error("BULK INSERT ERROR:", error);
}

    /* ===============================
       5️⃣ Redirect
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
