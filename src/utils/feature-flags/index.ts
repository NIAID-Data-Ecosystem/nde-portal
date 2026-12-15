// [Feature Flags]
// This file contains feature flags to enable/disable certain features or sections of the application
// based on the environment or other conditions.
const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';

// Hide samples section in production builds until approved. To enable section in production, set this flag to return `false`.
export const SHOULD_HIDE_SAMPLES = (hash: string) => false;

// Hide the samples tab on the search results page in production builds until
// approved. To enable tab in production, set this flag to `true`.
export const SHOW_SAMPLES_TAB = true;

// Hide the data collections tab on the search results page in production builds until approved. To enable tab in production, set this flag to `true`.
export const SHOW_DATA_COLLECTIONS_TAB = true;

// Show AI-assisted search toggle and related components (e.g. banner) in non-production environments for testing/review. To enable in production, set this flag to `true`.
export const SHOW_AI_ASSISTED_SEARCH = true;

// Enable account creation and login features. On in every environment,
// production included; set to `false` to turn them off.
export const ENABLE_AUTH = true;

/**
 * Hide sample-related fields in the advanced search field dropdown in production
 * builds until approved. To enable these fields in production, set this flag to `false`.
 */
export const SHOULD_HIDE_SAMPLE_FIELDS = false;

/**
 * The set of advanced-search field dotfields that are gated behind the
 * SHOULD_HIDE_SAMPLE_FIELDS flag.
 */
export const HIDDEN_SAMPLE_FIELDS = new Set<string>([
  'sample.aggregateElement.anatomicalStructure.name',
  'sample.aggregateElement.associatedGenotype',
  'sample.aggregateElement.associatedPhenotype.name',
  'sample.aggregateElement.cellType.name',
  'sample.aggregateElement.developmentalStage.name',
  'sample.aggregateElement.sampleType.name',
  'sample.aggregateElement.sex',
  'sample.anatomicalStructure.name',
  'sample.associatedGenotype',
  'sample.associatedPhenotype.name',
  'sample.cellType.name',
  'sample.developmentalStage.name',
  'sample.sampleType.name',
  'sample.sex',
]);

// Show the Sample UI pill and corresponding metadata accordion section on dataset cards
// in non-production environments. To enable in production, set this flag to `true`.
export const SHOW_SAMPLE_UI_PILL = true;

// Show the distinct "Retired" treatment for ResourceCatalog resources (gray
// type banner, gray card background, Retired badge, and the Access Resource
// link redirecting to the knowledge-center/retired-resources page) in
// non-production environments for testing/review. To enable in production,
// set this flag to `true`.
export const SHOW_RETIRED_RESOURCE_CATALOG_UI = true;

// Show the program treatments for ResourceCatalog resources in
// non-production environments for testing/review: a cyan type banner
// on cards and resource pages labeled "Program Collection".
// To enable in production, set this flag to `true`.
export const SHOW_PROGRAM_RESOURCE_UI = !isProd;

// Show the mutual-exclusivity behavior for the "Any <filter>" (_exists_) and
// "No <filter>" (-_exists_) filter checkboxes in the search filters panel in
// non-production environments for testing/review. When enabled: checking
// "Any"/"No" hides all other options/facets for that filter, checking
// "Any"/"No" deselects any previously selected values for that filter, and
// checking a normal value while "Any"/"No" is active drops "Any"/"No". To
// enable in production, set this flag to `true`.
// SHOW_FILTER_METADATA_AVAILABILITY replaces this behavior where enabled.
export const SHOW_FILTER_ANY_NO_EXCLUSIVITY = true;

// Show the "Specified" (_exists_) and "Unspecified" (-_exists_) filter options
// as a "Metadata Availability" section, separate from the filter's values, in
// non-production environments for testing/review. When enabled: the values
// stay listed and selectable whichever option is checked, the filter search
// matches values only, checking "Specified" deselects everything else in the
// filter, and "Unspecified" can be combined with values (OR-ed). Replaces
// SHOW_FILTER_ANY_NO_EXCLUSIVITY's behavior. To enable in production, set this
// flag to `true`.
export const SHOW_FILTER_METADATA_AVAILABILITY = !isProd;

