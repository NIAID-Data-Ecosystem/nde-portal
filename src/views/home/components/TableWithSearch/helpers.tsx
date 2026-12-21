import GLOBAL_COPY from 'configs/content/global.json';
import type { AccessTypes } from 'src/utils/api/types';
import {
  formatConditionsOfAccess,
  getConditionsOfAccessTooltip,
} from 'src/utils/formatting/formatConditionsOfAccess';
import { getEnumDefinitions } from 'src/utils/schema-definitions';

import { TableData } from '.';

// The table lists repositories and resource catalogs.
export const SCHEMA_TYPE = 'ResourceCatalog';

/*
Conditions of Access on home: an approved exception (developer, 2026-12-21).
The filter description and the badge tooltips use the ResourceCatalog schema
text under the names the options and badges show (Restricted → Controlled,
Closed → Registered, as formatConditionsOfAccess maps them).
*/

/** The schema text with the access names the table shows. */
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
 * Badge tooltip for a displayed access value: the ResourceCatalog enum
 * definition. Values it doesn't define (Embargoed; Varied and Unknown, which
 * the schema's enum doesn't list) keep the shared tooltip (developer,
 * 2026-12-21).
 */
export const getAccessDefinition = (value: AccessTypes) =>
  getEnumDefinitions('conditionsOfAccess', { type: SCHEMA_TYPE })[
    API_ACCESS_VALUES[value] ?? value
  ] ?? getConditionsOfAccessTooltip(value);

export const formatTypeName = (type: TableData['type'][number]) => {
  return type;
};

export const formatDomainName = (domain: TableData['domain']) => {
  if (!domain) {
    return [];
  }
  const domains = Array.isArray(domain) ? domain : [domain];
  return domains.map(domain => {
    const type_lower = domain.toLowerCase();
    if (type_lower === 'iid') {
      return GLOBAL_COPY.researchDomains.iid.label;
    } else if (type_lower === 'generalist') {
      return GLOBAL_COPY.researchDomains.generalist.label;
    } else {
      return domain.charAt(0).toUpperCase() + domain.slice(1);
    }
  });
};

export const getFilterData = <T extends keyof TableData>({
  data,
  property,
  formatName,
}: {
  data: TableData[];
  property: T;
  formatName?: (value: any) => string;
}) => {
  return data.reduce((acc, item) => {
    const value = item[property];
    if (value) {
      if (Array.isArray(value)) {
        value.forEach(v => {
          const existingEntry = acc.find(a => {
            return a.value.toLowerCase() === v.toLowerCase();
          });
          if (!existingEntry) {
            // Add new entry for this unique value
            acc.push({
              name: formatName ? formatName(v) : v,
              property,
              value: v,
              count: 1,
            });
          } else {
            // Increment count for existing entry
            existingEntry!.count++;
          }
        });
      } else {
        // Check if this value is already accounted for
        const existingEntry = acc.find(
          a => a.value.toLowerCase() === value.toLowerCase(),
        );
        if (!existingEntry) {
          // Add new entry for this unique value
          acc.push({
            name: formatName ? formatName(value) : value,
            property,

            value: value,
            count: 1,
          });
        } else {
          // Increment count for existing entry
          existingEntry!.count++;
        }
      }
    }
    return acc;
  }, [] as { name: string; property: string; value: string; count: number }[]);
};
