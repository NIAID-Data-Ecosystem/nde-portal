# Follow-ups

Work that `/extract-copy` and `/schema-copy` runs deferred, one entry per
feature folder or page, for the run that targets it. Both skills share this
file: a schema decision goes under the feature's existing entry, not in a new
one. An entry holds only what the code can't tell that run: decisions,
couplings, and why something waited. The inventory and overlap scripts find the
strings themselves.

- A run starts from its target's entry, if there is one.
- At the end of a run, add each shared feature it skipped, or merge it into its
  existing entry (one entry per folder). Delete entries and lines the run
  resolved, and anything no longer true.

## Outstanding

Issues waiting on someone else, with what to do here once they're resolved.
Delete an entry when it's done.

- **`dateProcessed`'s label is wrong** (schema owner; found 2026-12-18): its
  Sample `alternateName` is "Date the sample was collected", though its
  `abstract` says "Date the sample was processed.". It should be "Date
  Processed". The sources badge shows "Date Processed" from copy until then
  (developer, 2026-12-28). Once it's fixed, remove `sources.json` →
  `compatibilityBadge.fieldLabels`, `FIELD_LABELS` in the badge's `badge.tsx`,
  and the exception in `CONTENT_RULES_AND_CONVENTIONS.md`.

## Schema updates

- 2026-12-18: every `abstract` and every enum definition
  (`disambiguatingDescription`) now starts with a capital and ends with a
  period, so every schema tooltip and definition on the pages already done
  gained a final period. Accepted as the schema value (developer, 2026-12-18).
  The same update added enum definitions for `hasAPI`, `isAccessibleForFree` and
  the `sampleAvailability` properties, and changed `isAccessibleForFree`'s
  `alternateName` from "Free Access" to "Cost of Access" (not shown anywhere
  yet).
- 2026-12-21: the `@type` abstracts for ComputationalTool and ResourceCatalog
  say "Computational Tools" and "Resource Catalogs" (were run together), so the
  TypeBanner tooltips changed on /search cards and the resource page. Accepted
  as the schema value (developer, 2026-12-21). The same update reworded
  `conditionsOfAccess`'s ResourceCatalog enum definitions for repositories ("The
  data in the repository is freely available.", …) and dropped Embargoed from
  them. Home's Conditions of Access tooltips read them (see `home`). Source
  fixes: the Restricted definition has no final period ("…such as for access or
  use"); ResourceCatalog no longer defines Embargoed, which `enum` still lists,
  and defines Varied and Unknown, which `enum` doesn't list (so the helpers drop
  them).

## Server-error fallback

- `global.json` → `status.serverError`
  (`It’s possible that the server is experiencing some issues.`) is the one copy
  of this fallback (developer, 2026-12-04). Pages that render it read the global
  entry.
- Program collections, diseases and features stopped showing `error.message`,
  the developer error their fetchers throw: they always show
  `status.serverError`, and the fetchers log the details (developer,
  2026-12-07/08). Flag the same in pages whose fetchers throw developer
  messages.

## `src/views/search/components/filters`

Decisions from the filters pass (developer, 2026-12-03). Don't flag these again:

- `existsOptions.anyTooltip` ("One or more {{name}} is specified…") stays as
  worded.
- The checkbox's GTM events send the filter's display name. Kept, so a filter
  name change in the schema also renames it in analytics (the schema pass
  renamed Sources → Source, Application Category → Application Type, Feature
  List → Features).
- `useFilterQueries.ts` labels the exists terms `Any`/`No` (and the date's
  `Missing`) as data, never shown, so not copy: the checkbox picks its label by
  term, and the list's search matches the Any/No options by that label
  (developer, 2026-12-09).
- Schema pass (developer, 2026-12-11): filter names and hover descriptions come
  from the schema (`fromSchema` in `config.ts`), and `filters-copy.json` no
  longer has `names`. Types: Shared / Dataset filters use Dataset, Content Type
  uses `about` for ResourceCatalog, Computational Tool filters
  ComputationalTool, Sample filters Sample. Descriptions are the `abstract`,
  shown as written (no added capital or period), and Date has one now.
- The Conditions of Access description is the Dataset `abstract` with the
  portal's access names (developer, 2026-12-22; see `src/utils/formatting`). It
  doesn't mention Varied, which is a filter option (30 records): accepted. It
  replaced a bold list of hand-written definitions.
