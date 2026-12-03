# STEP Bible lexicons used for word-study definitions

Readers' Hebrew, Aramaic, and Greek word meanings come from this folder.

| File | Contents |
| --- | --- |
| `TBESH-hebrew.tsv` | Hebrew/Aramaic short glosses (STEP TBESH) |
| `TBESG-greek.tsv` | Greek short glosses (STEP TBESG) |
| `LICENSE.md` | CC BY 4.0 credit and the field-by-field keep/exclude record |

**Credit:** [STEP Bible](https://www.STEPBible.org) (CC BY 4.0).  
**Source:** [STEPBible-Data](https://github.com/STEPBible/STEPBible-Data) commit `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c`, also linked from https://stepbible.github.io/STEPBible-Data.  
**Lookup code:** `services/stepLexicon.js`, used by `services/originalLanguageProvider.js`.

Columns in both files: `eStrong`, `dStrong`, `uStrong`, `lexicalForm`, `transliteration`, `morph`, `gloss`.

The app shows `gloss` as the definition, copied verbatim. That includes STEP's own short forms such as `first: beginning`, `land: soil`, and `[Obj.]`. The app does not ask a model to rewrite a gloss into a new definition. If a Strong's number is not in these files, or the gloss cell is empty, the word is shown with no definition. The Open Scriptures Strong's files under `../strongs/` are a backup reference only and are not substituted into that slot.
