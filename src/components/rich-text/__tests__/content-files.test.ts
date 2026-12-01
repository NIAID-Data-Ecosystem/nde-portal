import fs from 'fs';
import path from 'path';

import { isSafeHref, parseRichText, RichTextNode } from '../parse';

/*
Checks every string in the content files (configs/content/**\/*.json, and the
feature files src/**\/*-copy.json) for markup mistakes that
would otherwise render silently wrong: unbalanced or misspelled tags, raw HTML,
unsafe link targets, malformed {{placeholders}}, unclosed **bold**, line breaks.
Strings without markup pass trivially, so this is safe to run on plain copy too.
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

/** Every string in a JSON value, with its path (`topics.cards[0].description`). */
const collectStrings = (
  value: unknown,
  at: string,
  out: { at: string; text: string }[] = [],
) => {
  if (typeof value === 'string') out.push({ at, text: value });
  else if (Array.isArray(value))
    value.forEach((item, i) => collectStrings(item, `${at}[${i}]`, out));
  else if (value && typeof value === 'object')
    Object.entries(value).forEach(([key, item]) =>
      collectStrings(item, at ? `${at}.${key}` : key, out),
    );
  return out;
};

const findContentProblems = (text: string): string[] => {
  const { nodes, issues } = parseRichText(text);
  const problems = [...issues];
  if (/[\r\n]/.test(text)) problems.push('contains a line break');

  const walk = (list: RichTextNode[]) =>
    list.forEach(node => {
      if (node.type === 'text') {
        if (/\{\{|\}\}/.test(node.value))
          problems.push(
            `malformed placeholder in "${node.value}" (use {{camelCase}})`,
          );
        if (node.value.includes('**'))
          problems.push(`unmatched ** in "${node.value}"`);
      }
      if (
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
      return collectStrings(json, '').flatMap(({ at, text }) =>
        findContentProblems(text).map(problem => `${name} → ${at}: ${problem}`),
      );
    });
    expect(problems).toEqual([]);
  });
});