- The any/none options and tooltips (`checkbox.tsx`) and the list's search
  placeholder (`list.tsx`) still lowercase or re-case the filter name in code,
  kept at parity. Fix it with a lowercase mode in the casing helper for labels
  inside sentences, not at the call sites.

## `advanced-search`

- The number input's operator options show their query operators (`=`, `>`,
  `>=`, `<=`, `<`) after the word labels (`Greater than or equal to`), and keep
  them (developer, 2026-12-03). Don't flag the symbols again.

Schema pass (developer, 2026-12-23, field by field). Don't flag these again:

- Field names and definitions, in the field menu and the query builder, come
  from `getFieldLabel` and `getFieldDefinition`
  (`src/components/advanced-search/utils/fields.ts`), with Dataset's text. A
  nested field's name includes its parents' labels ("Citation PubMed ID"),
  because 35 of the 89 selectable fields are labeled "Name" and 7 "Identifier".
  A `.name` takes its parent's label and definition ("Health Condition").
- Names kept as copy, in `addTerms.fieldSelect.fieldLabels`:
  - "Cost of Access free" (`isAccessibleForFree`), "Author ORCID ID"
    (`author.identifier`) and "Host Species from EXTRACT"
    (`species.fromEXTRACT`): chosen by the developer.
  - The sample fields' "Experimental Sample …" and "Population Sample …": the
    schema's parent labels don't tell the two apart clearly (see the source
    fixes). `sample.associatedGenotype` and `sample.cellType.name` have count 0,
    so the menu doesn't offer them; they're there to match the others.
- `distribution.encodingFormat` shows its own schema label, "File Format",
  without its parent's ("File File Format").
- Conditions of Access uses ResourceCatalog's definition, as home does, because
  it includes Varied and Unknown. The value menu doesn't offer those two: the
  schema's `enum` omits them.
- Type uses the definition of `type`: `@type` only defines each type.
- The Conditions of Access value menu shows Controlled and Registered and
  submits the API's Restricted and Closed. Queries typed, loaded as text or
  edited in the builder show the API value, as `@type` does.
- The field menu filters by name, so "spatial" and "temporal" no longer find
  Geographic Coverage and Time Period Covered.

Source fixes:

- Ten `isAdvancedSearchField` properties have no `alternateName`, so they show
  `name`: `@type`, `disambiguatingDescription`, `distribution.name`,
  `downloadUrl.name` ("Download Url Name", wrong casing), `funding.name`,
  `funding.funder.alternateName`, `isBasedOn.additionalType.name`,
  `healthCondition.fromEXTRACT`, `infectiousAgent.fromEXTRACT` and
  `species.fromEXTRACT` (whose `name` says "Species", not "Host Species"). All
  but `@type` have no `abstract` or `description` either.
- `author.identifier`'s definition says "for the organization".
- `sample.aggregateElement`'s label, "Aggregated Information", doesn't say it's
  the experimental sample.
- `distribution.encodingFormat`'s label repeats "File", its parent's label.

## `src/components/error`

- `ErrorBanner`'s headings are in `ErrorBanner/error-banner-copy.json`, beside
  the component (developer, 2026-12-09).
- Only `ErrorBanner`'s headings (`Errors`, `Warnings`, `Information`) are its
  own: the titles and messages it lists come from `advanced-search.json` →
  `common.queryErrors` and `queryBuilder.rawQuery.noResultsWarning`. Leave them
  there.

## `src/components/metadata`

Schema pass (developer, 2026-12-14). Don't flag these again:

- The pill and block labels come from `getSchemaLabel` (title casing), and
  `metadata-copy.json` no longer has `properties.*.label`. The generators fix
  the type: `generateMetadataContent` uses Dataset (labels are identical for the
  resource catalogs and data collections it also serves; pass the record's type
  if they ever differ), `generateMetadataContentforCompToolCard` uses
  ComputationalTool. Renamed: Pathogen → Pathogen Species, Species → Host
  Species, Usage Info → Usage Information, Feature List → Features, Available on
  Device → Supported Platforms, the funding tag ID → Identifier.
- The `searchAriaLabel` templates still name the property in lowercase copy
  (`…with health condition "{{name}}"`). They wait for the lowercase casing mode
  (see the filters entry), not a per-call fix.
- `availableOnDevice` and `softwareRequirements` have count 0 in the schema, yet
  ComputationalTool cards and the Overview show them (always disabled, likely).
  The data may be in `operatingSystem` (count 21,280). For the source or a
  feature decision; not changed.
- `sample` has no ResourceCatalog `alternateName`: resource catalog cards get
  Sample through the any-type fallback (same text).

