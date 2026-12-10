/*
 * Display casing for text the portal doesn't own, such as schema labels
 * (`alternateName`), following CONTENT_RULES_AND_CONVENTIONS.md → "Casing".
 *
 * A word with a capital after its first letter (`API`, `DOI`, `NIAID`,
 * `PubMed`, `ClinicalTrials.gov`) keeps its casing in both modes.
 */

// Lowercase in Title Case unless first or last (`Conditions of Access`).
const MINOR_WORDS = new Set([
  'a',
  'an',
  'and',
  'as',
  'at',
  'but',
  'by',
  'for',
  'from',
  'in',
  'nor',
  'of',
  'on',
  'or',
  'per',
  'the',
  'to',
  'via',
  'vs',
  'with',
]);

const isPreserved = (word: string) => /^.+[A-Z]/.test(word);

const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

/** `Conditions Of Access` → `Conditions of Access`, `Pathogen species` → `Pathogen Species`. */
export const toTitleCase = (text: string) => {
  const words = text.trim().split(/\s+/);
  return words
    .map((word, index) => {
      if (isPreserved(word)) return word;
      const lower = word.toLowerCase();
      const isEdge = index === 0 || index === words.length - 1;
      return !isEdge && MINOR_WORDS.has(lower) ? lower : capitalize(lower);
    })
    .join(' ');
};

/** `Conditions Of Access` → `Conditions of access`; `API Available` stays. */
export const toSentenceCase = (text: string) =>
  text
    .trim()
    .split(/\s+/)
    .map((word, index) => {
      if (isPreserved(word)) return word;
      const lower = word.toLowerCase();
      return index === 0 ? capitalize(lower) : lower;
    })
    .join(' ');
