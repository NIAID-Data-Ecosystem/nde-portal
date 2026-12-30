/*
 * Which `creator` names to show. Many Vivli creators don't name a person or an
 * organization: they're phone lines ("Call 1-877-CTLILLY…"), job titles
 * ("Medical Director") or contact points ("Use Central Contact").
 *
 * This works around the source data. The values have to be fixed in the dataset;
 * remove this file once they are (follow-ups.md, B10).
 */

// Seven digits or more, however they're separated.
const PHONE_LINE = /\d(?:[\s().+-]*\d){6,}|\bcall center\b/i;

// A phone number after a person's name: "Rie Ikeda, 81364172200".
const TRAILING_PHONE = /,\s*[+(]*\d[\d\s()+-]{6,}$/;

const CONTACT_POINT =
  /\b(?:e-?mail contact|central contact|information center|customer care|medical information|responsible person|help line)\b/i;

// A comma-separated part that only holds degrees: "MD", "M.D. Ph.D.".
const DEGREES =
  /^(?:(?:m\.?\s?d|ph\.?\s?d|pharm\.?\s?d|mb|bs|mrcp|ffpm|facp|msc|mph)\.?[\s/]*)+$/i;

const ENDS_IN_JOB_TITLE =
  /\b(?:director|manager|coordinator|investigator|physician|officer|monitor|president|professor|administrator|chair)$/i;

// Words of job titles and departments. A name made only of these names nobody.
const GENERIC_WORDS = new Set(
  [
    // Titles
    'administrator assistant associate chair chief coordinator deputy director',
    'executive head investigator junior jr lead leader manager monitor officer',
    'person physician president principal professor responsible senior sr vice',
    'volunteer vp',
    // Departments and activities
    'affairs anchor biological center clinical contact cr&d csd department dept',
    'desk development disclosure division email gcr gcra general global group',
    'help icd information inquiry international line management medical medicine',
    'operations pharma pharmacovigilance program project recruitment registry',
    'reporting research safety science sciences scientific strategy study',
    'support team transparency trial trials',
    // Specialties
    'diabetes endocrine geriatric nephrology neuro urology',
    'a and central for of the use via',
  ].flatMap(words => words.split(' ')),
);

const isGeneric = (text: string) =>
  text
    .toLowerCase()
    .split(/[\s()'/-]+/)
    .map(word => word.replace(/\.$/, ''))
    // Department numbers ("dept. 1452") and "&" say nothing either.
    .filter(word => word && !/^[&\d]+$/.test(word))
    .every(word => GENERIC_WORDS.has(word));

/**
 * A creator's name as it should show, or `null` when it doesn't name a person
 * or an organization.
 */
export const getCreatorName = (name: string): string | null => {
  const shown = name.replace(TRAILING_PHONE, '').trim();
  if (PHONE_LINE.test(shown) || CONTACT_POINT.test(shown)) return null;

  const parts = shown
    .split(',')
    .map(part => part.trim())
    .filter(part => part && !DEGREES.test(part));
  // Only the first part: "Bayer Study Director" is a title, but "Takeshi Fuji,
  // Director" is a person.
  if (isGeneric(parts.join(' ')) || ENDS_IN_JOB_TITLE.test(parts[0])) {
    return null;
  }
  return shown;
};