## `src/components/metadata-compatibility-source-badge`

Schema pass (developer, 2026-12-28). Don't flag these again:

- The field names (bin tooltips, screen-reader summary, sort order) come from
  the completeness badge's `getTooltipDetails`, with its rule for ids: the data
  repositories' `creator` is "Author (creator)". Title casing, as the fields'
  names, although they start a sentence.
- Every source uses Dataset. Sources are repositories, but the badge scores
  their records, mostly datasets, and all 61 scored fields have the same label
  for every type (checked 2026-12-28).
- Exception (this badge only, temporary): `dateProcessed`, scored for BEI, shows
  "Date Processed" (`compatibilityBadge.fieldLabels`), because the schema's
  label names the wrong date. See "Outstanding".

## `src/components/metadata-completeness-badge`

Schema pass (developer, 2026-12-28). Don't flag these again:

- The tooltip's field names come from `getSchemaLabel` (title casing) for the
  record's type, and the rows sort by them. Types without a list in
  `fields.json` (Sample, Disease) show no badge.
- A field's id is shown in parentheses only when two fields in the list have the
  same label. Today that's `creator` in DataCollection, "Author (creator)",
  beside `author`'s "Author".
- Source fixes: `creator`'s `alternateName` is "Author", the same as `author`'s,
  though its `abstract` says it's the creator of the metadata record.
  `publishingPrinciples` is scored for ResourceCatalog but isn't in the schema,
  so its row shows the raw id.

## `src/components/table-of-contents`

- The sources page appends a markdown link (`Visit {{name}} website`) to each
  API description it passes to `StyledCardDescription`, so that component must
  keep rendering markdown. It renders with `rehype-raw`, so raw HTML in an API
  description renders too: not fixed.

## `src/components/badges`

- Schema pass (developer, 2026-12-17). Don't flag these again: the Has Download
  badge's label is `{{label}}: {{value}}`, filled with `hasDownload`'s schema
  label ("Download Coverage") and the value in the enum's casing. Its tooltip is
  the enum definition for the value, shown as written; Aggregate data and
  Prohibited got tooltips this way (new UI). Retired's tooltip is the
  `creativeWorkStatus` enum definition for the record's type. Colors and the
  Retired label stay in code and copy.
- HasAPI ("API Available" / "API Not Available") and AccessibleForFree ("No Cost
  Access" / "Paid Access") label true/false states: not schema, they stay copy.
  "API Available" happens to equal `hasAPI`'s `alternateName`.
- Waiting on the schema owner (developer, 2026-12-18): since the 2026-12-18
  update, the schema's enum definitions for `hasAPI` and `isAccessibleForFree`
  are the badge labels with a period
  (`True: No Cost Access.; False: Paid Access.`). They read as value labels put
  in the definition field, and the helpers can't serve them as labels. No change
  until the owner says which they are: if they're definitions, the badge
  tooltips become them. Still open: the 2026-12-22 run covered Conditions of
  Access only (developer).
- The conditions-of-access badge's tooltip is the enum definition for the
  record's type (developer, 2026-12-22; see `src/utils/formatting`).

## `src/components/type-banner`

- Schema pass (developer, 2026-12-17). Don't flag these again: the type tooltip
  is `getSchemaDefinition('@type')`, called only for the five API types.
  Disease, a missing type and anything else get no tooltip, since the helper
  would fall back to another type's text. Program-collection banners (resource
  page and compact card, behind `SHOW_PROGRAM_RESOURCE_UI`) show the "Program
  Collection" collectionType enum definition instead; the compact card had no
  tooltip before.
- "Program Collection" (label and `PROGRAM_COLLECTION_TYPE`) is the
  collectionType value, not `sourceOrganization`'s identical alternateName.
  "Unknown" is fallback copy. The type labels come from `global.json` →
  `resourceTypes`: none of these are schema.
- Source fixes: `@type` has no `alternateName`, so the schema has no per-type
  display labels, and no property-level `abstract` (its `abstract` defines each
  type; see `src/components/page-container`). collectionType's enum definitions
  end with `Other: Defined in NCIT or T4FS.`, which matches no enum value.

## `src/components/page-container`

