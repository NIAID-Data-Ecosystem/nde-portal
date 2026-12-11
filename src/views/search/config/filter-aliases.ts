/*
 * Filter keys that links into search use for a value the filter panel selects
 * under a different key. Search reads them as the panel's own selection, so a
 * linked value shows as selected in the panel and its chart, and the filter
 * still lists its other values to add.
 *
 * Keep this module free of app imports: the saved-search helpers use it as
 * well as the search page.
 */
import { isEqual, uniqWith } from 'lodash';

/** Link filter key → the filter `property` that selects the same values. */
export const FILTER_KEY_ALIASES: Readonly<Record<string, string>> = {
  // Program collection and disease pages link with `sourceOrganization.name`.
  // The Program Collection filter uses its keyword subfield, which matches
  // the same records.
  'sourceOrganization.name': 'sourceOrganization.name.raw',
};

const toArray = (values: unknown): unknown[] =>
  Array.isArray(values) ? values : values == null ? [] : [values];

// An "Any"/"No" value names the field it checks, e.g.
// `{ _exists_: ['sourceOrganization.name'] }`, so it moves to the new key too.
const renameField = (value: unknown, from: string, to: string): unknown =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value).map(([key, fields]) => [
          key,
          toArray(fields).map(field => (field === from ? to : field)),
        ]),
      )
    : value;

/**
 * Moves the values held under an alias key (see FILTER_KEY_ALIASES) onto the
 * filter property it stands for, merged with any values already there.
 * Returns `filters` itself when it holds no alias key.
 */
export const normalizeFilterAliases = <T extends Record<string, any>>(
  filters: T,
): T => {
  const aliases = Object.keys(filters).filter(key =>
    Object.prototype.hasOwnProperty.call(FILTER_KEY_ALIASES, key),
  );
  if (aliases.length === 0) return filters;

  const result: Record<string, any> = { ...filters };
  aliases.forEach(alias => {
    const property = FILTER_KEY_ALIASES[alias];
    const moved = toArray(filters[alias]).map(value =>
      renameField(value, alias, property),
    );
    result[property] = uniqWith(
      [...toArray(result[property]), ...moved],
      isEqual,
    );
    delete result[alias];
  });
  return result as T;
};
