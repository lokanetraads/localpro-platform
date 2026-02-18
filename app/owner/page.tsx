import Link from "next/link"
import { supabase } from "@/lib/supabase"

export default async function OwnerDashboard() {
  // ✅ Browser session client
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <p>Please login</p>
  }

  // ✅ owner_id is the ONLY source of truth
  const { data: businesses } = await supabase
    .from("locations")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false })

  return (
    <div style={{ padding: "30px" }}>
      <h1>My Businesses</h1>

      {(!businesses || businesses.length === 0) && (
        <p>No businesses claimed yet</p>
      )}

      {businesses?.map((biz: any) => (
        <div
          key={biz.id}
          style={{
            background: "#fff",
            padding: "15px",
            borderRadius: "10px",
            marginBottom: "10px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
          }}
        >
          <h3>
            {biz.business_name}
            {biz.branch_name && ` — ${biz.branch_name}`}
          </h3>

          <p style={{ color: "#6b7280" }}>{biz.city}</p>

          <Link
            href={`/biz/${biz.id}`}
            style={{ color: "#2563eb", fontWeight: "bold" }}
          >
            View Public Page →
          </Link>
        </div>
      ))}
    </div>
  )
}
