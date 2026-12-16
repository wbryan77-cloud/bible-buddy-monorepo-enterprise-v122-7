# STEP Bible lexicons (TBESH and TBESG gloss extract)

Copyright and license of the data in this folder: **Creative Commons Attribution 4.0 International (CC BY 4.0)**.

https://creativecommons.org/licenses/by/4.0/legalcode

The STEPBible-Data wording at commit `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c` is copied in `UPSTREAM-LICENSE.txt`. The CC BY 4.0 legal code is copied in `CC-BY-4.0-legalcode.txt`.

Commercial use is permitted. CC BY 4.0 Section 2(a)(1) grants the right to reproduce and Share the Licensed Material, in whole or in part, and to produce, reproduce, and Share Adapted Material. The license has no NonCommercial condition and no ShareAlike condition. The Creative Commons deed states that sharing and adaptation are allowed "for any purpose, even commercially" (https://creativecommons.org/licenses/by/4.0/). The STEP README at that commit says: "Include any part of STEPBible-Data in any software or publications without requesting permission." The lexicon file headers say: "Include any part of this data in software or publications and send it to AI servers without requesting permission" and "Download the data and reformat it for your application."

Conditions, from that same text and from CC BY 4.0 Section 3:

- Credit "STEP Bible" linked to https://www.STEPBible.org.
- Attribute the data to Tyndale House and STEPBible.org, and link to https://stepbible.github.io/STEPBible-Data as the source.
- Indicate changes. The change record is in this file.
- Indicate the CC BY 4.0 license, including the link above.
- Do not imply endorsement. CC BY 4.0 Section 2(a)(6). STEP Bible does not endorse KUMFTA.

There is no share-alike requirement.

## Attribution

Credit **STEP Bible**, linked to https://www.STEPBible.org.

Also attribute the data to Tyndale House, Cambridge (https://www.tyndalehouse.com) and STEPBible.org, and include a link to https://stepbible.github.io/STEPBible-Data as the source of this data.

## Source

- Repository: https://github.com/STEPBible/STEPBible-Data
- Commit pinned for this extract: `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c` (2026-11-02)
- Hebrew file: `Lexicons/TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY.txt`
- Greek file: `Lexicons/TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY.txt`

The upstream repository states that its data is CC BY 4.0 and that any part may be included in software, reformatted for an application, with changes recorded for later users. This folder is that reformat. It is not a full mirror of STEPBible-Data. Updates should be taken from the STEP repository above.

## What was kept

Only fields the current STEP file headers place under CC BY 4.0 without a separate permission requirement:

- Extended, disambiguated, and unified Strong's numbers (eStrong, dStrong, uStrong)
- Lexical form (Hebrew headword, or Greek headword)
- Transliteration
- Lexicon morphology code (Tyndale scholars)
- **Gloss** — the short definition. The TBESH header says these glosses "were created by Tyndale scholars." The TBESG header says the gloss is "a meaning in one word or as few as possible (by Tyndale scholars)."

Gloss wording is unchanged from the pinned commit.

## What was not included

**TBESH Meaning column — excluded, not licensed for this use.** The TBESH header says the brief lexicon's longer definitions are based on Abridged BDB by Online Bible, copyright Larry Pierce of OnlineBible.net, and that "Permission should be gained from Online Bible before these definitions are applied in any project." The Meaning field description repeats that warning and notes that those definitions also refer to Green's Concise Lexicon of the Biblical Languages and the Theological Wordbook of the Old Testament. That column is not in these files and is not shown to readers.

**TBESG long definition column — not shipped.** The column is headed "Abbott-Smith lexicon (AS), with gaps occasionally filled from edited versions of Middle LSJ." The STEP file is marked CC BY 4.0. Abbott-Smith's 1922 Manual Greek Lexicon is in the public domain, and the Abbott-Smith markup project states that its lexicon text is public domain. Middle Liddell (1889) is public domain; some gap-fill entries are marked as coming from Perseus. There is no Online Bible-style extra permission warning on this column. It is still omitted from this extract so the app's definition is the Tyndale Gloss only, and so that longer lexicon prose is not available for a model to rewrite. The omission is a recorded change, not a claim that the column is forbidden.

**TFLSJ (full LSJ)** was not imported. LSJ definition text is not part of this extract. The Greek lexical-form column is the headword itself. The TBESG header says those forms are "based on LSJ but conforming to BADG when the difference may be confusing." That is an orthography note about the Greek word, not a copy of LSJ or BDAG definitions.

**Person-preamble blocks** that sit above the Greek lexicon table were not imported. They are not the gloss table.

## Strong's dictionaries

The Open Scriptures digitization of Strong's Hebrew and Greek dictionaries is not in this repository and is not mixed into these files. Reader-facing definitions are the STEP glosses above.
