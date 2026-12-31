# Ontology browser

The taxonomy tree at `/ontology-browser`. It shows a term's lineage with the
number of datasets for each term. Users expand terms to see their children, and
collect terms to search for.

- Only NCBI Taxonomy is available today.
- The tree's structure comes from the BioThings taxonomy API
  (`NEXT_PUBLIC_BIOTHINGS_API_URL`), and its counts from the NDE API
  (`NEXT_PUBLIC_API_URL`).

## Usage

The page owns the list of selected terms and passes it to the tree and the
sidebar. This is a shortened
[`src/pages/ontology-browser.tsx`](../../pages/ontology-browser.tsx):

```tsx
const [searchList, setSearchList] = useState<SearchListItem[]>([]);

<OntologyBrowserSearch ontologyMenuOptions={ONTOLOGY_BROWSER_OPTIONS} />
<OntologyBrowser searchList={searchList} setSearchList={setSearchList} />
<OntologySearchList searchList={searchList} setSearchList={setSearchList} />
```

| Component               | Shows                                                                                        | Props                                         |
| ----------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `OntologyBrowserSearch` | Search box with suggestions. Picking one updates the URL.                                    | `ontologyMenuOptions`, `size`, `colorPalette` |
| `OntologyBrowser`       | The selected term, view settings and tree.                                                   | `searchList`, `setSearchList`                 |
| `OntologySearchList`    | Sidebar of selected terms, with a link that searches for them. Renders nothing when empty.   | `searchList`, `setSearchList`                 |
| `OntologyBrowserPopup`  | On the search page: a link to the browser when the query or filters include a taxonomy term. | `querystring`, `selectedFilters`              |

### URL params

The tree reads what to show from the URL. To open it on a term, link to it:
`/ontology-browser?id=9606&q=malaria`.

| Param      | Default     |                                       |
| ---------- | ----------- | ------------------------------------- |
| `id`       | `1` (root)  | Taxon ID of the selected term         |
| `q`        | `__all__`   | Search query that the counts apply to |
| `ontology` | `ncbitaxon` |                                       |

### View settings

Saved in localStorage under `ontology-browser-view`. Both are on by default.

| Setting           | Effect                                                                           |
| ----------------- | -------------------------------------------------------------------------------- |
| `isCondensed`     | Lineages of more than 5 terms start at the last 3, with breadcrumbs for the rest |
| `hideEmptyCounts` | Hides terms with 0 datasets                                                      |

## How the tree loads

1. **Structure.** The lineage shows as soon as BioThings returns it.
2. **Counts.** Visible terms first, then those behind the breadcrumbs.
3. **Children.** Loaded when a term is expanded, 20 at a time (`SIZE`). Names
   show first. Rows are sorted, and empty ones hidden, once all of the page's
   counts are in.

`OntologyBrowser` derives the tree from these three on each render, so they can
arrive in any order. Expanded rows and loaded children reset when `id`, `q` or
`ontology` changes.

A count is `loading` or `error` per term (`countsStatus`). One that fails shows
as "—" and doesn't affect the other rows.

## Counts

Each term has two:

| Count                  | Column                      | NDE API `lineage` facet                       |
| ---------------------- | --------------------------- | --------------------------------------------- |
| `termCount`            | Exact Matches               | `totalRecords`, or `directCount` for a child  |
| `termAndChildrenCount` | Matches Including Sub-terms | `totalLineageRecords`, or `count` for a child |

`termCount` can be the higher one: some records name a taxon but have no
lineage.

The facet takes seconds for large taxa, so `api-helpers.ts` picks the cheapest
request that gives the same numbers:

| For                                                         | Request                                                |
| ----------------------------------------------------------- | ------------------------------------------------------ |
| The selected term and its ancestors                         | Two filtered totals                                    |
| A page of children                                          | One request for the whole page (`fetchChildrenCounts`) |
| Children, with a user query                                 | None: the request that orders them has both counts     |
| Children of a parent with 500,000+ datasets                 | Totals for each child                                  |
| Children the API doesn't list, or if the page request fails | One request each                                       |

`node.countsHint` carries what is already known about a term's counts to
`fetchPortalCounts`.

## Code map

| File                                                                 | Responsibility                                                             |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [`components/ontology-browser.tsx`](components/ontology-browser.tsx) | Reads the URL, loads the lineage and combines it with counts and children. |
| [`components/tree/`](components/tree/)                               | `Tree` and `TreeNode` (rows, expanding, paging), breadcrumbs.              |
| [`components/settings/`](components/settings/)                       | View settings popover and defaults.                                        |
| [`hooks/useNodeCounts.ts`](hooks/useNodeCounts.ts)                   | Adds counts to a list of nodes. One cached query per term.                 |
| [`utils/api-helpers.ts`](utils/api-helpers.ts)                       | All requests, and `ONTOLOGY_BROWSER_OPTIONS`.                              |
| [`utils/request-queue.ts`](utils/request-queue.ts)                   | Keeps count requests within the NDE API's rate limit.                      |
| [`utils/ontology-helpers.tsx`](utils/ontology-helpers.tsx)           | Finds, sorts and merges nodes.                                             |

User-facing text is in `configs/content/ontology-browser.json`.

## Working on the browser

- **Showing counts elsewhere:** use `useNodeCounts(nodes, q)`. Keep `nodes`
  stable between renders. Pass `waitForAll` if the list sorts or filters by
  count.
- **Adding a count request:** send it through `enqueueRequest` and pass on React
  Query's `signal`. The API answers 429 above roughly 10 requests per second,
  and aborted requests leave the queue.
- **Using `directCount`:** it only counts records that match `q`. With a query
  narrowed to the parent's lineage, it's too low for children whose records have
  no lineage.
- **Adding a view setting:** add it to `DEFAULT_ONTOLOGY_BROWSER_SETTINGS`, and
  the popover lists it. Returning users have saved settings without it, so
  handle `undefined`.
- **Adding an ontology:** add it to `ONTOLOGY_BROWSER_OPTIONS`. The tree and
  search only call BioThings, which only has NCBI Taxonomy, so they also need a
  data source for it. `api-helpers.ts` has unused OLS versions to start from.

## Limitations

- "Show more" can insert rows above ones already shown. Pages are fetched by
  count including sub-terms, but all loaded rows are sorted by exact matches.
  Fetching by exact matches needs a correct `directCount` for every child, which
  takes about 6 seconds uncached (`q=__all__`).
- Expanding a large term with more than 20 children (Eukaryota) can take 5
  seconds or more, because ordering them needs the slow facet.
- Without `lineage_size` and `directCount`, the API only orders the top 10
  children, and each child on a page needs its own count request. As of December
  2026, production doesn't support them yet.
