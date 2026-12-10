/*
 * The string helpers, kept free of React and the MDX components so modules
 * outside the UI (the API formatters a Node script imports) can use them.
 * Import them from `src/components/rich-text` everywhere else.
 */

/** `{{name}}` with a camelCase name. */
export const PLACEHOLDER = /\{\{([A-Za-z][A-Za-z0-9]*)\}\}/g;

const warned = new Set<string>();
/** Warns once per message and string, outside production. */
export const warn = (message: string, text: string) => {
  if (process.env.NODE_ENV === 'production') return;
  const key = `${message}\n${text}`;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[RichText] ${message}, in: "${text}"`);
};

/**
 * Fills `{{name}}` placeholders in a plain string, for attributes and props
 * that need a string (`aria-label`, `alt`, `placeholder`). Markdown and tags
 * aren't interpreted: the string is used as written.
 */
export const formatText = (
  text: string,
  values: Record<string, string | number> = {},
): string =>
  text.replace(PLACEHOLDER, (_, name: string) => {
    if (!(name in values)) {
      warn(`no value for "{{${name}}}"`, text);
      return '';
    }
    return String(values[name]);
  });

/**
 * Plural forms of one copy string, keyed by English plural category:
 * `{ "one": "{{count}} result", "other": "{{count}} results" }`.
 */
export interface PluralForms {
  one?: string;
  other: string;
}

const pluralRules = new Intl.PluralRules('en-US');

/**
 * Picks the form for `count`; `other` when there's no matching form. Fill it
 * like any other string:
 * `formatText(pluralForm(COPY.resultCount, n), { count: n })`.
 */
export const pluralForm = (forms: PluralForms, count: number): string =>
  (pluralRules.select(count) === 'one' && forms.one) || forms.other;
