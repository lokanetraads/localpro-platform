import { getSupabaseAdmin } from "@/lib/supabaseAdmin"
import { optimizeCaption } from "@/lib/social/captionOptimizer"

export async function processPost(postId: string) {
  const supabaseAdmin = getSupabaseAdmin()

  // 1️⃣ Get post
  const { data: post } = await supabaseAdmin
    .from("social_posts")
    .select("*")
    .eq("id", postId)
    .single()

  if (!post) {
    throw new Error("POST_NOT_FOUND")
  }

  // 2️⃣ Mark as publishing
  await supabaseAdmin
    .from("social_posts")
    .update({ status: "publishing" })
    .eq("id", postId)

  try {
    // 3️⃣ Get active social account
    const { data: account } = await supabaseAdmin
      .from("social_accounts")
      .select("*")
      .eq("location_id", post.location_id)
      .eq("platform", post.platform)
      .eq("connected", true)
      .single()

    if (!account) {
      throw new Error("ACCOUNT_NOT_CONNECTED")
    }

    if (post.platform === "google") {
  await publishToGoogle(post)
}

    // 4️⃣ Publish to Facebook
    if (post.platform === "facebook") {
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${account.page_id}/feed`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: post.content,
            access_token: account.access_token
          })
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error?.message || "FACEBOOK_ERROR")
      }

      // 5️⃣ Mark success
      const { error: updateError } = await supabaseAdmin
  .from("social_posts")
  .update({
    status: "published",
    external_post_id: result.id || null,
    published_at: new Date().toISOString()
  })
  .eq("id", postId)

if (updateError) {
  console.error("Failed to update post status:", updateError)
  throw new Error("STATUS_UPDATE_FAILED")
}




      return
    }

    throw new Error("UNSUPPORTED_PLATFORM")

  } catch (error: any) {

    // 6️⃣ Mark failed
    await supabaseAdmin
      .from("social_posts")
      .update({
        status: "failed",
        failure_reason: error.message
      })
      .eq("id", postId)

    throw error
  }
}
