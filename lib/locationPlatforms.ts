import { supabaseAdmin } from "@/lib/supabaseAdmin"

export async function getLocationPlatforms(locationId: string) {
  const { data, error } = await supabaseAdmin
    .from("location_platforms")
    .select(
      `
      id,
      platform,
      platform_url,
      verification_status,
      verified_at
      `
    )
    .eq("location_id", locationId)
    .order("created_at", { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}
