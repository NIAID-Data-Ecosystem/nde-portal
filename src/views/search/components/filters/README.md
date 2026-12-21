# Search filters

The filter panel on the search page. Each filter lists the values in the current
search with a count beside each one. Ticking values narrows the results.

- Values ticked in one filter are OR-ed: Zenodo **or** Figshare.
- Different filters are AND-ed: (Zenodo or Figshare) **and** Enterovirus.
- Selections live in the URL's `filters` param. A click updates the URL, and the
  results, panel, tags and charts all re-read it.

## How counts work

**A filter's counts ignore its own selections. Every other selection still
applies.**

Say you search "asthma", tick Zenodo and Figshare in Sources, and tick
Enterovirus in Pathogen Species:

| What                         | Counted against                 |
| ---------------------------- | ------------------------------- |
| Sources list                 | "asthma" + Enterovirus          |
| Pathogen Species list        | "asthma" + (Zenodo or Figshare) |
| A filter with nothing ticked | "asthma" + all selections       |
| Results and tab counts       | "asthma" + all selections       |

So a filter keeps listing its other values at their own counts after you tick
one, and you can add more. The list you are clicking in keeps its counts, so it
doesn't reload.

A few more rules:

- A value that the other selections rule out is still listed, with a count of 0.
  The API leaves zero-count values out, so the panel adds them back (see the
  baseline request below).
- The date filter doesn't follow the rule. Its histogram already shows the
  counts without the date selection as background bars.
