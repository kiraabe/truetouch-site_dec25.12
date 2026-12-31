"use client"

import { useState, type CSSProperties } from "react"
import { apiUrl } from "@/lib/api/client"

const PLACEHOLDER_SRC = "/images/image-placeholder.svg"

type Stage = "direct" | "proxy" | "failed"

export function DbImage({
  src,
  alt = "",
  className,
  style,
  loading = "lazy",
  hideIfBroken = false,
}: {
  src: string | null | undefined
  alt?: string
  className?: string
  style?: CSSProperties
  loading?: "lazy" | "eager"
  /** Render nothing, not the placeholder, when a stored image fails to load. */
  hideIfBroken?: boolean
}) {
  const [state, setState] = useState<{ src: string; stage: Stage } | null>(null)
  const stage: Stage = state && state.src === src ? state.stage : "direct"

  if (hideIfBroken && stage === "failed") return null

  const resolved =
    !src || stage === "failed"
      ? PLACEHOLDER_SRC
      : stage === "direct"
        ? src
        : apiUrl(`/api/proxy-file?url=${encodeURIComponent(src)}`)

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      className={className}
      style={style}
      onError={() => {
        if (!src) return
        setState({ src, stage: stage === "direct" ? "proxy" : "failed" })
      }}
    />
  )
}
