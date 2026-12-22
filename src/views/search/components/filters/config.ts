import GLOBAL_COPY from 'configs/content/global.json';
import { formatText } from 'src/components/rich-text';
import {
  SHOW_CONTENT_TYPE_RESOURCE_TYPE_MATCHING,
  SHOW_DATA_COLLECTIONS_TAB,
  SHOW_SAMPLES_TAB,
} from 'src/utils/feature-flags';
import { withAccessDisplayNames } from 'src/utils/formatting/conditionsOfAccessDefinitions';
import {
  formatConditionsOfAccess,
  transformConditionsOfAccessLabel,
} from 'src/utils/formatting/formatConditionsOfAccess';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import { formatTermLabel } from 'src/utils/formatting/formatTermLabel';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';
import {
  CONTENT_TYPE_ABOUT_FIELD,
  getFacetProperties,
  getRequestedFacetProperties,
} from 'src/views/search/config/content-type';

import FILTERS_COPY from './filters-copy.json';
import { ChartConfig, FilterCategory, FilterConfig } from './types';

/*
A filter's name and hover description: the schema property's label
(`alternateName`) and definition (`abstract`), for the resource type the
filter belongs to. Shared / Dataset filters use Dataset, Computational Tool
filters ComputationalTool and Sample filters Sample; Content Type uses `about`
for ResourceCatalog (developer, 2026-12-11).
*/
const fromSchema = (property: string, type: APIResourceType) => ({
  name: getSchemaLabel(property, { type, casing: 'title' }) ?? '',
  description: getSchemaDefinition(property, { type }) ?? '',
});

/**
 * Default chart configuration for bar and pie visualizations
 */
const DEFAULT_BAR_PIE_CHART: ChartConfig = {
  availableOptions: ['bar', 'pie'],
  defaultOption: 'pie',
  bar: { minPercent: 0.0001, maxItems: 10 },
  pie: { minPercent: 0.01 },
};

/**
 * Simplified filter configuration array.
 * Order matters - filters will be rendered in this order.
 */
