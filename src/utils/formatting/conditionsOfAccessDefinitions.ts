import type { AccessTypes } from 'src/utils/api/types';
import { getEnumDefinitions } from 'src/utils/schema-definitions';

import { formatConditionsOfAccess } from './formatConditionsOfAccess';
import { APIResourceType, isAPIResourceType } from './formatResourceType';
import FORMATTING_COPY from './formatting-copy.json';

/*
Conditions of Access text from the schema, under the names the portal shows
(Restricted → Controlled, Closed → Registered, as formatConditionsOfAccess maps
them). The names are an approved, portal-wide exception to showing schema text
as written (developer, 2026-12-22).

Kept out of formatConditionsOfAccess.ts, the React-free entry the API
formatters and Node scripts load, so they don't pull in the schema file.
*/

/** The schema text with the access names the portal shows. */
export const withAccessDisplayNames = (text: string) =>
  text.replace(
    /\b(Restricted|Closed)\b/g,
    name => formatConditionsOfAccess(name) ?? name,
  );

// Display names back to the API enum values the schema defines them for.
const API_ACCESS_VALUES: Partial<Record<AccessTypes, string>> = {
  Controlled: 'Restricted',
  Registered: 'Closed',
};

// Values the schema's enum doesn't list, so its definitions can't be read:
// copy until the source adds them.
const MISSING_IN_SCHEMA: Partial<Record<AccessTypes, string>> = {
  Varied: FORMATTING_COPY.conditionsOfAccess.descriptions.varied,
  Unknown: FORMATTING_COPY.conditionsOfAccess.descriptions.unknown,
};

/**
 * Definition for a displayed access value: the schema's enum definition for the
 * record's type. A value the type doesn't define (Embargoed for
 * ResourceCatalog) uses Dataset's; Varied and Unknown use copy. Types the
 * schema doesn't know get no definition.
 */
export const getAccessDefinition = (
  value: AccessTypes,
  type: APIResourceType,
): string => {
  if (!isAPIResourceType(type)) return '';
  const apiValue = API_ACCESS_VALUES[value] ?? value;
  const define = (type: APIResourceType) =>
    getEnumDefinitions('conditionsOfAccess', { type })[apiValue];

  return define(type) ?? define('Dataset') ?? MISSING_IN_SCHEMA[value] ?? '';
};
