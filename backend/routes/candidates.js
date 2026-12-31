'use strict';
const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { generateCandidateCv } = require('../lib/candidateCv');
const db = require('../lib/db');
const config = require('../lib/config');
const { resolveFileUrl, directFileUrl } = require('../lib/fileUrl');
const { parseList } = require('../lib/parse');
const { countryCode } = require('../lib/countryCode');
const { UUID_RE, asyncHandler, clampInt } = require('../lib/http');
const { arabicFor, wantsArabic } = require('../lib/translation/store');
const { agreeAr, nationalityAr } = require('../lib/translation/glossary-ar');

const PHOTO_DIR = 'candidates/profile_pictures';
const PASSPORT_DIR = 'candidates/passport_images';
const VIDEO_DIR = 'candidates/intro_videos';

// Only candidates the admin marks "available" and that have a photo are public.
const PUBLIC_LIST = `profile_picture IS NOT NULL AND TRIM(profile_picture) <> '' AND LOWER(TRIM(status)) = 'available'`;

// Public profile queries use an explicit allow-list. The CV has a separate allow-list;
// account and medical data are never selected.
const LIST_COLUMNS = `
  candidate_id AS id, name AS full_name, job_category AS profession,
  current_location AS location, preferred_work_country, profile_picture,
  religion, nationality, gender, LOWER(TRIM(status)) AS status, skill_level,
  monthly_salary, monthly_salary_currency,
  COALESCE(EXTRACT(YEAR FROM age(date_of_birth))::int, age) AS age, intro_video`;

const DETAIL_COLUMNS = `${LIST_COLUMNS},
  marital_status, education_level, language_skills, city, country,
  experience, experience_entries, experience_country, experience_years`;
const CV_DETAIL_COLUMNS = `${DETAIL_COLUMNS}, passport_number, passport_issue_date,
  passport_expiry_date, passport_image, number_of_children, contracted_person_name,
  contracted_person_title, contracted_person_address, contracted_person_phone`;
const CV_COLUMNS = `${CV_DETAIL_COLUMNS}, date_of_birth, phone_number, weight, height`;

const listTexts = (r) => [
  r.profession, r.location, r.preferred_work_country, r.religion, r.nationality, r.gender,
  ...parseList(r.skill_level),
];

function shapeListItem(r, ar) {
  const skills = parseList(r.skill_level).map((skill) => ar(skill));
  const introVideoUrl = directFileUrl(r.intro_video, VIDEO_DIR);
  return {
    id: r.id,
    full_name: r.full_name,
    profession: agreeAr(r.profession, r.gender, ar),
    location: ar(r.location),
    preferred_work_country: ar(r.preferred_work_country),
    religion: ar(r.religion),
    nationality: nationalityAr(r.nationality, r.gender, ar),
    nationality_code: countryCode(r.nationality),
    gender: ar(r.gender),
    age: r.age,
    monthly_salary: r.monthly_salary,
    monthly_salary_currency: r.monthly_salary_currency,
    status: r.status,
    skills,
    skill_level: skills.join(', '),
    profile_picture_url: resolveFileUrl(r.profile_picture, PHOTO_DIR),
    intro_video_url: introVideoUrl,
  };
}

