import { getSupabaseAdmin } from "@/lib/supabaseAdmin"

export async function publishToGoogle(post: any) {
  const supabase = getSupabaseAdmin()

  const { data: account } = await supabase
    .from("social_accounts")
    .select("*")
    .eq("location_id", post.location_id)
    .eq("platform", "google")
    .single()

  if (!account) {
    throw new Error("Google not connected")
  }

  await fetch(
    `https://mybusiness.googleapis.com/v4/accounts/${account.account_id}/locations/${account.location_id}/localPosts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${account.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        summary: post.content,
        topicType: "STANDARD",
        languageCode: "en-US",
      }),
    }
  )
}
