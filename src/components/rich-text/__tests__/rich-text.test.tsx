import { Text } from '@chakra-ui/react';
import NextLink from 'next/link';
import React from 'react';
import { render } from 'src/__tests__/utils/render';
import { Link } from 'src/components/link';
import { MDXComponents } from 'src/components/mdx/components';

import { formatText, pluralForm, RichText } from '..';

// Marks client-side (NextLink) anchors, which otherwise look like plain ones.
jest.mock('next/link', () => {
  const { forwardRef } = jest.requireActual('react');
  return {
    __esModule: true,
    default: forwardRef(
      ({ href, children, prefetch, ...rest }: any, ref: any) => (
        <a ref={ref} href={href} data-next-link='' {...rest}>
          {children}
        </a>
      ),
    ),
  };
});

/** The default link: the one CMS content renders with. */
const PortalLink = MDXComponents.a;

/** The two trees produce the same HTML. */
const expectSameHtml = (
  actual: React.ReactElement,
  expected: React.ReactElement,
) =>
  expect(render(actual).container.innerHTML).toBe(
    render(expected).container.innerHTML,
  );

let warn: jest.SpyInstance;
beforeEach(() => {
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => warn.mockRestore());

describe('RichText matches the JSX it replaces', () => {
  it('bold inside a sentence (home page intro)', () => {
    expectSameHtml(
      <Text>
        <RichText text='The following **Resource Catalogs** (collections of scientific information or research outputs) and **Dataset Repositories** (collections of data of a particular experimental type) are currently included in the NIAID Data Ecosystem' />
      </Text>,
      <Text>
        The following <strong>Resource Catalogs</strong> (collections of
        scientific information or research outputs) and{' '}
        <strong>Dataset Repositories</strong> (collections of data of a
        particular experimental type) are currently included in the NIAID Data
        Ecosystem
      </Text>,
    );
  });

  it('several links in one sentence (home topic card)', () => {
    expectSameHtml(
      <RichText text='Explore datasets and computational tools for diseases and conditions such as [asthma](/diseases/asthma), [HIV/AIDS](/diseases/HIV-AIDS), [influenza](/diseases/influenza), [malaria](/diseases/malaria), [tuberculosis](/diseases/tuberculosis), and [more](/diseases).' />,
      <>
        Explore datasets and computational tools for diseases and conditions
        such as <PortalLink href='/diseases/asthma'>asthma</PortalLink>,{' '}
        <PortalLink href='/diseases/HIV-AIDS'>HIV/AIDS</PortalLink>,{' '}
        <PortalLink href='/diseases/influenza'>influenza</PortalLink>,{' '}
        <PortalLink href='/diseases/malaria'>malaria</PortalLink>,{' '}
        <PortalLink href='/diseases/tuberculosis'>tuberculosis</PortalLink>, and{' '}
        <PortalLink href='/diseases'>more</PortalLink>.
      </>,
    );
  });

  it('inline components as elements and functions (welcome page)', () => {
    const BookmarkIcon = (props: { stroke?: string }) => (
      <svg data-icon='bookmark' {...props} />
    );
    const SemiBold = ({ children }: { children?: React.ReactNode }) => (
      <Text as='span' fontWeight='semibold'>
        {children}
      </Text>
    );
    const components = {
      bookmark: <BookmarkIcon />,
      saveButton: (chunks: React.ReactNode) => (
        <Text as='span' fontWeight='semibold' whiteSpace='nowrap'>
          <BookmarkIcon stroke='currentColor' /> {chunks}
        </Text>
      ),
      ui: <SemiBold />,
    };

    expectSameHtml(
      <RichText
        text='To save a search, use the bookmark icon <bookmark/> on any search results page.'
        components={components}
      />,
      <>
        To save a search, use the bookmark icon <BookmarkIcon /> on any search
        results page.
      </>,
    );
    expectSameHtml(
      <RichText
        text='To save a resource, use the <saveButton>Save</saveButton> button.'
        components={components}
      />,
      <>
        To save a resource, use the{' '}
        <Text as='span' fontWeight='semibold' whiteSpace='nowrap'>
          <BookmarkIcon stroke='currentColor' /> Save
        </Text>{' '}
        button.
      </>,
    );
    expectSameHtml(
      <RichText
        text='Find saved items in <ui>Saved Searches</ui>.'
        components={components}
      />,
      <>
        Find saved items in <SemiBold>Saved Searches</SemiBold>.
      </>,
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('nested formatting, links and components together', () => {
    expectSameHtml(
      <RichText
        text='**Bold with _italic_ and [a **link**](/about)**, then <tip>a _term_</tip>.'
        components={{ tip: <abbr title='Tooltip text' /> }}
      />,
      <>
        <strong>
          Bold with <em>italic</em> and{' '}
          <PortalLink href='/about'>
            a <strong>link</strong>
          </PortalLink>
        </strong>
        , then{' '}
        <abbr title='Tooltip text'>
          a <em>term</em>
        </abbr>
        .
      </>,
    );
  });

  it('a self-closing tag keeps the element’s own children', () => {
    expectSameHtml(
      <RichText
        text='Status: <badge/>'
        components={{ badge: <span>New</span> }}
      />,
      <>
        Status: <span>New</span>
      </>,
    );
  });
});

describe('placeholders', () => {
  it('fills text, emphasis and href placeholders', () => {
    expectSameHtml(
      <RichText
        text='{{count}} resources for _{{topic}}_. [View all]({{query}}).'
        values={{ count: '1,024', topic: 'asthma', query: '/search?q=asthma' }}
      />,
      <>
        1,024 resources for <em>asthma</em>.{' '}
        <PortalLink href='/search?q=asthma'>View all</PortalLink>.
      </>,
    );
  });

  it('accepts React nodes as values', () => {
    expectSameHtml(
      <RichText
        text='You logged in with {{provider}}.'
        values={{ provider: <b>ORCID</b> }}
      />,
      <>
        You logged in with <b>ORCID</b>.
      </>,
    );
  });

  it('never parses markup inside values', () => {
    const { container } = render(
      <RichText
        text='Results for {{term}}'
        values={{ term: '**bold** <b>tag</b> [x](javascript:alert(1))' }}
      />,
    );
    expect(container.innerHTML).toBe(
      'Results for **bold** &lt;b&gt;tag&lt;/b&gt; [x](javascript:alert(1))',
    );
  });

  it('renders a missing value as nothing and warns', () => {
    const { container } = render(<RichText text='{{missing}} results' />);
    expect(container.innerHTML).toBe(' results');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('no value for "{{missing}}"'),
    );
  });
});

describe('safety and fallbacks', () => {
  it('renders an unsafe link as its text only', () => {
    const { container } = render(
      <RichText text='Click [here](javascript:alert(1)) now' />,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(container.innerHTML).toBe('Click here now');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('unsafe or empty link'),
    );
  });

  it('does not let a placeholder value create an unsafe href', () => {
    const { container } = render(
      <RichText
        text='[View all]({{query}}) results'
        values={{ query: 'javascript:alert(1)' }}
      />,
    );
    expect(container.querySelector('a')).toBeNull();
    expect(container.innerHTML).toBe('View all results');
  });

  it('renders raw HTML as visible text, not elements', () => {
    const { container } = render(
      <RichText text='<img src=x onerror=alert(1)> and <script>alert(1)</script>' />,
    );
    expect(container.querySelector('img, script')).toBeNull();
    expect(container.textContent).toBe(
      '<img src=x onerror=alert(1)> and alert(1)',
    );
  });

  it('renders an unknown tag’s content only and warns', () => {
    const { container } = render(
      <RichText text='Use <unknownTag>this</unknownTag> one' />,
    );
    expect(container.innerHTML).toBe('Use this one');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('no component for <unknownTag>'),
    );
  });

  it('escapes special characters as text', () => {
    // A JS string: JSX attribute strings would decode `&amp;` themselves.
    const { container } = render(
      <RichText text={'AT&amp;T — p < 0.05 & “quotes” 🦠 \\*'} />,
    );
    expect(container.textContent).toBe('AT&amp;T — p < 0.05 & “quotes” 🦠 *');
  });

  it('keeps whitespace as typed', () => {
    const { container } = render(<RichText text=' a  **b** ' />);
    expect(container.innerHTML).toBe(' a  <strong>b</strong> ');
  });
});

describe('default link', () => {
  const linkFor = (text: string) => {
    const { container } = render(<RichText text={text} />);
    return container.querySelector('a')!;
  };

  it('navigates client-side to portal pages', () => {
    const link = linkFor('[Diseases](/diseases)');
    expect(link).toHaveAttribute('href', '/diseases');
    expect(link).toHaveAttribute('data-next-link');
    expect(link).not.toHaveAttribute('target');
    expect(link.querySelector('svg')).toBeNull();
  });

  it('keeps pasted portal URLs on the site', () => {
    const link = linkFor('[Search](https://data.niaid.nih.gov/search?q=HIV)');
    expect(link).toHaveAttribute('href', '/search?q=HIV');
    expect(link).toHaveAttribute('data-next-link');
  });

  it('keeps same-page anchors in the tab', () => {
    const link = linkFor('[Filters](#filters)');
    expect(link).toHaveAttribute('href', '#filters');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens other sites in a new tab with the external-link icon', () => {
    const link = linkFor('[Schema.org](https://schema.org/Dataset)');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.querySelector('svg')).not.toBeNull();
  });

  it.each(['mailto:NIAIDDataEcosystem@mail.nih.gov', 'tel:+15555550100'])(
    'keeps %s in the tab, without the icon',
    href => {
      const link = linkFor(`[Contact](${href})`);
      expect(link).toHaveAttribute('href', href);
      expect(link).not.toHaveAttribute('target');
      expect(link.querySelector('svg')).toBeNull();
    },
  );

  it('looks the same as the plain Link it replaced on the home page', () => {
    const attributes = (ui: React.ReactElement) => {
      const a = render(ui).container.querySelector('a')!;
      const { 'data-next-link': _, ...rest } = Object.fromEntries(
        [...a.attributes].map(attr => [attr.name, attr.value]),
      );
      return { rest, text: a.textContent };
    };
    expect(attributes(<RichText text='[asthma](/diseases/asthma)' />)).toEqual(
      attributes(<Link href='/diseases/asthma'>asthma</Link>),
    );
  });
});

describe('renderLink', () => {
  it('replaces the default link component', () => {
    expectSameHtml(
      <RichText
        text='See [the docs](/knowledge-center).'
        renderLink={(href, children) => (
          <Link asChild>
            <NextLink href={href}>{children}</NextLink>
          </Link>
        )}
      />,
      <>
        See{' '}
        <Link asChild>
          <NextLink href='/knowledge-center'>the docs</NextLink>
        </Link>
        .
      </>,
    );
  });
});

describe('formatText', () => {
  it('fills placeholders for string props', () => {
    expect(formatText('{{count}} results', { count: 3 })).toBe('3 results');
    expect(formatText('Search {{label}}', { label: 'table' })).toBe(
      'Search table',
    );
  });

  it('leaves markup as written', () => {
    expect(formatText('**not** [parsed](/x) <b>', {})).toBe(
      '**not** [parsed](/x) <b>',
    );
  });

  it('fills a missing value with nothing and warns', () => {
    expect(formatText('{{nope}} results')).toBe(' results');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('no value for "{{nope}}"'),
    );
  });
});

describe('pluralForm', () => {
  const forms = { one: '{{count}} result', other: '{{count}} results' };

  it.each([
    [0, '0 results'],
    [1, '1 result'],
    [2, '2 results'],
    [1234, '1234 results'],
  ])('%d → %s', (count, expected) => {
    expect(formatText(pluralForm(forms, count), { count })).toBe(expected);
  });

  it('falls back to `other` when there is no `one` form', () => {
    expect(pluralForm({ other: '{{count}} items' }, 1)).toBe('{{count}} items');
  });

  it('works with RichText', () => {
    const { container } = render(
      <RichText
        text={pluralForm(
          { one: '**{{count}}** match', other: '**{{count}}** matches' },
          1,
        )}
        values={{ count: 1 }}
      />,
    );
    expect(container.innerHTML).toBe('<strong>1</strong> match');
  });
});
