import { omit } from 'lodash';

import { FILTER_CONFIGS } from '../config';
import { FilterConfig, FilterResults, SelectedFilterType } from '../types';
import { OR_FILTER_KEY } from './query-string';

// The selections a user makes in the filter panel. The date range is not one
// of them here: it scopes the whole search and is applied by default, so it
// limits the baseline as well.
const PANEL_SELECTION_KEYS = [
  ...FILTER_CONFIGS.map(({ property }) => property).filter(
    property => property !== 'date',
  ),
  // An `_or` group holds a panel selection too: a source's catalog name OR-ed
  // with its catalog record.
  OR_FILTER_KEY,
];

/**
 * The filters to use for the baseline query, which lists every term each
 * filter offers for the current search. Removes the selections made in the
 * filter panel and keeps the date range plus any filter that came from a link
 * (e.g. `_id` or `sourceOrganization.name`) and cannot be changed in the panel.
 *
 * On a fresh search the baseline filters serialize to the same `extra_filter`
 * as the selected filters. The two queries then share a query key, so the
 * baseline costs a request only once the user selects something.
 */
export const getBaselineFilters = (
  filters: SelectedFilterType,
): SelectedFilterType => omit(filters, PANEL_SELECTION_KEYS);

/**
 * Lists every baseline term a filter offers, adding each term that is missing
 * from `results` with a count of 0. The API leaves zero-count terms out of a
 * facet, so without this, selecting one source would remove every other
 * source from the list instead of showing that none of them match.
 *
 * Counts always come from `results`. The date histogram is left as it is.
 */
export const addBaselineTerms = (
  configs: FilterConfig[],
  results: FilterResults | undefined,
  baseline: FilterResults | undefined,
): FilterResults | undefined => {
  if (!results || !baseline) return results;

  return configs.reduce(
    (acc, { id, queryType }) => {
      const result = results[id];
      const baselineTerms = baseline[id]?.terms;

      // Wait for this filter's own counts before listing any term at 0.
      if (
        queryType === 'histogram' ||
        !result ||
        result.loading ||
        !baselineTerms?.length
      ) {
        return acc;
      }

      const listed = new Set(result.terms.map(({ term }) => term));
      const missing = baselineTerms
        .filter(({ term }) => !listed.has(term))
        .map(term => ({ ...term, count: 0 }));

      if (missing.length > 0) {
        const terms = [...result.terms, ...missing];
        acc[id] = { ...result, terms, data: terms };
      }
      return acc;
    },
    { ...results },
  );
};
