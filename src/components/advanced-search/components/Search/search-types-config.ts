import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';
import { SchemaDefinitions } from 'scripts/generate-schema-definitions/types';

import { QueryValue } from '../../types';
import { wildcardQueryString } from '../../utils/query-helpers';

/**
 * @interface SearchTypesConfigProps:
 *
 * @id Unique ID for the search type.
 * @label String used for display for the search type. Groups (search types
 * with `options`) have none: only their sub-types are shown.
 * @description Description of the search type. Groups have none either.
 * @example Example of how to use the search type.
 * @additionalInfo Additional warnings/information to be displayed in tooltip.
 * @options Optional list of sub items. If present, this search type will be a dropdown.
 * @isDefault Boolean to indicate if this search type should be the default for the field type.
 * @transformValue Function to transform the value(field, querystring, term, union) using the search type.
 * @shouldDisable Function to determine if the search type should be disabled.
 * @shouldOmit Function to determine if the search type should be omitted.
 */

export interface SearchTypesConfigProps {
  id: string;
  label?: string;
  description?: string;
  example?: string;
  additionalInfo?: string;
  isDefault?: boolean;
  options?: SearchTypesConfigProps[];
  transformValue?: (query: QueryValue) => QueryValue;
  shouldDisable?: (query: Partial<QueryValue>) => boolean;
  shouldOmit?: (query: Partial<QueryValue>) => boolean;
}

// remove any symbols that could impact the transformation

const metadataFields = SCHEMA_DEFINITIONS as SchemaDefinitions;

const SEARCH_TYPES_COPY = ADVANCED_SEARCH_COPY.addTerms.searchTypes;

// Examples are shown one per line (the tooltip preserves line breaks).
const formatExamples = (examples: string[]) => examples.join('\n');

