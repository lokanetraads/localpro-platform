"use client"

export default function ContactButtons({
  phone,
  id,
}: {
  phone: string
  id: string
}) {
  const track = async (type: string) => {
    await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ location_id: id, type }),
    })
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}
    >
      <a
        href={`tel:${phone}`}
        onClick={() => track("call")}
        style={{
          background: "#007bff",
          color: "#fff",
          padding: "14px",
          borderRadius: "50%",
        }}
      >
        📞
      </a>

      <a
        href={`https://wa.me/91${phone}`}
        target="_blank"
        onClick={() => track("whatsapp")}
        style={{
          background: "#25D366",
          color: "#fff",
          padding: "14px",
          borderRadius: "50%",
        }}
      >
        💬
      </a>
    </div>
  )
}
