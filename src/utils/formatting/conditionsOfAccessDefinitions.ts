import type { AccessTypes } from 'src/utils/api/types';
import { getEnumDefinitions } from 'src/utils/schema-definitions';

import {
  formatConditionsOfAccess,
  getConditionsOfAccessTooltip,
} from './formatConditionsOfAccess';

/*
Conditions of Access text from the ResourceCatalog schema, under the names the
portal shows (Restricted → Controlled, Closed → Registered, as
formatConditionsOfAccess maps them). An approved exception to showing schema
text as written, on the home table (developer, 2026-12-21) and the repository
matcher (developer, 2026-12-21): both list repositories and resource catalogs.

Kept out of formatConditionsOfAccess.ts, the React-free entry the API
formatters and Node scripts load, so they don't pull in the schema file.
*/

const SCHEMA_TYPE = 'ResourceCatalog';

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

/**
 * Definition for a displayed access value: the ResourceCatalog enum
 * definition. Values it doesn't define (Embargoed; Varied and Unknown, which
 * the schema's enum doesn't list) keep the shared tooltip (developer,
 * 2026-12-21).
 */
export const getAccessDefinition = (value: AccessTypes) =>
  getEnumDefinitions('conditionsOfAccess', { type: SCHEMA_TYPE })[
    API_ACCESS_VALUES[value] ?? value
  ] ?? getConditionsOfAccessTooltip(value);
