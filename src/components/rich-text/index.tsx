import React, { cloneElement, Fragment, useMemo } from 'react';
import { MDXComponents } from 'src/components/mdx/components';

import { isSafeHref, parseRichText, PLACEHOLDER, RichTextNode } from './parse';

export type { ParsedRichText, RichTextNode } from './parse';
export { isSafeHref, parseRichText } from './parse';

/**
 * What a named tag renders as. Pass an element (its children are replaced by
 * the tag's content, or kept for a self-closing tag) or a function that gets
 * the content.
 */
export type RichTextComponent =
  | React.ReactElement
  | ((children: React.ReactNode) => React.ReactNode);

export interface RichTextProps {
  /** A copy string from `configs/content`. See README.md for the syntax. */
  text: string;
  /** Values for `{{name}}` placeholders. Only strings and numbers work in hrefs. */
  values?: Record<string, React.ReactNode>;
  /** Components for named tags, e.g. `{ bookmark: <BookmarkIcon /> }`. */
  components?: Record<string, RichTextComponent>;
  /**
   * How `[text](href)` renders. Defaults to the same link CMS content uses:
   * portal pages navigate client-side, other sites open in a new tab with the
   * external-link icon, and `mailto:`/`tel:` stay in the tab. Override it when
   * a link needs something else (props, styles, a button).
   */
  renderLink?: (href: string, children: React.ReactNode) => React.ReactNode;
}

const PortalLink = MDXComponents.a;
const defaultRenderLink: NonNullable<RichTextProps['renderLink']> = (
  href,
  children,
) => <PortalLink href={href}>{children}</PortalLink>;

const warned = new Set<string>();
const warn = (message: string, text: string) => {
  if (process.env.NODE_ENV === 'production') return;
  const key = `${message}\n${text}`;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[RichText] ${message}, in: "${text}"`);
};

/**
 * Renders a copy string with inline formatting, links, placeholders and named
 * components. Returns a fragment, so it can go inside `Text`, `Heading` or `p`.
 */
export const RichText = ({
  text,
  values = {},
  components = {},
  renderLink = defaultRenderLink,
}: RichTextProps) => {
  const { nodes, issues } = useMemo(() => parseRichText(text), [text]);
  issues.forEach(issue => warn(issue, text));

  const resolveHref = (href: string) => {
    let ok = true;
    const resolved = href.replace(PLACEHOLDER, (_, name: string) => {
      const value = values[name];
      if (typeof value === 'string' || typeof value === 'number') {
        return String(value);
      }
      warn(
        `href placeholder "{{${name}}}" needs a string or number value`,
        text,
      );
      ok = false;
      return '';
    });
    return ok && isSafeHref(resolved) ? resolved : null;
  };

  const render = (list: RichTextNode[]): React.ReactNode[] =>
    list.map((node, index) => {
      switch (node.type) {
        case 'text':
          return node.value;
        case 'value':
          if (!(node.name in values)) {
            warn(`no value for "{{${node.name}}}"`, text);
            return null;
          }
          return <Fragment key={index}>{values[node.name]}</Fragment>;
        case 'strong':
          return <strong key={index}>{render(node.children)}</strong>;
        case 'emphasis':
          return <em key={index}>{render(node.children)}</em>;
        case 'link': {
          const children = render(node.children);
          const href = resolveHref(node.href);
          if (href === null) {
            warn(
              `unsafe or empty link target "${node.href}", rendered as text`,
              text,
            );
            return <Fragment key={index}>{children}</Fragment>;
          }
          return <Fragment key={index}>{renderLink(href, children)}</Fragment>;
        }
        case 'tag': {
          const component = components[node.name];
          const children = node.children ? render(node.children) : undefined;
          if (!component) {
            warn(
              `no component for <${node.name}>, rendered its content only`,
              text,
            );
            return <Fragment key={index}>{children}</Fragment>;
          }
          if (typeof component === 'function') {
            return <Fragment key={index}>{component(children)}</Fragment>;
          }
          return children === undefined
            ? cloneElement(component, { key: index })
            : cloneElement(component, { key: index }, children);
        }
      }
    });

  return <>{render(nodes)}</>;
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
