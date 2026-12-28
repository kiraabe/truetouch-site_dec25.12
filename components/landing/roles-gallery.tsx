"use client"

import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

import { useLocalization } from "@/lib/localization"

import { Reveal } from "./motion"
import { Section } from "./section"
import { SectionHeading } from "./section-heading"

const roles = [
  {
    label: "Airport departure",
    title: "Ready for the journey ahead.",
    description: "Candidates arrive at the airport with their luggage and travel papers, ready to fly out.",
    image: "/images/who-we-help-1.webp",
    alt: "Two candidates with luggage at Addis Ababa Bole International Airport",
  },
  {
    label: "Group travel",
    title: "Travelling together, prepared as one team.",
    description: "Matching uniforms make groups easy to find and guide through airport procedures.",
    image: "/images/who-we-help-2.webp",
    alt: "Group of candidates in matching green uniforms and white shirts",
  },
  {
    label: "Team transfer",
    title: "Organised from the first step.",
    description: "Large groups are gathered and checked in together before their flight.",
    image: "/images/who-we-help-3.webp",
    alt: "Larger group of candidates in green uniforms outside the airport",
  },
  {
    label: "Travel documents",
    title: "Every passport and document in order.",
    description: "Passports and paperwork are checked before candidates set off.",
    image: "/images/who-we-help-4.webp",
    alt: "Three candidates holding passports and documents at the airport",
  },
  {
    label: "Arrival support",
    title: "Supported at every airport step.",
    description: "From the terminal to the gate, our team keeps candidates informed as they travel.",
    image: "/images/who-we-help-5.webp",
    alt: "Five candidates in blue headscarves in front of the airport terminal",
  },
]

// Distance from the centre in slides, wrapped so the carousel loops in both directions.
const offsetFrom = (index: number, position: number) => {
  const half = roles.length / 2
  return ((((index - position + half) % roles.length) + roles.length) % roles.length) - half
}

const AUTO_SLIDE_MS = 2500

const arrowClass =
  "flex size-11 shrink-0 items-center justify-center rounded-full border bg-background transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rtl:rotate-180"

export function RolesGallery() {
  const { t } = useLocalization()
  // position keeps counting up or down, so wrapping never rewinds the slides.
  const [position, setPosition] = useState(0)
  const [drag, setDrag] = useState(0)
  const [dragging, setDragging] = useState(false)
  const start = useRef(0)
  const direction = useRef(1)
  const [paused, setPaused] = useState(false)

  // Restarts after every change, so a manual click also gets the full delay.
  useEffect(() => {
    if (paused || dragging || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setTimeout(() => setPosition((value) => value + 1), AUTO_SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [position, paused, dragging])

  const active = ((position % roles.length) + roles.length) % roles.length
  const role = roles[active]

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    start.current = event.clientX
    direction.current = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
    setDragging(true)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const slideWidth = event.currentTarget.offsetWidth * 0.6
    setDrag(Math.max(-1, Math.min(1, ((start.current - event.clientX) * direction.current) / slideWidth)))
  }

  const onPointerEnd = () => {
    if (!dragging) return
    if (Math.abs(drag) > 0.15) setPosition((value) => value + Math.sign(drag))
    setDrag(0)
    setDragging(false)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step = (event.key === "ArrowRight") !== rtl ? 1 : -1
    setPosition((value) => value + step)
  }

  return (
    <Section className="border-t bg-muted/20 py-20 sm:py-24">
      <Reveal>
        <SectionHeading
          align="center"
          eyebrow="TRAVEL SUPPORT"
          title="Employees Travelling With Care."
          description="See how our team prepares and accompanies candidates on their journey from departure to their new workplace in Saudi Arabia."
        />
      </Reveal>

      <Reveal>
        <div
          onPointerEnter={(event) => event.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
        <div
          role="group"
          aria-roledescription="carousel"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          className="relative mt-10 aspect-[5/4] w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-2xl active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:aspect-[2/1]"
        >
          {roles.map((item, index) => {
            const offset = offsetFrom(index, position + drag)
            const distance = Math.min(Math.abs(offset), 1)
            return (
              <div
                key={item.label}
                aria-hidden={index !== active}
                className={`absolute left-1/2 top-0 h-full w-[78%] overflow-hidden rounded-2xl sm:w-[60%] ${dragging ? "" : "transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none"} rtl:[--dir:-1]`}
                style={{
                  transform: `translateX(calc(-50% + ${offset * 103}% * var(--dir, 1))) scale(${1 - distance * 0.16})`,
                  opacity: Math.abs(offset) > 1.5 ? 0 : 1 - distance * 0.55,
                }}
              >
                <Image
                  src={item.image}
                  alt={t(item.alt)}
                  fill
                  draggable={false}
                  sizes="(min-width: 640px) 60vw, 80vw"
                  className="object-cover"
                />
              </div>
            )
          })}
        </div>
        </div>

        <div aria-live={paused ? "polite" : "off"} className="mx-auto mt-6 min-h-32 max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{t(role.label)}</p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{t(role.title)}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(role.description)}</p>
        </div>

        <div className="mt-4 flex items-center justify-center gap-5">
          <button type="button" aria-label={t("Previous photo")} onClick={() => setPosition((value) => value - 1)} className={arrowClass}>
            <ChevronLeft className="size-5" />
          </button>
          <div className="flex items-center gap-2">
            {roles.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-label={t("Show photo ${i + 1}", { "i + 1": index + 1 })}
                aria-current={index === active}
                onClick={() => setPosition((value) => value + Math.round(offsetFrom(index, value)))}
                className={`h-2 rounded-full transition-all duration-300 ${index === active ? "w-7 bg-primary" : "w-2 bg-muted-foreground/30"}`}
              />
            ))}
          </div>
          <button type="button" aria-label={t("Next photo")} onClick={() => setPosition((value) => value + 1)} className={arrowClass}>
            <ChevronRight className="size-5" />
          </button>
        </div>
      </Reveal>
    </Section>
  )
}
