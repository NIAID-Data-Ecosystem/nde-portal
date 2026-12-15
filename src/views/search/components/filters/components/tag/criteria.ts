import { isEqual, uniq, uniqWith, upperFirst } from 'lodash';
import { formatText } from 'src/components/rich-text';

import FILTERS_COPY from '../../filters-copy.json';
import {
  FilterConfig,
  SelectedFilterType,
  SelectedFilterValueType,
} from '../../types';
import { OR_FILTER_KEY } from '../../utils/query-string';
import {
  coerceTagValues,
  generateTagName,
  getDisplayValue,
  isObjectValue,
  NOT_EXISTS_PREFIX,
} from './utils';

/**
 * One of the clauses `queryFilterObject2String` AND-s together, in words. The
 * results match every criterion.
 */
export interface FilterCriterion {
  key: string;
  /** The filter's name, or a cross-field OR group's names ("Sources or ID"). */
  name: string;
  /** The filter's selections as one sentence, OR-ed. */
  description?: string;
  /** A cross-field OR group's alternatives, of which a result matches one. */
  alternatives?: string[];
}

type OrGroupEntry = Record<string, SelectedFilterValueType[]>;

// "a, b, or c" and "a and b". The portal is in US English.
const orList = new Intl.ListFormat('en-US', { type: 'disjunction' });
const andList = new Intl.ListFormat('en-US', { type: 'conjunction' });

// Lower-cases a filter name's Title Case words so it reads inside a sentence
// ("Pathogen Species" → "pathogen species"). Acronyms such as "ID" keep their
// capitals.
const toInlineName = (name: string): string =>
  name.replace(/\b[A-Z][a-z]+\b/g, word => word.toLowerCase());

const toSentence = (text: string): string =>
  text.endsWith('.') ? text : `${text}.`;

// One field's selections, OR-ed: "Enterovirus, Klebsiella, or no specified
// pathogen species". Values read as their tags do, and Specified/Unspecified
// as phrases built from the filter's name, after the values.
const describeValues = (
  key: string,
  values: SelectedFilterValueType[],
  configMap: Record<string, FilterConfig>,
): string => {
  const config = configMap[key];
  const name = toInlineName(generateTagName(key, config));
  const strings = values.filter((v): v is string => typeof v === 'string');

  const valuePhrases = strings
    .map((value, index) => getDisplayValue(key, value, strings, index, config))
    .filter(Boolean);

  const existsPhrases = uniq(
    values
      .filter(isObjectValue)
      .map(value =>
        Object.keys(value)[0]?.startsWith(NOT_EXISTS_PREFIX)
          ? FILTERS_COPY.filterLogic.unspecified
          : FILTERS_COPY.filterLogic.specified,
      ),
  ).map(template => formatText(template, { name }));

  const phrases = [...valuePhrases, ...existsPhrases];
  // Specified/Unspecified phrases start in lower case, so capitalize one that
  // starts the sentence. Values keep their own case ("mRNA").
  if (valuePhrases.length === 0 && phrases.length > 0) {
    phrases[0] = upperFirst(phrases[0]);
  }
  return orList.format(phrases);
};

// The fields of an `_or` entry that hold a value.
const getEntryFields = (entry: OrGroupEntry): string[] =>
  Object.keys(entry).filter(field => coerceTagValues(entry[field]).length > 0);

// A cross-field OR group: `(a:("x") OR b:("y"))`, AND-ed with the rest like
// any other clause. An entry with several fields AND-s them.
const describeOrGroup = (
  values: SelectedFilterValueType[],
  configMap: Record<string, FilterConfig>,
): FilterCriterion[] => {
  const entries = values.filter(isObjectValue) as OrGroupEntry[];
  const fields = uniq(entries.flatMap(getEntryFields));
  if (fields.length === 0) return [];

  const nameOf = (field: string) => generateTagName(field, configMap[field]);
  const valuesOf = (field: string) =>
    uniqWith(
      entries.flatMap(entry => coerceTagValues(entry[field])),
      isEqual,
    );

  // A group over one field is that field's values, OR-ed.
  if (fields.length === 1) {
    const [field] = fields;
    return [
      {
        key: OR_FILTER_KEY,
        name: nameOf(field),
        description: toSentence(
          describeValues(field, valuesOf(field), configMap),
        ),
      },
    ];
  }

  const describeField = (field: string, fieldValues: unknown) =>
    formatText(FILTERS_COPY.tags.valueLabel, {
      name: nameOf(field),
      value: describeValues(field, coerceTagValues(fieldValues), configMap),
    });

  // Single-field entries for the same field are merged (OR-ing them is the
  // same as OR-ing their values), at the place the field first appears.
  // Multi-field entries stay whole.
  const alternatives: (string | OrGroupEntry)[] = [];
  entries.forEach(entry => {
    const entryFields = getEntryFields(entry);
    if (entryFields.length > 1) {
      alternatives.push(entry);
    } else if (
      entryFields.length === 1 &&
      !alternatives.includes(entryFields[0])
    ) {
      alternatives.push(entryFields[0]);
    }
  });

  const singleFieldValues = (field: string) =>
    uniqWith(
      entries
        .filter(entry => getEntryFields(entry).length === 1)
        .flatMap(entry => coerceTagValues(entry[field])),
      isEqual,
    );

  return [
    {
      key: OR_FILTER_KEY,
      name: orList.format(uniq(fields.map(nameOf))),
      alternatives: alternatives.map(alternative =>
        typeof alternative === 'string'
          ? describeField(alternative, singleFieldValues(alternative))
          : andList.format(
              getEntryFields(alternative).map(field =>
                describeField(field, alternative[field]),
              ),
            ),
      ),
    },
  ];
};

/**
 * The selected filters as the criteria a result must meet, in words: one per
 * clause the query AND-s, in the order the clauses appear. Within a filter
 * values are OR-ed. Exceptions follow the query: a date range's "no date"
 * option is OR-ed with the range, and an `_or` group is one criterion whose
 * alternatives may span fields.
 */
export const getFilterCriteria = (
  selectedFilters: SelectedFilterType,
  configMap: Record<string, FilterConfig>,
): FilterCriterion[] =>
  Object.entries(selectedFilters).flatMap(([key, rawValues]) => {
    const values = coerceTagValues(rawValues);
    if (values.length === 0) return [];

    if (key === OR_FILTER_KEY) return describeOrGroup(values, configMap);

    const description = describeValues(key, values, configMap);
    if (!description) return [];

    return [
      {
        key,
        name: generateTagName(key, configMap[key]),
        description: toSentence(description),
      },
    ];
  });
