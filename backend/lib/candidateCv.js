'use strict';
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCandidateCv = generateCandidateCv;
// The public CV includes selected personal details but never medical or account data.
const pdfkit_1 = __importDefault(require("pdfkit"));
const jimp_1 = require("jimp");
const cvLogo_1 = __importDefault(require("./cvLogo"));
const parse_1 = require("./parse");
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const BRAND_HEIGHT = 76;
const HEADER_HEIGHT = BRAND_HEIGHT + 132;
const SIDEBAR_WIDTH = 188;
const PADDING = 26;
const BOTTOM_LIMIT = PAGE_HEIGHT - 40;
const COLORS = {
    header: '#1f2a44',
    accent: '#2a85ff',
    brandBlue: '#0b4ea2',
    brandGreen: '#a9c23f',
    sidebar: '#f2f4f8',
    text: '#1f2937',
    muted: '#6b7280',
    rule: '#d7dce5',
    white: '#ffffff',
};
// The built-in PDF fonts only cover Latin text, so other scripts are removed instead of printing garbled.
function clean(value) {
    if (value === null || value === undefined)
        return '';
    return String(value)
        .replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D]/g, '')
        .replace(/(\s*,)+\s*,/g, ',')
        .replace(/^[\s,]+|[\s,]+$/g, '')
        .replace(/\s+/g, ' ');
}
function joinWords(items) {
    if (items.length < 2)
        return items.join('');
    return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}
