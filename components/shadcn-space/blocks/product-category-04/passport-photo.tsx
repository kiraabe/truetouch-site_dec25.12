"use client"

// Crops a full-length photo to the face, like a passport picture: face centred,
// head and shoulders only. The original image is never modified.
import { useEffect, useState, type CSSProperties } from "react"
import { DbImage } from "@/components/ui/db-image"
import { apiUrl } from "@/lib/api/client"

const RATIO = 4 / 3 // the shape of the candidate card
// The detector boxes the face from brow to chin. These place that box inside the frame.
const FACE_HEIGHT = 0.46 // share of the frame height
const FACE_CENTRE = 0.49 // distance from the top

const cache = new Map<string, Promise<CSSProperties | null>>()

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous" // needed to read the pixels
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

let modelPromise: Promise<typeof import("@vladmandic/face-api")> | null = null

const loadDetector = () =>
  (modelPromise ??= import("@vladmandic/face-api").then(async (faceapi) => {
    // Choose the engine explicitly: the default (wasm) needs extra files this site does not serve.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tf = faceapi.tf as any
    if (!(await tf.setBackend("webgl"))) await tf.setBackend("cpu")
    await tf.ready()
    await faceapi.nets.tinyFaceDetector.loadFromUri("/models")
    return faceapi
  }))

async function findCrop(src: string): Promise<CSSProperties | null> {
  const faceapi = await loadDetector()
  const img = await loadImage(src).catch(() => loadImage(apiUrl(`/api/proxy-file?url=${encodeURIComponent(src)}`)))
  const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 608, scoreThreshold: 0.4 })
  let face = await faceapi.detectSingleFace(img, options)
  if (!face) {
    // A small face in a full-length photo: look again at the upper part only.
    const canvas = document.createElement("canvas")
    canvas.width = img.naturalWidth
    canvas.height = Math.round(img.naturalHeight * 0.45)
    canvas.getContext("2d")?.drawImage(img, 0, 0)
    face = await faceapi.detectSingleFace(canvas, options)
  }
  if (!face) return null

  const { x, y, width, height } = face.box
  const cropHeight = height / FACE_HEIGHT
  const cropWidth = cropHeight * RATIO
  // Keep the frame inside the photo so no empty bars show.
  const inside = (start: number, size: number, limit: number) =>
    size <= limit ? Math.min(Math.max(start, 0), limit - size) : start
  const left = inside(x + width / 2 - cropWidth / 2, cropWidth, img.naturalWidth)
  const top = inside(y + height / 2 - cropHeight * FACE_CENTRE, cropHeight, img.naturalHeight)
  return {
    position: "absolute",
    maxWidth: "none",
    width: `${(img.naturalWidth / cropWidth) * 100}%`,
    height: `${(img.naturalHeight / cropHeight) * 100}%`,
    left: `${(-left / cropWidth) * 100}%`,
    top: `${(-top / cropHeight) * 100}%`,
  }
}

export function PassportPhoto({ src, alt }: { src: string; alt: string }) {
  const [result, setResult] = useState<{ src: string; style: CSSProperties | null } | null>(null)

  useEffect(() => {
    if (!src) return
    let active = true
    let crop = cache.get(src)
    if (!crop) {
      crop = findCrop(src).catch(() => {
        cache.delete(src)
        return null
      })
      cache.set(src, crop)
    }
    crop.then((style) => active && setResult({ src, style }))
    return () => {
      active = false
    }
  }, [src])

  const style = result?.src === src ? result.style : null

  if (!style) {
    // While detecting, or if no face is found: keep the top of the photo, where the head is.
    return <DbImage src={src} alt={alt} className="h-full w-full object-cover object-top" />
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} style={style} onError={() => setResult({ src, style: null })} />
}
