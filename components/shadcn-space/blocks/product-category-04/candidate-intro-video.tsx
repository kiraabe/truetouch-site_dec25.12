"use client"

import { useState } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { Play, X } from "lucide-react"

import {
  VideoPlayer,
  VideoPlayerContent,
  VideoPlayerControlBar,
  VideoPlayerMuteButton,
  VideoPlayerPlayButton,
  VideoPlayerTimeDisplay,
  VideoPlayerTimeRange,
  VideoPlayerVolumeRange,
} from "@/components/ui/video-player"
import { getCandidate, type CandidateSummary } from "@/lib/api"
import { useLocalization } from "@/lib/localization"

export function CandidateIntroVideo({ candidate }: { candidate: CandidateSummary }) {
  const { locale, t } = useLocalization()
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [showVideo, setShowVideo] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const toggleVideo = async () => {
    if (!candidate.has_intro_video || loading) return
    if (videoUrl) {
      setShowVideo((visible) => !visible)
      return
    }

    setLoading(true)
    setError(false)
    try {
      const profile = await getCandidate(candidate.id, locale)
      if (profile.intro_video_url) {
        setVideoUrl(profile.intro_video_url)
        setShowVideo(true)
      } else {
        setError(true)
      }
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-col items-end gap-2">
      <button
        type="button"
        onClick={toggleVideo}
        disabled={!candidate.has_intro_video || loading}
        aria-label={
          !candidate.has_intro_video
            ? t("No intro video available for ${candidate.name}", { "candidate.name": candidate.full_name })
            : loading
              ? t("Loading intro video for ${candidate.name}", { "candidate.name": candidate.full_name })
              : t(showVideo ? "Hide intro video for ${candidate.name}" : "Play intro video for ${candidate.name}", {
                  "candidate.name": candidate.full_name,
                })
        }
        title={candidate.has_intro_video ? t("Play intro video") : t("No intro video available")}
        className="grid size-8 shrink-0 place-items-center rounded-full bg-[#A9C731] text-neutral-900 transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Play className="size-4" />
      </button>
      {loading && <span className="text-sm text-muted-foreground" role="status">{t("Loading intro video…")}</span>}
      {error && <span className="text-sm text-destructive" role="status">{t("Intro video could not be loaded.")}</span>}
      <Dialog.Root open={showVideo} onOpenChange={setShowVideo}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(960px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-border bg-background p-4 text-foreground shadow-2xl outline-none transition duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:p-6">
            <header className="mb-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <Dialog.Title className="truncate text-lg font-semibold">{candidate.full_name}</Dialog.Title>
                <Dialog.Description className="text-sm text-muted-foreground">
                  {candidate.profession || t("Candidate intro video")}
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label={t("Close")}
                className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </Dialog.Close>
            </header>
            {videoUrl && (
              <VideoPlayer className="w-full">
                <VideoPlayerContent
                  poster={candidate.profile_picture_url}
                  preload="none"
                  src={videoUrl}
                  autoPlay
                  muted
                  className="max-h-[min(68dvh,720px)] w-full aspect-video object-contain"
                />
                <VideoPlayerControlBar>
                  <VideoPlayerPlayButton />
                  <VideoPlayerTimeRange />
                  <VideoPlayerTimeDisplay showDuration />
                  <VideoPlayerMuteButton />
                  <VideoPlayerVolumeRange />
                </VideoPlayerControlBar>
              </VideoPlayer>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
