// Builds the candidate CV as a two-page A4 document and opens the browser's
// print dialog, where the user chooses "Save as PDF".
import { apiUrl } from "@/lib/api/client"
import type { CandidateProfile } from "@/lib/api/types"
import { siteConfig } from "@/lib/site-config"

type Value = string | number | null | undefined

const esc = (value: Value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const date = (value: string | null) => {
  if (!value) return ""
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  const month = d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" }).slice(0, 3)
  return `${d.getUTCDate()} ${month} ${d.getUTCFullYear()}`.toUpperCase()
}

const row = (en: string, value: Value, ar: string, cls = "") =>
  `<tr class="${cls}"><th>${en}</th><td dir="auto">${esc(value)}</td><th class="ar">${ar}</th></tr>`

const table = (en: string, ar: string, rows: string) =>
  `<table><colgroup><col><col><col></colgroup><tr class="head"><th colspan="2">${en}</th><th class="ar">${ar}</th></tr>${rows}</table>`

export function buildCvHtml(p: CandidateProfile, origin: string) {
  const { contact, name } = siteConfig
  const salary = p.monthly_salary == null ? "" : `${p.monthly_salary} ${p.monthly_salary_currency ?? ""}`
  const experience = [
    p.experience,
    ...p.experience_entries.map((e) => [e.country, e.years && `${e.years} year(s)`].filter(Boolean).join(", ")),
  ].filter(Boolean)
  const emergency = p.emergency_contact
  const header = `<header>
    <div><b>${esc(name)}</b><small>Foreign Employment Recruitment Agency</small>
      <p>Mob: ${contact.phones.map(esc).join(" – ")}<br>E-Mail: ${esc(contact.email)}</p></div>
    <img src="${origin}/images/truetouch-logo.webp" alt="">
    <div dir="rtl"><b>ترو تاتش</b><small>وكالة استقدام العمالة</small>
      <p>موبايل: <bdi dir="ltr">${contact.phones.map(esc).join(" – ")}</bdi><br>إيميل: <bdi>${esc(contact.email)}</bdi></p></div>
  </header>`
  const footer = `<footer>${esc(contact.address)}</footer>`
  const photo = (url: string | null | undefined, cls: string) =>
    url ? `<img class="${cls}" src="${esc(url)}" alt="">` : ""

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(p.full_name)} CV</title><style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font: 10.5pt Calibri, Carlito, Arial, sans-serif; color: #000; background: #fff }
.page { width: 210mm; height: 296mm; padding: 8mm 11mm 6mm; display: flex; flex-direction: column; overflow: hidden; break-after: page }
.page:last-child { break-after: auto }
header { display: flex; justify-content: space-between; align-items: center; gap: 4mm; padding-bottom: 3mm; border-bottom: 1.2mm solid #fbbc0a; margin-bottom: 5mm }
header div { width: 68mm }
header b { display: block; font-size: 24pt; font-weight: 400 }
header small { display: block; border-bottom: .3mm solid #000; padding-bottom: 1mm; margin-bottom: 3mm }
header p { font-size: 8.5pt }
header img { max-width: 44mm; max-height: 24mm }
table { width: 100%; border-collapse: collapse; table-layout: fixed; margin-bottom: 4mm }
th, td { border: .25mm solid #999; padding: .6mm 2mm; text-align: left; overflow-wrap: anywhere }
col:nth-child(1) { width: 33% }
col:nth-child(2) { width: 44% }
.left col:nth-child(1) { width: 31% }
.left col:nth-child(2) { width: 30% }
th.ar { text-align: right; direction: rtl }
.head th { background: #bfbfbf; font-size: 11.5pt }
.name th, .name td { background: #ffe599; font-weight: 700; font-size: 12.5pt }
.flag { background: #ff0; font-weight: 700 }
.columns { display: flex; gap: 5mm; align-items: flex-start }
.left { width: 56% }
.photo { width: 41%; max-height: 135mm; object-fit: contain; align-self: center }
.passport { width: 100%; height: 225mm; object-fit: contain }
footer { margin-top: auto; border-top: 1.2mm solid #fbbc0a; padding-top: 2mm; text-align: center; font-size: 9pt }
</style></head><body>
<section class="page">${header}
${table("Application Data", "بيانات الطلب",
  row("Job", p.profession?.toUpperCase(), "الوظيفة") +
  row("Monthly Salary", salary, "الراتب الشهري") +
  row("Contract Period", "", "مدة العقد") +
  row("Full Name", p.full_name.toUpperCase(), "الإسم", "name"))}
${table("Passport Data", "بيانات جواز السفر",
  row("Passport No.", p.passport_number, "رقم جواز") +
  row("Issue Date", date(p.passport_issue_date), "تاريخ الإصدار") +
  row("Expire Date", date(p.passport_expiry_date), "تاريخ الإنتهاء") +
  row("Place of Issue", "", "مكان الإصدار"))}
<div class="columns"><div class="left">
${table("Worker Data", "بيانات العاملة",
  row("Nationality", p.nationality?.toUpperCase(), "الجنسية") +
  row("Religion", p.religion?.toUpperCase(), "الديانة") +
  row("Age", p.age, "العمر") +
  row("Marital Status", p.marital_status?.toUpperCase(), "الحالة الإجتماعية") +
  row("Children", p.number_of_children, "الأولاد"))}
${table("Scientific Degree", "الدرجة العلمية", `<tr><td colspan="3" dir="auto">${esc(p.education_level)}</td></tr>`)}
${table("Work Experience", "الخبرة العملية",
  experience.map((e) => `<tr><td colspan="3" dir="auto"><span class="flag">${esc(e)}</span></td></tr>`).join("") ||
  `<tr><td colspan="3">&nbsp;</td></tr>`)}
${table("Languages", "اللغات",
  p.languages.map((l) => `<tr><td colspan="3" dir="auto">${esc(l)}</td></tr>`).join("") ||
  `<tr><td colspan="3">&nbsp;</td></tr>`)}
<p><b>The person contracted at the time of the accident:</b><br>
<b>Full Name:</b> ${esc(emergency.name)}<br><b>Title:</b> ${esc(emergency.title)}<br>
<b>Address:</b> ${esc(emergency.address)}<br><b>Phone No:</b> ${esc(emergency.phone)}</p>
</div>${photo(p.profile_picture_url, "photo")}</div>
${footer}</section>
${p.passport_image_url ? `<section class="page">${header}${photo(p.passport_image_url, "passport")}${footer}</section>` : ""}
</body></html>`
}

// Stored images can fail to load directly, so retry through the backend proxy (as DbImage does).
const settle = (img: HTMLImageElement) =>
  new Promise<void>((resolve) => {
    const original = img.getAttribute("src") ?? ""
    let retried = false
    const fail = () => {
      if (retried) {
        img.remove()
        return resolve()
      }
      retried = true
      img.src = apiUrl(`/api/proxy-file?url=${encodeURIComponent(original)}`)
    }
    img.onload = () => resolve()
    img.onerror = fail
    if (img.complete) {
      if (img.naturalWidth) resolve()
      else fail()
    }
  })

export async function printCv(profile: CandidateProfile) {
  const frame = document.createElement("iframe")
  frame.style.cssText = "position:fixed;width:0;height:0;border:0"
  const loaded = new Promise((resolve) => (frame.onload = resolve))
  frame.srcdoc = buildCvHtml(profile, window.location.origin)
  document.body.appendChild(frame)
  await loaded
  const view = frame.contentWindow
  if (!view) throw new Error("CV unavailable")
  await Promise.all(Array.from(view.document.images, settle))
  // Browsers suggest the page title as the PDF file name.
  const title = document.title
  document.title = view.document.title
  view.addEventListener("afterprint", () => {
    document.title = title
    frame.remove()
  })
  view.focus()
  view.print()
}