// Show, in each search filter's header, the number of selected options
// ("3 selected") beside its name, and a "Clear Selection" button at the top of
// the open filter, with a restyled header (no left accent bar, tinted trigger
// when open), in non-production environments for testing/review. To enable in
// production, set this flag to `true`.
export const SHOW_FILTER_SELECTION_CONTROLS = !isProd;

// Show a switch in the search filters sidebar that swaps each filter's
// selection count and "Clear Selection" button for a closable count tag in its
// header ("3 selected ×", whose × clears the filter), so the team can compare
// the two designs. The choice is kept in localStorage. Needs
// SHOW_FILTER_SELECTION_CONTROLS. Non-production environments only, for
// testing/review. To enable in production, set this flag to `true`.
export const SHOW_FILTER_SELECTION_TAG_OPTION = !isProd;

// Group the active filter tags above the search results by filter: the filter
// name shows once per group with a Clear button, the tags show only their
// values, and Clear All moves beside the "Active Filters" heading. With two or
// more selections, a collapsed "How are my filters combined?" section below
// the tags spells out the query in plain language. Non-production
// environments only, for testing/review. To enable in production, set this
// flag to `true`.
export const SHOW_GROUPED_FILTER_TAGS = !isProd;

// Rename the "Any <filter>" (_exists_) and "No <filter>" (-_exists_) filter
// options and their tags to "Specified" / "Unspecified" in the search filters
// panel in non-production environments. To enable in
// production, set this flag to `true`.
export const SHOW_FILTER_SPECIFIED_UNSPECIFIED_LABELS = true;

// To enable in production, set to true to show merged sources and resource catalogs as a single list.
// See: https://github.com/NIAID-Data-Ecosystem/niaid-feedback/issues/294
export const USE_MERGED_SOURCES_AND_CATALOGS = true;

// Show the search results "View mode" radio (Card / Table) and the
// alternate views it switches between in non-production environments.
// When disabled, the Datasets and Computational Tools tabs always render
// cards and the Data Collections tab always renders the table. The Data
// Collections tab is additionally gated by SHOW_DATA_COLLECTIONS_VIEW_MODES
// below, so this flag alone is not enough to give that tab the radio.
// To enable in production, set this flag to `true`.
export const SHOW_SEARCH_VIEW_MODES = true;

// Show the "View mode" radio (Card / Table) and the card view on the Data
// Collections tab in non-production environments for testing/review. This is
// gated separately from SHOW_SEARCH_VIEW_MODES because the Data Collections
// card view is not yet approved for production. When disabled, that tab hides
// the radio and always renders the table, regardless of any view mode the user
// has persisted in localStorage. To enable in production, set this flag to
// `true`.
export const SHOW_DATA_COLLECTIONS_VIEW_MODES = true;

// Show the "Welcome to your NIAID Data Ecosystem account" page (once per
// session) to signed-in users whose profile has `onboarding_complete: false`,
// until they save their settings there. On in every environment, production
// included; set to `false` to turn it off. (site.config.json's `env` for
// /welcome only keeps it out of the nav and the sitemap.)
export const SHOW_WELCOME_PAGE = true;

// Show the "XLSX Format (Custom Result View)" option in the search results
// Download Metadata menu for the Samples tab and the table view of the
// Datasets, Computational Tools and Data Collections tabs, in non-production
// environments for testing/review. To enable in production, set this flag
// to `true`.
export const SHOW_XLSX_CUSTOM_VIEW_DOWNLOAD = !isProd;

// Make the "Dataset", "Sample" and "Software" Content Type values also match
// records of @type Dataset, Sample and ComputationalTool respectively, in the
// Content Type UI pills, the Content Type filter query, and the Content Type
// filter's facet counts, in non-production environments.
// To enable in production, set this flag to `true`.
export const SHOW_CONTENT_TYPE_RESOURCE_TYPE_MATCHING = !isProd;
