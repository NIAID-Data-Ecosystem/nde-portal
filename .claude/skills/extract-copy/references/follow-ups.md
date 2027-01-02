# Follow-ups

What's open after the copy work, and what was decided. Two skills keep this file
up to date: `/extract-copy` (UI copy) and `/schema-copy` (metadata terms). Last
sorted on 2026-12-30.

| Section                                                                           | Ids | For                               |
| --------------------------------------------------------------------------------- | --- | --------------------------------- |
| [Schema changes needed](#schema-changes-needed)                                   | S   | The schema owner                  |
| [Decisions made despite the schema](#decisions-made-despite-the-schema)           | D   | Anyone asking why a label differs |
| [Issues found while working on the copy](#issues-found-while-working-on-the-copy) | B   | Developers                        |
| [Other open items](#other-open-items)                                             | O   | Product and developers            |
| [Reference: decisions by feature](#reference-decisions-by-feature)                |     | The skills, before a run          |

**The schema** is `configs/schema-definitions.json`, generated from the API's
metadata definitions. It holds each field's label (`alternateName`), definition
(`abstract`) and the meaning of its values (`disambiguatingDescription`), per
resource type. The portal shows those texts, so a mistake there is fixed at the
source, not in the portal.

**Keeping it up to date:**

- Describe each issue once, in the section it belongs to. Feature entries point
  to its id.
- Give a new issue the next free number. Don't renumber or reuse ids.
- Delete an issue when it's resolved, along with what points to it. "In the
  portal" says what else to change.

## Schema changes needed

Checked against the schema file on 2026-12-30.

### S3. `conditionsOfAccess` doesn't cover all its values

- The list of values (`enum`) leaves out Varied and Unknown, although
  ResourceCatalog defines them. The portal ignores definitions of unlisted
  values.
- No other type mentions Varied, but 14 DataCollection records have it
  (2026-12-22).
- ResourceCatalog's Restricted definition has no final period ("…such as for
  access or use").
- **In the portal:** Varied and Unknown are explained from copy, and advanced
  search doesn't offer them. Once fixed, switch `formatting-copy.json` →
  `varied` and `unknown`, and `repository-matcher.json` →
  `access.terms.variedAccess`, to the schema.

### S7. `author.identifier` is defined as an organization's ID

"A unique ID for the organization." should be about the author. Shown in
advanced search.

### S8. Fields missing from the schema

| Field                      | Effect                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `publishingPrinciples`     | Counts towards a resource catalog's score, so its badge shows the raw field name      |
| `sourceOrganization.about` | Its label on the resource page is copy (`resources.json` → `provenance.fields.about`) |
| `isBasisFor.doi`           | The API sends it. Its label on the resource page is copy                              |

### S9. Fields with no label

Without a label, the portal shows the field's technical name ("Download Url
Name") or keeps its own copy.

- **Files:** `distribution.name`, `.description`, `.dateCreated`,
  `.datePublished`, and `downloadUrl.name` (shows as "Download Url Name", with
  the wrong casing)
- **Samples** (no Sample label): `locationOfOrigin`, `itemLocation`,
  `sample.itemListElement`, `sample.numberOfItems`

None of these has a definition either, except `sample.itemListElement` and
`sample.numberOfItems`.

- **In the portal:** once the file dates have labels, D5 can end.

### S11. Labels that could be clearer

| Field                     | Label today              | Problem                                                                        |
| ------------------------- | ------------------------ | ------------------------------------------------------------------------------ |
| `funding.identifier`      | "Identifier"             | Unclear in a table with other identifiers. "Funding Identifier" would end D4   |
| `sample.aggregateElement` | "Aggregated Information" | Doesn't say it's the experimental sample. A clearer label could end part of D6 |
| `isRelatedTo`             | "Related Resources"      | Repeats the title of the resource page's section                               |

### S12. Lists of values that don't match their definitions

Nothing visible in the portal so far.

- `creativeWorkStatus`: the list has only the Sample statuses.
- `collectionType`: "Other: Defined in NCIT or T4FS." is defined but not listed.

## Decisions made despite the schema

Approved exceptions: where the portal deliberately shows something other than
the schema's text. Each applies only where it says.

| Id  | Where                 | The portal shows                                                                         | The schema says                                           | Why                                                                | Approved   | Ends when                                 |
| --- | --------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------ | ---------- | ----------------------------------------- |
| D1  | Whole portal          | Controlled and Registered access                                                         | Restricted and Closed                                     | NIAID's names (niaid-feedback #169, nde-portal #59)                | 2026-12-22 | Permanent                                 |
| D2  | Home, resources table | Its own column headers, and "Type" as a filter name                                      | "Resource Type", "Abstract", …                            | Chosen for this table                                              | 2026-12-10 | Permanent                                 |
| D3  | Repository matcher    | "Type" (header, filter, chips)                                                           | "Resource Type"                                           | To match home                                                      | 2026-12-21 | Only together with D2                     |
| D4  | /search tables        | "Funding Identifier" column                                                              | "Identifier"                                              | The Samples table already has an "Identifier"                      | 2026-12-14 | S11                                       |
| D5  | Resource page         | Date Created, Date Modified and Date Published (files)                                   | No label for two of them ("Distribution Date Created", …) | The technical names are too long. Date Modified matches the others | 2026-12-15 | S9                                        |
| D6  | Advanced search       | "Cost of Access free", "Author ORCID ID", "Experimental Sample …", "Population Sample …" | "Cost of Access", "Author Identifier", …                  | Clearer in a list of every field                                   | 2026-12-23 | Permanent. S11 could end the sample names |
| D9  | Program collections   | "Parent Organizations" when there are several                                            | "Parent Organization"                                     | The schema has no plurals                                          | 2026-12-29 | Permanent                                 |

## Issues found while working on the copy

Not caused by the copy work, and not fixed.

| Id  | What happens                                                                                                                                                                                                                                                                                                                                            | Where                          | Cause and likely fix                                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1  | Several parent organizations run together: "NIAIDBoston University". Affects the SAVE, ITN and CARB-X programs (example: `gse216246`)                                                                                                                                                                                                                   | Resource page, Provenance      | `resource-sections/components/provenance/index.tsx` renders the list as is. Join it with ", ", as /program-collections does                                                        |
| B2  | Searching for a source that belongs to another ("plasmodb") hides its Metadata Compatibility badge                                                                                                                                                                                                                                                      | /sources                       | `src/views/sources/components/main.tsx` looks for the parent among the filtered sources. Use the full list                                                                         |
| B3  | Fields with no data still show: Supported Platforms and Software Requirements (likely always disabled), and the files' Date Created column (always "No data")                                                                                                                                                                                           | Tool cards, resource page      | No record has `availableOnDevice`, `softwareRequirements` or `distribution.dateCreated`. Decide whether to remove them. The platforms may be in `operatingSystem` (21,280 records) |
| B4  | HTML in an API description is rendered instead of shown as text                                                                                                                                                                                                                                                                                         | /sources, /program-collections | `StyledCardDescription` (`src/components/table-of-contents`) uses `rehype-raw`. The feature and disease lists use it too                                                           |
| B5  | Nothing visible: the carousel keeps the news it was built with. But a request that gets no response throws a misleading error                                                                                                                                                                                                                           | Home, news carousel            | `fetchNews` throws `err.response`, which is empty then, and the carousel reads `error.message` from it. The updates page guards against it                                         |
| B6  | The sitemap lists /settings, a page that asks search engines not to index it                                                                                                                                                                                                                                                                            | Sitemap                        | `next-sitemap.config.js` only leaves out pages whose `env` excludes production, and /settings has none. Leave out `preventIndexing` pages                                          |
| B7  | Nothing visible: the search box's HTML id is its label, so it contains spaces and changes with the copy                                                                                                                                                                                                                                                 | Shared search box              | `SearchInput` (`src/components/search-input`) uses `ariaLabel` as the id. Generate one                                                                                             |
| B8  | Nothing visible: an empty-state message that never shows                                                                                                                                                                                                                                                                                                | /saved                         | `SavedTableSection`'s default (`saved.json` → `common.noItems.body`): both callers pass their own. Remove it                                                                       |
| B9  | The sources badge is never checked by the accessibility tests                                                                                                                                                                                                                                                                                           | Tests                          | The fixtures in `e2e/accessibility/sources.spec.ts` have no `metadata_completeness`. Add it to one source                                                                          |
| B10 | **To fix in the dataset (Vivli).** About 1,990 `creator` values don't name a person or an organization: phone lines ("Call 1-877-CTLILLY…"), job titles ("Medical Director"), contact points and departments ("Use Central Contact"), in 1,932 of 6,106 datasets on staging (2026-12-30). The portal hides them for now. A few one-off names still show | /search, resource page         | The source's `creator` values are wrong, so metadata downloads still have them. Once they're fixed, remove `src/utils/helpers/creator-names.ts` and its use in `getDisplayAuthors` |
| B11 | An author's name with a degree after a comma is turned around: "Bernard Chaitman, MD" would show as "MD Bernard Chaitman"                                                                                                                                                                                                                               | Wherever authors show          | `formatAuthorName` (`src/utils/helpers/authors.ts`) reads any comma as "Last, First". Creators skip that step                                                                      |

## Other open items

### To decide

- **O4. The search bar's Type options.** Three are named after repository types
  ("Dataset Repository", "Computational Tool Repository", "Sample Repository"),
  but they filter by resource type. The portal's rule would give the names in
  `global.json` → `resourceTypes` ("Dataset", …).
  `e2e/accessibility/search.spec.ts` looks for `/dataset repository/i`.
- **O5. "Search" or "query" on the welcome page.** It says "To save a search";
  the saved page says "To save a query".
- **O6. Analytics labels on the disease charts.** Clicks send the text on
  screen, so renaming a label splits its history. The categories already use
  fixed values.
- **O7. /sources: "Last Curated" or "Date Modified"** (on hold, 2026-12-29). The
  schema's label is "Date Modified", and the catalog's own resource page shows
  the same date under it. "Last Curated" says more clearly that the date is
  about the record, not a data release. Only standalone resource catalogs show
  it (36 on 2026-12-29): they have no harvested data, so no release date.
  Harvested sources, including those with a catalog record, show "Latest
  Release".
- **O8. Tooltips for sample availability.** The schema defines its true and
  false values, but the tables show the raw values without explaining them.
  Adding tooltips would be new UI.
- **O9. The Conditions of Access definition in advanced search.** It uses
  ResourceCatalog's text, because that one covers Varied and Unknown. Since the
  schema update of 2026-12-30, that text no longer mentions Embargoed, which the
  value menu offers. Dataset's text is the opposite: it has Embargoed, but not
  Varied and Unknown, which the menu doesn't offer (S3). Dataset's text would
  match the menu.

### Not started

- **O10. Stop hiding `creator` in the metadata badges, once upstream drops it.**
  `creator` is now optional (schema owner, 2026-12-30), but on 2026-12-30
  `scores.py` (nde-crawlers, `main`) still lists it as recommended for
  DataCollection, and the API still scores it: 4 sources in production, 11 on
  staging. Both badges leave it out in code. Until the scores are recalculated,
  a data collection's total can be one higher than its tooltip's, and the source
  badge's percentages still count it. Then remove `HIDDEN_FIELDS` and
  `isShownField` (`metadata-completeness-badge/helpers.ts`) and their uses in
  both badges.
- **O1. Names of filter tags outside the filter panel.** On /search (tags and
  "How are my filters combined?") and /saved, a field that isn't in the panel
  shows its technical name ("SDPublisher Name"). No portal link creates one:
  they come from edited, external or old links. Suggested fix, analyzed on
  2026-12-29: in `generateTagName` (`filters/components/tag/utils.ts`), fall
  back to `getSchemaPathLabel` without the `.raw` suffix, for Dataset ("Metadata
  Publisher"), and handle the `_or` group before looking up a name. `Type` and
  `ID` stay the same. Two names in `utils.test.ts` change.
- **O2. Schema labels inside sentences.** The portal lowercases them in code, or
  repeats them in lowercase copy that can drift from the schema. Add one
  lowercase mode to `getSchemaLabel` and use it in all of these:
  - Lowercased in code: the search filters' any/none options and tooltips
    (`checkbox.tsx`), list messages (`list.tsx`), search placeholder
    (`filters.tsx`), date filter message (`histogram-section.tsx`) and combined
    filters text (`toInlineName` in `tag/criteria.ts`); the repository matcher's
    search placeholder (`Filters.tsx`); and the metadata pills' no-data tooltip
    (`card/metadata-accordion/index.tsx`).
  - Written in copy: the pills' `searchAriaLabel`s (`metadata-copy.json`), and
    the `itemLabel`s in `search.json` and `resources.json`. These are plural, so
    a lowercase mode alone doesn't cover them. `application categories` no
    longer matches the "Application Type" label.
- **O3. The brush keyboard instructions are in two files,** word for word:
  `filters-copy.json` → `dateFilter.brush.instructions` and `diseases.json` →
  `charts.treemapList.brush.instructions`. Move them to one `brush-copy.json` in
  `src/components/brush`.

## Reference: decisions by feature

For the skills. A run starts from its target's entry, if there is one, and
doesn't raise what's settled here again. An entry holds only what the code can't
say: decisions, couplings, and why something waits. One entry per feature folder
or page, shared by both skills. A **schema pass** is a finished `/schema-copy`
run.

### Schema owner's answers

Settled between 2026-12-30 and 2027-01-01: the schema won't change for these.
Don't list them as schema changes again.

- **`creator` and `author` are both "Author"** on purpose: their values belong
  in one UI element. The resource page, the search card and the results tables
  list the creators after the authors (`getDisplayAuthors`), without repeating a
  name. Creators' names are shown as written (Vivli's often end in a degree or a
  company suffix after a comma), except those that don't name anyone, which are
  left out until the dataset is fixed (B10). Metadata downloads keep the two
  fields apart. `creator` is also optional now, so the metadata badges leave it
  out (O10).
- **`@type` has no label or definition of its own.** It's a JSON-LD keyword, not
  a schema property; the schema only defines each type. Type names come from
  `global.json` → `resourceTypes`, and the property's definition is `type`'s,
  although no record has that field. Both are permanent.
- **`genre` doesn't define its values**, for now: NIAID and BMIC define them.
  The research domain descriptions stay in `global.json` → `researchDomains`.
- **ComputationalTool has no `measurementTechnique` or `variableMeasured`.**
  They aren't relevant to tools, so their missing label and `abstract` for that
  type isn't a gap, although the schema still has a long `description` for it.
  No tool record has either field, and the portal doesn't show them for tools.
- **`hasAPI` and `isAccessibleForFree` are booleans**, and their
  `disambiguatingDescription` says what true and false mean ("True: API
  Available."). See `src/components/badges` for how the portal uses it.
- **`disambiguatingDescription` isn't a property to display.** It holds what a
  property's values mean, for the UI, so it needs no label or definition of its
  own, and the portal never shows it as a name and a value.
- **`displayName` isn't a property to display either** (`species`,
  `infectiousAgent`, `about`, `exampleOfWork.about`). It holds the text to show
  for a value ("Human | Homo sapiens"), so it needs no label or definition. The
  portal shows it as the value, under its parent property's label ("Host
  Species").
- **`fromEXTRACT` is NDE-specific and isn't displayed** (`healthCondition`,
  `infectiousAgent`, `species`), so it needs no label or definition.
- **Funding's nested fields combine the parent's and child's labels**
  (`funding.name`, `.startDate`, `.endDate`, `funding.funder.alternateName`), so
  they need none of their own. The schema's `name` already does ("Funding Start
  Date"). Where the parent is shown, the child's name is enough: "Alternate
  Name" in the funder details.
- **`funding.funder.employee`, `.class` and `.role` aren't displayed**, so they
  need no labels. Employees are in the API (108,780 records) and in metadata
  downloads.
- **Related resources' nested fields need no labels of their own**
  (`isBasedOn.@type`, `isBasedOn.additionalType.name`, `citedBy.@type`,
  `hasPart.encodingFormat`, `isRelatedTo.citation.pmid`). Where the parent is
  shown, as on the resource page, they use the property's default label ("Type",
  "Format", "PubMed ID"). Where it isn't, the parent's and child's labels are
  combined: "Based On Also Classified As" in advanced search.

### Schema updates

- 2026-12-18: every `abstract` and every enum definition
  (`disambiguatingDescription`) now starts with a capital and ends with a
  period, so every schema tooltip and definition on the pages already done
  gained a final period. Accepted as the schema value (developer, 2026-12-18).
  The same update added enum definitions for `hasAPI`, `isAccessibleForFree` and
  the `sampleAvailability` properties, and changed `isAccessibleForFree`'s
  `alternateName` from "Free Access" to "Cost of Access".
- 2026-12-21: the `@type` abstracts for ComputationalTool and ResourceCatalog
  say "Computational Tools" and "Resource Catalogs" (were run together), so the
  TypeBanner tooltips changed on /search cards and the resource page. Accepted
  as the schema value (developer, 2026-12-21). The same update reworded
  `conditionsOfAccess`'s ResourceCatalog enum definitions for repositories ("The
  data in the repository is freely available.", …) and dropped Embargoed from
  them. Home's Conditions of Access tooltips read them (see `home`). What's
  still wrong there is S3.
- 2026-12-30: ten fields changed. The visible changes:
  - `distribution.encodingFormat` and `exampleOfWork.encodingFormat` are
    "Format" (was "File Format"), and `distribution.contentSize` is "Size" (was
    "File Size"): the downloads table and Example from Source on the resource
    page. Advanced search adds the parent's label, so it still says "File
    Format", and "Input File Format" and "Output File Format" became "Input
    Format" and "Output Format".
  - `alternateIdentifier` has a Sample label and definition: the sample tables'
    column is "Alternate Identifier(s)" (was "Alternate Identifier").
  - `dateProcessed` is "Date the sample was processed" (was "…collected").
    Accepted as the schema value (developer, 2026-12-30), so the sources badge
    dropped its own "Date Processed".
  - ResourceCatalog's `conditionsOfAccess` texts no longer mention Embargoed:
    home, the repository matcher and advanced search (O9).
  - Nothing visible: `infectiousAgent` is "Pathogen Species" in the schema too,
    and `spatialCoverage.locationType` defines Screening.

### Server-error fallback

- `global.json` → `status.serverError`
  (`It’s possible that the server is experiencing some issues.`) is the one copy
  of this fallback (developer, 2026-12-04). Pages that render it read the global
  entry.
- Program collections, diseases and features stopped showing `error.message`,
  the developer error their fetchers throw: they always show
  `status.serverError`, and the fetchers log the details (developer,
  2026-12-07/08). Flag the same in pages whose fetchers throw developer
  messages.

### `src/views/search/components/filters`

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
- Filter names are still lowercased in code where they sit inside a sentence:
  O2, not a per-call fix. The tags' fallback names: O1.

### `advanced-search`

- The number input's operator options show their query operators (`=`, `>`,
  `>=`, `<=`, `<`) after the word labels (`Greater than or equal to`), and keep
  them (developer, 2026-12-03). Don't flag the symbols again.

Schema pass (developer, 2026-12-23, field by field). Don't flag these again:

- Field names and definitions, in the field menu and the query builder, come
  from `getFieldLabel` and `getFieldDefinition`
  (`src/components/advanced-search/utils/fields.ts`), with Dataset's text. A
  nested field's name includes its parents' labels ("Citation PubMed ID"),
  because 35 of the 85 selectable fields are labeled "Name" and 7 "Identifier".
  A `.name` takes its parent's label and definition ("Health Condition").
- `isBasedOn.additionalType.name` has no label, so `fields.ts` reads it as its
  parent: "Based On Also Classified As" (developer, 2027-01-02).
- Names kept as copy (D6), in `addTerms.fieldSelect.fieldLabels`:
  - "Cost of Access free" (`isAccessibleForFree`) and "Author ORCID ID"
    (`author.identifier`): chosen by the developer.
  - The sample fields' "Experimental Sample …" and "Population Sample …": the
    schema's parent labels don't tell the two apart clearly (S11).
    `sample.associatedGenotype` and `sample.cellType.name` have count 0, so the
    menu doesn't offer them; they're there to match the others.
- Conditions of Access uses ResourceCatalog's definition, as home does, because
  it includes Varied and Unknown. The value menu doesn't offer those two: the
  schema's `enum` omits them (S3). It offers Embargoed, which that definition no
  longer mentions: O9.
- Type uses the definition of `type`: `@type` only defines each type (see
  "Schema owner's answers").
- The Conditions of Access value menu shows Controlled and Registered and
  submits the API's Restricted and Closed. Queries typed, loaded as text or
  edited in the builder show the API value, as `@type` does.
- `disambiguatingDescription` and the three `fromEXTRACT` fields aren't in the
  field menu (developer, 2026-12-30; see "Schema owner's answers"). Typed
  queries can still use them. 65 ClinEpiDB datasets hold a study summary in
  `disambiguatingDescription`, which All Fields still finds.
- The field menu filters by name, so "spatial" and "temporal" no longer find
  Geographic Coverage and Time Period Covered.

### `src/components/error`

- `ErrorBanner`'s headings are in `ErrorBanner/error-banner-copy.json`, beside
  the component (developer, 2026-12-09).
- Only `ErrorBanner`'s headings (`Errors`, `Warnings`, `Information`) are its
  own: the titles and messages it lists come from `advanced-search.json` →
  `common.queryErrors` and `queryBuilder.rawQuery.noResultsWarning`. Leave them
  there.

### `src/components/metadata`

Schema pass (developer, 2026-12-14). Don't flag these again:

- The pill and block labels come from `getSchemaLabel` (title casing), and
  `metadata-copy.json` no longer has `properties.*.label`. The generators fix
  the type: `generateMetadataContent` uses Dataset (labels are identical for the
  resource catalogs and data collections it also serves; pass the record's type
  if they ever differ), `generateMetadataContentforCompToolCard` uses
  ComputationalTool. Renamed: Pathogen → Pathogen Species, Species → Host
  Species, Usage Info → Usage Information, Feature List → Features, Available on
  Device → Supported Platforms, the funding tag ID → Identifier.
- The `searchAriaLabel` templates name the property in lowercase copy: O2.
- `availableOnDevice` and `softwareRequirements` have no data: B3.
- `sample` has no ResourceCatalog `alternateName`: resource catalog cards get
  Sample through the any-type fallback (same text).

### `src/components/metadata-compatibility-source-badge`

Schema pass (developer, 2026-12-28). Don't flag these again:

- The field names (bin tooltips, screen-reader summary, sort order) come from
  the completeness badge's `getTooltipDetails`. Title casing, as the fields'
  names, although they start a sentence.
- `creator` has no square: O10.
- Every source uses Dataset. Sources are repositories, but the badge scores
  their records, mostly datasets, and all 61 scored fields have the same label
  for every type (checked 2026-12-28).
- `dateProcessed` shows the schema's label, "Date the Sample Was Processed",
  although its sibling is "Date Collected" (developer, 2026-12-30).

### `src/components/metadata-completeness-badge`

Schema pass (developer, 2026-12-28). Don't flag these again:

- The tooltip's field names come from `getSchemaLabel` (title casing) for the
  record's type, and the rows sort by them. Types without a list in
  `fields.json` (Sample, Disease) show no badge.
- `creator` is left out of DataCollection's list: O10. Without it, no two fields
  in a list share a label.
- `publishingPrinciples` isn't in the schema, so its row shows the raw id (S8).

### `src/components/table-of-contents`

- The sources page appends a markdown link (`Visit {{name}} website`) to each
  API description it passes to `StyledCardDescription`, so that component must
  keep rendering markdown. Raw HTML in it renders too: B4.

### `src/components/badges`

- Schema pass (developer, 2026-12-17). Don't flag these again: the Has Download
  badge's label is `{{label}}: {{value}}`, filled with `hasDownload`'s schema
  label ("Download Coverage") and the value in the enum's casing. Its tooltip is
  the enum definition for the value, shown as written; Aggregate data and
  Prohibited got tooltips this way (new UI). Retired's tooltip is the
  `creativeWorkStatus` enum definition for the record's type. Colors and the
  Retired label stay in code and copy.
- HasAPI ("API Available" / "API Not Available") and AccessibleForFree ("No Cost
  Access" / "Paid Access") (developer, 2026-12-30): the labels say what the
  schema says each value means, but stay copy, because the schema's texts end in
  a period. The tooltips are the property's `abstract` for the record's type,
  not the value's meaning, which would only repeat the label.
- The conditions-of-access badge's tooltip is the enum definition for the
  record's type (developer, 2026-12-22; see `src/utils/formatting`).

### `src/components/type-banner`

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
- Schema gap: S12 (`collectionType`).

### `src/components/page-container`

- Schema pass (developer, 2026-12-18). Don't flag these again: the search bar's
  Type menu (`search/components/input.tsx`, in the nav search and on home)
  filters `@type`. Its label is `getSchemaLabel('@type')` ("Type", from `name`:
  no `alternateName`), and `search.typeFilter.label` is gone. Its description
  stays the `type` property's abstract, now through
  `getSchemaDefinition('type')`: `type` has count 0, but `@type` has no
  definition of the property as a whole, only one per type, and won't get one
  (see "Schema owner's answers").
- The Type options' wording: O4.

### `src/components/bookmark-buttons`

- `BookmarkIconButton`'s tooltip shows its whole `aria-label`, so the saved
  page's labels, which name the item, show the full name in the tooltip.

### `src/components/alert`

- `Read More` / `Read Less` stay in the file, as `READ_TOGGLE_LABELS`, not in
  JSON, and keep their casing (developer, 2026-12-09). Don't flag them again.

### `src/utils/auth`

- The provider labels (`GitHub`, `ORCID`, `NIH Login`) are product names and
  stay in code. Don't flag them again.
- Login button text is page copy, in `login.json` → `providers.loginText` keyed
  by provider id, not in `KNOWN_PROVIDERS` (developer, 2026-12-09).

### `src/components/navigation-bar`

- Nav labels come from `site.config.json` where it describes the nav (developer,
  2026-12-09): the account menu is `navigation.account` (its fallback label
  `Account`, and its links from the pages' `nav`), and the login button reads
  `pages['/login'].nav.label`. `Log Out` and `Loading...` are `global.json`
  entries (`actions.logOut`, shared with the settings page; `status.loading`).
  Only the aria-labels and the new-tab hint are in `navigation-bar-copy.json`.
- The account menu isn't filtered by `env`, unlike the primary nav: `/saved`'s
  `env` (dev, staging) would hide it in production, where auth is on.

### `src/components/footer`

- All footer copy is in `site.config.json` → `footer` (developer, 2026-12-09):
  the data-harvest link (`dataHarvest`, filled with `{{date}}`, shown once the
  date loads) and the last-update link's wording (`contentUpdate`), which
  `scripts/generate-footer-content.ts` reads to write `lastUpdate` at build
  time. Edit `contentUpdate`, not `lastUpdate`.
- The Disclaimer link keeps `isExternal: true`, although `/disclaimer` is a
  portal page, so it looks like the other policy links (developer, 2026-12-09).
  Don't flag it again.

### `diseases`

- The strings that came from `disease-page.json` (`showcase`, the chart headings
  and descriptions, `external`) still render through `MarkdownContent` and
  `fillTemplatePlaceholders` (react-markdown; `{{Topic}}` capitalizes the
  value). Keep them there: RichText changes the DOM. `MarkdownContent` dropped
  `rehype-raw` (developer, 2026-12-08), so HTML in those templates shows as
  text; `IntroSection` keeps it for the CMS description and image caption.
- The chart analytics categories are fixed values in code
  (`DISEASE_ANALYTICS_CATEGORIES`, the facets' `analyticsLabel`), so renaming
  copy doesn't rename them (developer, 2026-12-08). Event labels still send
  display text: O6.
- Schema pass (developer, 2026-12-15). Don't flag these again:
  - The treemap/list facet labels (Health Condition, Measurement Technique,
    Pathogen Species) and the Conditions of Access and Source chart headings
    come from `getSchemaLabel` (Dataset, title casing); the facet tooltips are
    the `abstract`s (`getSchemaDefinition`), no longer the long `description`s.
  - Stay copy: the Data Types heading and the Resource Type Distribution chart
    title (type names aren't schema), the chart descriptions and the treemap
    intro (page prose; it still says "Pathogens").
  - The conditions-of-access chart's legend shows the portal's access names with
    Dataset's enum definitions, since the facet counts every type (developer,
    2026-12-22; see `src/utils/formatting`).

### `sources`

Schema dry run (2026-12-28/29). The badge is done (see
`src/components/metadata-compatibility-source-badge`); the rest is on hold
(developer, 2026-12-29).

- "Last Curated" (`common.releaseDates.lastCurated`): O7.
- Page copy, not schema: "Latest Release" is the harvest's `version` (stored in
  a variable named `dateModified`), and "First Released" is the first GitHub
  commit of the source's crawler. The page has no other schema terms.
- A child source's badge disappears while searching: B2.

### `program-collections`

- Schema dry run (developer, 2026-12-29): the page stays as it is. Don't flag
  these again:
  - "Parent Organization" / "Parent Organizations"
    (`collectionCard.parentOrganizations`) stays copy: D9.
  - "Program Collections" (heading, sidebar) names the page. It isn't
    `sourceOrganization`'s label, "Program Collection".

### `features`

- The list cards' button text is the page title, the same as the card's title.
  Kept as it is (developer, 2026-12-08). Don't flag it again.
- Scanned for schema terms on 2026-12-28: none. No `/schema-copy` run needed.

### `settings`

- `/settings` in `site.config.json` (developer, 2026-12-09): SEO title
  `Settings`, nav label `Account Settings` for the account menu. Breadcrumbs
  prefer a page's nav label, so the page passes its heading (`settings.json` →
  `header.heading`) as `breadcrumbsTitle` to keep `Settings`.
- `/settings`, `/saved` and `/welcome` set `preventIndexing` (developer,
  2026-12-09). The sitemap still lists `/settings`: B6.

### `saved`

- The page is `Saved Searches`, as its nav label and SEO title say; what it
  lists are "queries" (`Saved Queries`), and the search page's bookmark labels
  say query too (developer, 2026-12-09). The welcome tips still say "To save a
  search": O5.
- `SavedTableSection`'s unused default message: B8.
- Schema pass (developer, 2026-12-16). Don't flag these again: the saved
  resources' Name, Type, Source and Date Modified (was "Updated On") headers
  come from `getSchemaLabel` (Dataset; the same for every type). Type reads
  `@type`, which the cells show, not `type` (count 0); its label is `@type`'s
  `name`, since it has no `alternateName`. The saved queries' columns and Saved
  On aren't resource metadata and stay copy.

### `welcome`

- `welcome.json` names two user-menu items in its copy, `Saved Searches` and
  `Account Settings`, as literal text (developer, 2026-12-08). The menu's own
  labels are `site.config.json` → `pages['/saved'].nav` and
  `pages['/settings'].nav`, so renaming one there doesn't update the welcome
  page: change both.

### `home`

- `fetchNews` errors without a response: B5.
- Schema pass (developer, 2026-12-10). These are home-only decisions; don't
  apply them elsewhere, and don't flag them again:
  - The resources table lists sources (repositories and resource catalogs), so
    lookups use `ResourceCatalog`. The Type column and filter show
    `collectionType`, and Research Domain shows `genre`.
  - The Type filter label (`resources.table.filters.type`) and all five column
    headers (`resources.table.columns`) stay as copy (D2), although the schema
    says `Resource Type` and `Abstract`. The Description cells show each
    source's `abstract`.
  - The Type and Research Domain filter descriptions are the `collectionType`
    and `genre` abstracts, so they follow the schema when it's regenerated.
  - The Conditions of Access filter's label comes from the schema.
  - The Conditions of Access filter description is the ResourceCatalog
    `abstract`, and the Access column's badge tooltips are the ResourceCatalog
    enum definitions (the table lists repositories), under the portal's access
    names (developer, 2026-12-21; see `src/utils/formatting`).

### `ontology-browser`

- The `NCBI Taxonomy` option name stays in code in `ONTOLOGY_BROWSER_OPTIONS`
  (`utils/api-helpers.ts`), the ontology's own name, shared with `/search`'s
  popup (developer, 2026-12-04). Don't flag it again.
- Scanned for schema terms on 2026-12-28: none. No `/schema-copy` run needed.

### `repository-matcher`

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
    schema defines Varied, but `enum` doesn't list it, so the helper drops it
    (S3).
  - The access badges got tooltips (new UI, developer, 2026-12-21): the badge's
    dictionary term, or, for Embargoed and Unknown (no term), what
    `getAccessDefinition` returns, as on home.
  - The Type column shows `collectionType` values. Its description is
    `collectionType`'s abstract, and its terms are `collectionType`'s enum
    definitions (identical to the old copy).
  - The Type header, filter name and chips stay "Type"
    (`table.columns.type.label`): D3.
  - The research domain terms stay `global.json` → `researchDomains`: `genre`
    has no enum definitions (see "Schema owner's answers").
  - `info.filterDescription` was never read and is gone.

### `resources`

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
    `sourceOrganization.about`, which isn't in the schema (S8).
- Schema pass, part 2 (developer, 2026-12-15). Don't flag these again:
  - Labels from `getSchemaLabel` (title casing; module-level labels use Dataset,
    identical for every type): downloads Name, Download, Description, Format and
    the "Size:" line (`distribution.*`; Name, Description come from `name`:
    "File Name", "File Description"); the Funder column and the funder details'
    Funder and Parent Organization; the based-on and cited-by columns; the
    example of work (DataCollection: Schema Version, Format, Additional
    Property, its caption in sentence case, and the hidden Name / Value
    headers); the related-resource headings (`isRelatedTo` → Related Resources,
    `hasPart` → Component) and their scroll regions' aria-labels in sentence
    case; the block labels (Author, Citation Text, Component, Source,
    Relationship, Journal, Date Published, and the "PubMed ID:" identifier
    line), each read under `isBasisFor` or `isRelatedTo` (labels are identical
    under every related property that has the field); the "Abstract:" label.
    "Label:" items use `common.fieldLabel`.
  - The downloads table's Date Created, Date Modified and Date Published headers
    stay copy (`downloads.table.columns`): D5. The funding table's dates are
    "Funding Start Date" and "Funding End Date", from the schema's `name`
    (developer, 2027-01-01).
  - The Type columns use `@type`'s label, and the block's Format and the
    citation's "PubMed ID:" line the same property's label from elsewhere
    (developer, 2027-01-02).
  - Stay copy: "Funding Name / Identifier" (two properties), the funder details'
    Alternate Name(s), the block's DOI, and `funding.heading`.
  - Columns and details with no data: B3.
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
- Several parent organizations run together in Provenance: B1.

### `src/utils/formatting`

- `formatResourceTypeForAPI` keeps its hard-coded display-label aliases
  (`resource catalog`, `computational tool`) on purpose (developer, 2026-12-03).
  It turns filter values from old links into API types, so it must keep
  accepting a label after `global.json` → `resourceTypes` renames it. Don't
  derive it from the JSON.
- Schema pass (developer, 2026-12-22, after the schema owner meeting). Don't
  flag these again:
  - Portal-wide (D1): Conditions of Access keeps the names Controlled and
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
    matcher's `access.terms.variedAccess`, once S3 is fixed.

### `search`

- Schema pass (developer, 2026-12-14). Don't flag these again:
  - Results-table headers come from `getSchemaLabel` (`columnHeader` in
    `results-table/columns.tsx`). Shared columns use Dataset; a table's own
    columns use its type (Dataset, ComputationalTool, DataCollection, Sample),
    and Content Type is `about` for ResourceCatalog. Renamed: Pathogen →
    Pathogen Species, Species → Host Species, Usage Info → Usage Information,
    Samples → Sample, Application Categories → Application Type, Programming
    Languages → Programming Language, Feature List → Features. The headers are
    also the XLSX export's header row.
  - The Funding ID column is "Funding Identifier"
    (`resultsTable.columns.fundingId`), not the schema's "Identifier": D4.
    Switch it to `columnHeader` once S11 is fixed.
  - The result card's section labels are the schema's, singular (Topic Category,
    Content Type, Application Type, Programming Language), and its tooltips are
    the `abstract`s for the record's type: sections, metadata pills, the date
    (also on the resource-catalog card) and the collection size. Content Type
    reads `about` for ResourceCatalog, like the filter. `CONTENT_TYPE_TOOLTIP`
    is gone; `config/content-type.ts` stays import-free.
  - The sections' `itemLabel`s (`topics`, `application categories`, …) stay
    copy, plural and lowercase inside sentences (O2). `application categories`
    no longer matches the "Application Type" label.
  - The resource-catalog card's Content Types label is the schema's "Content
    Type" (`about`, ResourceCatalog), as on the result card (developer,
    2026-12-14).
- The `sampleAvailability` tables show raw values: O8.
- A data collection's card shows a bare number when its collection size has only
  a `maxValue` (`20`, not `≤ 20`). Kept (developer, 2026-12-09). Don't flag it
  again.
