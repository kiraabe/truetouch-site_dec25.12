import type { ReactNode } from "react";
import Hero78 from "@/components/shadcn-space/blocks/hero-78/hero";
import type { NavLinkItem } from "@/components/shadcn-space/blocks/hero-78/navbar";
import type { Moment } from "@/components/shadcn-space/blocks/hero-78/data";

const navData: NavLinkItem[] = [
  { name: "Home", href: "/" },
  { name: "About", href: "/#about" },
  { name: "Candidates", href: "/#candidates" },
  { name: "Contact", href: "/#contact" },
];


const moments: Moment[] = [
  {
    id: "recruitment",
    label: "Recruitment & Sourcing",
    time: "01",
    image: "/images/hero-caregiver-blood-pressure.webp",
    objectPosition: "50% 30%",
    alt: "Caregiver checking an older woman’s blood pressure",
  },
  {
    id: "documentation",
    label: "Documentation Support",
    time: "02",
    image: "/images/hero-team-replacement.webp",
    objectPosition: "60% 30%",
    alt: "Recruitment team standing together",
  },
  {
    id: "visa",
    label: "Visa Processing",
    time: "03",
    image: "/images/hero-cleaning.webp",
    objectPosition: "62% 30%",
    alt: "Housekeeper wiping a living room table",
  },
  {
    id: "travel",
    label: "Travel Arrangements",
    time: "04",
    image: "/images/hero-childcare.webp",
    objectPosition: "35% 30%",
    alt: "Caregiver drawing with a young girl",
  },
  {
    id: "aftercare",
    label: "Pre-Departure & Aftercare",
    time: "05",
    image: "/images/hero-blood-pressure.webp",
    objectPosition: "28% 30%",
    alt: "Caregiver checking an older woman’s blood pressure",
  },
];

const Hero78Page = ({
  showNavbar = true,
  navbar,
}: {
  showNavbar?: boolean;
  navbar?: ReactNode;
}) => (
  <Hero78
    navData={navData}
    moments={moments}
    showNavbar={showNavbar}
    navbar={navbar}
  />
);

export default Hero78Page;
