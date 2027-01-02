# Content rules and conventions

Portal-wide decisions for UI copy and displayed values. New decisions go here,
and only here.

- Copy syntax and the `RichText` / `formatText` API:
  `src/components/rich-text/README.md`
- Open issues, approved exceptions, and decisions about single strings or
  features: `.claude/skills/extract-copy/references/follow-ups.md`
- How `/extract-copy` runs apply these rules:
  `.claude/skills/extract-copy/references/conventions.md`
- How `/schema-copy` runs apply the "Schema definitions" rules:
  `.claude/skills/schema-copy/references/conventions.md`

## Where copy lives

Each string goes in the narrowest scope that owns it.

- **One page:** `configs/content/<route>.json` (`/` is `home.json`). Import as
  `<PAGE>_COPY` (`HOME_COPY`).
- **A feature 2+ pages render:** `<folder-name>-copy.json` in the feature's root
  folder, named after the folder exactly. Import as `<FOLDER_NAME>_COPY`.
  - Subcomponents read their feature's file: relatively from inside the feature,
    from `src/…` elsewhere.
  - A folder rendered by one page holds that page's copy, even under
    `src/components` (`resource-sections` → `resources.json`). Once a second
    page renders it, it's a feature with its own file.
  - A shared subfolder inside a page-owned folder is its own feature.
- **Copy passed as a prop** to a shared component belongs to the caller.
- **`configs/content/global.json`:** vocabulary standardized on purpose
  (`Show more`, `Hide`, `Clear All`, `Log Out`), `@type` labels
  (`resourceTypes`), `genre` labels and definitions (`researchDomains`), the CMS
  pages' last-updated line, the brand name, the contact email (`contact.email`,
  filled into `mailto:{{email}}`), the suggest-a-source link (`suggestSource`),
  the NIAID-funded label (`niaidFunded`). Import as `GLOBAL_COPY`.
  - Check it before adding a string anywhere. New entries need approval.
  - A list item that becomes a global entry stays in its page's list by `id`
    alone, keeping its place and data (`isExternal`). Code fills its words from
    `global.json` (`home.json` → `resources.helpLinks`).
- **`configs/site.config.json`:** site name, nav labels (account menu included),
  breadcrumbs, SEO, footer. Reference it, never copy it. Changes need approval.
- **Not copy, never moved:** API responses, Strapi/CMS content,
  `schema-definitions.json`, `sample-queries.json`,
  `advanced-search-fields.json` (labels coupled to query logic).
  - Exception: search suggestions a page shows as buttons are page copy
    (`home.json` → `hero.searchSuggestions`).
- **Same text isn't the same copy.** Share a string only when it's the same
  concept and must change together.
- Text that must match everywhere (the portal name in prose) stays in its page
  file until it's approved for `global.json`.
- Split a page file (`configs/content/<page>/<area>.json`) only past about 400
  lines, after asking.

## JSON

- Top-level keys are the page's sections, in page order, after an optional
  `common`. Name a section for what it is (`resourcesTable`), not after its
  component. No `sections` wrapper, no nesting that groups nothing.
- camelCase keys. Leaf names where they fit:
  - `heading` (a section heading), `title` (card, dialog, alert)
  - `subtitle`, `description`, `body`
  - `label` (buttons, controls, fields, column headers)
  - `placeholder`, `ariaLabel`, `tooltip`
  - `image: { src, alt }`, `cta: { label, href }`, `emptyState: { title, body }`
- List items are objects with a stable kebab-case `id`.
- Values are strings, plus the arrays and objects that hold them. Other data
  (`isExternal: true`) only where a file already has it.
- One sentence or paragraph = one string. Never split it across keys or build it
  from fragments in code.
- Same pattern, different value: one template (`Copy {{label}}` for Resource ID,
  NCTID and DOI). Placeholders hold values (a label, a name), never phrases.
- The same string in several sections of one page, for the same concept: that
  file's `common` section.
- Real characters (`—`, `’`, `“”`, `≥`). Invisible ones as escapes (`\u00a0`,
  `\u200b`).
- `alt`, `ariaLabel` and `placeholder` keys are plain text, no markup (the
  content check fails on it). Single `*…*` / `_…_` aren't checked: check by eye.
- Text that code uses as logic gets a stable `id`. Code compares the id, never
  the text.

## Rendering copy

- Plain text: `{COPY.x}`.
- Placeholders, or a prop that needs a string: `formatText(COPY.x, { name })`.
- Markup, links, components or React-node values: `<RichText text={COPY.x} />`.
- Counts: `{ "one": "…", "other": "…" }` with `pluralForm`. `other` is required.
  `one` may leave values out but can't add its own.
- Use the lightest one that works. Markup only works in `RichText`.
- Links in copy render like CMS links: portal pages navigate in place, other
  sites open in a new tab with the external-link icon, `mailto:` stays in the
  tab.

## Casing

- **Title Case:** page and section headings, card titles, section, nav and tab
  labels, column headers, buttons. Buttons include links styled as buttons and a
  button's own tooltip and `aria-label` (`Back to Home`, `Clear All`,
  `Copy Resource ID`).
- **Sentence case:** text links and link sentences, menu and sort options,
  placeholders, other `aria-label`s and tooltips, table captions, and alert,
  empty-state and error titles (`No items match`).
- **Sentence case, too:** show/hide controls styled as text (collapsible
  triggers, accordion controls, unstyled underlined buttons): `Show more`,
  `Hide`, `Show details`, `Show 3 more`.
  - A real button that loads more stays Title Case (`Show More` on updates).
