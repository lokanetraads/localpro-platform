"use client"
import { useState } from "react"

export default function GalleryLightbox({ images }: { images: string[] }) {
  const [index, setIndex] = useState<number | null>(null)

  const prevImage = (e: any) => {
    e.stopPropagation()
    if (index === null) return
    setIndex(index === 0 ? images.length - 1 : index - 1)
  }

  const nextImage = (e: any) => {
    e.stopPropagation()
    if (index === null) return
    setIndex(index === images.length - 1 ? 0 : index + 1)
  }

  return (
    <>
      {/* Thumbnails */}
      <div style={{
        display: "flex",
        gap: "15px",
        flexWrap: "wrap",
        marginTop: "15px"
      }}>
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            onClick={() => setIndex(i)}
            style={{
              height: "160px",
              borderRadius: "10px",
              objectFit: "cover",
              cursor: "pointer",
              boxShadow: "0 4px 10px rgba(0,0,0,0.15)"
            }}
          />
        ))}
      </div>

      {/* Lightbox */}
      {index !== null && (
        <div
          onClick={() => setIndex(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.9)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999
          }}
        >
          {/* LEFT ARROW */}
          <button
            onClick={prevImage}
            style={{
              position: "absolute",
              left: "30px",
              fontSize: "40px",
              background: "transparent",
              color: "#fff",
              border: "none",
              cursor: "pointer"
            }}
          >
            ⬅
          </button>

          <img
            src={images[index]}
            style={{
              maxWidth: "90%",
              maxHeight: "85%",
              borderRadius: "12px",
              boxShadow: "0 0 20px rgba(255,255,255,0.2)"
            }}
          />

          {/* RIGHT ARROW */}
          <button
            onClick={nextImage}
            style={{
              position: "absolute",
              right: "30px",
              fontSize: "40px",
              background: "transparent",
              color: "#fff",
              border: "none",
              cursor: "pointer"
            }}
          >
            ➡
          </button>
        </div>
      )}
    </>
  )
}
