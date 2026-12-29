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
    id: "interview",
    label: "Interview & Approval",
    time: "01",
    image: "/images/hero-group.webp",
    objectPosition: "50% 30%",
    alt: "Six TrueTouch staff in uniform",
  },
  {
    id: "documentation",
    label: "Documentation",
    time: "02",
    image: "/images/hero-kitchen.webp",
    objectPosition: "60% 30%",
    alt: "Caregiver preparing a meal in a kitchen",
  },
  {
    id: "deployment",
    label: "Deployment",
    time: "03",
    image: "/images/hero-cleaning.webp",
    objectPosition: "62% 30%",
    alt: "Housekeeper wiping a living room table",
  },
  {
    id: "team",
    label: "Our Team",
    time: "04",
    image: "/images/hero-elderly-walking.webp",
    objectPosition: "55% 30%",
    alt: "Caregiver helping an older woman walk with a frame",
  },
  {
    id: "childcare-support",
    label: "Childcare Support",
    time: "05",
    image: "/images/hero-childcare.webp",
    objectPosition: "35% 30%",
    alt: "Caregiver drawing with a young girl",
  },
  {
    id: "family-care",
    label: "Family Care",
    time: "06",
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
