# Follow-ups

Work that `/extract-copy` runs deferred, one entry per feature folder or page,
for the run that targets it. An entry holds only what the code can't tell that
run: decisions, couplings, and why something waited. The inventory script finds
the strings themselves.

- A run starts from its target's entry, if there is one.
- At the end of a run, add each shared feature it skipped, or merge it into its
  existing entry (one entry per folder). Delete entries and lines the run
  resolved, and anything no longer true.

## Server-error fallback

- `global.json` → `status.serverError`
  (`It’s possible that the server is experiencing some issues.`) is the one copy
  of this fallback (developer, 2026-12-04). Pages that render it read the global
  entry.
- Knowledge center and program collections dropped the `API Request:` prefix
  before the error message (developer, 2026-12-07). Diseases and features still
  show it: flag it in their passes.
- Program collections also stopped showing `error.message`, the developer error
  its fetcher throws (`Unable to fetch program collections list`): it always
  shows `status.serverError`, and the fetcher logs the details (developer,
  2026-12-07). Flag the same in pages whose fetchers throw developer messages.

## Suggest-a-source link

- `home.json` → `resources.helpLinks` (`suggest-source`) and `sources.json` →
  `header.suggestSource` both link to the GitHub `suggest-a-source.yml`
  template, the current one (developer, 2026-12-07), with the same label. They
  are separate entries, so change both together. Moving them to one
  `global.json` entry wasn't decided.

## `src/views/search/components/filters`

Decisions from the filters pass (developer, 2026-12-03). Don't flag these again:

- `existsOptions.anyTooltip` ("One or more {{name}} is specified…") stays as
  worded.
- The checkbox's GTM events send the filter's display name. Kept, so renaming a
  filter in `filters-copy.json` also renames it in analytics.
- `useFilterQueries.ts` labels the exists terms `Any`/`No` (and the date's
  `Missing`) as data, not copy: the checkbox shows `existsOptions.any`/`none`,
  chosen by term, and the list's search still matches the data label.

## `advanced-search`

- The number input's operator options keep their `=`, `>`, `>=`, `<=`, `<`
  symbols for now (developer, 2026-12-03), although the Bounds rule asks for
  words. The labels and terms use words (`Greater than or equal to`). Don't
  flag the symbols again.

## `src/components/search-with-predictive-text`

- Skipped by the advanced-search pass. Its own pass comes once advanced search
  is done (developer, 2026-12-03), and its copy goes in
  `search-with-predictive-text-copy.json` even while only one page renders it.

## `src/components/error`

- Skipped by the advanced-search pass, for its own pass afterwards (developer,
  2026-12-03). `ErrorBanner` goes in `error-copy.json` with the rest of the
  folder, even while only advanced search renders it.
- Only `ErrorBanner`'s headings (`Errors`, `Warnings`, `Information`) are its
  own: the titles and messages it lists come from `advanced-search.json` →
  `common.queryErrors` and `queryBuilder.rawQuery.noResultsWarning`. Leave them
  there.

## `src/components/input-with-dropdown`

- Skipped by the ontology-browser pass. An approved fix waits for this pass
  (developer, 2026-12-04): `DropdownInput` requires `ariaLabel` and renders it
  as a second, visually hidden `<label htmlFor={id}>`, so a caller with its own
  visible label (the ontology browser's search) gives the input two labels.
  Make the hidden label optional, then drop the ontology search's `ariaLabel`.

## `src/components/checkbox-list`

- Skipped by the ontology-browser pass. Its select-all toggle's `Clear all`
  breaks the casing standard; `global.json` → `actions.clearAll` has
  `Clear All`.

## `src/components/page-container`

- Skipped by the about pass, for its own pass (`page-container-copy.json`).
  Every page renders it.

## `src/components/mdx`

- Skipped by the about pass, for its own pass (`mdx-copy.json`). It renders CMS
  markdown, so only its own fallbacks (the video tag message) are copy.

## `src/components/table`

- Skipped by the repository-matcher pass, for its own pass (`table-copy.json`).

## `src/components/table-of-contents`

- Skipped by the sources pass, for its own pass (`table-of-contents-copy.json`).
  Resources, program collections, diseases and features render it too.
- The sources page appends a markdown link (`Visit {{name}} website`) to each
  API description it passes to `StyledCardDescription`, so that component must
  keep rendering markdown. It renders with `rehype-raw`, so raw HTML in an API
  description renders too: flag it.

## `src/components/badges`

- Skipped by the sources pass, for its own pass (`badges-copy.json`): the preset
  labels and tooltips in `config.ts`. The sources page's NIAID badge is page
  copy (`sources.json` → `common.niaidBadge`), not a preset.

## `src/components/search-input`

- Skipped by the repository-matcher pass, for its own pass
  (`search-input-copy.json`).
- `SearchInput` uses the caller's `ariaLabel` copy as the input's `id` and its
  hidden label's `htmlFor` (seen in the program-collections pass), so the id
  has spaces and changes whenever the copy does. Flag it in this pass.

## `diseases`

- `brushable-list-chart/brushable-bar-chart.tsx` names its brush with the
  keyboard instructions. The filters' date brush now has a short `aria-label`
  with the instructions as `aria-describedby` (developer, 2026-12-03). Apply the
  same fix.

## `home`

- `formatDomainName` (`TableWithSearch/helpers.tsx`: `'IID'`, `'Generalist'`)
  stays in code as it is (developer, 2026-12-02). Don't flag it again.
- `global.json` → `contact.email` holds the contact address (developer,
  2026-12-07); the updates page reads it. `home.json` → `resources.helpLinks`
  (`ask-question`) still hard-codes it: switch to `mailto:{{email}}`. The
  footer's copy in `site.config.json` stays.
- `fetchNews` (`NewsCarousel.tsx`) rethrows `err.response`, which is undefined
  when a request gets no response. The updates page guards against it
  (`error?.message`). Home's carousel query still reads `error.message`. Flag it
  in the home pass.

## `ontology-browser`

- The `NCBI Taxonomy` option name stays in code in `ONTOLOGY_BROWSER_OPTIONS`
  (`utils/api-helpers.ts`), the ontology's own name, shared with `/search`'s
  popup (developer, 2026-12-04). Don't flag it again.

## `repository-matcher`

Decisions from the repository-matcher pass (developer, 2026-12-04). Don't flag
these again:

- The dictionary terms' `label`s stay in code (`table-config.tsx`): they're the
  data values the table and filters show, and `DataDictionary` lists a term
  only when its label is present in the data. Only their descriptions are in
  `repository-matcher.json`.
- The filter drawer's `Reset` and `Done` stay page-owned for now, rather than
  global entries.

## `resources`

- Kept with only the first word capitalized, for now (developer, 2026-12-01).
  Don't flag again: `resources.json` → `provenance.sourceInformation` and
  `collectionInformation.label`, `exampleOfWork` labels,
  `dataCollection.actionProcess.nameFallback`.

## `src/utils/formatting`

- `formatResourceTypeForAPI` keeps its hard-coded display-label aliases
  (`resource catalog`, `computational tool`) on purpose (developer, 2026-12-03).
  It turns filter values from old links into API types, so it must keep
  accepting a label after `global.json` → `resourceTypes` renames it. Don't
  derive it from the JSON.

## `search`

- `CONTENT_TYPE_TOOLTIP` (`config/content-type.ts`) stays in code for the
  schema-definitions pass (developer, 2026-12-03). It stands in for the missing
  Content Type definition, `FILTER_CONFIGS` and the result card both read it,
  and its module must stay import-free. Don't flag it again.
