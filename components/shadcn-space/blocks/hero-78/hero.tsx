"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { preload } from "react-dom";
import {
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import BookingBar from "@/components/shadcn-space/blocks/hero-78/booking-bar";
import DaySky from "@/components/shadcn-space/blocks/hero-78/day-sky";
import Navbar, {
  type NavLinkItem,
} from "@/components/shadcn-space/blocks/hero-78/navbar";
import SkyBadge from "@/components/shadcn-space/blocks/hero-78/sky-badge";
import TimeBar from "@/components/shadcn-space/blocks/hero-78/time-bar";
import type { Moment } from "@/components/shadcn-space/blocks/hero-78/data";
import { cn } from "@/lib/utils";
import { useLocalization } from "@/lib/localization";

const EASE = [0.22, 1, 0.36, 1] as const;
const HIGHLIGHT_MS = 1800;
const AUTOPLAY_MS = 5000;

const headline = [
  { text: "Hire Skilled Workers", accent: false },
  { text: "with True Touch", accent: true },
];

type HeroProps = {
  navData: NavLinkItem[];
  moments: Moment[];
  showNavbar?: boolean;
  navbar?: ReactNode;
};

const Hero78 = ({ navData, moments, showNavbar = true, navbar }: HeroProps) => {
  const { t } = useLocalization();
  const reduceMotion = Boolean(useReducedMotion());
  if (moments[0]) preload(moments[0].image, { as: "image", fetchPriority: "high" });
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [isHighlighted, setIsHighlighted] = useState(false);

  const isPlaying = true;
  const behavior: ScrollBehavior = reduceMotion ? "auto" : "smooth";

  const focusSearch = () => {
    setIsHighlighted(true);
    sectionRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (!isPlaying || reduceMotion) return;
    const id = window.setTimeout(
      () => setActive((active + 1) % moments.length),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(id);
  }, [active, isPlaying, reduceMotion, moments.length]);

  useEffect(() => {
    if (!isHighlighted) return;
    const id = window.setTimeout(() => setIsHighlighted(false), HIGHLIGHT_MS);
    return () => window.clearTimeout(id);
  }, [isHighlighted]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        aria-label={t("International recruitment journey originating in Ethiopia and reaching Qatar, Oman, Saudi Arabia, Kuwait, Jordan, UAE, Bahrain, and Lebanon")}
        className="relative isolate flex h-svh min-h-[36rem] flex-col overflow-hidden bg-neutral-950 text-white"
      >
        {navbar}
        {showNavbar && <Navbar navData={navData} onBook={focusSearch} />}

        <div className="absolute inset-0 -z-10 overflow-hidden">
          {/* On wide screens the whole photo is shown at the end side, over a blurred
              copy of itself. Narrower screens crop it to fill the hero. */}
          {moments.map((item, index) => (
            <motion.div
              key={item.id}
              initial={false}
              animate={{ opacity: index === active ? 1 : 0 }}
              transition={{ duration: 1.6, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <img
                src={item.image}
                alt=""
                aria-hidden
                loading={index === 0 ? "eager" : "lazy"}
                className="absolute inset-0 hidden h-full w-full scale-110 object-cover blur-2xl brightness-90 [@media(min-aspect-ratio:8/5)]:block"
              />
              <img
                src={item.image}
                alt={index === active ? t(item.alt) : ""}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                style={{ objectPosition: item.objectPosition }}
                className="absolute inset-y-0 end-0 h-full w-full object-cover [@media(min-aspect-ratio:8/5)]:w-auto [@media(min-aspect-ratio:8/5)]:max-w-full [@media(min-aspect-ratio:8/5)]:aspect-[3/2] [@media(min-aspect-ratio:8/5)]:[mask-image:linear-gradient(to_right,transparent,black_30%)] [@media(min-aspect-ratio:8/5)]:rtl:[mask-image:linear-gradient(to_left,transparent,black_30%)]"
              />
            </motion.div>
          ))}

          <DaySky
            active={active}
            isCovered={false}
            reduceMotion={reduceMotion}
          />

          <div className="absolute inset-0 bg-linear-to-r from-black/45 via-black/20 to-transparent" />
          <div className="absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-black/20" />
          <div className="dark-hexagon-pattern pointer-events-none absolute inset-0" aria-hidden="true" />
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-end px-4 py-4 sm:px-6 md:justify-center lg:px-8">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-3 px-3 sm:px-5 md:gap-4 lg:px-6">
            <SkyBadge place={t("Your Partner in Global Recruitment")} />

            <h1 className="text-3xl leading-tight font-semibold drop-shadow-lg sm:text-4xl lg:text-5xl">
              {headline.map((line, index) => (
                <span
                  key={line.text}
                  className="block overflow-hidden pb-2"
                >
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{
                      duration: 1.1,
                      ease: EASE,
                      delay: 0.3 + index * 0.16,
                    }}
                    className={cn(
                      "block",
                      line.accent && "text-[var(--primary)]",
                    )}
                  >
                    {t(line.text)}{" "}
                  </motion.span>
                </span>
              ))}
            </h1>

            <p className="max-w-xl text-sm text-white drop-shadow-md">
              {t("Leading recruitment and immigration consultancy based in Ethiopia. We connect skilled, semi-skilled and domestic workers to verified employers across the Middle East and beyond.")}
            </p>
          </div>
        </div>

        <motion.div
          id="hero-booking"
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.8 }}
          className="mx-auto flex w-full max-w-[calc(80rem+4rem)] flex-col gap-2 px-7 pb-4 sm:px-11 lg:px-14"
        >
          <TimeBar
            moments={moments}
            active={active}
            isPlaying={isPlaying}
            reduceMotion={reduceMotion}
            duration={AUTOPLAY_MS / 1000}
            onSelect={setActive}
          />
          <BookingBar isHighlighted={isHighlighted} />
        </motion.div>
      </section>
    </MotionConfig>
  );
};

export default Hero78;
