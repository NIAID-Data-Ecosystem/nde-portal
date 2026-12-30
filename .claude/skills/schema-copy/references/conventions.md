# Schema terminology conventions

How `/schema-copy` runs apply the rules → "Schema definitions". The rules live
in `CONTENT_RULES_AND_CONVENTIONS.md` at the repo root: record new rules there,
not here. Scope, ownership, JSX-to-string conversion, merging, the equivalence
test and the base report template are in
`.claude/skills/extract-copy/references/conventions.md`. This file adds only
what's specific to schema terminology.

## Which schema field

| Shown as                                                                    | Field                       | Helper                                          |
| --------------------------------------------------------------------------- | --------------------------- | ----------------------------------------------- |
| A property's name: filter name, column header, section heading, field label | `alternateName`             | `getSchemaLabel(property, { type, casing })`    |
| What a property means: tooltip, filter description, info popover            | `abstract`                  | `getSchemaDefinition(property, { type })`       |
| What each enum value means: option tooltip, legend, badge tooltip           | `disambiguatingDescription` | `getEnumDefinitions(property, { type })[value]` |

Fallbacks, in the helper and nowhere else:

- `alternateName[type]` → any type's `alternateName` → `name`.
- `abstract[type]` → any type's `abstract` → `description` the same way →
  `undefined`.
- When a page shows text from a fallback, flag it in the report. A `description`
  fallback means the property has no `abstract` (a source fix).

`name` and `description` are never read directly. They're fallbacks only.

## Identifying the property

A string is schema terminology when you can name the **dotfield** it labels or
defines. Evidence, strongest first:

1. **The data it shows.** Trace the filter's options or the column's cells to
   the hook or fetcher that builds them, and the API field they come from
   (home's rows come from `useSourcesList`, whose `type` is each source's
   `collectionType` and whose `domain` is its `genre`). This also gives the
   `@type`: a list of sources means `ResourceCatalog`.
2. The code ties it to a property: a filter's `property`, a column's
   `accessorKey`/`id`, a `getMetadata*('x')` argument, or
   `item.property === 'x'` logic. These are often local names, not schema
   properties, so confirm them with 1.
3. Its copy key names the property (`names.measurementTechnique`,
   `columns.conditionsOfAccess`), shown by the overlap script as `key→`.
4. Its text equals the property's label or definition (`value≈`). This alone is
   **not** enough. Confirm it with 1.

An existing `SCHEMA_DEFINITIONS['x']` read is not evidence: it may read the
wrong property.

**Check the property's `count`** in the schema (the number of records that use
it). A count of 0 means no data holds that property, so it's almost certainly
not what the page shows. Before the pilot, home read the definitions of `type`
and `domain`, both count 0, while its columns showed `collectionType` and
`genre` (count 90 each). Report a count-0 property you were about to use, and
list it as a source cleanup candidate if nothing should use it. One exception is
settled: `type` (count 0) defines `@type`, which has no definition of its own.

Watch for:

- **Key ≠ property.** home's `filters.type` and `filters.domain` keys show
  `collectionType` and `genre`. Use the property the data comes from, and flag
  the mismatch.
- **Presentation concepts.** One UI field can combine several properties
  (Content Type = `about` + `exampleOfWork.about`). Use the property whose
  `alternateName` names the concept (`about` → `Content Type`), and say so in
  the report.
- **Generic words.** `Name`, `Description`, `Type`, `Date`, `Source` and `Email`
  match many nested properties. They're schema terminology only when the column
  or field really shows that property of the resource.

## Classification

| Category               | When                                                               | Action                                                |
| ---------------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| **label**              | Names a property                                                   | `getSchemaLabel`. Remove the duplicate key or literal |
| **definition**         | Defines a property                                                 | `getSchemaDefinition`. Remove the duplicate           |
| **enum definitions**   | Defines a property's enum values                                   | `getEnumDefinitions`. Remove the duplicate            |
| **not schema**         | Same words, another concept, or general UI copy                    | Leave it. List it under Excluded with the reason      |
| **missing in schema**  | The property has no `alternateName`/`name`, or no definition       | Keep the copy. Flag it as a source fix                |
| **waiting**            | The duplicate is in a shared feature's file the target doesn't own | Leave it. List it under Shared components skipped     |
| **approved exception** | The developer explicitly kept the page's own wording for this item | Leave it. Record it in follow-ups with its reason     |

The schema value wins even when today's copy reads better. Wording problems in
the schema are flagged as source fixes, never overridden in copy. An approved
exception (SKILL.md rule 4) is the only way a page keeps its own wording, and it
applies to that page only: the home resources table's exceptions don't carry
over to other tables.