export const FILTER_CONFIGS: FilterConfig[] = [
  {
    id: 'date',
    ...fromSchema('date', 'Dataset'),
    property: 'date',
    queryType: 'histogram',
    isDefaultOpen: true,
    chart: {
      availableOptions: ['histogram'],
      defaultOption: 'histogram',
    },
    category: 'sharedDataset',
    tabIds: ['d', 'ct'],
  },
  {
    id: 'includedInDataCatalog',
    ...fromSchema('includedInDataCatalog', 'Dataset'),
    property: 'includedInDataCatalog.name',
    queryType: 'source',
    groupBy: [
      {
        property: 'IID',
        label: formatText(FILTERS_COPY.sourceGroups.label, {
          label: GLOBAL_COPY.researchDomains.iid.label,
        }),
      },
      {
        property: 'Generalist',
        label: formatText(FILTERS_COPY.sourceGroups.label, {
          label: GLOBAL_COPY.researchDomains.generalist.label,
        }),
      },
    ],
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d', 'ct'],
    transformData: (item: { count: number; term: string; label?: string }) => ({
      ...item,
      label: item.term,
    }),
  },
  {
    id: 'sourceOrganization.name',
    ...fromSchema('sourceOrganization', 'Dataset'),
    // Links into search filter on `sourceOrganization.name`, which search
    // reads as this filter's selection (see FILTER_KEY_ALIASES).
    property: 'sourceOrganization.name.raw',
    queryType: 'facet',
    showMissing: false,
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d', 'ct'],
  },
  {
    id: 'healthCondition.name.raw',
    ...fromSchema('healthCondition', 'Dataset'),
    property: 'healthCondition.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d'],
  },
  {
    id: 'infectiousAgent.displayName.raw',
    ...fromSchema('infectiousAgent', 'Dataset'),
    property: 'infectiousAgent.displayName.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d'],
  },
  {
    id: 'species.displayName.raw',
    ...fromSchema('species', 'Dataset'),
    property: 'species.displayName.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d'],
  },
  {
    id: 'funding.funder.name.raw',
    ...fromSchema('funding', 'Dataset'),
    property: 'funding.funder.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d', 'ct'],
  },
  {
    id: 'conditionsOfAccess',
    ...fromSchema('conditionsOfAccess', 'Dataset'),
    // Approved exception: the schema abstract with the names the options show
    // (Controlled, Registered; developer, 2026-12-22).
    description: withAccessDisplayNames(
      fromSchema('conditionsOfAccess', 'Dataset').description,
    ),
    property: 'conditionsOfAccess',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    transformData: (item: { count: number; term: string; label?: string }) => ({
      ...item,
      label:
        transformConditionsOfAccessLabel(
          formatConditionsOfAccess(item.label || item.term),
        ) || '',
    }),
    category: 'sharedDataset',
    tabIds: ['d', 'ct'],
  },
  {
    id: 'variableMeasured.name.raw',
    ...fromSchema('variableMeasured', 'Dataset'),
    property: 'variableMeasured.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d'],
  },
  {
    id: 'measurementTechnique.name.raw',
    ...fromSchema('measurementTechnique', 'Dataset'),
    property: 'measurementTechnique.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d'],
  },
  {
    id: 'topicCategory.name.raw',
    ...fromSchema('topicCategory', 'Dataset'),
    property: 'topicCategory.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sharedDataset',
    tabIds: ['d', 'ct'],
  },
  {
    // Content Type uses both `about` and `exampleOfWork.about`.
    // See MERGED_FILTER_FIELDS for the corresponding merged-filter
    // configuration.
    // These fields are only present on ResourceCatalog and DataCollection
    // records, so their facet counts are already limited to those
    // record types.
    id: CONTENT_TYPE_ABOUT_FIELD,
    ...fromSchema('about', 'ResourceCatalog'),
    property: CONTENT_TYPE_ABOUT_FIELD,
    queryType: 'facet',
    // `missing` would count all records without either field, including
    // datasets that cannot have a Content Type. Hide it because
    // "No content type" is not a useful option for this filter.
    showMissing: false,
    chart: DEFAULT_BAR_PIE_CHART,
    // Facets contain the indexed `name` value (e.g., "MolecularSequence"),
    // while cards and tables display `about.displayName`. Format the
    // facet term here so the filter, tag, chart, cards, and table use
    // the same label.
    transformData: (item: { count: number; term: string; label?: string }) => ({
      ...item,
      label: formatTermLabel(item.label || item.term),
    }),
    category: 'sharedDataset',
    tabIds: ['d', 'dc'],
  },
  {
    id: 'applicationCategory.raw',
    ...fromSchema('applicationCategory', 'ComputationalTool'),
    property: 'applicationCategory.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'computationalTool',
    tabIds: ['ct'],
  },
  {
    id: 'operatingSystem.raw',
    ...fromSchema('operatingSystem', 'ComputationalTool'),
    property: 'operatingSystem.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'computationalTool',
    tabIds: ['ct'],
  },
  {
    id: 'programmingLanguage.raw',
    ...fromSchema('programmingLanguage', 'ComputationalTool'),
    property: 'programmingLanguage.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'computationalTool',
    tabIds: ['ct'],
  },
  {
    id: 'featureList.name.raw',
    ...fromSchema('featureList', 'ComputationalTool'),
    property: 'featureList.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'computationalTool',
    tabIds: ['ct'],
  },
  {
    id: 'input.name.raw',
    ...fromSchema('input', 'ComputationalTool'),
    property: 'input.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'computationalTool',
    tabIds: ['ct'],
  },
  {
    id: 'output.name.raw',
    ...fromSchema('output', 'ComputationalTool'),
    property: 'output.name.raw',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'computationalTool',
    tabIds: ['ct'],
  },
  {
    id: 'anatomicalSystem.name',
    ...fromSchema('anatomicalSystem', 'Sample'),
    property: 'anatomicalSystem.name',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sample',
    tabIds: ['s'],
  },
  {
    id: 'associatedGenotype',
    ...fromSchema('associatedGenotype', 'Sample'),
    property: 'associatedGenotype',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sample',
    tabIds: ['s'],
  },
  {
    id: 'associatedPhenotype.name',
    ...fromSchema('associatedPhenotype', 'Sample'),
    property: 'associatedPhenotype.name',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sample',
    tabIds: ['s'],
  },
  {
    id: 'cellType.name',
    ...fromSchema('cellType', 'Sample'),
    property: 'cellType.name',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sample',
    tabIds: ['s'],
  },
  {
    id: 'instrument.name',
    ...fromSchema('instrument', 'Sample'),
    property: 'instrument.name',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sample',
    tabIds: ['s'],
  },
  {
    id: 'sampleType.name',
    ...fromSchema('sampleType', 'Sample'),
    property: 'sampleType.name',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sample',
    tabIds: ['s'],
  },
  {
    id: 'sex',
    ...fromSchema('sex', 'Sample'),
    property: 'sex',
    queryType: 'facet',
    chart: DEFAULT_BAR_PIE_CHART,
    category: 'sample',
    tabIds: ['s'],
  },
].filter(config => {
  // If SHOW_SAMPLES_TAB is false, filter out any filters in the Sample category.
  if (!SHOW_SAMPLES_TAB && config.category === 'sample') {
    return false;
  }
  // If SHOW_DATA_COLLECTIONS_TAB is false, filter out any filters in the
  // Data Collection category.
  if (!SHOW_DATA_COLLECTIONS_TAB && config.category === 'dataCollection') {
    return false;
  }
  // Content Type is released with the Data Collections tab.
  if (!SHOW_DATA_COLLECTIONS_TAB && config.id === CONTENT_TYPE_ABOUT_FIELD) {
    return false;
  }
  return true;
}) as FilterConfig[];

