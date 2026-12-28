'use strict';

// Nationality is free text in the admin: country names, adjectives and some misspellings.
const ALIASES = {
  ethiopian: 'et', filipino: 'ph', filipina: 'ph', philippine: 'ph', philipense: 'ph', philipines: 'ph',
  kenyan: 'ke', ugandan: 'ug', tanzanian: 'tz', rwandan: 'rw', burundian: 'bi', ghanaian: 'gh', nigerian: 'ng',
  sudanese: 'sd', somali: 'so', eritrean: 'er', djiboutian: 'dj', egyptian: 'eg', moroccan: 'ma',
  indian: 'in', 'sri lanka': 'lk', 'sri lankan': 'lk', nepali: 'np', nepalese: 'np', bangladeshi: 'bd',
  pakistani: 'pk', indonesian: 'id', vietnamese: 'vn', myanmar: 'mm', burmese: 'mm', thai: 'th',
  canadian: 'ca', american: 'us', usa: 'us', british: 'gb', uk: 'gb', saudi: 'sa', emirati: 'ae', uae: 'ae',
};

const names = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const BY_NAME = new Map();
for (const a of letters) {
  for (const b of letters) {
    const code = a + b;
    // Skips retired codes (e.g. BU) that resolve to a current country's name.
    if (Intl.getCanonicalLocales(`und-${code}`)[0] !== `und-${code}`) continue;
    const name = names.of(code);
    if (name) BY_NAME.set(name.toLowerCase(), code.toLowerCase());
  }
}

function countryCode(nationality) {
  const key = String(nationality ?? '').trim().toLowerCase();
  return ALIASES[key] ?? BY_NAME.get(key) ?? null;
}

module.exports = { countryCode };