export const SEARCH_TYPES_CONFIG: SearchTypesConfigProps[] = [
  {
    id: '_exists_',
    label: SEARCH_TYPES_COPY.exists.label,
    description: SEARCH_TYPES_COPY.exists.description,
    isDefault: false,
    shouldDisable: queryValue => {
      return !queryValue?.field;
    },
    transformValue: query => {
      /* For "exists" type queries, we want a format of _exists_: {field}, meaning:
       * [field] is set to "_exists_"
       * [term] and [querystring] are set to the field name
       */
      if (query.field === '_exists_' || query.field === '-_exists_') {
        return {
          ...query,
          field: '_exists_',
        };
      }
      return {
        ...query,
        field: '_exists_',
        term: query.field,
        querystring: query.field,
      };
    },
  },
  {
    id: '-_exists_',
    label: SEARCH_TYPES_COPY.notExists.label,
    description: SEARCH_TYPES_COPY.notExists.description,
    isDefault: false,
    shouldDisable: queryValue => {
      return !queryValue.field;
    },
    transformValue: query => {
      /* For "-_exists_" type queries, we want a format of -_exists_: {field}, meaning:
       * [field] is set to "-_exists_"
       * [term] and [querystring] are set to the field name
       */
      if (query.field === '_exists_' || query.field === '-_exists_') {
        return {
          ...query,
          field: '-_exists_',
        };
      }
      return {
        ...query,
        field: '-_exists_',
        term: query.field,
        querystring: query.field,
      };
    },
  },
  {
    id: 'contains',
    label: SEARCH_TYPES_COPY.contains.label,
    description: SEARCH_TYPES_COPY.contains.description,
    isDefault: true,
    shouldOmit: queryValue => {
      if (!queryValue.field) {
        return true;
      }
      const fieldDetails = Object.values(metadataFields).find(field => {
        if (
          queryValue.field === '_exists_' ||
          queryValue.field === '-_exists_'
        ) {
          return field.dotfield === queryValue.querystring;
        }
        return field.dotfield === queryValue.field;
      });

      if (fieldDetails?.enum || fieldDetails?.type === 'date') {
        return false;
      }
      return fieldDetails?.type === 'keyword' || fieldDetails?.type === 'text';
    },

    transformValue: query => {
      if (query.field === '_exists_' || query.field === '-_exists_') {
        return {
          ...query,
          field: query.term as keyof typeof SCHEMA_DEFINITIONS,
        };
      }
      return query;
    },
  },
  {
    id: 'contains-multi',
    shouldOmit: queryValue => {
      if (!queryValue.field) {
        return false;
      }
      const fieldDetails = Object.values(metadataFields).find(field => {
        if (
          queryValue.field === '_exists_' ||
          queryValue.field === '-_exists_'
        ) {
          return field.dotfield === queryValue.querystring;
        }
        return field.dotfield === queryValue.field;
      });

      return (
        !!fieldDetails?.enum?.length ||
        fieldDetails?.type === 'date' ||
        fieldDetails?.type === 'boolean' ||
        fieldDetails?.type === 'unsigned_long' ||
        fieldDetails?.type === 'integer' ||
        fieldDetails?.type === 'double' ||
        fieldDetails?.type === 'float'
      );
    },
    isDefault: true,
    options: [
      {
        id: 'exact',
        label: SEARCH_TYPES_COPY.exact.label,
        description: SEARCH_TYPES_COPY.exact.description,
        isDefault: true,
        example: formatExamples(SEARCH_TYPES_COPY.exact.examples),
        transformValue: query => {
          const qs =
            query.term.charAt(0) === '"' &&
            query.term.charAt(query.term.length - 1) === '"'
              ? query.term.substring(1, query.term.length - 1)
              : query.term;
          return {
            ...query,
            querystring: `"${qs.replace(/"/g, '\\"')}"`,
          };
        },
        shouldOmit: queryValue => {
          if (!queryValue.field) {
            return false;
          }
          const fieldDetails = Object.values(metadataFields).find(field => {
            if (
              queryValue.field === '_exists_' ||
              queryValue.field === '-_exists_'
            ) {
              return field.dotfield === queryValue.querystring;
            }
            return field.dotfield === queryValue.field;
          });

          return (
            !!fieldDetails?.enum?.length ||
            fieldDetails?.type === 'date' ||
            fieldDetails?.type === 'boolean' ||
            fieldDetails?.type === 'unsigned_long' ||
            fieldDetails?.type === 'integer' ||
            fieldDetails?.type === 'double' ||
            fieldDetails?.type === 'float'
          );
        },
      },

      {
        id: 'contains-option',
        label: SEARCH_TYPES_COPY.containsFragment.label,
        description: SEARCH_TYPES_COPY.containsFragment.description,
        example: formatExamples(SEARCH_TYPES_COPY.containsFragment.examples),
        additionalInfo: SEARCH_TYPES_COPY.containsFragment.additionalInfo,
        isDefault: false,
        transformValue: query => {
          return {
            ...query,
            querystring: wildcardQueryString({
              value: query.querystring || query.term,
              field: query.field,
            }),
          };
        },
        shouldOmit: queryValue => {
          if (!queryValue.field) {
            return false;
          }
          const fieldDetails = Object.values(metadataFields).find(field => {
            if (
              queryValue.field === '_exists_' ||
              queryValue.field === '-_exists_'
            ) {
              return field.dotfield === queryValue.querystring;
            }
            return field.dotfield === queryValue.field;
          });

          return (
            !!fieldDetails?.enum?.length ||
            fieldDetails?.type === 'date' ||
            fieldDetails?.type === 'boolean' ||
            fieldDetails?.type === 'unsigned_long' ||
            fieldDetails?.type === 'integer' ||
            fieldDetails?.type === 'double' ||
            fieldDetails?.type === 'float'
          );
        },
      },

      {
        id: 'starts-with',
        label: SEARCH_TYPES_COPY.startsWith.label,
        description: SEARCH_TYPES_COPY.startsWith.description,
        example: formatExamples(SEARCH_TYPES_COPY.startsWith.examples),
        isDefault: false,
        transformValue: query => {
          return {
            ...query,
            querystring: wildcardQueryString({
              value: query.querystring || query.term,
              field: query.field,
              wildcard: 'end',
            }),
          };
        },
        shouldOmit: queryValue => {
          if (!queryValue.field) {
            return false;
          }

          const fieldDetails = Object.values(metadataFields).find(field => {
            if (
              queryValue.field === '_exists_' ||
              queryValue.field === '-_exists_'
            ) {
              return field.dotfield === queryValue.querystring;
            }
            return field.dotfield === queryValue.field;
          });
          return (
            !!fieldDetails?.enum?.length ||
            fieldDetails?.type === 'date' ||
            fieldDetails?.type === 'boolean' ||
            fieldDetails?.type === 'unsigned_long' ||
            fieldDetails?.type === 'integer' ||
            fieldDetails?.type === 'double' ||
            fieldDetails?.type === 'float'
          );
        },
      },

      {
        id: 'ends-with',
        label: SEARCH_TYPES_COPY.endsWith.label,
        description: SEARCH_TYPES_COPY.endsWith.description,
        example: formatExamples(SEARCH_TYPES_COPY.endsWith.examples),
        isDefault: false,
        transformValue: query => {
          return {
            ...query,
            querystring: wildcardQueryString({
              value: query.querystring || query.term,
              field: query.field,
              wildcard: 'start',
            }),
          };
        },
        shouldOmit: queryValue => {
          if (!queryValue.field) {
            return false;
          }
          const fieldDetails = Object.values(metadataFields).find(field => {
            if (
              queryValue.field === '_exists_' ||
              queryValue.field === '-_exists_'
            ) {
              return field.dotfield === queryValue.querystring;
            }
            return field.dotfield === queryValue.field;
          });

          return (
            !!fieldDetails?.enum?.length ||
            fieldDetails?.type === 'date' ||
            fieldDetails?.type === 'boolean' ||
            fieldDetails?.type === 'unsigned_long' ||
            fieldDetails?.type === 'integer' ||
            fieldDetails?.type === 'double' ||
            fieldDetails?.type === 'float'
          );
        },
      },
    ],
  },
];
