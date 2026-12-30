"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { useLocalization } from "@/lib/localization"

import { Reveal } from "./motion"
import { SectionHeading } from "./section-heading"

const roles = [
  {
    label: "Airport departure",
    title: "Ready for the journey ahead.",
    description: "Candidates arrive at the airport with their luggage and travel papers, ready to fly out.",
    image: "/images/who-we-help-1.webp",
    alt: "Two TrueTouch candidates outside Addis Ababa Bole International Airport",
  },
  {
    label: "Group travel",
    title: "Travelling together, prepared as one team.",
    description: "Matching uniforms make groups easy to find and guide through airport procedures.",
    image: "/images/who-we-help-2.webp",
    alt: "Three candidates outside an airport terminal",
  },
  {
    label: "Team transfer",
    title: "Organised from the first step.",
    description: "Large groups are gathered and checked in together before their flight.",
    image: "/images/who-we-help-3.webp",
    alt: "Candidate holding travel documents outside an airport terminal",
  },
  {
    label: "Travel documents",
    title: "Every passport and document in order.",
    description: "Passports and paperwork are checked before candidates set off.",
    image: "/images/who-we-help-4.webp",
    alt: "Group of candidates in green uniforms beside an airport bus",
  },
  {
    label: "Arrival support",
    title: "Supported at every airport step.",
    description: "From the terminal to the gate, our team keeps candidates informed as they travel.",
    image: "/images/who-we-help-5.webp",
    alt: "Candidate standing outside an airport terminal",
  },
  {
    image: "/images/who-we-help-6.webp",
    alt: "Two candidates in TrueTouch shirts outside an airport",
  },
  {
    image: "/images/who-we-help-7.webp",
    alt: "Two candidates outside an airport terminal",
  },
  {
    image: "/images/who-we-help-8.webp",
    alt: "Group of candidates in green uniforms outside an airport",
  },
  {
    image: "/images/who-we-help-9.webp",
    alt: "Candidate holding a passport outside an airport terminal",
  },
  {
    image: "/images/gallery-travel-team.webp",
    alt: "Seven candidates in blue headscarves holding travel documents",
  },
]

// Ring geometry in pixels at full size. The whole ring is scaled down on narrow screens.
const CARD_COUNT = 24
const RADIUS = 480
const TILT = -13
const FULL_WIDTH = 1300

export function RolesGallery() {
  const { t } = useLocalization()
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const isOpen = selected !== null

  const step = (delta: number) =>
    setSelected((i) => (i === null ? i : (i + delta + roles.length) % roles.length))

  // A modal <dialog> handles Escape and keeps keyboard focus inside the viewer.
  useEffect(() => {
    if (!isOpen) return
    dialogRef.current?.showModal()
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = "hidden"
    return () => {
      root.style.overflow = previous
    }
  }, [isOpen])

  useEffect(() => {
    const track = trackRef.current
    const stage = stageRef.current
    const ring = ringRef.current
    if (!track || !stage || !ring) return

    const smoothing = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.1
    let angle = 0
    let frame = 0

    // Scrolling through the track turns the ring once.
    const render = () => {
      const distance = track.offsetHeight - stage.offsetHeight
      const progress = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / distance))
      const target = progress * 360
      angle += (target - angle) * smoothing
      const scale = Math.max(0.55, Math.min(1.1, stage.clientWidth / FULL_WIDTH))
      ring.style.transform = `scale3d(${scale}, ${scale}, ${scale}) rotateX(${TILT}deg) rotateY(${angle}deg)`
      frame = Math.abs(target - angle) > 0.05 ? requestAnimationFrame(render) : 0
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }

    render()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [])

  return (
    <section className="border-t bg-background pt-20 sm:pt-24 dark:bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] dark:[background-size:20px_20px]">
      <div className="mx-auto max-w-3xl px-6">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="TRAVEL SUPPORT"
            title="Employees Travelling With Care."
            description="See how our team prepares and supports candidates throughout their journey to their new workplace."
          />
        </Reveal>
      </div>

      <div ref={trackRef} className="h-[300vh]">
        <div ref={stageRef} dir="ltr" className="sticky top-0 h-screen overflow-hidden [perspective:4000px]">
          <div ref={ringRef} className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
            {Array.from({ length: CARD_COUNT }, (_, index) => {
              const role = roles[index % roles.length]
              const repeat = index >= roles.length
              return (
                <button
                  type="button"
                  key={index}
                  aria-hidden={repeat}
                  tabIndex={repeat ? -1 : 0}
                  aria-label={t(role.alt)}
                  onClick={() => setSelected(index % roles.length)}
                  className="cursor-zoom-in absolute -left-[150px] -top-[100px] h-[200px] w-[300px] overflow-hidden rounded-lg"
                  style={{ transform: `rotateY(${(index * 360) / CARD_COUNT + 90}deg) translateX(${RADIUS}px)` }}
                >
                  <Image src={role.image} alt={repeat ? "" : t(role.alt)} fill sizes="300px" className="object-cover" />
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {selected !== null && (
        <dialog
          ref={dialogRef}
          aria-label={t(roles[selected].alt)}
          onClose={() => setSelected(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") step(-1)
            if (e.key === "ArrowRight") step(1)
          }}
          // The photo is the whole preview: clicking it or around it closes it.
          onClick={(e) => e.currentTarget.close()}
          className="m-auto w-fit max-w-none cursor-zoom-out overflow-visible bg-transparent p-0 outline-none backdrop:bg-neutral-200/50 backdrop:backdrop-blur-[3px] dark:backdrop:bg-black/60"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={roles[selected].image}
            alt={t(roles[selected].alt)}
            className="h-auto max-h-[70dvh] w-auto max-w-[min(90vw,48rem)] rounded-2xl shadow-2xl"
          />
        </dialog>
      )}
    </section>
  )
}