- Source links add an `_or` group (catalog name OR the catalog's `_id`). When
  Sources is counted the whole group is dropped, so Sources lists every source,
  not just the linked one.
- Ticked values stay at the top of their group; the rest sort by count.
- A filter with a selection shows its count in the header ("3 selected", each
  ticked option counts; a date range counts as 1) and a **Clear** button. Clear
  goes through the same handler as unticking every box, so it handles `_or`
  groups and the date range the same way. It sits outside the header's toggle
  button, so it never opens or closes the filter. The chevron moves to the far
  right; clicking it focuses and clicks the toggle button (the accordion only
  toggles on a click while its trigger has focus). The chart toggle moves out of
  the filter into its own bordered button beside it, as tall as the closed
  filter (`HEADER_HEIGHT` in `section.tsx`). When the name and count don't fit
  on one line, the count wraps under the name, which keeps the row inside the
  phone drawer. Behind `SHOW_FILTER_SELECTION_CONTROLS`, off in production.
- While counts update, labels stay readable and clickable and only the count
  shimmers. The whole row is a skeleton only on first load.

## Specified and Unspecified

Most filters also offer **Specified** (`_exists_`: the record has a value for
this field) and **Unspecified** (`-_exists_`: it has none). They say whether the
metadata is there, not what it is, so they sit under their own "Metadata
Availability" heading above the values, and the filter's search doesn't apply to
them.

| Ticked in Pathogen Species | Finds records                         |
| -------------------------- | ------------------------------------- |
| Specified                  | With any pathogen                     |
| Unspecified                | With no pathogen                      |
| Unspecified + Enterovirus  | With no pathogen, or with Enterovirus |
| Enterovirus + Zika virus   | With either                           |

Selection rules, in `sanitizeExistsFilterValues` (shared by the panel and the
charts):

- Specified can't be combined with anything else in its filter: ticking it
  clears the rest, and ticking anything else clears it. It already matches every
  record with a value, so adding values would change nothing.
- Unspecified combines with values. Ticking it while Specified is ticked swaps
  one for the other.
- Values stay listed and selectable whatever is ticked, and nothing is ticked
  automatically. Each ticked option gets one tag.
- Both options are listed even at 0, like the values. Filters with
  `showMissing: false` (Program Collection) have no Unspecified.
- The search box always shows. When there are no values, or none match the
  search, a message takes their place below the two options.

The date filter's "include resources with no date" checkbox is its Unspecified
option and follows the same rules.

This is behind `SHOW_FILTER_METADATA_AVAILABILITY`, off in production. With it
off, both options are exclusive and ticking either hides the filter's values
(`SHOW_FILTER_ANY_NO_EXCLUSIVITY`).

## Active filter tags

The selections also show as tags above the results
([`components/tag/`](components/tag/)), read from the same `filters` param.
Behind `SHOW_GROUPED_FILTER_TAGS`, off in production:

- Tags are grouped by filter, in a bordered box per filter. The filter's name
  shows once and the tags show only values. A group goes with its last tag.
- A tag's × removes that value. A group's **Clear** clears the filter through
  `updateFacetSelection(…, [])`, as the panel's Clear does. **Clear All** sits
  beside the "Active Filters (n)" heading. No AND or OR shows between tags.
- With two or more selections, a collapsed **How are my filters combined?**
  section lists what a result must match (`getFilterCriteria` in
  [`criteria.ts`](components/tag/criteria.ts)): one criterion per clause the
  query AND-s, with **AND** between them, and each filter's values in one
  sentence joined with "or" by `Intl.ListFormat`. Specified and Unspecified read
  as "any specified …" and "no specified …" with the filter's name, after the
  values: "Enterovirus, Klebsiella, or no specified pathogen species."
- Removing a tag or clearing a group moves focus to the tag now in its place,
  unless focus has moved on. Each group is a `role="group"` named by its filter.

The explanation follows the query's exceptions:

| Selection                                                 | Tags                                    | Explanation                                                   |
| --------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------- |
| Date range with "include no date"                         | One range tag; removing it removes both | "From 2000-01-01 to 2026-12-31 or no specified date."         |
| Date's no-date option without a range                     | A Specified or Unspecified tag          | "Any specified date."                                         |
| Sources link `_or` group: a source OR its catalog's `_id` | A Sources group and an ID group         | One criterion, "Sources or ID", with the two as alternatives  |
| Content Type (two fields, plus `@type` for some values)   | As any filter                           | As any filter: the fields are how a value matches, not an AND |

Clearing Sources in an `_or` group leaves the `_id` as a plain filter, the same
as the panel's Clear.

## Requests

Filter counts come from aggregation requests (`size=0`, facets only), separate
from the search results request. Each filter has a `category`, and each category
has its own request, scoped to its record types:

| Category            | Record types                                        | Hook                              |
| ------------------- | --------------------------------------------------- | --------------------------------- |
| `sharedDataset`     | All except non-BioSample Samples and Inference      | `useSharedDatasetAggregation`     |
| `computationalTool` | ComputationalTool                                   | `useComputationalToolAggregation` |
| `sample`            | BioSample Samples                                   | `useBioSampleAggregation`         |
| `dataCollection`    | DataCollection (no filters yet, so no request sent) | `useDataCollectionAggregation`    |

The hooks are in [`src/views/search/hooks/`](../../hooks/). For each category,
the panel sends up to three kinds of request:

| Request                          | `extra_filter`                                                                | Gives                                                     |
| -------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------- |
| Category                         | All selections                                                                | Counts for filters with nothing ticked                    |
| Own-facet, one per ticked filter | All selections except that filter's own                                       | That filter's counts                                      |
| Baseline                         | No panel selections (the date range and link-only filters such as `_id` stay) | Every value the filter offers, so ruled-out values show 0 |

Requests with the same params share one React Query cache entry, which keeps the
cost down:

- On a fresh search, the category and baseline requests are the same request.
- With one filter ticked, its own-facet request is the same as the one its list
  showed before the click. So the first click sends no extra request and the
  list doesn't flash.
- With two or more filters ticked, each ticked filter needs its own request,
  unless it matches one already cached.

## Code map

| File                                                                                     | Responsibility                                                                                                      |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [`config.ts`](config.ts)                                                                 | `FILTER_CONFIGS`: each filter's API property, category, query type and chart. Array order is display order.         |
| [`components/filters.tsx`](components/filters.tsx)                                       | The panel. Builds the request params, runs the hooks below, renders the sections.                                   |
| [`hooks/useScopedAggregations.ts`](hooks/useScopedAggregations.ts)                       | Runs the four category requests. `getScopedAggregationQueryOptions` gives one category's query options.             |
| [`hooks/useOwnFacetAggregations.ts`](hooks/useOwnFacetAggregations.ts)                   | Runs one own-facet request per ticked filter.                                                                       |
| [`hooks/useFilterQueries.ts`](hooks/useFilterQueries.ts)                                 | Routes each filter to its request and turns the response into its list (adds Any and No), with loading state.       |
| [`utils/own-facet-counts.ts`](utils/own-facet-counts.ts)                                 | `hasOwnFacetCounts` (which filters follow the rule) and `getFiltersExcludingFacet` (drops one filter's selections). |
| [`utils/baseline-terms.ts`](utils/baseline-terms.ts)                                     | `getBaselineFilters`, and `addBaselineTerms`, which adds ruled-out values at 0.                                     |
| [`utils/merge-facets.ts`](utils/merge-facets.ts)                                         | Any and No counts, and filters that span several API fields (e.g. Content Type).                                    |
| [`utils/query-string.ts`](utils/query-string.ts)                                         | Converts between the filters object and the `extra_filter` string. `getFacetSelection`, `updateFacetSelection`.     |
| [`components/list.tsx`](components/list.tsx), `checkbox.tsx`                             | The value list (search, groups, Metadata Availability section) and its rows.                                        |
| [`components/date-filter/`](components/date-filter/)                                     | Date histogram and range controls.                                                                                  |
| [`components/tag/`](components/tag/)                                                     | The selected-filter tags above the results, and the "How are my filters combined?" explanation (`criteria.ts`).     |
| [`../summary/hooks/useVisualizationData.tsx`](../summary/hooks/useVisualizationData.tsx) | Data for the visual summary charts. Applies the same counting rule as the panel.                                    |
| [`../../config/filter-aliases.ts`](../../config/filter-aliases.ts)                       | Maps filter keys used in links to the panel's keys.                                                                 |

User-facing text is in [`filters-copy.json`](filters-copy.json).

## Recent changes (#628, #145)

[Issue #145](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/145):
users couldn't pick more than one value in a filter, although the Knowledge
Center says that selecting within a filter finds records with **any** of them.
Ticking a value counted the filter against its own selection, so its other
values dropped to 0 or vanished.

Example: search "asthma" and tick Zenodo in Sources.

| Version     | Sources list after the click                                           | Adding Figshare                   |
| ----------- | ---------------------------------------------------------------------- | --------------------------------- |
| Before #628 | Zenodo, plus any source that shares records with it. Figshare is gone. | Not possible                      |
| After #628  | Every source is listed, but all except Zenodo show 0.                  | Possible, but the count says 0    |
| Now (#145)  | Every source at its own count: Zenodo 315, Figshare 6,150, …           | Possible, at Figshare's own count |

Other filters behaved the same way. With Enterovirus ticked, the other pathogens
showed how many records had Enterovirus **and** that pathogen.

What changed in
[#145: nonintuitive counts after selecting facet value](https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/145)

- **Counts** follow the rule above, in both the panel and the charts. The chart
  and the panel list for a filter share one request.
- **Charts** for a filter with a selection keep all their slices and highlight
  the selected ones, instead of shrinking to just those.
- **Program Collection links.** The program collection and disease pages link
  with `sourceOrganization.name`, but the filter uses
  `sourceOrganization.name.raw`. Search now renames the link key on arrival
  (`normalizeFilterAliases`), so the linked value shows as ticked in the panel
  and the chart. Before, the panel listed only the linked collection and didn't
  tick it. Charts now select with the filter's own key too (`filterProperty` is
  gone), so a chart click shows as ticked in the panel.
- **Updating state.** Labels stay visible while counts update; before, the whole
  row was hidden.

## Why not `post_filter`

The API's `post_filter` param filters results after the facets are counted.
Issue #145 proposed sending a filter's own selection there instead of in
`extra_filter`. That gives the same list counts, but it breaks the "Any" count.

The panel works out Any as `total − missing`, from one response. With
`post_filter`, the top-level `total` is counted after the post filter, but the
facet's `missing` is counted before it. Search "asthma" with Zenodo and
Enterovirus ticked, counting Pathogen Species:

| Enterovirus sent as                         | `missing` | `total` | Any      |
| ------------------------------------------- | --------- | ------- | -------- |
| `post_filter`                               | 277       | 2       | **−275** |
| Left out of `extra_filter` (what we do now) | 277       | 315     | **38**   |

There is a workaround: request the `@type` facet as well and use its `total`,
which is counted before the post filter. We still kept the current approach,
because `post_filter`:

- saves no requests. It applies to every facet in the request, so each ticked
  filter still needs its own.
- makes the first click slower. The request no longer matches the cached one, so
  the list shows an updating state and can reorder. Today the first click is
  instant.
- costs an extra request even with one filter ticked.
- relies on every record having exactly one `@type`. If that changes, Any comes
  out too high, with no warning.
- only adds the post-filtered total, which the search results request already
  gives us.

Two other ideas we dropped:

- **Counting what a value would add** to the current selection. The number
  changes depending on which value was ticked first, and none of the sites we
  reviewed do it.
- **Disabling checkboxes while counts update.** A click only changes the
  selection in the URL, so it doesn't depend on the counts. Disabling would
  block the other lists after every click and can drop keyboard focus.

## Limitations

- More requests once two or more filters are ticked. Each own-facet request asks
  for all of its category's facets, not just its own, because that is what lets
  it share the cache. They run in parallel, so the cost is mostly load on the
  API.
- If any request fails, the whole panel shows an error.
- When fresh counts arrive, lists the user isn't clicking in re-sort in view.

## Working on the filters

- **Adding a filter:** add a config to `FILTER_CONFIGS`. Its `category` picks
  its request. It follows the counting rule and gets baseline zeros
  automatically; only `queryType: 'histogram'` opts out (`hasOwnFacetCounts`).
- **Reading selections:** use `getFacetSelection`, not `filters[property]`. It
  includes values inside `_or` groups. Change them with `updateFacetSelection`.
- **Query keys:** the own-facet hook and the charts reuse each category hook's
  exported `get*AggregationQueryOptions`. Change keys and params there, not in
  the hook, or the panel, charts and own-facet requests stop sharing cache
  entries. The first sign is an extra request and a flash on the first click.
- **Panel and charts:** `useVisualizationData` repeats the panel's category
  routing and counting rule. Change both together, or the chart and the list
  show different counts.
- **Any and No counts:** `mergeFacets` takes `total` and `missing` from the same
  response. Any change that makes them disagree gives wrong or negative counts.
- **Reading filters from the URL:** pass them through `normalizeFilterAliases`.
  `useSearchQueryFromURL`, `src/pages/search.tsx`, the date histogram and the
  saved-search helpers (`src/hooks/useUserData/helpers.ts`) already do. If a
  link uses a different key for a panel filter, add it to `FILTER_KEY_ALIASES`.
- **Loading state:** own-facet requests run through `useQueries`, so a request
  with new params starts with no data. `useFilterQueries` shows the filter's
  last settled terms as updating meanwhile.

Tests are in [`__tests__/`](__tests__/), mirroring this folder. The alias tests
are in `src/views/search/config/__tests__/`.
