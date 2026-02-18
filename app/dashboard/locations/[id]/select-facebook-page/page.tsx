"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"

export default function SelectFacebookPage() {
  const params = useParams()
  const locationId = params.id as string

  const [pages, setPages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPages() {
      const res = await fetch(
        `/api/social/facebook/temp-pages?locationId=${locationId}`
      )
      const data = await res.json()

      if (data.success) {
        setPages(data.pages)
      }

      setLoading(false)
    }

    fetchPages()
  }, [locationId])

  if (loading) return <div>Loading pages...</div>

  if (!pages.length)
    return <div>No Facebook pages found.</div>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">
        Select Facebook Page
      </h1>

      {pages.map((page) => (
        <div
          key={page.page_id}
          className="border p-4 rounded mb-3"
        >
          <h2 className="font-semibold">
            {page.page_name}
          </h2>

          <button
            onClick={() =>
              window.location.href =
                `/api/social/facebook/confirm-page?locationId=${locationId}&pageId=${page.page_id}`
            }
            className="mt-2 bg-blue-600 text-white px-4 py-2 rounded"
          >
            Connect This Page
          </button>
        </div>
      ))}
    </div>
  )
}
