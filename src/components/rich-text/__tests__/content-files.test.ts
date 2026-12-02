import fs from 'fs';
import path from 'path';

import { isSafeHref, parseRichText, PLACEHOLDER, RichTextNode } from '../parse';

/*
Checks every string in the content files (configs/content/**\/*.json, and the
feature files src/**\/*-copy.json) for markup mistakes that
would otherwise render silently wrong: unbalanced or misspelled tags, raw HTML,
unsafe link targets, malformed {{placeholders}}, unclosed **bold**, line breaks.
Strings without markup pass trivially, so this is safe to run on plain copy too.
Fields that are always plain strings (keys ending in `ariaLabel`, `placeholder`
or `alt`) are checked for markup that would show as typed instead. Plural forms
are checked against what `pluralForm` can pick.
See src/components/rich-text/README.md for the syntax.
*/

const CONTENT_DIR = path.join(process.cwd(), 'configs/content');
// Feature copy lives beside its feature, named `<folder-name>-copy.json`.
const SRC_DIR = path.join(process.cwd(), 'src');

const listJsonFiles = (dir: string, suffix = '.json'): string[] =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return listJsonFiles(full, suffix);
        return entry.name.endsWith(suffix) ? [full] : [];
      })
    : [];

/** Keys always rendered as plain strings (attributes and string props). */
const PLAIN_TEXT_KEY = /(^alt|[a-z]Alt|[aA]riaLabel|[pP]laceholder)$/;

const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'];

/** An object whose keys are all plural categories: `{ "one": …, "other": … }`. */
const isPluralForms = (value: unknown): value is Record<string, unknown> =>
  !!value &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0 &&
  Object.keys(value).every(key => PLURAL_CATEGORIES.includes(key));

type Entry = { at: string; text: string; plain: boolean };

/**
 * Every string in a JSON value, with its path (`topics.cards[0].description`)
 * and whether its field is plain text. A plural form takes its field's key.
 */
const collectStrings = (
  value: unknown,
  at: string,
  key = '',
  out: Entry[] = [],
) => {
  if (typeof value === 'string')
    out.push({ at, text: value, plain: PLAIN_TEXT_KEY.test(key) });
  else if (Array.isArray(value))
    value.forEach((item, i) => collectStrings(item, `${at}[${i}]`, key, out));
  else if (value && typeof value === 'object') {
    const plural = isPluralForms(value);
    Object.entries(value).forEach(([name, item]) =>
      collectStrings(
        item,
        at ? `${at}.${name}` : name,
        plural ? key : name,
        out,
      ),
    );
  }
  return out;
};

/** Every object of plural forms in a JSON value, with its path. */
const collectPluralForms = (
  value: unknown,
  at: string,
  out: { at: string; forms: Record<string, unknown> }[] = [],
) => {
  if (isPluralForms(value)) out.push({ at, forms: value });
  else if (Array.isArray(value))
    value.forEach((item, i) => collectPluralForms(item, `${at}[${i}]`, out));
  else if (value && typeof value === 'object')
    Object.entries(value).forEach(([name, item]) =>
      collectPluralForms(item, at ? `${at}.${name}` : name, out),
    );
  return out;
};

/*
Markup a plain-text field shows as typed. Emphasis is left alone on purpose, a
known gap: plain text uses single `*` and `_` as wildcards and in names
(`*flu*`, `_id_`), and the parser can't tell those from `_italic_`. Italics in
plain fields are caught in review, not here.
*/
const PLAIN_TEXT_MARKUP: Partial<Record<RichTextNode['type'], string>> = {
  strong: '**bold**',
  link: 'a [link](…)',
  tag: 'a <tag>',
};

const findContentProblems = (text: string, plain = false): string[] => {
  const { nodes, issues } = parseRichText(text);
  // Plain text is never parsed, so RichText's own issues don't apply to it.
  const problems = plain ? [] : [...issues];
  if (/[\r\n]/.test(text)) problems.push('contains a line break');

  const walk = (list: RichTextNode[]) =>
    list.forEach(node => {
      if (node.type === 'text' && /\{\{|\}\}/.test(node.value))
        problems.push(
          `malformed placeholder in "${node.value}" (use {{camelCase}})`,
        );
      if (plain && PLAIN_TEXT_MARKUP[node.type])
        problems.push(
          `${
            PLAIN_TEXT_MARKUP[node.type]
          } in a plain-text field shows as typed`,
        );
      if (!plain && node.type === 'text' && node.value.includes('**'))
        problems.push(`unmatched ** in "${node.value}"`);
      if (
        !plain &&
        node.type === 'link' &&
        !node.href.includes('{{') &&
        !isSafeHref(node.href)
      )
        problems.push(`unsafe or empty link target "${node.href}"`);
      if ('children' in node && node.children) walk(node.children);
    });
  walk(nodes);
  return problems;
};

const placeholdersIn = (text: string) =>
  new Set([...text.matchAll(PLACEHOLDER)].map(match => match[1]));