function formatDate(value) {
    if (!value)
        return '';
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime()))
        return clean(value);
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
function formatSalary(value, currency) {
    if (value === null || value === undefined || value === '')
        return '';
    const amount = Number(value);
    if (!Number.isFinite(amount))
        return clean(value);
    return `${amount.toFixed(2)} ${clean(currency)}`.trim();
}
function buildSummary(candidate, skills, languages) {
    const name = clean(candidate.name);
    const jobCategory = clean(candidate.job_category);
    const nationality = clean(candidate.nationality);
    const education = clean(candidate.education_level);
    const workCountry = clean(candidate.preferred_work_country);
    const sentences = [];
    if (jobCategory)
        sentences.push(`${name} is a candidate in the ${jobCategory} category.`);
    if (nationality)
        sentences.push(`Nationality: ${nationality}.`);
    if (education)
        sentences.push(`Education level: ${education}.`);
    if (languages.length)
        sentences.push(`Speaks ${joinWords(languages)}.`);
    if (skills.length)
        sentences.push(`Skills include ${joinWords(skills.slice(0, 5))}.`);
    if (workCountry)
        sentences.push(`Preferred work country: ${workCountry}.`);
    return sentences.join(' ');
}
async function loadPhoto(url) {
    if (!url)
        return null;
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!response.ok)
            throw new Error(`HTTP ${response.status}`);
        const image = await jimp_1.Jimp.read(Buffer.from(await response.arrayBuffer()));
        image.cover({ w: 360, h: 360 });
        return await image.getBuffer('image/jpeg');
    }
    catch (error) {
        console.warn('[cv] photo could not be loaded:', error.message);
        return null;
    }
}
async function loadPassportImage(url) {
    if (!url)
        return null;
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
        if (!response.ok)
            throw new Error(`HTTP ${response.status}`);
        const image = await jimp_1.Jimp.read(Buffer.from(await response.arrayBuffer()));
        image.scaleToFit({ w: 1200, h: 1600 });
        return await image.getBuffer('image/jpeg');
    }
    catch (error) {
        console.warn('[cv] passport image could not be loaded:', error.message);
        return null;
    }
}
async function generateCandidateCv(candidate, photoUrl, passportImageUrl) {
    const [photo, passportImage] = await Promise.all([loadPhoto(photoUrl), loadPassportImage(passportImageUrl)]);
    const skills = (0, parse_1.parseList)(candidate.skill_level).map(clean).filter(Boolean);
    const languages = (0, parse_1.parseList)(candidate.language_skills).map(clean).filter(Boolean);
    const doc = new pdfkit_1.default({
        size: 'A4',
        margin: 0,
        // Needed to move between pages while filling the two columns.
        bufferPages: true,
        info: { Title: `CV - ${clean(candidate.name)}`, Author: 'True Touch' },
    });
    const chunks = [];
    const finished = new Promise((resolve, reject) => {
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);
    });
    const drawSidebarBackground = (top) => {
        doc.rect(0, top, SIDEBAR_WIDTH, PAGE_HEIGHT - top).fill(COLORS.sidebar);
    };
    // Header
    doc.image(cvLogo_1.default, PADDING - 4, 10, { height: 54 });
    doc
        .font('Helvetica-Bold')
        .fontSize(9)
        .fillColor(COLORS.brandBlue)
        .text('CURRICULUM VITAE', PAGE_WIDTH - PADDING - 200, 33, { width: 200, align: 'right', characterSpacing: 2 });
    doc.rect(0, BRAND_HEIGHT - 4, SIDEBAR_WIDTH, 4).fill(COLORS.brandGreen);
    doc.rect(SIDEBAR_WIDTH, BRAND_HEIGHT - 4, PAGE_WIDTH - SIDEBAR_WIDTH, 4).fill(COLORS.brandBlue);
    doc.rect(0, BRAND_HEIGHT, PAGE_WIDTH, HEADER_HEIGHT - BRAND_HEIGHT).fill(COLORS.header);
    drawSidebarBackground(HEADER_HEIGHT);
    const photoCenterX = SIDEBAR_WIDTH / 2;
    const photoCenterY = BRAND_HEIGHT + (HEADER_HEIGHT - BRAND_HEIGHT) / 2;
    const radius = 50;
    if (photo) {
        doc.save();
        doc.circle(photoCenterX, photoCenterY, radius).clip();
        doc.image(photo, photoCenterX - radius, photoCenterY - radius, { width: radius * 2, height: radius * 2 });
        doc.restore();
    }
    else {
        const initials = clean(candidate.name)
            .split(' ')
            .slice(0, 2)
            .map((part) => part.charAt(0).toUpperCase())
            .join('');
        doc.circle(photoCenterX, photoCenterY, radius).fill(COLORS.accent);
        doc
            .font('Helvetica-Bold')
            .fontSize(30)
            .fillColor(COLORS.white)
            .text(initials, photoCenterX - radius, photoCenterY - 14, { width: radius * 2, align: 'center' });
    }
    doc.circle(photoCenterX, photoCenterY, radius).lineWidth(3).stroke(COLORS.white);
    const nameX = SIDEBAR_WIDTH + PADDING;
    const nameWidth = PAGE_WIDTH - nameX - PADDING;
    doc.font('Helvetica-Bold').fontSize(25).fillColor(COLORS.white);
    const name = clean(candidate.name) || 'Candidate';
    const nameHeight = Math.min(doc.heightOfString(name, { width: nameWidth }), 60);
    const nameY = photoCenterY - (nameHeight + 24) / 2;
    doc.text(name, nameX, nameY, { width: nameWidth, height: 60, ellipsis: true });
    doc
        .font('Helvetica')
        .fontSize(13)
        .fillColor('#a9c9ff')
        .text(clean(candidate.job_category), nameX, nameY + nameHeight + 6, { width: nameWidth });
    // Each column keeps its own position and can continue on the second page.
    const createColumn = (x, width) => {
        let page = 0;
        let y = HEADER_HEIGHT + PADDING;
        const ensureSpace = (height) => {
            doc.switchToPage(page);
            if (y + height <= BOTTOM_LIMIT)
                return;
            page += 1;
            y = 40;
            if (page >= doc.bufferedPageRange().count) {
                doc.addPage();
                drawSidebarBackground(0);
            }
            doc.switchToPage(page);
        };
        const write = (text, options = {}) => {
            const { font = 'Helvetica', size = 10, color = COLORS.text, gap = 4 } = options;
            doc.font(font).fontSize(size);
            const height = doc.heightOfString(text, { width, lineGap: 2 });
            ensureSpace(height);
            doc.font(font).fontSize(size).fillColor(color).text(text, x, y, { width, lineGap: 2 });
            y += height + gap;
        };
        const heading = (title) => {
            ensureSpace(46);
            write(title.toUpperCase(), { font: 'Helvetica-Bold', size: 11, color: COLORS.header, gap: 3 });
            doc.moveTo(x, y).lineTo(x + width, y).lineWidth(1).stroke(COLORS.rule);
            doc.moveTo(x, y).lineTo(x + 28, y).lineWidth(2).stroke(COLORS.accent);
            y += 9;
        };
        const space = (height = 14) => {
            y += height;
        };
        const grid = (entries) => {
            const columnWidth = (width - 16) / 2;
            for (let i = 0; i < entries.length; i += 2) {
                const row = entries.slice(i, i + 2);
                doc.font('Helvetica').fontSize(10);
                const height = Math.max(...row.map(([, value]) => doc.heightOfString(value, { width: columnWidth }))) + 22;
                ensureSpace(height);
                row.forEach(([label, value], index) => {
                    const cellX = x + index * (columnWidth + 16);
                    doc.font('Helvetica').fontSize(8).fillColor(COLORS.muted).text(label.toUpperCase(), cellX, y, { width: columnWidth });
                    doc.fontSize(10).fillColor(COLORS.text).text(value, cellX, y + 11, { width: columnWidth });
                });
                y += height;
            }
        };
        return { write, heading, space, grid };
    };
    const sidebar = createColumn(PADDING - 4, SIDEBAR_WIDTH - (PADDING - 4) * 2);
    const city = [clean(candidate.city), clean(candidate.country)].filter(Boolean).join(', ');
    const phone = clean(candidate.phone_number);
    if (city || phone) {
        sidebar.heading('Contact');
        if (phone) {
            sidebar.write('Phone', { size: 8, color: COLORS.muted, gap: 1 });
            sidebar.write(phone, { gap: 7 });
        }
        if (city) {
            sidebar.write('Address', { size: 8, color: COLORS.muted, gap: 1 });
            sidebar.write(city, { gap: 7 });
        }
        sidebar.space();
    }
    if (languages.length) {
        sidebar.heading('Languages');
        languages.forEach((language) => sidebar.write(`\u2022  ${language}`));
        sidebar.space();
    }
    if (skills.length) {
        sidebar.heading('Skills');
        skills.forEach((skill) => sidebar.write(`\u2022  ${skill}`));
    }
    const main = createColumn(SIDEBAR_WIDTH + PADDING, PAGE_WIDTH - SIDEBAR_WIDTH - PADDING * 2);
    const summary = buildSummary(candidate, skills, languages);
    if (summary) {
        main.heading('Profile');
        main.write(summary);
        main.space();
    }
    const dateOfBirth = formatDate(candidate.date_of_birth);
    const personal = [
        dateOfBirth ? ['Date of birth', dateOfBirth] : ['Age', candidate.age ? `${candidate.age} years` : ''],
        ['Gender', clean(candidate.gender)],
        ['Nationality', clean(candidate.nationality)],
        ['Marital status', clean(candidate.marital_status)],
        ['Number of children', clean(candidate.number_of_children)],
        ['Religion', clean(candidate.religion)],
        ['Passport number', clean(candidate.passport_number)],
        ['Passport issue', formatDate(candidate.passport_issue_date)],
        ['Passport expiry', formatDate(candidate.passport_expiry_date)],
        ['Weight (kg)', clean(candidate.weight)],
        ['Height (cm)', clean(candidate.height)],
        ['Monthly salary', formatSalary(candidate.monthly_salary, candidate.monthly_salary_currency)],
    ].filter(([, value]) => value);
    if (personal.length) {
        main.heading('Personal details');
        main.grid(personal);
        main.space();
    }
    const sections = [
        ['Education', clean(candidate.education_level)],
        ['Preferred work country', clean(candidate.preferred_work_country)],
        ['Current location', clean(candidate.current_location)],
    ];
    sections
        .filter(([, value]) => value)
        .forEach(([title, value]) => {
        main.heading(title);
        main.write(value);
        main.space();
    });
    const experiences = Array.isArray(candidate.experience_entries)
        ? candidate.experience_entries.map((entry) => {
            const country = clean(entry?.country);
            const years = clean(entry?.years);
            return [country, years ? `${years} year(s)` : ''].filter(Boolean).join(', ');
        }).filter(Boolean)
        : [];
    if (!experiences.length) {
        const country = clean(candidate.experience_country);
        const years = clean(candidate.experience_years);
        const fallback = [country, years ? `${years} year(s)` : ''].filter(Boolean).join(', ');
        if (fallback)
            experiences.push(fallback);
    }
    const experience = clean(candidate.experience);
    if (experience || experiences.length) {
        main.heading('Experience');
        if (experience)
            main.write(experience);
        experiences.forEach((entry) => main.write(entry));
        main.space();
    }
    const contractedContact = [
        ['Full name', clean(candidate.contracted_person_name)],
        ['Title', clean(candidate.contracted_person_title)],
        ['Address', clean(candidate.contracted_person_address)],
        ['Phone no', clean(candidate.contracted_person_phone)],
    ].filter(([, value]) => value);
    if (contractedContact.length) {
        main.heading('Emergency contact');
        main.grid(contractedContact);
        main.space();
    }
    if (passportImage) {
        doc.addPage({ size: 'A4', margin: 0 });
        doc.font('Helvetica-Bold').fontSize(16).fillColor(COLORS.header)
            .text('PASSPORT IMAGE', PADDING, 32, { width: PAGE_WIDTH - PADDING * 2 });
        doc.image(passportImage, PADDING, 72, {
            fit: [PAGE_WIDTH - PADDING * 2, PAGE_HEIGHT - 112],
            align: 'center',
            valign: 'center',
        });
    }
    doc.end();
    return finished;
}
