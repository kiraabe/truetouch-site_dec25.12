// One place for the site-wide content. Edit the values; leave a field empty to hide it.

export const siteConfig = {
  name: "TrueTouch",
  tagline: "Recruitment services in Saudi Arabia",
  description: "Your trusted partner in international recruitment, providing qualified domestic and professional workers to meet diverse employment needs.",

  contact: {
    email: "info@truetouchaddis.com",
    phones: ["094 842 9999", "+251 11 127 6627"],
    whatsapp: "+251 94 842 9999",
    address: "Next to the Addis Ababa Housing Bureau, near the Greek Club, Addis Ababa, Ethiopia",
    coordinates: "9°00'32.0\"N 38°46'10.2\"E",
    hours: "",
  },

  // Footer social icons. Keys: facebook, instagram, linkedin, twitter, youtube, telegram, whatsapp, tiktok
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/share/1AE5b7DfHJ/", icon: "facebook" },
    { label: "Instagram", href: "https://www.instagram.com/truetouchf.e.a?jplx=MTlrOTJxNmRuZ3gzaA==", icon: "instagram" },
    { label: "TikTok", href: "https://www.tiktok.com/@truetouchfea?_r=1&_t=ZS-9CbZGQIjwg8", icon: "tiktok" },
  ] as { label: string; href: string; icon: "facebook" | "instagram" | "linkedin" | "twitter" | "youtube" | "telegram" | "whatsapp" | "tiktok" }[],
}

// Content of the /about page.
export const aboutContent = {
  eyebrow: "ABOUT US",
  title: "Who We Are",
  intro: "Write a one or two sentence introduction about the business here.",
  story: [
    "Use this area to tell your story: when you started, what you do and who you do it for.",
    "Add as many paragraphs as you need. Each item in this list becomes one paragraph.",
  ],
  valuesTitle: "What We Stand For",
  values: [
    { title: "Value one", text: "Describe the first thing you care about." },
    { title: "Value two", text: "Describe the second thing you care about." },
    { title: "Value three", text: "Describe the third thing you care about." },
  ],
  stats: [
    { value: "00", label: "First number" },
    { value: "00", label: "Second number" },
    { value: "00", label: "Third number" },
  ],
}
