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

1. The code already ties it to a property: a filter's `property`, a column's
   `accessorKey`/`id`, a `getMetadata*('x')` argument, a
   `SCHEMA_DEFINITIONS['x']` read next to it, or `item.property === 'x'` logic.
2. Its copy key names the property (`names.measurementTechnique`,
   `columns.conditionsOfAccess`), shown by the overlap script as `key→`.
3. Its text equals the property's label or definition (`value≈`). This alone is
   **not** enough. Confirm it with 1 or 2.

Watch for:

- **Key ≠ property.** home's `filters.domain` filters on `domain`, but its text
  `Research Domain` is `genre`'s `alternateName`. Use the property the code
  queries, and flag the mismatch when the label belongs to another property.
- **Presentation concepts.** One UI field can combine several properties
  (Content Type = `about` + `exampleOfWork.about`). Use the property whose
  `alternateName` names the concept (`about` → `Content Type`), and say so in
  the report.
- **Generic words.** `Name`, `Description`, `Type`, `Date`, `Source` and `Email`
  match many nested properties. They're schema terminology only when the column
  or field really shows that property of the resource.

## Classification

| Category              | When                                                               | Action                                                |
| --------------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| **label**             | Names a property                                                   | `getSchemaLabel`. Remove the duplicate key or literal |
| **definition**        | Defines a property                                                 | `getSchemaDefinition`. Remove the duplicate           |
| **enum definitions**  | Defines a property's enum values                                   | `getEnumDefinitions`. Remove the duplicate            |
| **not schema**        | Same words, another concept, or general UI copy                    | Leave it. List it under Excluded with the reason      |
| **missing in schema** | The property has no `alternateName`/`name`, or no definition       | Keep the copy. Flag it as a source fix                |
| **waiting**           | The duplicate is in a shared feature's file the target doesn't own | Leave it. List it under Shared components skipped     |

The schema value wins even when today's copy reads better. Wording problems in
the schema are flagged as source fixes, never overridden in copy.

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
That's re-casing, which rule 4 forbids: list the visible change, and flag the
schema value if it reads badly.

## Enum definitions

- Look values up by the enum value the API sends (`Open`), not by a display
  label. `getEnumDefinitions` matches the schema's keys case-insensitively and
  returns keys in the `enum`'s casing.
- **Display renames.** Some features show an enum value under another name or
  key (`formatConditionsOfAccess` and `formatting-copy.json` key definitions by
  `controlled` / `registered`, while the enum says `Restricted` / `Closed`). Map
  the display key to its enum value in code, and get the definition from the
  schema. If the mapping isn't certain, ask. Never guess it.
- **Not shown today.** If the target doesn't show enum definitions now, adding
  them is new UI: propose it, and apply it only when approved.
- **Data quirks** (stray `)`, values outside the enum, a type missing its
  definitions) are returned as written or dropped by the parser. Flag them as
  source fixes and don't re-flag ones already in follow-ups.

## Flags specific to this skill

- **Source fixes:** missing `abstract` or `alternateName` for a type the page
  shows, schema wording or casing the helper can't fix, enum quirks.
- **Copy as logic:** a label compared in code (`label === 'Host Species'`), used
  as an id or React key, or matched in search. Switch the logic to the property
  id first, with identical behaviour.
- **Analytics:** events that send the display label (the filters' GTM events,
  the diseases charts' event labels). A label change renames the event too: say
  so in the change table's note.
- **Tests and e2e** that hard-code an old label or definition: list them, and
  fix them per the rules → "Tests".
- **Advanced search** reads `name` for field names
  (`src/components/advanced-search`). It's a feature of its own: report it as a
  follow-up, and don't switch it from another target.

## Report additions

Add these to extract-copy's report template. The header is
`## /schema-copy <target> [dry run]`.

In **Scope**, add:

- `Overlap: <the overlap script's summary line>`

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
plus extract-copy's reasons.
