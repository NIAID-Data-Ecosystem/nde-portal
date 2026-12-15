import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';
import { capitalize, has, isPlainObject, uniqBy } from 'lodash';
import { SchemaDefinitions } from 'scripts/generate-schema-definitions/types';
import { formatText } from 'src/components/rich-text';
import { SHOW_FILTER_SPECIFIED_UNSPECIFIED_LABELS } from 'src/utils/feature-flags';
import {
  APIResourceType,
  formatAPIResourceTypeForDisplay,
} from 'src/utils/formatting/formatResourceType';

import FILTERS_COPY from '../../filters-copy.json';
import {
  FilterConfig,
  SelectedFilterType,
  SelectedFilterValueType,
} from '../../types';
import { OR_FILTER_KEY } from '../../utils/query-string';
import { TagInfo } from '.';

// Constants
const DISPLAY_NAME_SEPARATOR = ' | ';
const DATE_FILTER_KEY = 'date';
const EXISTS_PREFIX = '_exists_';
export const NOT_EXISTS_PREFIX = '-_exists_';
const RAW_SUFFIX = /\.raw$/;

const schema = SCHEMA_DEFINITIONS as SchemaDefinitions;

// Type guards
const isStringValue = (value: unknown): value is string =>
  typeof value === 'string';

export const isObjectValue = (
  value: unknown,
): value is Record<string, unknown> => isPlainObject(value);

export const coerceTagValues = (values: unknown): SelectedFilterValueType[] => {
  if (Array.isArray(values)) {
    return values;
  }

  if (typeof values === 'string') {
    return values ? [values] : [];
  }

  if (isObjectValue(values)) {
    return [values as { [key: string]: string[] }];
  }

  return [];
};

const isDateRangeValues = (
  values: SelectedFilterValueType[],
): values is [string, string] =>
  values.length === 2 && isStringValue(values[0]) && isStringValue(values[1]);

// Helper Functions

// Formats a display name with common and scientific names
const formatDisplayName = (value: string): string => {
  if (!value.includes(DISPLAY_NAME_SEPARATOR)) {
    return value;
  }

  const [commonName, scientificName] = value.split(DISPLAY_NAME_SEPARATOR);
  return `${capitalize(scientificName)} (${capitalize(commonName)})`;
};

// Formats a date range for display
const formatDateRange = (startDate: string, endDate: string): string =>
  formatText(FILTERS_COPY.tags.dateRange, { start: startDate, end: endDate });

// Applies custom label transformation from filter config
const applyConfigTransform = (value: string, config?: FilterConfig): string => {
  if (!config?.transformData) {
    return value;
  }

  return config.transformData({ term: value, count: 0 })?.label || value;
};

// Controls how a selected filter is displayed in the tag
export const getDisplayValue = (
  key: string,
  value: string | SelectedFilterValueType,
  values: SelectedFilterValueType[],
  index: number,
  config?: FilterConfig,
): string => {
  // Handle object values (exists/not exists queries)
  if (isObjectValue(value)) {
    const objectKey = Object.keys(value)[0];
    const isNotExists = objectKey?.startsWith(NOT_EXISTS_PREFIX);
    if (SHOW_FILTER_SPECIFIED_UNSPECIFIED_LABELS) {
      return isNotExists
        ? FILTERS_COPY.existsOptions.unspecified
        : FILTERS_COPY.existsOptions.specified;
    }
    return isNotExists ? FILTERS_COPY.tags.none : FILTERS_COPY.tags.any;
  }

  // Handle date ranges (skip subsequent values in range)

  if (key === DATE_FILTER_KEY && isDateRangeValues(values)) {
    return index === 0 ? formatDateRange(values[0], values[1]) : '';
  }

  // Handle string values
  if (isStringValue(value)) {
    // Format display names
    if (key.includes('displayName')) {
      return formatDisplayName(value);
    }
    if (config?.transformData) {
      return applyConfigTransform(value, config);
    }
    // Apply type formatting for @type filters
    if (key === '@type') {
      return formatAPIResourceTypeForDisplay(value as APIResourceType);
    }
  }

  return String(value);
};

// Checks if a filter represents a date exists/not exists query
const stripDateExistsQuery = (values: SelectedFilterValueType[]) => {
  return values.filter(
    value =>
      !isObjectValue(value) &&
      !has(value, EXISTS_PREFIX) &&
      !has(value, NOT_EXISTS_PREFIX),
  );
};

// Creates a tag info object for a date range
const createDateRangeTag = (
  key: string,
  name: string,
  values: [string, string],
): TagInfo => ({
  key: `${key}-range`,
  filterKey: key,
  name,
  value: values,
  displayValue: formatDateRange(values[0], values[1]),
});