- Schema pass (developer, 2026-12-18). Don't flag these again: the search bar's
  Type menu (`search/components/input.tsx`, in the nav search and on home)
  filters `@type`. Its label is `getSchemaLabel('@type')` ("Type", from `name`:
  no `alternateName`), and `search.typeFilter.label` is gone. Its description
  stays the `type` property's abstract, now through
  `getSchemaDefinition('type')`: `type` has count 0, but `@type` has no
  definition of the property as a whole, only one per type. Switch to `@type`
  and drop `type` once the source gives `@type` a property-level `abstract`.
- Not decided: the menu's options filter `@type`, but three are labelled as
  collectionType values ("Dataset Repository", "Computational Tool Repository",
  "Sample Repository"; from Dec 2025). The rules ("Labels from data") give
  `global.json` → `resourceTypes` ("Dataset", …). A copy change, not schema;
  `e2e/accessibility/search.spec.ts` matches `/dataset repository/i`.

## `src/components/brush`

- The brush keyboard instructions are in two files, word for word:
  `filters-copy.json` → `dateFilter.brush.instructions` and `diseases.json` →
  `charts.treemapList.brush.instructions`. Both describe
  `useBrushKeyboardNavigation`. Kept separate for now (developer, 2026-12-08);
  this pass should give both brushes one copy in `brush-copy.json`.

## `src/components/bookmark-buttons`

- `BookmarkIconButton`'s tooltip shows its whole `aria-label`, so the saved
  page's labels, which name the item, show the full name in the tooltip.

## `src/components/alert`

- `Read More` / `Read Less` stay in the file, as `READ_TOGGLE_LABELS`, not in
  JSON, and keep their casing (developer, 2026-12-09). Don't flag them again.

## `src/utils/auth`

- The provider labels (`GitHub`, `ORCID`, `NIH Login`) are product names and
  stay in code. Don't flag them again.
- Login button text is page copy, in `login.json` → `providers.loginText` keyed
  by provider id, not in `KNOWN_PROVIDERS` (developer, 2026-12-09).

## `src/components/navigation-bar`

- Nav labels come from `site.config.json` where it describes the nav (developer,
  2026-12-09): the account menu is `navigation.account` (its fallback label
  `Account`, and its links from the pages' `nav`), and the login button reads
  `pages['/login'].nav.label`. `Log Out` and `Loading...` are `global.json`
  entries (`actions.logOut`, shared with the settings page; `status.loading`).
  Only the aria-labels and the new-tab hint are in `navigation-bar-copy.json`.
- The account menu isn't filtered by `env`, unlike the primary nav: `/saved`'s
  `env` (dev, staging) would hide it in production, where auth is on.

## `src/components/footer`

- All footer copy is in `site.config.json` → `footer` (developer, 2026-12-09):
  the data-harvest link (`dataHarvest`, filled with `{{date}}`, shown once the
  date loads) and the last-update link's wording (`contentUpdate`), which
  `scripts/generate-footer-content.ts` reads to write `lastUpdate` at build
  time. Edit `contentUpdate`, not `lastUpdate`.
- The Disclaimer link keeps `isExternal: true`, although `/disclaimer` is a
  portal page, so it looks like the other policy links (developer, 2026-12-09).
  Don't flag it again.

## `src/components/search-input`

- `SearchInput` uses the caller's `ariaLabel` copy as the input's `id` and its
  hidden label's `htmlFor` (seen in the program-collections pass), so the id has
  spaces and changes whenever the copy does. Not fixed.

## `diseases`

- The strings that came from `disease-page.json` (`showcase`, the chart headings
  and descriptions, `external`) still render through `MarkdownContent` and
  `fillTemplatePlaceholders` (react-markdown; `{{Topic}}` capitalizes the
  value). Keep them there: RichText changes the DOM. `MarkdownContent` dropped
  `rehype-raw` (developer, 2026-12-08), so HTML in those templates shows as
  text; `IntroSection` keeps it for the CMS description and image caption.
- The chart analytics categories are fixed values in code
  (`DISEASE_ANALYTICS_CATEGORIES`, the facets' `analyticsLabel`), so renaming
  copy doesn't rename them (developer, 2026-12-08). Event labels still send
  display text (`global.json` → `resourceTypes`, `formatConditionsOfAccess`):
  not decided.
- Schema pass (developer, 2026-12-15). Don't flag these again:
  - The treemap/list facet labels (Health Condition, Measurement Technique,
    Pathogen Species) and the Conditions of Access and Source chart headings
    come from `getSchemaLabel` (Dataset, title casing); the facet tooltips are
    the `abstract`s (`getSchemaDefinition`), no longer the long `description`s.
  - Stay copy: the Data Types heading and the Resource Type Distribution chart
    title (`@type` has no `alternateName`: source fix), the chart descriptions
    and the treemap intro (page prose; it still says "Pathogens").
  - The conditions-of-access chart's legend shows the portal's access names with
    Dataset's enum definitions, since the facet counts every type (developer,
    2026-12-22; see `src/utils/formatting`).

## `sources`

Schema dry run (2026-12-28/29). The badge is done (see
`src/components/metadata-compatibility-source-badge`). The rest is on hold
(developer, 2026-12-29): nothing changed, and no exception was approved.

- Suggested, not decided: "Last Curated" (`common.releaseDates.lastCurated`,
  sidebar and card) → the schema's "Date Modified" (`dateModified`,
  ResourceCatalog). It shows the catalog record's own `dateModified`, which the
  catalog's resource page labels "Date Modified". For keeping it: it says the
  date is about the record, not a data release.
