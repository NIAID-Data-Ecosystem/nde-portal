import { formatAuthor } from 'src/utils/api/helpers';
import { Author, FormattedResource } from 'src/utils/api/types';

import { getCreatorName } from './creator-names';

// Add punctuation to end of string if needed.
export const shouldAppendPunctuation = (
  str: string | null,
  symbol: string = '.',
) => {
  if (!str) {
    return '';
  }
  return str.slice(-1) === symbol ? str : str + symbol;
};

// Format a single author's name, returning an empty string if no name fields exist.
export const formatAuthorName = (author: Author): string => {
  if (author.name) {
    // If name has comma format so that first name goes after last name.
    // [NOTE]: might cause issues. Not sure this is the best way of handling.
    if (author.name.includes(',') && !author.isNameAsWritten) {
      let [familyName, givenName] = author.name.split(',');
      return `${givenName} ${familyName}`;
    }
    return author.name;
  }
  if (author.givenName || author.familyName) {
    return `${author.givenName ? `${author.givenName} ` : ''}${
      author?.familyName || ''
    }`;
  }
  return '';
};

// The words of the name in any order, so "Rubin, Leah" is "Leah Rubin".
const toNameKey = (author: Author) =>
  (author.name || formatAuthorName(author))
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean)
    .sort()
    .join(' ');

/**
 * Everyone to show as a resource's authors: its authors, then the creators not
 * already named. The schema labels both "Author", so they share one element
 * (CONTENT_RULES_AND_CONVENTIONS.md → "Labels from data"). `null` when there's
 * nobody.
 *
 * Creators' names are kept as written: a comma in one is nearly always a degree
 * or a company suffix ("Bernard Chaitman, MD"), not "Last, First". Creators that
 * don't name anyone ("Medical Director") are left out: see creator-names.ts.
 */
export const getDisplayAuthors = ({
  author,
  creator,
}: Pick<FormattedResource, 'author' | 'creator'>): Author[] | null => {
  const people = [...(author ?? [])];
  const seen = new Set(people.map(toNameKey));

  formatAuthor(creator)?.forEach(data => {
    const name = data.name && getCreatorName(data.name);
    if (data.name && !name) return;
    const person = { ...data, name, isNameAsWritten: true };
    const key = toNameKey(person);
    if (!key || seen.has(key)) return;
    seen.add(key);
    people.push(person);
  });

  return people.length ? people : null;
};

// Format authors name string with a given separator
export const formatAuthorsList2String = (
  authorsData: FormattedResource['author'],
  separator: string = ',',
  maxLength?: number,
): string => {
  if (!authorsData) {
    return '';
  }
  let authors = !Array.isArray(authorsData) ? [authorsData] : authorsData;

  let author_list = authors.map((author, i) => {
    const author_name = formatAuthorName(author);

    // if only one author.
    if (authors.length === 1) {
      return author_name;
    }

    // Add separator between names: "A and B", "A, B, and C".
    const formattedAuthorString =
      i === authors.length - 1
        ? `and ${author_name}`
        : authors.length === 2
        ? author_name
        : shouldAppendPunctuation(author_name, separator);

    return formattedAuthorString;
  });

  // If max length is provided, cut off author list string and add et al.
  if (maxLength && author_list.length > maxLength) {
    return author_list.slice(0, maxLength).join(' ') + ' et al';
  }

  return author_list.join(' ');
};
