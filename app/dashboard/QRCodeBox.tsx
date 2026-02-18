"use client"

import QRCode from "react-qr-code"

export default function QRCodeBox({ url }: { url: string }) {
  return (
    <div
      style={{
        background: "#fff",
        padding: 16,
        borderRadius: 12,
        marginTop: 24,
        textAlign: "center",
      }}
    >
      <h3>📲 Scan to Review</h3>

      <QRCode value={url} size={180} />

      <p style={{ fontSize: 12, marginTop: 8 }}>
        Print & place at your shop
      </p>
    </div>
  )
}
