"use client"

import { useEffect, useState, type CSSProperties } from "react"
import { DbImage } from "@/components/ui/db-image"
import { apiUrl } from "@/lib/api/client"

const RATIO = 35 / 45
const cache = new Map<string, Promise<CSSProperties | null>>()
let modelPromise: Promise<typeof import("@vladmandic/face-api")> | null = null

function loadDetector() {
  if (!modelPromise) {
    modelPromise = import("@vladmandic/face-api").then(async (faceapi) => {
      const tf = faceapi.tf as unknown as { setBackend: (name: string) => Promise<boolean>; ready: () => Promise<void> }
      try {
        if (!(await tf.setBackend("webgl"))) await tf.setBackend("cpu")
      } catch {
        await tf.setBackend("cpu")
      }
      await tf.ready()
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models")
      return faceapi
    }).catch((error) => {
      modelPromise = null
      throw error
    })
  }
  return modelPromise
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

async function findCrop(src: string): Promise<CSSProperties | null> {
  const [faceapi, image] = await Promise.all([
    loadDetector(),
    loadImage(src).catch(() => loadImage(apiUrl(`/api/proxy-file?url=${encodeURIComponent(src)}`))),
  ])
  const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 608, scoreThreshold: 0.4 })
  let face = await faceapi.detectSingleFace(image, options)
  if (!face) {
    const canvas = document.createElement("canvas")
    canvas.width = image.naturalWidth
    canvas.height = Math.round(image.naturalHeight * 0.45)
    canvas.getContext("2d")?.drawImage(image, 0, 0)
    face = await faceapi.detectSingleFace(canvas, options)
  }
  if (!face) return null

  const { x, y, width, height } = face.box
  const cropHeight = Math.min(height / 0.42, image.naturalHeight, image.naturalWidth / RATIO)
  const cropWidth = cropHeight * RATIO
  const left = Math.min(Math.max(x + width / 2 - cropWidth / 2, 0), image.naturalWidth - cropWidth)
  const top = Math.min(Math.max(y + height / 2 - cropHeight * 0.49, 0), image.naturalHeight - cropHeight)
  return {
    position: "absolute",
    maxWidth: "none",
    width: `${(image.naturalWidth / cropWidth) * 100}%`,
    height: `${(image.naturalHeight / cropHeight) * 100}%`,
    left: `${(-left / cropWidth) * 100}%`,
    top: `${(-top / cropHeight) * 100}%`,
  }
}

export function PassportPhoto({ src, alt }: { src: string | null | undefined; alt: string }) {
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
    crop.then((style) => {
      if (active) setResult({ src, style })
    })
    return () => { active = false }
  }, [src])

  const style = result && result.src === src ? result.style : null
  return <DbImage src={src} alt={alt} hideIfBroken style={style ?? undefined} className={style ? undefined : "h-full w-full object-cover object-top"} />
}
