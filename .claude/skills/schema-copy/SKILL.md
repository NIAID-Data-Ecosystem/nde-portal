---
name: schema-copy
description: >-
  Use when a developer asks to make metadata terminology (property labels,
  property definitions, enum value definitions) come from
  configs/schema-definitions.json instead of hard-coded strings or copy JSON,
  for a page, feature, component or directory, e.g. "/schema-copy home",
  "/schema-copy src/views/search/components/filters --dry-run", "the Measurement
  Technique filter label should come from the schema", "remove copy keys that
  duplicate schema definitions". Not for other UI copy (use extract-copy), API
  response values, or editing schema-definitions.json.
argument-hint: <page | path | dir> [--dry-run], or a question
---

# Metadata terminology from schema definitions

Makes **one page or feature** read its metadata terminology from
`configs/schema-definitions.json`: property labels from `alternateName`,
definitions from `abstract`, and enum value definitions from
`disambiguatingDescription`. Where copy JSON or code duplicates them, the schema
wins and the duplicate goes. The target and flags are: `$ARGUMENTS`.

This is `/extract-copy`'s sibling. The two share the rules, the scope and
ownership logic, the follow-ups file and the validation steps. This file only
covers what's different.

**Questions are read-only.** If `$ARGUMENTS` is a question ("which labels on
/search would change?", "does sex have enum definitions?"), answer it from the
rules, the conventions, the code, the schema file and read-only commands (the
overlap script is one). Don't edit, create files, or start the approval
workflow.

Before starting, read:

- `CONTENT_RULES_AND_CONVENTIONS.md` (repo root), "the rules", especially
  "Schema definitions" and "Casing".
- `references/conventions.md` (in this skill): how to identify a property,
  classification, casing per context, enum definitions, and the report
  additions.
- `.claude/skills/extract-copy/SKILL.md` and its `references/conventions.md`:
  this skill reuses their scope, ownership, merge and validation steps by
  reference.
- `.claude/skills/extract-copy/references/follow-ups.md`: open issues, approved
  exceptions, and decisions from earlier runs of both skills. If the target has
  an entry under "Reference", start from it, and don't raise again what the file
  already lists.
- `src/utils/schema-definitions/index.ts`: `getSchemaLabel`,
  `getSchemaDefinition`, `getEnumDefinitions`, and their fallbacks.

## Hard rules

1. **`configs/schema-definitions.json` is read-only.** Never edit, reorder,
   reformat or re-save it. Don't run `scripts/generate-schema-definitions`
   either, because it rewrites the file. A wrong, missing or badly cased value
   is flagged as a source fix (the API data the generator reads). Never patch it
   in code, in copy JSON, or with a fallback string. Validation checks that
   `git diff --quiet -- configs/schema-definitions.json` passes.
2. **Schema adoption is the only visible change.** Every place where the
   rendered text changes because it now comes from the schema is listed in the
   report's **Visible text changes** table, old → new. Nothing else changes:
   DOM, attributes, styles and behaviour keep parity, as in extract-copy hard
   rule 1, and copy problems unrelated to the schema are flagged, not fixed.
3. **Match by property, not by text.** A string is schema terminology only when
   it labels or defines a metadata property (or one of its enum values). The
   same words for another concept (a downloads table's `Name` column, an
   account's `Email`, the `Features` page heading) stay copy. The overlap script
   lists candidates. You decide each one.
4. **Schema text takes precedence. Exceptions need explicit approval.** Always
   recommend the schema value. Keep a page's own wording for a metadata term
   only when the developer explicitly approves it for that item. Record the
   exception in follow-ups → "Decisions made despite the schema", with its
   reason, as applying to that page only, and never propose it for another
   target. Don't suggest an exception yourself because today's copy reads
   better: flag the schema value as a source fix.
5. **Read through the helpers.** Code reads labels with `getSchemaLabel`,
   definitions with `getSchemaDefinition` and enum definitions with
   `getEnumDefinitions`. It never reads `SCHEMA_DEFINITIONS[…]` fields directly,
   and never re-cases, slices or appends to their output. Switch the target's
   `getMetadataName` / `getMetadataDescription` calls and direct reads to the
   helpers. Don't change the old helpers themselves, because other pages use
   them.
6. **Scope, ownership and idempotence follow `/extract-copy`** (its hard rules
   3–5 and workflow steps 1–2): one target, shared components skipped and
   reported, and legacy sources removed only after a repo-wide grep.
7. **Remove a duplicate copy key only when nothing else reads it.** Grep for the
   key path (`grep -rn "<NAME>_COPY" src`, following aliases and destructuring).
   A key in a shared feature's file (`filters-copy.json`, `metadata-copy.json`,
   `global.json`) waits for that feature's own run, unless the target _is_ that
   feature. Don't leave a key empty: remove it, or leave it as it is.
8. **`--dry-run` writes nothing**: no code, no JSON, no temporary tests. Report
   and stop.
9. **Don't commit.** Leave changes for the developer to review.
10. **Be gentle with the machine**, as extract-copy hard rule 8 says: no
    `next dev`, targeted Jest with `-w 2`, and one typecheck per approved batch.

## Workflow

### 1. Resolve the target and its scope

Follow extract-copy workflow steps 1–2 exactly: the route table, files and
directories, shared components and per-export ownership. Record the shared
components you skip.

### 2. Scan

```sh
node .claude/skills/schema-copy/scripts/overlap.cjs <files and dirs in scope>
```

It lists the copy-JSON entries the scope owns or imports, the code literals and
the schema reads that overlap the schema, each with what it matched (`key→` the
property its key names, with that property's label; `value≈` the schema fields
with the same text). Read every in-scope file too. The script can't see labels
built at runtime, or definitions passed through props.

### 3. Classify

**First, trace each filter, column or field to its data.** Find the hook or
fetcher that builds its rows or options, and the API field it reads. Choose the
property and the `@type` from that, not from the copy key or an old
`SCHEMA_DEFINITIONS` read: on home, the `type` and `domain` keys showed the
`collectionType` and `genre` of resource catalogs. Then check the property's
`count` in the schema. A count of 0 means no record uses it, so you most likely
have the wrong property: look for the one that holds the data, and say so in the
report (conventions → "Identifying the property").

For every candidate, record its location (`file:line`, or file + key path) and a
category from the conventions' classification table:

- **label**, **definition** or **enum definitions**: the property (dotfield),
  its `count`, the `@type` it's shown for, the casing (`title` / `sentence`),
  the current text, and what the helper returns. Work this out with `node -e`
  reading the JSON, or the helper's test. Never estimate it.
- **not schema**: why (another concept).
- **missing in schema**: the property has no usable value. Keep the current copy
  and flag it as a source fix.

Then check every **label / definition / enum** item for:

- **Text changes**: what the helper returns ≠ what renders today. Each goes in
  **Visible text changes**.
- **Fallbacks used**: a label from `name`, a definition from `description`
  (flag: "no `abstract`"), or a value from another `@type`.
- **Couplings**: copy used as logic, analytics labels, test ids, display renames
  of enum values (see the conventions).

### 4. Report

Write the report using extract-copy's report template, plus this skill's
additions (conventions → "Report additions"). Put the developer's choices in the
**Decisions** table, one row per filter, column or field, with the schema value
as the recommendation. They answer row by row. Keep **Open questions** for what
a row can't hold (a display-rename mapping, a property you couldn't trace). Give
findings that follow-ups already lists by their id (S3, B1) instead of
describing them again. With `--dry-run`, **stop here**.

