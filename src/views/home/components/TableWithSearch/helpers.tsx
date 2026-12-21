import GLOBAL_COPY from 'configs/content/global.json';

import { TableData } from '.';

// The table lists repositories and resource catalogs.
export const SCHEMA_TYPE = 'ResourceCatalog';

// Conditions of Access shows the ResourceCatalog schema text under the
// display names: see src/utils/formatting/conditionsOfAccessDefinitions.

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