- Only standalone resource catalogs show it (36 on 2026-12-29). They have no
  harvested data, so no release date. Harvested sources, including those that
  also have a catalog record, show "Latest Release".
- Page copy, not schema: "Latest Release" is the harvest's `version` (stored in
  a variable named `dateModified`), and "First Released" is the first GitHub
  commit of the source's crawler. The page has no other schema terms.

## `program-collections`

- Schema dry run (developer, 2026-12-29): the page stays as it is. Don't flag
  these again:
  - Exception (this page only): the cards' "Parent Organization" / "Parent
    Organizations" stays copy (`collectionCard.parentOrganizations`), to keep
    the plural for programs with several parents. The schema's label for
    `sourceOrganization.parentOrganization` is the same words, singular only.
  - "Program Collections" (heading, sidebar) names the page. It isn't
    `sourceOrganization`'s label, "Program Collection".

## `features`

- The list cards' button text is the page title, the same as the card's title.
  Kept as it is (developer, 2026-12-08). Don't flag it again.
- Scanned for schema terms on 2026-12-28: none. No `/schema-copy` run needed.

## `settings`

- `/settings` in `site.config.json` (developer, 2026-12-09): SEO title
  `Settings`, nav label `Account Settings` for the account menu. Breadcrumbs
  prefer a page's nav label, so the page passes its heading (`settings.json` →
  `header.heading`) as `breadcrumbsTitle` to keep `Settings`.
- `/settings`, `/saved` and `/welcome` set `preventIndexing` (developer,
  2026-12-09), but `/settings` has no `env`, so the sitemap still lists it.

## `saved`

- The page is `Saved Searches`, as its nav label and SEO title say; what it
  lists are "queries" (`Saved Queries`), and the search page's bookmark labels
  say query too (developer, 2026-12-09). The welcome tips still say "To save a
  search": not decided.
- `SavedTableSection`'s default `noItemsState` (`common.noItems.body`) never
  renders: both callers pass their own. Extracted at parity; removing it isn't
  decided.
- Schema pass (developer, 2026-12-16). Don't flag these again: the saved
  resources' Name, Type, Source and Date Modified (was "Updated On") headers
  come from `getSchemaLabel` (Dataset; the same for every type). Type reads
  `@type`, which the cells show, not `type` (count 0); its label is `@type`'s
  `name`, since it has no `alternateName` (source fix). The saved queries'
  columns and Saved On aren't resource metadata and stay copy.

## `welcome`

- `welcome.json` names two user-menu items in its copy, `Saved Searches` and
  `Account Settings`, as literal text (developer, 2026-12-08). The menu's own
  labels are `site.config.json` → `pages['/saved'].nav` and
  `pages['/settings'].nav`, so renaming one there doesn't update the welcome
  page: change both.

## `home`

- `fetchNews` (`NewsCarousel.tsx`) rethrows `err.response`, which is undefined
  when a request gets no response. The updates page guards against it
  (`error?.message`). Home's carousel query still reads `error.message`: not
  fixed.
- Schema pass (developer, 2026-12-10). These are home-only decisions; don't
  apply them elsewhere, and don't flag them again:
  - The resources table lists sources (repositories and resource catalogs), so
    lookups use `ResourceCatalog`. The Type column and filter show
    `collectionType`, and Research Domain shows `genre`.
  - The Type filter label (`resources.table.filters.type`) and all five column
    headers (`resources.table.columns`) stay as copy, although the schema says
    `Resource Type` and `Abstract`. The Description cells show each source's
    `abstract`.
  - The Type and Research Domain filter descriptions are the `collectionType`
    and `genre` abstracts, so they follow the schema when it's regenerated.
  - The Conditions of Access filter's label comes from the schema.
  - The Conditions of Access filter description is the ResourceCatalog
    `abstract`, and the Access column's badge tooltips are the ResourceCatalog
    enum definitions (the table lists repositories), under the portal's access
    names (developer, 2026-12-21; see `src/utils/formatting`).

