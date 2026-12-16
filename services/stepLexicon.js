/**
 * STEP Bible lexicon lookup for reader-facing word-study definitions.
 *
 * Loads the CC BY 4.0 gloss extracts in data/original-language/step-lexicons/.
 * Those extracts keep the short Gloss field (Tyndale scholars) and the
 * identifier / form / transliteration columns. They do not include TBESH's
 * Meaning column (Online Bible / abridged BDB) or TBESG's long Abbott-Smith
 * column. See the README in that folder.
 *
 * This module does not read a Strong's dictionary and does not invent a gloss.
 * The Open Scriptures Strong's files are not in this repository. A miss
 * returns null.
 */

const fs = require('fs');
const path = require('path');

const LEXICON_DIR = path.join(__dirname, '..', 'data', 'original-language', 'step-lexicons');
const HEBREW_PATH = path.join(LEXICON_DIR, 'TBESH-hebrew.tsv');
const GREEK_PATH = path.join(LEXICON_DIR, 'TBESG-greek.tsv');

const SOURCE_COMMIT = '5de0a47f35f0fc13dfe1430d104e5db8a4285f9c';

const STEP_ATTRIBUTION = {
  name: 'STEP Bible',
  url: 'https://www.STEPBible.org',
  sourceUrl: 'https://stepbible.github.io/STEPBible-Data',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceCommit: SOURCE_COMMIT,
  sourceRepo: 'https://github.com/STEPBible/STEPBible-Data',
};

/**
 * Binding instruction for any model that receives these glosses.
 * The gloss is the source definition. Commentary must stay separate.
 */
const STEP_LEXICON_USE_RULE = [
  'LEXICON DEFINITIONS (binding). This overrides the general "do not paste retrieved evidence verbatim" rule only for STEP Bible glosses.',
  'Each literalGloss is a STEP Bible lexicon gloss (TBESH for Hebrew/Aramaic, TBESG for Greek), CC BY 4.0, credited to STEP Bible (https://www.STEPBible.org). It is the source definition, not your wording.',
  'When you state what the Hebrew, Aramaic, or Greek word means, quote that gloss verbatim and name it as a STEP Bible gloss.',
  'Do not paraphrase, improve, shorten, modernize, or replace a gloss and present the result as the lexicon definition.',
  'Any further explanation must be labeled as commentary, separate from the STEP Bible gloss.',
  'If literalGloss is missing, say that no STEP Bible gloss is available for that word. Do not fill the definition slot from memory or from Strong\'s.',
].join(' ');

let hebrewIndex = null;
let greekIndex = null;
let loadError = null;
let hebrewRowCount = 0;
let greekRowCount = 0;

function dStrongId(dStrong) {
  const match = String(dStrong || '').match(/^([HG]\d+[A-Za-z]*)/);
  return match ? match[1] : '';
}

function dStrongRelation(dStrong) {
  const id = dStrongId(dStrong);
  return String(dStrong || '').slice(id.length).trim();
}

/**
 * Several rows can share one extended Strong's number (senses, people, parts).
 * Prefer the head sense: relation exactly "=". When more than one head exists,
 * prefer the "G" disambiguation, which STEP uses as the first sense.
 * If there is no head row, use the first row that is not a "part of" fragment.
 */
function chooseRow(rows) {
  if (!rows || !rows.length) return null;
  const heads = rows.filter((row) => dStrongRelation(row.dStrong) === '=');
  if (heads.length === 1) return heads[0];
  if (heads.length > 1) {
    const firstSense = heads.find((row) => /G$/i.test(dStrongId(row.dStrong)));
    return firstSense || heads[0];
  }
  const notPart = rows.filter((row) => !/part of/i.test(dStrongRelation(row.dStrong)));
  return notPart[0] || rows[0];
}

function loadTsv(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/);
  const index = new Map();
  let headerSeen = false;
  let count = 0;
  for (const line of lines) {
    if (!line || line.startsWith('#')) continue;
    if (!headerSeen) {
      const header = line.split('\t');
      if (header[0] !== 'eStrong' || header[6] !== 'gloss') {
        throw new Error(`Unexpected STEP lexicon header in ${path.basename(filePath)}`);
      }
      if (header.includes('Meaning') || /Abbott-Smith/i.test(line)) {
        throw new Error(`STEP extract ${path.basename(filePath)} still contains a Meaning column`);
      }
      headerSeen = true;
      continue;
    }
    if (!/^[HG]\d/.test(line)) continue;
    const parts = line.split('\t');
    if (parts.length < 7) continue;
    const entry = {
      eStrong: parts[0].trim(),
      dStrong: parts[1].trim(),
      uStrong: parts[2].trim(),
      lexicalForm: parts[3].trim(),
      transliteration: parts[4].trim(),
      morph: parts[5].trim(),
      gloss: parts[6].trim(),
      glossSource: 'STEP',
      lexicon: filePath === GREEK_PATH ? 'TBESG' : 'TBESH',
      attribution: STEP_ATTRIBUTION.name,
      attributionUrl: STEP_ATTRIBUTION.url,
      license: STEP_ATTRIBUTION.license,
    };
    if (!entry.eStrong) continue;
    if (!index.has(entry.eStrong)) index.set(entry.eStrong, []);
    index.get(entry.eStrong).push(entry);
    count += 1;
  }
  if (!headerSeen || count < 1000) {
    throw new Error(`STEP lexicon ${path.basename(filePath)} did not load a usable gloss table`);
  }
  return { index, count };
}

