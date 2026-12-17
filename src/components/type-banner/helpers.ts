import { FormattedResource } from 'src/utils/api/types';
import { SHOW_PROGRAM_RESOURCE_UI } from 'src/utils/feature-flags';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import {
  getEnumDefinitions,
  getSchemaDefinition,
} from 'src/utils/schema-definitions';

// The collectionType that marks a ResourceCatalog as a program collection,
// also used as the label for program collection banners.
export const PROGRAM_COLLECTION_TYPE = 'Program Collection';

// Whether a record's collectionType includes "Program Collection".
// collectionType may be a single value or a list.
export const isProgramCollectionType = (
  collectionType?: string | string[] | null,
): boolean =>
  collectionType != null &&
  [collectionType].flat().includes(PROGRAM_COLLECTION_TYPE);

// Whether a resource gets the "Program Collection" treatment: a
// ResourceCatalog whose collectionType is "Program Collection", shown only
// when SHOW_PROGRAM_RESOURCE_UI is enabled.
export const isProgramCollectionResource = (
  resource?: Partial<Pick<FormattedResource, '@type'>> & {
    collectionType?: string | string[] | null;
  },
): boolean =>
  SHOW_PROGRAM_RESOURCE_UI &&
  resource?.['@type'] === 'ResourceCatalog' &&
  isProgramCollectionType(resource.collectionType);

// `label` fills the skewed type label; `banner` is the strip behind it.
export const getTypeColors = (
  type?: string,
  { isRetired = false, isProgramCollection = false } = {},
) => {
  // Retired catalogs and program collections override the per-type colours.
  if (isRetired) return { label: 'gray.600', banner: 'gray.300' };
  if (isProgramCollection) return { label: 'cyan.900', banner: 'cyan.600' };

  const t = type?.toLowerCase() ?? '';
  if (t === 'dataset') return { label: 'info', banner: 'niaid.500' };
  if (t === 'resourcecatalog') {
    return { label: 'primary.500', banner: 'primary.700' };
  }
  if (t.includes('tool') || t.includes('software')) {
    return { label: 'primary.800', banner: 'niaid.500' };
  }
  if (t === 'datacollection') return { label: 'blue.800', banner: 'blue.300' };
  if (t === 'disease') return { label: 'purple.600', banner: 'purple.800' };
  return { label: 'niaid.500', banner: 'niaid.500' };
};

// The types the schema defines `@type` for. The schema helpers fall back to any
// type, so anything else (Disease, ProgramCollection, a missing type) is
// filtered out here and gets no tooltip.
const API_RESOURCE_TYPES: string[] = [
  'Dataset',
  'ComputationalTool',
  'ResourceCatalog',
  'Sample',
  'DataCollection',
] satisfies APIResourceType[];

// Tooltip text for the banner, if the schema defines any: for program
// collections, the "Program Collection" collectionType definition; otherwise
// the `@type` definition for the resource type.
export const getTypeDefinition = (
  type?: string,
  { isProgramCollection = false } = {},
): string | undefined => {
  if (isProgramCollection) {
    return getEnumDefinitions('collectionType', { type: 'ResourceCatalog' })[
      PROGRAM_COLLECTION_TYPE
    ];
  }
  if (!type || !API_RESOURCE_TYPES.includes(type)) return undefined;
  return getSchemaDefinition('@type', { type: type as APIResourceType });
};
