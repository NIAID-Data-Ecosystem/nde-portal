import { omit } from 'lodash';

import { FilterConfig, SelectedFilterType } from '../types';
import {
  getFacetSelection,
  getOrGroupEntries,
  OR_FILTER_KEY,
} from './query-string';

/**
 * Whether `config` uses multi-select faceting: its counts ignore its own
 * selections, while every other filter still applies. A selected filter then
 * keeps listing its other values with their counts, so more can be selected
 * (OR-ed), and the list doesn't change under the cursor.
 *
 * Not the date histogram: it already shows counts without the date selection
 * as background bars, with the selected range highlighted on top.
 */
export const hasOwnFacetCounts = (config: FilterConfig): boolean =>
  config.queryType !== 'histogram';

/**
 * `filters` without the selections under `key` (the property a filter shows
 * as checked): the filters to count that filter's terms with.
 *
 * An `_or` group holding one of those selections is dropped whole: ignoring
 * an operand means treating it as true, so the OR would match every record.
 * Such groups come from source links (`includedInDataCatalog.name` OR the
 * catalog's `_id`), so the Sources filter then lists every source, not just
 * the linked one.
 *
 * With nothing selected under `key`, the result serializes to the same
 * `extra_filter` as `filters`, so the counts share a query and cache entry
 * with the category aggregation.
 */
export const getFiltersExcludingFacet = (
  filters: SelectedFilterType,
  key: string,
): SelectedFilterType => {
  const inOrGroup = getOrGroupEntries(filters).some(entry => key in entry);
  return omit(filters, inOrGroup ? [key, OR_FILTER_KEY] : [key]);
};

/** Whether `filters` select anything under `key`, `_or` groups included. */
export const hasFacetSelection = (
  filters: SelectedFilterType,
  key: string,
): boolean => getFacetSelection(filters, key).length > 0;