- Proper nouns and product names keep their capitals (`NIAID`,
  `Knowledge Center`, `Discovery Portal`, `GitHub`, `ORCID`).

## Numbers and bounds

- Always use thousands separators: `1,000`, not `1000` (`toLocaleString()` or
  `formatNumber` in `src/utils/helpers.ts`). Format the number before it fills a
  `{{value}}`.
- One-sided bounds: `≥ 1,000`, `≤ 9`, or `>= 1,000`, `<= 9`. Not `>`, `1000+` or
  words.
  - `>` means "more than". Screen readers drop `+` when punctuation is off.
- Public Sans has no `≥`/`≤` glyphs, so they render in the fallback font.
  Accepted.

## URLs

- Show URL values exactly as the API sends them. Normalize only the `href`.
- `normalizeUrl` (bare `www.` → `https://`), then `isUrl` to decide whether it's
  a link (`src/utils/helpers.ts`). Never upgrade `http://`.

## Labels from data

- `@type`: `formatAPIResourceTypeForDisplay` (labels in `global.json` →
  `resourceTypes`; `fallback: 'type'` for types the portal doesn't hold). It's a
  JSON-LD keyword, so the schema has no label or definition for it: where the
  property itself needs a definition, use `type`'s.
- `author` and `creator` have the same label, "Author", and show in one element:
  `getDisplayAuthors` (`src/utils/helpers/authors.ts`) lists the authors, then
  the creators not already named. It leaves out creators that don't name a
  person or an organization (follow-ups, B10). Never show `creator` on its own
  beside `author`.
- Formatters over API values (`formatDomainName`) stay functions in code. Their
  labels come from `global.json` when it has them (`researchDomains`).
- Never show an id or enum value as a label (`pie`, `bar`), even when CSS cases
  it. Map it to a label keyed by the id.

## Errors

- Users never see developer error text (`error.message`). Show `global.json` →
  `status.serverError` and log the details.

## Accessibility

- Accessible names are specific: not `close` on every tag.
- Show/hide `aria-label`s start with the visible label
  (`Show more about {{name}}`).
- Images that carry meaning have `alt`, and it doesn't repeat visible text.
  Decorative images use `alt=""`.

## Tests

- The test is about the words (wording, formatting, plurals, a specific
  accessible name): hard-code the expected text.
- The text is incidental (finding an element to test behaviour): import the copy
  (`<NAME>_COPY`).
- When a copy change breaks a test, fix that test only. Don't migrate others.

## Schema definitions

- `configs/schema-definitions.json` is the single source of truth for metadata
  terminology: property labels, property definitions and enum value definitions.
  Where copy JSON or code says the same thing, the schema wins. Remove the
  duplicate.
- **Exceptions are rare and need explicit approval.** A page keeps its own
  wording for a metadata term only when the developer approves it for that item,
  and the exception applies only there.
  - They're listed, with their reasons, in `follow-ups.md` → "Decisions made
    despite the schema". Record new ones there, not here.
  - Today's copy reading better isn't a reason: record the schema value under
    "Schema changes needed" instead.
  - **Conditions of Access names, portal-wide (2026-12-22):** the schema's
    Restricted and Closed show as Controlled and Registered everywhere, in
    values and inside schema text. The definitions are the schema's, for the
    record's type. Use `withAccessDisplayNames` and `getAccessDefinition`
    (`src/utils/formatting/conditionsOfAccessDefinitions.ts`).
- Read it through `src/utils/schema-definitions`, never field by field:
  - **Labels:** `alternateName` → `getSchemaLabel(property, { type, casing })`.
  - **Definitions:** `abstract` → `getSchemaDefinition(property, { type })`.
  - **Nested fields shown without their parent** (a list of every field, as in
    advanced search): `getSchemaPathLabel` puts the parents' labels first
    ("Citation PubMed ID"), and a `.name` takes its parent's label and
    definition. Use `getSchemaPathDefinition` with it.
  - **Nested fields shown under their parent** (a section or block that names
    it): the field's own label is enough. One with none takes the same
    property's label from elsewhere (`hasPart.encodingFormat` →
    `distribution.encodingFormat`, "Format").
  - **Enum value definitions:** `disambiguatingDescription` →
    `getEnumDefinitions(property, { type })`, keyed by the API's enum value.
  - Every field is keyed by `@type`. Pass the type the page shows.
  - Fallbacks live in the helpers only. Labels: the type's `alternateName`, then
    any type's, then `name`. Definitions: the type's `abstract`, then any
    type's, then `description`, then nothing. A page that shows a fallback is
    flagged (no `abstract` is a source fix).
  - Don't re-case, slice or append to what the helpers return.
- **Casing:** `getSchemaLabel` applies the "Casing" rules for its context:
  `title` (headings, filter names, column headers, field labels) or `sentence`
  (inside a sentence, tooltips, `aria-label`s). Words with an inner capital
  (`API`, `PubMed`, `ClinicalTrials.gov`) keep their casing. Definitions are
  shown as written.
- **By concept, not by text.** A string is schema terminology only when it
  labels or defines a metadata property. The same words for something else (a
  downloads table's `Name`, an account's `Email`) stay copy.
- **The file is read-only.** It's generated by
  `scripts/generate-schema-definitions`, which overwrites it, and custom fields
  come from `getCustomFields()` in that script. Never edit, reorder or reformat
  it, and never patch a value in code or copy. Wrong or missing values are fixed
  at the source.
- **New or changed UI** reads its labels and definitions from the helpers from
  the start. `/schema-copy <target>` finds and replaces any that don't.