## Casing

Pass the casing the rules → "Casing" give the context, not the casing the schema
value happens to have:

- `title`: filter names, column headers, section and card headings, tab labels,
  field labels in metadata lists, button labels.
- `sentence`: a label used inside a sentence, a tooltip or an `aria-label`, and
  placeholders.

The helper keeps any word with an inner capital (`API`, `DOI`, `PubMed`,
`ClinicalTrials.gov`). If a word needs other casing the helper can't produce (a
proper noun with only an initial capital in sentence case), flag it. Don't
special-case it at the call site.

Definitions (`abstract`) are shown as the schema writes them. Today some call
sites capitalize them or add a period (home's Conditions of Access filter).
That's re-casing, which SKILL.md rule 5 forbids: list the visible change, and
flag the schema value if it reads badly.

## Enum definitions

- Look values up by the enum value the API sends (`Open`), not by a display
  label. `getEnumDefinitions` matches the schema's keys case-insensitively and
  returns keys in the `enum`'s casing.
- **Display renames.** Some features show an enum value under another name
  (`formatConditionsOfAccess` shows `Restricted` / `Closed` as `Controlled` /
  `Registered`; `getAccessDefinition` looks their definitions up). Map the
  display key to its enum value in code, and get the definition from the schema.
  If the mapping isn't certain, ask. Never guess it.
- **Not shown today.** If the target doesn't show enum definitions now, adding
  them is new UI: propose it, and apply it only when approved.
- **Data quirks** (stray `)`, values outside the enum, a type missing its
  definitions) are returned as written or dropped by the parser. Flag them as
  source fixes and don't re-flag ones already in follow-ups.

## Flags specific to this skill

- **Source fixes:** missing `abstract` or `alternateName` for a type the page
  shows, schema wording or casing the helper can't fix, enum quirks. Not what
  follow-ups lists under "Schema owner's answers": those won't change.
- **Copy as logic:** a label compared in code (`label === 'Host Species'`), used
  as an id or React key, or matched in search. Switch the logic to the property
  id first, with identical behaviour.
- **Analytics:** events that send the display label (the filters' GTM events,
  the diseases charts' event labels). A label change renames the event too: say
  so in the change table's note.
- **Tests and e2e** that hard-code an old label or definition: list them, and
  fix them per the rules → "Tests".
- **Advanced search** names its fields through `getFieldLabel` and
  `getFieldDefinition` (`src/components/advanced-search/utils/fields.ts`), which
  hold its approved exceptions. It's a feature of its own: don't change it from
  another target.

## Report additions

Add these to extract-copy's report template. The header is
`## /schema-copy <target> [dry run]`.

In **Scope**, add:

- `Overlap: <the overlap script's summary line>`

Right after **Scope**, add the **Decisions** table: one row per filter, column
or field in scope that shows metadata terminology. The developer answers it row
by row ("Type: keep the label, use the abstract"), so it replaces most open
questions.

```markdown
### Decisions

| Item        | Data → property (type, count)                             | Label: now → schema  | Description: now → schema                   | Recommended               |
| ----------- | --------------------------------------------------------- | -------------------- | ------------------------------------------- | ------------------------- |
| Type filter | `useSourcesList` → `collectionType` (ResourceCatalog, 90) | Type → Resource Type | `type` abstract → `collectionType` abstract | Schema label and abstract |
```

- **Recommended** is always the schema value, unless follow-ups already record
  an approved exception for this item (say so). Add a short reason when the
  schema value has a problem (typo, fallback, count 0).
- A cell with no change says `same`. Enum definitions get their own column only
  when the target shows them.

After **Proposed content**, add:

```markdown
### Visible text changes

| Where (key path or file:line) | Property (type) | Now | Schema field | Becomes | Note |
| ----------------------------- | --------------- | --- | ------------ | ------- | ---- |

Note: casing applied, fallback used, analytics or test impact.

### Schema reads

| file:line | Now | Becomes |
| --------- | --- | ------- |

For example: `SCHEMA_DEFINITIONS['conditionsOfAccess'].abstract['Dataset']` →
`getSchemaDefinition('conditionsOfAccess', { type: 'Dataset' })`.

### Source fixes

Values to fix in the data the schema is generated from, not here. Each with its
property, field and type.
```

**Proposed content** lists only removals (duplicate keys), each with its
replacement helper call and the grep that proves nothing else reads it.
**Excluded** uses the reasons `not schema (<concept>)`, `missing in schema`,
`approved exception (<follow-ups entry>)`, plus extract-copy's reasons.
