"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"

interface PlayerState {
  currentTime: number
  duration: number
  isPlaying: boolean
  isMuted: boolean
  volume: number
  setVideoElement: (video: HTMLVideoElement | null) => void
  setCurrentTime: (value: number) => void
  setDuration: (value: number) => void
  setIsPlaying: (value: boolean) => void
  setIsMuted: (value: boolean) => void
  setVolume: (value: number) => void
  togglePlayback: () => void
  seekTo: (value: number) => void
  toggleMute: () => void
  updateVolume: (value: number) => void
}

const PlayerContext = createContext<PlayerState | null>(null)

const usePlayer = () => useContext(PlayerContext)!

export function VideoPlayer({ className = "", children }: { className?: string; children: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(1)

  const setVideoElement = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video
  }, [])
  const togglePlayback = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) void video.play().catch(() => setIsPlaying(false))
    else video.pause()
  }
  const seekTo = (value: number) => {
    if (videoRef.current) videoRef.current.currentTime = value
    setCurrentTime(value)
  }
  const toggleMute = () => {
    const muted = !isMuted
    if (videoRef.current) videoRef.current.muted = muted
    setIsMuted(muted)
  }
  const updateVolume = (value: number) => {
    if (videoRef.current) {
      videoRef.current.volume = value
      videoRef.current.muted = value === 0
    }
    setVolume(value)
    setIsMuted(value === 0)
  }

  return (
    <PlayerContext.Provider
      value={{
        currentTime,
        duration,
        isPlaying,
        isMuted,
        volume,
        setVideoElement,
        setCurrentTime,
        setDuration,
        setIsPlaying,
        setIsMuted,
        setVolume,
        togglePlayback,
        seekTo,
        toggleMute,
        updateVolume,
      }}
    >
      <div className={`overflow-hidden rounded-xl border border-border bg-black ${className}`}>{children}</div>
    </PlayerContext.Provider>
  )
}

export function VideoPlayerContent(props: ComponentPropsWithoutRef<"video">) {
  const player = usePlayer()
  const { setVideoElement } = player
  const videoRef = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    setVideoElement(videoRef.current)
    return () => setVideoElement(null)
  }, [setVideoElement])
  const {
    onTimeUpdate,
    onLoadedMetadata,
    onDurationChange,
    onPlay,
    onPause,
    onVolumeChange,
    ...videoProps
  } = props

  return (
    <video
      {...videoProps}
      ref={videoRef}
      controls={false}
      playsInline
      className={`aspect-video w-full bg-black object-contain ${videoProps.className ?? ""}`}
      onTimeUpdate={(event) => {
        player.setCurrentTime(event.currentTarget.currentTime)
        onTimeUpdate?.(event)
      }}
      onLoadedMetadata={(event) => {
        player.setDuration(event.currentTarget.duration)
        player.setVolume(event.currentTarget.volume)
        player.setIsMuted(event.currentTarget.muted)
        onLoadedMetadata?.(event)
      }}
      onDurationChange={(event) => {
        player.setDuration(event.currentTarget.duration)
        onDurationChange?.(event)
      }}
      onPlay={(event) => {
        player.setIsPlaying(true)
        onPlay?.(event)
      }}
      onPause={(event) => {
        player.setIsPlaying(false)
        onPause?.(event)
      }}
      onVolumeChange={(event) => {
        player.setVolume(event.currentTarget.volume)
        player.setIsMuted(event.currentTarget.muted)
        onVolumeChange?.(event)
      }}
    />
  )
}

export function VideoPlayerControlBar({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-2 bg-background px-3 py-2">{children}</div>
}

export function VideoPlayerPlayButton() {
  const player = usePlayer()

  return (
    <button
      type="button"
      className="grid size-8 shrink-0 place-items-center rounded-full text-foreground hover:bg-muted"
      aria-label={player.isPlaying ? "Pause video" : "Play video"}
      onClick={player.togglePlayback}
    >
      {player.isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
    </button>
  )
}

export function VideoPlayerTimeRange() {
  const player = usePlayer()

  return (
    <input
      type="range"
      min={0}
      max={Number.isFinite(player.duration) ? player.duration : 0}
      step={0.1}
      value={player.currentTime}
      aria-label="Seek video"
      className="min-w-0 flex-1 accent-primary"
      onChange={(event) => player.seekTo(Number(event.currentTarget.value))}
    />
  )
}

const formatTime = (value: number) => {
  if (!Number.isFinite(value) || value < 0) return "0:00"
  const total = Math.floor(value)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

export function VideoPlayerTimeDisplay({ showDuration = false }: { showDuration?: boolean }) {
  const player = usePlayer()

  return (
    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
      {formatTime(player.currentTime)}{showDuration ? ` / ${formatTime(player.duration)}` : ""}
    </span>
  )
}

export function VideoPlayerMuteButton() {
  const player = usePlayer()

  return (
    <button
      type="button"
      className="grid size-8 shrink-0 place-items-center rounded-full text-foreground hover:bg-muted"
      aria-label={player.isMuted ? "Unmute video" : "Mute video"}
      onClick={player.toggleMute}
    >
      {player.isMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
    </button>
  )
}

export function VideoPlayerVolumeRange() {
  const player = usePlayer()

  return (
    <input
      type="range"
      min={0}
      max={1}
      step={0.05}
      value={player.isMuted ? 0 : player.volume}
      aria-label="Video volume"
      className="w-14 shrink-0 accent-primary"
      onChange={(event) => player.updateVolume(Number(event.currentTarget.value))}
    />
  )
}
