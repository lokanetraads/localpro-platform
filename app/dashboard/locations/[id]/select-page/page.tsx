"use client"

import { useSearchParams, useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function SelectPage() {
  const searchParams = useSearchParams()
  const { id } = useParams()
  const router = useRouter()

  const [pages, setPages] = useState<any[]>([])

  useEffect(() => {
    const pagesParam = searchParams.get("pages")

    if (pagesParam) {
      const parsed = JSON.parse(decodeURIComponent(pagesParam))
      setPages(parsed)
    }
  }, [])

  const handleSelect = async (page: any) => {
    await fetch("/api/social/facebook/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location_id: id,
        page_id: page.id,
        page_name: page.name,
        access_token: page.access_token,
        token_expires_at: null
      })
    })

    router.push(`/dashboard/locations/${id}/social`)
  }

  return (
    <div style={{ padding: 40 }}>
      <h2>Select Facebook Page</h2>

      {pages.map((page) => (
        <div
          key={page.id}
          style={{
            padding: 15,
            border: "1px solid #ddd",
            marginTop: 15,
            borderRadius: 6,
            cursor: "pointer"
          }}
          onClick={() => handleSelect(page)}
        >
          <strong>{page.name}</strong>
          <div>ID: {page.id}</div>
        </div>
      ))}
    </div>
  )
}
