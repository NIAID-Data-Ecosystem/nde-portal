import GLOBAL_COPY from 'configs/content/global.json';

export type APIResourceType =
  | 'Dataset'
  | 'ResourceCatalog'
  | 'ComputationalTool'
  | 'Sample'
  | 'DataCollection';

const API_RESOURCE_TYPES: string[] = [
  'Dataset',
  'ComputationalTool',
  'ResourceCatalog',
  'Sample',
  'DataCollection',
] satisfies APIResourceType[];

/**
 * Whether the schema defines terminology for a type. The schema helpers fall
 * back to any type, so check a type that may be another one (Disease,
 * ProgramCollection, a missing type) before looking text up for it.
 */
export const isAPIResourceType = (
  type?: string | null,
): type is APIResourceType => !!type && API_RESOURCE_TYPES.includes(type);

export type CollectionType =
  | 'Knowledge Base'
  | 'Ontology'
  | 'Terminology'
  | 'Database'
  | 'Dataset'
  | 'Metadata Catalog'
  | 'Archive'
  | 'Cloud Ecosystem'
  | 'Corpus'
  | 'Repository'
  | 'Controlled Vocabulary'
  | 'Registry'
  | 'Data Dictionary'
  | 'Data Mart'
  | 'Data Warehouse'
  | 'Data Store'
  | 'Data Collection'
  | 'Portal'
  | 'Program Collection';

const RESOURCE_TYPES = GLOBAL_COPY.resourceTypes;

// Labels by lowercased `@type`: matching ignores case, so `ResourceCatalog`
// and `WebSite` match the `resourceCatalog` and `webSite` keys.
const LABELS_BY_TYPE: Record<string, string> = Object.fromEntries(
  Object.entries(RESOURCE_TYPES).map(([type, label]) => [
    type.toLowerCase(),
    label,
  ]),
);

interface FormatResourceTypeOptions {
  /**
   * What a missing or unlisted type shows: the "Other" label (the default), or
   * the type as sent (`'type'`), for the external types of related works.
   */
  fallback?: 'other' | 'type';
}

/**
 * A `@type` as a label, from `global.json` → `resourceTypes`: the portal's own
 * types, and the external types that only related works carry (Scholarly
 * Article, Creative Work, …).
 */
export const formatAPIResourceTypeForDisplay = (
  type: string | null | undefined,
  { fallback = 'other' }: FormatResourceTypeOptions = {},
): string => {
  const label = type ? LABELS_BY_TYPE[type.toLowerCase()] : undefined;
  if (label) return label;
  return fallback === 'type' && type ? type : RESOURCE_TYPES.other;
};

// Format the dataset type (if changed for display) to the @type accepted in the API
export const formatResourceTypeForAPI = (
  str: string,
): APIResourceType | string => {
  if (str.toLowerCase() === 'dataset') {
    return 'Dataset';
  } else if (
    str.toLowerCase() === 'resourcecatalog' ||
    str.toLowerCase() === 'resource catalog'
  ) {
    return 'ResourceCatalog';
  } else if (
    str.toLowerCase() === 'computationaltool' ||
    str.toLowerCase() === 'computational tool'
  ) {
    return 'ComputationalTool';
  } else {
    return str;
  }
};