/*
`pluralForm` picks "one" or "other" (English), so "other" is required and the
general form: it names every value the call site passes. "one" may leave values
out ("About the Funder", "One result") but can't add its own.

This checks the forms against each other only, not against the values a call
site passes: a value missing there shows as a `[RichText]` warning in
development.
*/
const findPluralProblems = (forms: Record<string, unknown>): string[] => {
  const problems: string[] = [];
  if (typeof forms.other !== 'string')
    problems.push('plural forms need an "other" string');
  const unsupported = Object.keys(forms).filter(
    key => key !== 'one' && key !== 'other',
  );
  if (unsupported.length)
    problems.push(
      `plural forms ${unsupported.join(
        ', ',
      )} are never picked (only "one" and "other" are)`,
    );
  if (typeof forms.one === 'string' && typeof forms.other === 'string') {
    const other = placeholdersIn(forms.other);
    const extra = [...placeholdersIn(forms.one)].filter(
      name => !other.has(name),
    );
    if (extra.length)
      problems.push(
        `"one" uses ${extra
          .map(name => `{{${name}}}`)
          .join(', ')}, which "other" doesn't`,
      );
  }
  return problems;
};

describe('findContentProblems', () => {
  it('passes clean copy', () => {
    expect(
      findContentProblems(
        'See [the docs](/docs), **bold**, <icon/> and {{count}}.',
      ),
    ).toEqual([]);
    expect(findContentProblems('Plain text with 2 * 3 and snake_case')).toEqual(
      [],
    );
  });

  it('flags mistakes', () => {
    expect(findContentProblems('<b>unclosed')).toHaveLength(1);
    expect(findContentProblems('{{ spaced }}')).toHaveLength(1);
    expect(findContentProblems('** not bold**')).toHaveLength(1);
    expect(findContentProblems('[x](javascript:alert(1))')).toHaveLength(1);
    expect(findContentProblems('line\nbreak')).toHaveLength(1);
  });

  it('passes plain text with special characters and placeholders', () => {
    [
      'Search *flu* or snake_case [beta] terms',
      'Use <Tab> to move, p < 0.05, 2 ** 3',
      'Remove {{label}} filter',
    ].forEach(text => expect(findContentProblems(text, true)).toEqual([]));
  });

  it('flags markup in plain text, which shows as typed', () => {
    expect(findContentProblems('Open **settings**', true)).toHaveLength(1);
    expect(findContentProblems('See [docs](/docs)', true)).toHaveLength(1);
    expect(findContentProblems('Save <icon/>', true)).toHaveLength(1);
    expect(findContentProblems('Remove {{ label }}', true)).toHaveLength(1);
  });
});

describe('plural forms', () => {
  it('passes forms that differ only by leaving values out of "one"', () => {
    expect(
      findPluralProblems({
        one: '{{count}} result',
        other: '{{count}} results',
      }),
    ).toEqual([]);
    expect(
      findPluralProblems({
        one: 'About the Funder',
        other: 'About the Funders',
      }),
    ).toEqual([]);
    expect(
      findPluralProblems({
        one: 'One {{label}} result',
        other: '{{count}} {{label}} results',
      }),
    ).toEqual([]);
    expect(findPluralProblems({ other: '{{count}} results' })).toEqual([]);
  });

  it('flags a missing "other", forms never picked, and values only "one" uses', () => {
    expect(findPluralProblems({ one: '{{count}} result' })).toHaveLength(1);
    expect(
      findPluralProblems({ zero: 'No results', other: '{{count}} results' }),
    ).toHaveLength(1);
    expect(
      findPluralProblems({
        one: '{{cout}} result',
        other: '{{count}} results',
      }),
    ).toHaveLength(1);
  });

  it("gives plural strings their field's key", () => {
    expect(
      collectStrings({ removeAriaLabel: { one: 'a', other: 'b' } }, '').map(
        entry => entry.plain,
      ),
    ).toEqual([true, true]);
  });
});

describe('content files', () => {
  const files = [
    ...listJsonFiles(CONTENT_DIR),
    ...listJsonFiles(SRC_DIR, '-copy.json'),
  ];

  it('every JSON file parses', () => {
    files.forEach(file => {
      expect(() => JSON.parse(fs.readFileSync(file, 'utf8'))).not.toThrow();
    });
  });

  it('no string has markup problems', () => {
    const problems = files.flatMap(file => {
      const json = JSON.parse(fs.readFileSync(file, 'utf8'));
      const name = path.relative(process.cwd(), file);
      return collectStrings(json, '').flatMap(({ at, text, plain }) =>
        findContentProblems(text, plain).map(
          problem => `${name} → ${at}: ${problem}`,
        ),
      );
    });
    expect(problems).toEqual([]);
  });

  it('every plural form can be picked and filled', () => {
    const problems = files.flatMap(file => {
      const json = JSON.parse(fs.readFileSync(file, 'utf8'));
      const name = path.relative(process.cwd(), file);
      return collectPluralForms(json, '').flatMap(({ at, forms }) =>
        findPluralProblems(forms).map(problem => `${name} → ${at}: ${problem}`),
      );
    });
    expect(problems).toEqual([]);
  });
});
