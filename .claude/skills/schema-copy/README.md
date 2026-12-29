# `/schema-copy` quick start

## Overview

`/schema-copy` makes metadata terminology come from
`configs/schema-definitions.json`, the single source of truth for it:

- property labels (`Measurement Technique`) from `alternateName`
- definitions from `abstract`
- enum value definitions (`Open: freely available`) from
  `disambiguatingDescription`

Where copy JSON or code repeats them, the schema wins and the duplicate is
removed. Each run covers one page or feature. The schema file is read-only.

It's the sibling of `/extract-copy`, which handles all other UI copy. Both
follow `CONTENT_RULES_AND_CONVENTIONS.md`.

Unlike `/extract-copy`, a run **can change visible text**. A label or definition
that differs from the schema today (`Species` → `Host Species`) changes to the
schema's wording. The dry run lists every change for you to approve.

## When to run it

The first rollout across the portal is finished (2026-12-29), except for the
rest of /sources, which is on hold (`follow-ups.md`, O7). From now on, run it
when:

- a page or feature that shows metadata terms is added or changed
- the schema file is updated: new labels may replace copy the portal keeps today
- an open item in `follow-ups.md` calls for it

## Usage

| Command                                              | What it does                                                   |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| `/schema-copy <page> --dry-run`                      | One page, report only: what would change, flags, questions     |
| `/schema-copy <page>`                                | The same page, full run: reports, then refactors and validates |
| `/schema-copy src/components/<feature> --dry-run`    | A feature that several pages share                             |
| `/schema-copy which labels on /search would change?` | A question: answered read-only, nothing changes                |

## Workflow

1. **You:** start with a dry run: `/schema-copy <target> --dry-run`.
2. **Skill:** finds the target's labels, definitions and enum definitions,
   decides which are really metadata terms (by property, not by matching text),
   and reports:
   - the visible text changes (old → new)
   - the schema reads it will switch to the helpers
   - the duplicate keys it will remove
   - source fixes for the schema data
   - open questions
3. **You:** approve the text changes and answer the questions.
4. **You:** run it without `--dry-run`. It doesn't pause after its report, so
   review the dry run first.
5. **Skill:** switches the code to `getSchemaLabel` / `getSchemaDefinition` /
   `getEnumDefinitions` (`src/utils/schema-definitions`) and removes the
   duplicates. Then it validates:
   - the schema file is unchanged
   - a temporary before-and-after render test
   - helper tests, content lint, related tests, typecheck and lint
   - a leftover sweep
6. **Skill:** records what's left in `follow-ups.md` (see below).
7. **You:** review the diff and commit. The skill never commits.

## Where findings go

`.claude/skills/extract-copy/references/follow-ups.md`, shared by both skills:

| Section                                | Ids | Holds                                                 |
| -------------------------------------- | --- | ----------------------------------------------------- |
| Schema changes needed                  | S   | What the schema owner needs to fix or answer          |
| Decisions made despite the schema      | D   | Approved exceptions, and what would end each one      |
| Issues found while working on the copy | B   | Bugs and gaps that aren't about the schema            |
| Other open items                       | O   | Undecided wording and deferred work                   |
| Reference: decisions by feature        |     | Settled choices, so later runs don't raise them again |

## Helpers

- `getSchemaLabel(property, { type, casing: 'title' | 'sentence' })`: tries
  `alternateName` for the type, then any type's, then `name`. It fixes casing
  for display (`Conditions Of Access` → `Conditions of Access`).
- `getSchemaDefinition(property, { type })`: tries `abstract`, then
  `description`, then returns `undefined`.
- `getSchemaPathLabel` and `getSchemaPathDefinition`: the same for a nested
  field shown without its parent (`citation.pmid` → `Citation PubMed ID`).
- `getEnumDefinitions(property, { type })`: returns
  `{ Open: 'freely available', … }`.

## Overlap scan

`scripts/overlap.cjs` lists where a scope's copy JSON and code overlap the
schema, plus every schema read. It's read-only. Its matches are candidates only:
`Name` or `Email` match schema values without being metadata terms.

| Task                        | Command                                                                           |
| --------------------------- | --------------------------------------------------------------------------------- |
| Scan a scope                | `node .claude/skills/schema-copy/scripts/overlap.cjs <files or dirs>`             |
| What changed since HEAD     | `node .claude/skills/schema-copy/scripts/overlap.cjs --base HEAD <files or dirs>` |
| Script tests                | `node --test .claude/skills/schema-copy/scripts/*.test.cjs`                       |
| Helper tests                | `npx jest -w 2 src/utils/schema-definitions src/utils/formatting`                 |
| Schema file still untouched | `git diff --quiet -- configs/schema-definitions.json && echo unchanged`           |

## Rules and more detail

- The rules: `CONTENT_RULES_AND_CONVENTIONS.md` → "Schema definitions",
  "Casing".
- How a run applies them: `references/conventions.md`.
- The full workflow: `SKILL.md`.
- Shared steps (scope, validation): `.claude/skills/extract-copy/SKILL.md`.