## `ontology-browser`

- The `NCBI Taxonomy` option name stays in code in `ONTOLOGY_BROWSER_OPTIONS`
  (`utils/api-helpers.ts`), the ontology's own name, shared with `/search`'s
  popup (developer, 2026-12-04). Don't flag it again.
- Scanned for schema terms on 2026-12-28: none. No `/schema-copy` run needed.

## `repository-matcher`

Decisions from the repository-matcher pass (developer, 2026-12-04). Don't flag
these again:

- The dictionary terms' `label`s stay in code (`table-config.tsx`): they're the
  data values the table and filters show, and `DataDictionary` lists a term only
  when its label is present in the data. Only their descriptions are copy, in
  `global.json` → `researchDomains` (developer, 2026-12-08).
- The filter drawer's `Reset` and `Done` stay page-owned for now, rather than
  global entries.
- Schema pass (developer, 2026-12-21). Don't flag these again:
  - Rows are sources and resource catalogs (`useSourcesList`), so every lookup
    uses ResourceCatalog. Headers come from `getSchemaLabel` (title casing) and
    descriptions (header tooltip, filter description, dictionary) from
    `getSchemaDefinition`, shown as written. Renamed: Access → Conditions of
    Access, Temporal Coverage → Time Period Covered.
  - The Conditions of Access description (header tooltip, filter description,
    dictionary entry) is the ResourceCatalog `abstract` under the portal's
    access names (developer, 2026-12-21; see `src/utils/formatting`).
  - Access terms are the ResourceCatalog enum definitions, looked up through the
    display rename (`getAccessDefinition`: Controlled Access → Restricted,
    Registered Access → Closed). Controlled lost its final period (schema
    value). Varied Access keeps its copy (`access.terms.variedAccess`): the
    schema defines Varied, but `enum` doesn't list it, so the helper drops it.
    Switch it once the source adds it.
  - The access badges got tooltips (new UI, developer, 2026-12-21): the badge's
    dictionary term, or, for Embargoed and Unknown (no term), what
    `getAccessDefinition` returns, as on home.
  - The Type column shows `collectionType` values. Its description is
    `collectionType`'s abstract, and its terms are `collectionType`'s enum
    definitions (identical to the old copy).
  - Exception (repository matcher only, 2026-12-21): the Type header, filter
    name and chips stay "Type" (`table.columns.type.label`), not the schema's
    "Resource Type", to match home. Switch only if you decide otherwise for
    both.
  - The research domain terms stay `global.json` → `researchDomains`: `genre`
    has no enum definitions (source fix).
  - `info.filterDescription` was never read and is gone.
- Source fixes (2026-12-21): `genre` has no `disambiguatingDescription` for its
  values. `infectiousAgent`'s ResourceCatalog `alternateName` is "Pathogen
  species", in sentence case unlike the other types (title casing hides it
  here).

## `resources`