function ensureLoaded() {
  if (hebrewIndex && greekIndex) return;
  hebrewIndex = new Map();
  greekIndex = new Map();
  try {
    const hebrew = loadTsv(HEBREW_PATH);
    const greek = loadTsv(GREEK_PATH);
    hebrewIndex = hebrew.index;
    greekIndex = greek.index;
    hebrewRowCount = hebrew.count;
    greekRowCount = greek.count;
    loadError = null;
  } catch (error) {
    loadError = String(error && error.message ? error.message : error);
    hebrewIndex = new Map();
    greekIndex = new Map();
    hebrewRowCount = 0;
    greekRowCount = 0;
  }
}

function indexFor(language) {
  ensureLoaded();
  return language === 'GREEK' ? greekIndex : hebrewIndex;
}

/**
 * Parse a source Strong's reference into the STEP eStrong shape.
 * Accepts OSHB lemmas ("1254 a", "b/7225"), Nestle numbers ("1510&5707"),
 * and already-prefixed ids ("H1254a", "G3056").
 */
function normalizeStrongsId(strongsRaw, language) {
  const text = String(strongsRaw || '').trim();
  if (!text) return null;
  const firstToken = text.split('&')[0].split('/').pop().trim();
  // OSHB marks every word but the last of a multi-word Strong's entry with
  // one trailing "+" (801 Hebrew tokens, 256 numbers, for example "1177+"
  // and "4314+"). The lexicon key is that number. A second "+", or a "+"
  // anywhere else, does not match, so the lookup misses instead of guessing
  // a different id. A miss still returns null from lookupStepEntry.
  const match = firstToken.match(/^[HG]?(\d+)\s*([A-Za-z])?\+?$/i);
  if (!match) return null;
  const prefix = language === 'GREEK' ? 'G' : 'H';
  const padded = prefix + match[1].padStart(4, '0');
  const letter = (match[2] || '').toLowerCase();
  return { padded, letter, id: padded + letter };
}

function toPublicEntry(row) {
  if (!row || !row.gloss) return null;
  return {
    eStrong: row.eStrong,
    dStrong: row.dStrong,
    lexicalForm: row.lexicalForm || null,
    transliteration: row.transliteration || null,
    gloss: row.gloss,
    glossSource: 'STEP',
    lexicon: row.lexicon,
    attribution: row.attribution,
    attributionUrl: row.attributionUrl,
    license: row.license,
    licenseUrl: STEP_ATTRIBUTION.licenseUrl,
  };
}

/**
 * Look up one reader-facing STEP gloss.
 * Extended ids (H1254a) are tried first. A plain number uses the unlettered
 * eStrong when STEP has one, and otherwise the primary "a" homograph
 * (STEP moved many original Strong's entries onto H####a and left no
 * unlettered row). A specified letter never falls through to a different letter.
 * No Strong's dictionary text is consulted.
 */
function lookupStepEntry(strongsRaw, language) {
  const parsed = normalizeStrongsId(strongsRaw, language);
  if (!parsed) return null;
  const index = indexFor(language);
  if (!index || !index.size) return null;
  const keys = [];
  if (parsed.letter) {
    keys.push(parsed.padded + parsed.letter);
    keys.push(parsed.padded);
  } else {
    keys.push(parsed.padded);
    if (language !== 'GREEK') keys.push(`${parsed.padded}a`);
  }
  for (const key of keys) {
    const chosen = toPublicEntry(chooseRow(index.get(key)));
    if (chosen) return chosen;
  }
  return null;
}

function hasOriginalLanguagePayload(evidencePack = {}) {
  if (!evidencePack || typeof evidencePack !== 'object') return false;
  if (Array.isArray(evidencePack.languageEvidence) && evidencePack.languageEvidence.length) return true;
  if (evidencePack.originalLanguageStudy && typeof evidencePack.originalLanguageStudy === 'object') {
    return true;
  }
  const packet = evidencePack.verifiedLessonPacket;
  if (packet && Array.isArray(packet.languageEvidence) && packet.languageEvidence.length) return true;
  return false;
}

function lexiconComposerInstruction(evidencePack = {}) {
  if (!hasOriginalLanguagePayload(evidencePack)) return '';
  return STEP_LEXICON_USE_RULE;
}

function getStepLexiconStatus() {
  ensureLoaded();
  return {
    loadError,
    hebrewRowCount,
    greekRowCount,
    sourceCommit: SOURCE_COMMIT,
    attribution: STEP_ATTRIBUTION,
  };
}

module.exports = {
  lookupStepEntry,
  normalizeStrongsId,
  lexiconComposerInstruction,
  hasOriginalLanguagePayload,
  getStepLexiconStatus,
  STEP_LEXICON_USE_RULE,
  STEP_ATTRIBUTION,
  SOURCE_COMMIT,
};