// GET /api/candidates?limit=&offset=&q=&profession=&location=&country=&religion=&skill=&lang=
router.get('/candidates', asyncHandler(async (req, res) => {
  const limit = clampInt(req.query.limit, 100, 1, 500);
  const offset = clampInt(req.query.offset, 0, 0, 1e6);

  const where = [PUBLIC_LIST];
  const params = [];
  const exact = { profession: 'job_category', location: 'current_location', country: 'preferred_work_country', religion: 'religion' };
  for (const [param, col] of Object.entries(exact)) {
    const v = typeof req.query[param] === 'string' ? req.query[param].trim() : '';
    if (v) { params.push(v); where.push(`LOWER(TRIM(${col})) = LOWER($${params.length})`); }
  }
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
  if (q) {
    params.push(`%${q.replace(/[%_\\]/g, '\\$&')}%`);
    where.push(`(name ILIKE $${params.length} OR job_category ILIKE $${params.length})`);
  }
  const skill = typeof req.query.skill === 'string' ? req.query.skill.trim().slice(0, 100) : '';
  if (skill) {
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    params.push(`(^|[,{}\\[\\]])\\s*"?${escapedSkill}"?\\s*([,{}\\[\\]]|$)`);
    where.push(`skill_level ~* $${params.length}`);
  }
  const whereSql = where.join(' AND ');

  const [list, count] = await Promise.all([
    db.query(
      `SELECT ${LIST_COLUMNS} FROM candidates WHERE ${whereSql}
       ORDER BY created_at DESC NULLS LAST, id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset],
    ),
    db.query(`SELECT COUNT(*)::int AS total FROM candidates WHERE ${whereSql}`, params),
  ]);

  const ar = await arabicFor(req.query, list.rows.flatMap(listTexts));
  res.json({ data: list.rows.map((r) => shapeListItem(r, ar)), total: count.rows[0].total, limit, offset });
}));

// GET /api/candidates/filter-options?lang=ar
// Values stay English (they are search keys). With lang=ar, `labels` maps each value to its Arabic text.
router.get('/candidates/filter-options', asyncHandler(async (req, res) => {
  // Column names are constants (never user input), so interpolation is safe.
  const distinct = async (col, publicOnly = true) => {
    const where = publicOnly ? PUBLIC_LIST : 'TRUE';
    const { rows } = await db.query(
      `SELECT DISTINCT TRIM(${col}) AS v FROM candidates
       WHERE ${where} AND ${col} IS NOT NULL AND TRIM(${col}) <> '' ORDER BY v`,
    );
    return rows.map((r) => r.v);
  };
  const [professions, locations, preferredWorkCountries, religions, rawSkills] = await Promise.all([
    distinct('job_category', false),
    distinct('current_location'),
    distinct('preferred_work_country', false),
    distinct('religion'),
    distinct('skill_level', false),
  ]);
  const skillLevels = [...new Set(rawSkills.flatMap(parseList))]
    .filter((skill) => /^[\p{L}\p{N}][\p{L}\p{N} &/()+,-]*$/u.test(skill))
    .filter((skill, _, skills) => !skills.some((other) => other.length > skill.length && other.startsWith(skill)))
    .sort();

  const body = { professions, locations, preferredWorkCountries, religions, skillLevels };
  if (wantsArabic(req.query)) {
    const all = [...professions, ...locations, ...preferredWorkCountries, ...religions, ...skillLevels];
    const ar = await arabicFor(req.query, all);
    body.labels = Object.fromEntries(all.map((v) => [v, ar(v)]).filter(([v, label]) => label !== v));
  }
  res.json(body);
}));

// GET /api/candidates/:id?lang=ar  (UUID)
router.get('/candidates/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!UUID_RE.test(id)) return res.status(404).json({ error: 'Candidate not found' });

  const { rows } = await db.query(
    `SELECT ${CV_DETAIL_COLUMNS} FROM candidates
     WHERE candidate_id = $1 AND LOWER(TRIM(status)) = 'available'`,
    [id],
  );
  if (!rows.length) return res.status(404).json({ error: 'Candidate not found' });

  const r = rows[0];
  const languages = parseList(r.language_skills);
  const rawExperienceEntries = Array.isArray(r.experience_entries) ? r.experience_entries : [];
  const ar = await arabicFor(req.query, [
    ...listTexts(r), r.marital_status, r.education_level, r.city, r.country, r.experience,
    r.experience_country, ...rawExperienceEntries.map((entry) => entry?.country), ...languages,
  ]);
  const experienceEntries = rawExperienceEntries
    .map((entry) => ({
      country: entry?.country ? ar(entry.country) : null,
      years: entry?.years ?? null,
    }))
    .filter((entry) => entry.country || (entry.years != null && String(entry.years).trim() !== ""));
  if (!experienceEntries.length && (r.experience_country || r.experience_years != null)) {
    experienceEntries.push({
      country: r.experience_country ? ar(r.experience_country) : null,
      years: r.experience_years ?? null,
    });
  }
  res.json({
    ...shapeListItem(r, ar),
    marital_status: agreeAr(r.marital_status, r.gender, ar),
    education_level: ar(r.education_level),
    languages: languages.map((language) => ar(language)),
    city: ar(r.city),
    country: ar(r.country),
    experience: r.experience ? ar(r.experience) : null,
    experience_entries: experienceEntries,
    passport_number: r.passport_number ?? null,
    passport_issue_date: r.passport_issue_date ?? null,
    passport_expiry_date: r.passport_expiry_date ?? null,
    passport_image_url: resolveFileUrl(r.passport_image, PASSPORT_DIR),
    number_of_children: r.number_of_children ?? null,
    emergency_contact: {
      name: r.contracted_person_name ?? null,
      title: r.contracted_person_title ?? null,
      address: r.contracted_person_address ?? null,
      phone: r.contracted_person_phone ?? null,
    },
    cv_url: config.exposeCandidateCv ? `/api/candidates/${r.id}/cv` : null,
  });
}));

const cvLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false });

// GET /api/candidates/:id/cv  PDF built from the saved record. The CV is always in English.
router.get('/candidates/:id/cv', cvLimiter, asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!config.exposeCandidateCv || !UUID_RE.test(id)) return res.status(404).json({ error: 'CV not found' });

  const { rows } = await db.query(
    `SELECT ${CV_COLUMNS} FROM candidates
     WHERE candidate_id = $1 AND LOWER(TRIM(status)) = 'available'`,
    [id],
  );
  if (!rows.length) return res.status(404).json({ error: 'CV not found' });

  const r = rows[0];
  const pdf = await generateCandidateCv(
    { ...r, name: r.full_name, job_category: r.profession, current_location: r.location },
    directFileUrl(r.profile_picture, PHOTO_DIR),
    directFileUrl(r.passport_image, PASSPORT_DIR),
  );
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': 'attachment; filename="candidate-cv.pdf"',
    'Cache-Control': 'no-store',
  });
  res.send(pdf);
}));

module.exports = router;