- Schema pass, part 1 (developer, 2026-12-14). Don't flag these again:
  - Labels come from `getSchemaLabel`: the section titles named after one
    property (`resource-sections.ts`; Application Type, Programming Language,
    Example from Source), identifiers (ClinicalTrials.gov ID), spatiotemporal
    (Geographic Coverage, Time Period Covered), the About block (Content Type,
    Collection Size, the size table's Unit column), the sample property labels
    (`formatSampleLabelFromProperty`, Sample: Identifier, Pathogen Species, Host
    Species; the collection table is "Included samples"), provenance (Source,
    Metadata Publisher, Program Collection) and the sidebar (How to Credit,
    Associated Webpage). Sample columns sort by title, so the renamed ones
    moved.
  - Inline "Label:" items place the schema label with copy templates
    (`overview.spatiotemporalCoverage.tooltipLine` / `fieldLabel`,
    `overview.citations.fieldValue` / `fieldLabel`); the citation's PMID line
    says "PubMed ID". `citations.pmcid` wasn't part of the pass: still copy.
  - Every definition (overview blocks, spatiotemporal, citations, provenance,
    sidebar, section and related-resource subtitles) is the `abstract` for the
    record's type, through `getSchemaDefinition`.
  - The banner dates use the schema labels (Date Published, Date Created, Date
    Modified), for the record's type (developer, 2026-12-14).
  - Stay copy: group titles (Overview, Samples, Provenance, File Downloads,
    Related Resources, Metadata, Spatiotemporal Coverage, Source information),
    the Samples headings, `funding.heading`, `common.identifierTags`, the
    authors' contact tooltips. `provenance.fields.about` labels
    `sourceOrganization.about`, which isn't in the schema (source fix).
- Schema pass, part 2 (developer, 2026-12-15). Don't flag these again:
  - Labels from `getSchemaLabel` (title casing; module-level labels use Dataset,
    identical for every type): downloads Name, Download, Description, File
    Format and the "File Size:" line (`distribution.*`; Name, Description come
    from `name`: "File Name", "File Description"); the Funder column and the
    funder details' Funder and Parent Organization; the based-on and cited-by
    columns except Type; the example of work (DataCollection: Schema Version,
    File Format, Additional Property, its caption in sentence case, and the
    hidden Name / Value headers); the related-resource headings (`isRelatedTo` →
    Related Resources, `hasPart` → Component) and their scroll regions'
    aria-labels in sentence case; the block labels (Author, Citation Text,
    Component, Source, Relationship, Journal, Date Published, and the "PubMed
    ID:" identifier line), each read under `isBasisFor` or `isRelatedTo` (labels
    are identical under every related property that has the field); the
    "Abstract:" label. "Label:" items use `common.fieldLabel`.
  - Exception (resources page only): the downloads table's Date Created, Date
    Modified and Date Published headers, and the funding table's Start Date and
    End Date, stay copy (`downloads.table.columns`, `funding.table.columns`).
    The schema has no `alternateName` for four of them (its `name`s are "File
    Date Created", "Funding Start Date", …), and Date Modified stays copy with
    its siblings. Switch them once the source has the labels.
  - Stay copy: the Type columns, "Funding Name / Identifier" (two properties),
    the funder details' Alternate Name(s), Class, Role and Employee, the block's
    File Format, DOI and the citation's PMID line, and `funding.heading`.
  - `distribution.dateCreated` has count 0, so the downloads Date Created column
    always shows "No data", and the funder details' Class and Role (count 0)
    likely never render. For a feature decision; not changed.
- Source fixes (2026-12-14): Sample has no own `alternateName` for
  `alternateIdentifier`, `sample.itemListElement` and `sample.numberOfItems`;
  ComputationalTool has no `abstract` for `measurementTechnique` and
  `variableMeasured` (tooltips fall back to `description`).
- Source fixes (2026-12-15): no `alternateName` for `distribution.name`,
  `.description`, `.dateCreated`, `.datePublished`, `funding.name`,
  `.startDate`, `.endDate`, `funding.funder.alternateName`, `.employee`,
  `.class`, `.role`, `isBasedOn.@type`, `citedBy.@type`,
  `hasPart.encodingFormat` and `isRelatedTo.citation.pmid`; `isBasisFor.doi` is
  missing (the API sends it); the `isRelatedTo` label "Related Resources"
  repeats the section's group title.
- Source fix (2026-12-18): `dateProcessed`'s label (see "Outstanding"). The
  sample tables don't show it yet (`formatSample.ts` doesn't list it): get it
  fixed before they do.
- Since the schema update of 2026-12-15 (`5123119f`), the `abstract` label for
  ResourceCatalog is "Description", so a resource catalog's abstract shows as
  "Description:" above its description; datasets still say "Abstract:". Accepted
  as the schema value (developer, 2026-12-15). If it reads badly, it's a source
  fix.
- Kept with only the first word capitalized, for now (developer, 2026-12-01).
  Don't flag again: `resources.json` → `provenance.sourceInformation`,
  `dataCollection.actionProcess.nameFallback`.
- The About section's Research Domain shows each `genre` as the API sends it,
  not the `global.json` → `researchDomains` labels (developer, 2026-12-08).
  Don't flag it again.
- Not fixed (found 2026-12-29): several parent organizations run together in the
  Provenance section ("NIAIDBoston University" on a CARB-X dataset,
  `gse216246`), because `provenance/index.tsx` renders the
  `sourceOrganization.parentOrganization` list as is. Join it with ", ", as
  /program-collections does. Affects the SAVE, ITN and CARB-X programs.

## `src/utils/formatting`

- `formatResourceTypeForAPI` keeps its hard-coded display-label aliases
  (`resource catalog`, `computational tool`) on purpose (developer, 2026-12-03).
  It turns filter values from old links into API types, so it must keep
  accepting a label after `global.json` → `resourceTypes` renames it. Don't
  derive it from the JSON.
- Schema pass (developer, 2026-12-22, after the schema owner meeting). Don't
  flag these again:
  - Exception, portal-wide: Conditions of Access keeps the names Controlled and
    Registered (NIAID's: niaid-feedback #169, nde-portal #59), and the schema
    keeps Restricted and Closed. `withAccessDisplayNames` renames them inside
    schema text, and `getAccessDefinition` looks a displayed value up.
  - Definitions are the enum definitions for the record's type, so the same
    value reads differently on a dataset ("Limits on use.") and on a resource
    catalog ("The repository may include restrictions…"). The /search filter
    description and the disease legend use Dataset.
  - Embargoed isn't defined for ResourceCatalog, so it falls back to Dataset's
    "Not yet available." (no resource catalog is Embargoed today).
  - Types outside the five API types get no tooltip (`isAPIResourceType`, shared
    with TypeBanner).
  - `formatting-copy.json` keeps only `varied` and `unknown`: `enum` doesn't
    list them, so the helper drops them. Switch both, and the repository
    matcher's `access.terms.variedAccess`, once the source adds them.
- Source fix (2026-12-22): 14 DataCollection records are Varied, but neither
  DataCollection's enum definitions nor its `abstract` mention it. The other
  `conditionsOfAccess` source fixes are under "Schema updates".

## `search`

- Schema pass (developer, 2026-12-14). Don't flag these again:
  - Results-table headers come from `getSchemaLabel` (`columnHeader` in
    `results-table/columns.tsx`). Shared columns use Dataset; a table's own
    columns use its type (Dataset, ComputationalTool, DataCollection, Sample),
    and Content Type is `about` for ResourceCatalog. Renamed: Pathogen →
    Pathogen Species, Species → Host Species, Usage Info → Usage Information,
    Samples → Sample, Application Categories → Application Type, Programming
    Languages → Programming Language, Feature List → Features. The headers are
    also the XLSX export's header row.
  - Exception (/search only): the Funding ID column is "Funding Identifier"
    (`resultsTable.columns.fundingId`), not the schema's "Identifier", which the
    Samples table already has as the sample's own identifier. "Funding
    Identifier" is the property's `name`, which the helpers only read as a
    fallback. Source fix: give `funding.identifier` that `alternateName`, then
    switch the column to `columnHeader`.
  - The result card's section labels are the schema's, singular (Topic Category,
    Content Type, Application Type, Programming Language), and its tooltips are
    the `abstract`s for the record's type: sections, metadata pills, the date
    (also on the resource-catalog card) and the collection size. Content Type
    reads `about` for ResourceCatalog, like the filter. `CONTENT_TYPE_TOOLTIP`
    is gone; `config/content-type.ts` stays import-free.
  - The sections' `itemLabel`s (`topics`, `application categories`, …) stay
    copy, plural and lowercase inside sentences, for the lowercase casing mode.
    `application categories` no longer matches the "Application Type" label.
  - The resource-catalog card's Content Types label is the schema's "Content
    Type" (`about`, ResourceCatalog), as on the result card (developer,
    2026-12-14).
- Source fixes found in the search pass (2026-12-14): Sample has no
  `alternateName` for `alternateIdentifier`, `locationOfOrigin` and
  `itemLocation` (the headers come from `name`).
- The `sampleAvailability` properties have True/False enum definitions since
  2026-12-18, but nothing reads them: the Samples table and the resource page's
  sample table show the raw values. Left unused for now (developer, 2026-12-18).
  Tooltips for them would be new UI.
- Source fixes found in the filters pass (2026-12-11), for the schema data:
  `conditionsOfAccess.enum` dropped Varied and Unknown, which ResourceCatalog's
  `disambiguatingDescription` still defines; `creativeWorkStatus.enum` holds
  only the Sample statuses. Also (2026-12-18): `spatialCoverage.locationType`'s
  enum has `screening`, which its definitions don't cover (likely copied from
  `temporalType`).
- The metadata pills' no-data tooltip lowercases the label in code
  (`label.toLocaleLowerCase()`, `No host species data.`), kept for the lowercase
  casing mode.
- A data collection's card shows a bare number when its collection size has only
  a `maxValue` (`20`, not `≤ 20`). Kept (developer, 2026-12-09). Don't flag it
  again.
