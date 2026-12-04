/**
 * Reader-facing word meanings come from STEP Bible glosses, with attribution,
 * and a miss does not borrow Strong's wording.
 * Run: node tests/stepLexiconGlosses.test.js
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { getPassageStudy } = require('../services/originalLanguageProvider');
const { formatOriginalLanguageReply } = require('../services/originalLanguageResponseFormatter');
const {
  lookupStepEntry,
  lexiconComposerInstruction,
  getStepLexiconStatus,
  STEP_LEXICON_USE_RULE,
} = require('../services/stepLexicon');
const { buildComposerSystemPrompt } = require('../services/reasonFirstComposer');
const { getArticle } = require('../services/helpCenterContentStore');

const ROOT = path.join(__dirname, '..');

function tokenByStrongs(study, strongs) {
  return (study.tokens || []).find((token) => token.strongs === strongs);
}

async function main() {
  const status = getStepLexiconStatus();
  assert.equal(status.loadError, null, status.loadError);
  assert.ok(status.hebrewRowCount > 10000, 'hebrew extract loaded');
  assert.ok(status.greekRowCount > 10000, 'greek extract loaded');
  assert.equal(status.sourceCommit, '5de0a47f35f0fc13dfe1430d104e5db8a4285f9c');

  const hebrewFile = fs.readFileSync(path.join(ROOT, 'data/original-language/step-lexicons/TBESH-hebrew.tsv'), 'utf8');
  const greekFile = fs.readFileSync(path.join(ROOT, 'data/original-language/step-lexicons/TBESG-greek.tsv'), 'utf8');
  assert.ok(hebrewFile.includes('Source commit: 5de0a47f35f0fc13dfe1430d104e5db8a4285f9c'));
  assert.ok(hebrewFile.includes('https://www.STEPBible.org'));
  assert.ok(!/Meaning\t/.test(hebrewFile.split('\n').find((line) => line.startsWith('eStrong')) || ''));
  assert.ok(!hebrewFile.includes('father of an individual'), 'TBESH Meaning column must not be shipped');
  assert.ok(!hebrewFile.includes('Online Bible'));
  assert.ok(!/<br/i.test(hebrewFile), 'Hebrew meaning HTML must not be shipped');
  assert.ok(!greekFile.includes('Abbott-Smith'));
  assert.ok(!/<b>/i.test(greekFile), 'Greek long-definition HTML must not be shipped');
  assert.ok(!greekFile.includes('love feasts'));

  const strongsHebrew = fs.readFileSync(path.join(ROOT, 'data/original-language/strongs/strongs-hebrew-dictionary.js'), 'utf8').slice(0, 400);
  const strongsGreek = fs.readFileSync(path.join(ROOT, 'data/original-language/strongs/strongs-greek-dictionary.js'), 'utf8').slice(0, 500);
  assert.ok(strongsHebrew.includes('Copyright 2010, Open Scriptures. CC-BY-SA.'));
  assert.ok(strongsGreek.includes('Copyright 2009, Open Scriptures. CC-BY-SA.'));

  const create = lookupStepEntry('1254 a', 'HEBREW');
  assert.equal(create.gloss, 'to create');
  assert.equal(create.eStrong, 'H1254a');
  assert.equal(create.glossSource, 'STEP');
  assert.equal(create.attribution, 'STEP Bible');
  assert.equal(create.license, 'CC BY 4.0');
  assert.equal(lookupStepEntry('1254 b', 'HEBREW').gloss, 'to fatten');
  assert.equal(lookupStepEntry('1254', 'HEBREW').gloss, 'to create');
  assert.equal(lookupStepEntry('430', 'HEBREW').gloss, 'God');
  assert.equal(lookupStepEntry('3056', 'GREEK').gloss, 'word');
  assert.equal(lookupStepEntry('G3056', 'GREEK').eStrong, 'G3056');
  assert.equal(lookupStepEntry('1', 'GREEK').gloss, 'Alpha');
  assert.equal(lookupStepEntry('99999', 'HEBREW'), null);
  assert.equal(lookupStepEntry('H99999', 'HEBREW'), null);
  assert.equal(lookupStepEntry('21370', 'GREEK'), null, 'empty STEP gloss is not a definition');

  const hebrew = await getPassageStudy({ reference: 'Genesis 1:1' });
  assert.equal(hebrew.ok, true);
  assert.equal(hebrew.definitionSource, 'STEP');
  const elohim = tokenByStrongs(hebrew, 'H0430');
  assert.ok(elohim, 'Genesis 1:1 includes Elohim');
  assert.equal(elohim.literalGloss, 'God');
  assert.equal(elohim.glossSource, 'STEP');
  assert.equal(elohim.glossLexicon, 'TBESH');
  assert.ok(elohim.glossAttribution.includes('STEP Bible'));
  assert.ok(elohim.glossAttribution.includes('CC BY 4.0'));
  assert.equal(elohim.glossAttributionUrl, 'https://www.STEPBible.org');
  assert.notEqual(elohim.literalGloss, 'angels');
  assert.equal(elohim.allKjvRenderings, undefined);
  assert.equal(elohim.fullDefinition, undefined);

  const bara = tokenByStrongs(hebrew, 'H1254a');
  assert.ok(bara, 'Genesis 1:1 includes the extended Strong\'s id for create');
  assert.equal(bara.literalGloss, 'to create');
  assert.equal(bara.glossSource, 'STEP');

  assert.ok(hebrew.provenance.includes('STEP Bible'));
  assert.ok(hebrew.provenance.includes('https://www.STEPBible.org'));
  assert.ok(hebrew.provenance.includes('CC BY 4.0'));
  assert.ok(hebrew.provenance.includes('Open Scriptures'));
  assert.ok(hebrew.provenance.includes('CC BY-SA'));
  assert.ok(hebrew.lexiconUseRule.includes('quote that gloss verbatim'));
  assert.ok(hebrew.lexiconUseRule.includes('labeled as commentary'));
  assert.ok(!hebrew.lexiconUseRule.toLowerCase().includes('paraphrase the gloss as the definition'));

  const hebrewReply = formatOriginalLanguageReply(hebrew);
  assert.ok(hebrewReply.includes('to create [STEP Bible (CC BY 4.0)]'));
  assert.ok(hebrewReply.includes('God [STEP Bible (CC BY 4.0)]'));
  assert.ok(hebrewReply.includes('https://www.STEPBible.org'));
  assert.ok(!/\bangels\b/.test(hebrewReply), 'Strong\'s first KJV rendering is not the reader gloss');

  const greek = await getPassageStudy({ reference: 'John 1:1' });
  assert.equal(greek.ok, true);
  const logos = tokenByStrongs(greek, 'G3056');
  assert.ok(logos, 'John 1:1 includes logos');
  assert.equal(logos.literalGloss, 'word');
  assert.equal(logos.glossSource, 'STEP');
  assert.equal(logos.glossLexicon, 'TBESG');
  assert.ok(logos.glossAttribution.includes('STEP Bible'));
  assert.ok(logos.glossAttribution.includes('CC BY 4.0'));
  assert.notEqual(logos.literalGloss, 'account');
  const greekReply = formatOriginalLanguageReply(greek);
  assert.ok(greekReply.includes('word [STEP Bible (CC BY 4.0)]'));
  assert.ok(greek.provenance.includes('TBESG'));
  assert.ok(greek.provenance.includes('CC BY-SA'));

  const withEvidence = lexiconComposerInstruction({
    languageEvidence: [{ reference: 'John 1:1', tokens: [{ literalGloss: 'word' }] }],
  });
  assert.equal(withEvidence, STEP_LEXICON_USE_RULE);
  assert.equal(lexiconComposerInstruction({}), '');

  const prompt = buildComposerSystemPrompt({
    mode: 'companion',
    personaKey: 'ADAPTIVE_COMPANION',
    profile: {},
    runtimeContext: {},
    evidencePack: {
      languageEvidence: [{ reference: 'John 1:1', tokens: [{ literalGloss: 'word', glossSource: 'STEP' }] }],
      currentIntent: '',
    },
    userMessage: 'What Greek word is behind John 1:1?',
  });
  assert.ok(prompt.includes('quote that gloss verbatim'));
  assert.ok(prompt.includes('labeled as commentary'));
  assert.ok(prompt.includes('Do not paraphrase, improve, shorten, modernize, or replace a gloss'));
  const plainPrompt = buildComposerSystemPrompt({
    mode: 'companion',
    personaKey: 'ADAPTIVE_COMPANION',
    profile: {},
    runtimeContext: {},
    evidencePack: { currentIntent: '' },
    userMessage: 'Hello',
  });
  assert.ok(!plainPrompt.includes('LEXICON DEFINITIONS (binding)'));

  const strongsNotice = [
    "Strong's Hebrew and Greek Dictionary Data",
    '',
    'Original works by James Strong (Greek, 1890; Hebrew, 1894), public domain in the United States.',
    '',
    'Digital edition © 2009–2010 Open Scriptures, licensed under Creative Commons Attribution-ShareAlike (CC BY-SA; version unspecified in the upstream source).',
    '',
    'Digitization, editing, corrections and transliteration contributions credited to Ulrik Petersen, David Instone-Brewer and David Troidl, as identified in the original source files.',
    '',
    'Source: https://github.com/openscriptures/strongs',
    '',
    "Dictionary excerpts are identified as such. KUMFTA's independent study commentary is distinguished from the original dictionary entries.",
    '',
    'The applicable third-party license governs the dictionary material. No endorsement of KUMFTA by the original contributors is implied.',
    '',
    'The exact Creative Commons license version for the Open Scriptures digital edition is under review.',
  ].join('\n');
  const creditsDoc = fs.readFileSync(path.join(ROOT, 'data/original-language/CREDITS.md'), 'utf8');
  assert.ok(creditsDoc.includes(strongsNotice), 'CREDITS.md contains the approved Strong\'s notice');

  const credits = getArticle('word-study-sources');
  assert.ok(credits, 'help center credits article');
  assert.ok(credits.body.includes(strongsNotice), 'help center contains the approved Strong\'s notice');
  assert.ok(credits.body.includes('STEP Bible'));
  assert.ok(credits.body.includes('https://www.STEPBible.org'));
  assert.ok(credits.body.includes('CC BY 4.0'));
  assert.ok(credits.body.includes('Open Scriptures'));
  assert.ok(credits.body.includes('CC BY-SA'));

  console.log('PASS stepLexiconGlosses');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