// API fields a filter's aggregation requests. Content Type only requests
// `@type` when its resource-type counts are widened.
const getFilterFacetProperties = (property: string): string[] =>
  SHOW_CONTENT_TYPE_RESOURCE_TYPE_MATCHING
    ? getRequestedFacetProperties(property)
    : getFacetProperties(property);

/**
 * Static comma-separated list of all facet properties from FILTER_CONFIGS.
 * Used to ensure a stable query key across all consumers (filters, date filter, visual summary).
 *
 * A filter that spans multiple API fields contributes all of those fields so
 * the aggregation response contains every key needed to build its facet data.
 */
export const ALL_FACET_PROPERTIES = FILTER_CONFIGS.flatMap(c =>
  getFilterFacetProperties(c.property),
).join(',');

/**
 * Facet properties partitioned by the category that consumes them, as a
 * comma-separated string per category.
 *
 * Each category is served by its own type-scoped aggregation request
 * (see `src/views/search/hooks/use*Aggregation.ts`), and each of those
 * responses is only ever read for its own category's filters.
 *
 * Because `property` is unique and `category` is required on every config,
 * this is a lossless partition of `ALL_FACET_PROPERTIES`.
 *
 * Note the value is derived from the already feature-flag-filtered
 * FILTER_CONFIGS, so a category with no visible filters yields `''`. Callers
 * must skip the request in that case rather than send `facets=`.
 */
export const FACET_PROPERTIES_BY_CATEGORY = FILTER_CONFIGS.reduce(
  (acc, config) => {
    const properties = getFilterFacetProperties(config.property).join(',');
    acc[config.category] = acc[config.category]
      ? `${acc[config.category]},${properties}`
      : properties;
    return acc;
  },
  {} as Record<FilterCategory, string>,
);

/**
 * Facet properties needed by a single category's scoped aggregation.
 * Returns an empty string when the category has no visible filters.
 */
export const getFacetPropertiesForCategory = (
  category: FilterCategory,
): string => FACET_PROPERTIES_BY_CATEGORY[category] ?? '';

/**
 * Get a filter config by id
 */
export const getFilterById = (id: string): FilterConfig | undefined => {
  return FILTER_CONFIGS.find(config => config.id === id);
};
