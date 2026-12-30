// Homepage copy. Values written as "00" or "Sample ..." are placeholders: replace them before launch.

import type { Testimonial } from "@/lib/api"

export const heroContent = {
  badge: "Musaned level: [to confirm]",
  title: "Recruitment made clear,",
  titleAccent: "from request to arrival.",
  description:
    "TrueTouch helps households and businesses in Saudi Arabia recruit domestic and professional workers, with guidance at every step of the process.",
  primaryCta: { label: "Request a worker", href: "/contact/" },
  secondaryCta: { label: "Learn more", href: "#about" },
  slides: [
    { src: "/images/hero.jpg", alt: "Recruitment consultants agreeing terms with a client" },
    { src: "/images/about.jpg", alt: "Client reviewing recruitment options" },
  ],
  highlights: [
    "Contracts through Musaned",
    "Clear, step-by-step process",
    "Follow-up after arrival",
    "Support for households and businesses",
  ],
}

export const homeAboutContent = {
  eyebrow: "ABOUT US",
  title: "CONNECTING TALENT. CREATING OPPORTUNITIES. BUILDING TRUST.",
  intro:
    "True Touch is an international recruitment company connecting employers with qualified talent and individuals with overseas employment opportunities.",
  description:
    "We provide structured recruitment services, from candidate sourcing and screening to documentation and deployment coordination. Our approach is built on transparency, professionalism and fair recruitment practice.",
  image: { src: "/images/about-office.webp", alt: "TrueTouch recruitment office with a candidate portal on screen" },
  strengths: [
    "Connecting employers with qualified talent.",
    "Providing structured recruitment services from sourcing to deployment.",
    "Promoting transparency, professionalism, and fair recruitment practices.",
  ],
  experience: { value: "7+", label: "Years experience" },
  stats: [
    { value: "15+", label: "Happy clients" },
    { value: "5000+", label: "Workers placed" },
  ],
  cta: { label: "Learn more", href: "/about/" },
}

export const sampleTestimonials: Testimonial[] = [1, 2, 3, 4].map((n) => ({
  id: -n,
  client_name: `Sample customer ${n}`,
  company_name: "City, Saudi Arabia",
  designation: "",
  rating: 5,
  text: "Sample review. Replace this with a genuine customer's words about their recruitment experience.",
  avatar_url: null,
}))

export const faqContent = [
  {
    question: "What recruitment services does TrueTouch offer?",
    answer:
      "We help households recruit domestic workers and businesses recruit professional staff. Contact us with the role you need and we will confirm what is currently available.",
  },
  {
    question: "How do I request a worker?",
    answer:
      "Send us a request through the contact page with the profession, preferred nationality and experience you need. We then discuss suitable candidates, costs and the documents required.",
  },
  {
    question: "What is Musaned?",
    answer:
      "Musaned is the official Saudi platform for domestic labor services. Domestic worker recruitment contracts are registered there, which records the rights and obligations of each party.",
  },
  {
    question: "Which documents do I need?",
    answer:
      "Requirements depend on the type of worker and whether you are applying as a household or a business. They usually include identification and proof of eligibility for the visa. We confirm the exact list before you start.",
  },
  {
    question: "How long does recruitment take?",
    answer:
      "The timeline varies with the worker's nationality, the profession and government processing. We give you an estimate when you submit your request.",
  },
  {
    question: "How can I follow the status of my request?",
    answer: "Contact our team with your request details and we will tell you the current step and what comes next.",
  },
]

export const governmentContent = {
  eyebrow: "OUR PARTNERS",
  title: "Trusted Platforms & Partners",
  description: "Trusted organizations we work with.",
  platforms: [
    { name: "Recruitment partner", logo: "/gov/company5.webp" },
    { name: "Jordan Sun Company", logo: "/gov/company2.webp" },
    { name: "Orient", logo: "/gov/company1.webp" },
    { name: "Friends of the World for Recruitment", logo: "/gov/company3.webp" },
    { name: "Mohammad Al-Daihani", logo: "/gov/company4.webp" },
  ],
}