### 5. Refactor

- Replace each label, definition and enum definition with its helper call.
  Module-level config (filter configs, column lists) calls it at module level,
  as it does today with `getMetadataDescription`.
- Pass the resource `@type` when the page shows one type; leave it out only when
  the text isn't type-specific.
- Remove the duplicate copy keys rule 7 allows, and imports that end up unused.
- Copy that stays (not schema, missing in schema, waiting for a shared run, an
  approved exception) is left exactly as it is.

### 6. Validate

Run all of these and fix anything that fails before summarizing:

1. **Schema file untouched:**
   `git diff --quiet -- configs/schema-definitions.json` (exit code 0).
2. **Equivalence test (temporary):** as extract-copy step 8.1, in
   `src/__extract-copy-tmp__/schema-<name>-<yyyymmdd-hhmmss>/`. Each approved
   text change is asserted explicitly. The helper's output must equal the new
   text in the report. The HEAD render with those strings swapped back must
   equal the new render. Everything else is identical. Delete your run folder,
   and only yours.
3. **Helpers still pass:**
   `npx jest -w 2 src/utils/schema-definitions src/utils/formatting`.
4. **Content check, related tests, types, lint and format:** extract-copy step
   8, items 2–5. A test that hard-codes a label or definition that changed
   follows the rules → "Tests": fix that test only.
5. **Leftover sweep:**
   `node .claude/skills/schema-copy/scripts/overlap.cjs --base HEAD <scope>`.
   Every remaining entry must be in the report as not schema, missing in schema,
   or waiting for a shared run. Old reads should be gone and new helper reads
   appear as `+`.
6. **e2e:** find and offer the specs as extract-copy step 8.7 says. Ask before
   running them.

### 7. Summarize

Re-issue the report with real results. Then update
`.claude/skills/extract-copy/references/follow-ups.md`, putting each finding in
the section it belongs to:

| Finding                                                                                        | Section                                    |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------ |
| A source fix: a missing or wrong label or definition, casing the helper can't fix, enum quirks | Schema changes needed (S)                  |
| An approved exception (rule 4), with its reason and what would end it                          | Decisions made despite the schema (D)      |
| A bug or gap unrelated to the schema                                                           | Issues found while working on the copy (B) |
| An undecided choice, deferred work, or a shared feature that still holds duplicates            | Other open items (O)                       |
| A settled choice a later run must know (a fallback accepted, a type chosen)                    | The target's entry under Reference         |

Describe each issue once, for a reader who doesn't know the code: what people
see, then the cause. The target's entry points to its id. Give new issues the
next free number, and never renumber or reuse ids. Delete what this run
resolved, and what pointed to it.