// Creates tag info objects for individual filter values
const createValueTags = (
  key: string,
  name: string,
  values: unknown,
  config?: FilterConfig,
): TagInfo[] => {
  const tagValues = coerceTagValues(values);
  if (tagValues.length === 0) {
    return [];
  }

  return tagValues
    .map((rawValue, index): TagInfo | null => {
      const displayValue = getDisplayValue(
        key,
        rawValue,
        tagValues,
        index,
        config,
      );

      if (!displayValue) {
        return null;
      }

      return {
        key: `${key}-${index}`,
        filterKey: key,
        name,
        value: rawValue,
        displayValue,
      };
    })
    .filter((tag): tag is TagInfo => tag !== null);
};

// Creates tags for a cross-field OR group (`OR_FILTER_KEY`): one per value of
// each field in the group, so e.g.
// `[{ 'includedInDataCatalog.name': ['acd@NIAID'] },
//   { 'includedInDataCatalog.name': ['Data Discovery Engine (DDE)'], _id: [..] }]`
// renders as "Sources: acd@NIAID", "Sources: Data Discovery Engine (DDE)" and
// "ID: ..". Fields that aren't in the filter list are labelled from the schema
// definitions. Each tag is keyed by its field so removing it updates the group
// the same way unchecking the facet's checkbox does.
const createOrGroupTags = (
  values: SelectedFilterValueType[],
  configMap: Record<string, FilterConfig>,
): TagInfo[] => {
  const entries = values.filter((v): v is { [key: string]: string[] } =>
    isObjectValue(v),
  );

  const tags = entries.flatMap(entry =>
    Object.entries(entry).flatMap(([field, fieldValues]) =>
      createValueTags(
        field,
        generateTagName(field, configMap[field]),
        fieldValues,
        configMap[field],
      ).map(tag => ({
        ...tag,
        key: `${OR_FILTER_KEY}-${field}-${JSON.stringify(tag.value)}`,
      })),
    ),
  );

  return uniqBy(tags, 'key');
};

// Exported functions

// Generates a human-readable name for a filter key. Keys not in the filter list
// fall back to the schema definition's name; schema definitions are keyed
// without the `.raw` keyword suffix, so e.g. `sdPublisher.name.raw` resolves to
// "SDPublisher Name".
export const generateTagName = (key: string, config?: FilterConfig): string => {
  if (key === '_id') {
    return FILTERS_COPY.tags.idName;
  }
  return (
    config?.name ??
    schema?.[key]?.name ??
    schema?.[key.replace(RAW_SUFFIX, '')]?.name ??
    key
  );
};

// Generates a flat list of tag metadata objects from selected filters
export const generateTags = (
  selectedFilters: SelectedFilterType,
  configMap: Record<string, FilterConfig>,
): TagInfo[] => {
  return Object.entries(selectedFilters).flatMap(([key, values]) => {
    const config = configMap[key];
    const name = generateTagName(key, config);
    const tagValues = coerceTagValues(values);

    if (tagValues.length === 0) {
      return [];
    }

    // Handle a cross-field OR group's facet values
    if (key === OR_FILTER_KEY) {
      return createOrGroupTags(tagValues, configMap);
    }

    // Handle date ranges as a single tag
    if (key === DATE_FILTER_KEY) {
      const cleanedDateValues = stripDateExistsQuery(tagValues);

      // The "no date" option rides on the range's tag: removing the range
      // removes it too. Without a range or date, it narrows the results on its
      // own ("Specified" = only resources with a date), so it gets its own tag.
      if (cleanedDateValues?.length === 0) {
        return createValueTags(key, name, tagValues, config);
      }

      if (isDateRangeValues(cleanedDateValues)) {
        return [createDateRangeTag(key, name, cleanedDateValues)];
      }
      // If not a range, fall through to create individual tags
      return createValueTags(key, name, cleanedDateValues, config);
    }

    // Handle all other filters
    return createValueTags(key, name, values, config);
  });
};

export interface TagGroup {
  /** The filter the group's tags belong to, removed and cleared through. */
  filterKey: string;
  name: string;
  tags: TagInfo[];
}

// Groups tags by filter, in the order each filter's first tag appears. A
// field's values inside an `_or` group join the field's own group, as they
// share its checkboxes and its Clear in the panel.
export const groupTags = (tags: TagInfo[]): TagGroup[] => {
  const groups = new Map<string, TagGroup>();
  tags.forEach(tag => {
    const group = groups.get(tag.filterKey);
    if (group) {
      group.tags.push(tag);
    } else {
      groups.set(tag.filterKey, {
        filterKey: tag.filterKey,
        name: tag.name,
        tags: [tag],
      });
    }
  });
  return Array.from(groups.values());
};
