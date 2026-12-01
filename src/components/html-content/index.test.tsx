import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';

import { DisplayHTMLContent, DisplayHTMLString } from '.';

// API HTML is crawled from source repositories, so it's untrusted.
const UNSAFE = [
  '<p>Data from <a href="https://example.org/data">the source</a>, <strong>curated</strong>.</p>',
  '<style>body { display: none }</style>',
  '<script>window.pwned = true</script>',
  '<iframe src="https://evil.example"></iframe>',
  '<img src="https://example.org/fig.png" alt="Figure" onerror="window.pwned = true">',
  '<div style="position: fixed; inset: 0">overlay text</div>',
  '<form action="https://evil.example"><input name="q"></form>',
  '<a href="javascript:alert(1)">bad link</a>',
].join('\n');

const expectSanitized = (container: HTMLElement) => {
  // Kept: links, formatting, images and text.
  expect(screen.getByRole('link', { name: 'the source' })).toHaveAttribute(
    'href',
    'https://example.org/data',
  );
  expect(screen.getByText('curated').tagName).toBe('STRONG');
  expect(screen.getByRole('img', { name: 'Figure' })).not.toHaveAttribute(
    'onerror',
  );
  expect(screen.getByText('overlay text')).not.toHaveAttribute('style');
  // Removed: styles (contents too), scripts, frames, forms, unsafe hrefs.
  expect(container.querySelector('style, script, iframe, form')).toBeNull();
  // GitHub's allowlist keeps <input> only as a disabled checkbox (task lists).
  expect(
    container.querySelector('input:not([type="checkbox"][disabled])'),
  ).toBeNull();
  expect(container.textContent).not.toMatch(/display: none|pwned/);
  // The unsafe URL is dropped (react-markdown then leaves an empty href).
  expect(screen.getByText('bad link').getAttribute('href') ?? '').not.toMatch(
    /javascript:/i,
  );
};

describe('DisplayHTMLContent', () => {
  it('sanitizes API HTML, keeping safe markup', () => {
    const { container } = render(<DisplayHTMLContent content={UNSAFE} />);
    expectSanitized(container);
  });

  it('keeps the search highlight', () => {
    const { container } = render(
      <DisplayHTMLContent
        content='Influenza surveillance data'
        highlightProps={{ query: ['surveillance'] }}
      />,
    );
    expect(container.querySelector('mark')).toHaveTextContent('surveillance');
  });

  it("can't be unsanitized by a caller's reactMarkdownProps", () => {
    const { container } = render(
      <DisplayHTMLContent
        content={UNSAFE}
        reactMarkdownProps={{ rehypePlugins: [] }}
      />,
    );
    expectSanitized(container);
  });
});

describe('DisplayHTMLString', () => {
  it('sanitizes API HTML, keeping safe markup', () => {
    const { container } = render(
      <DisplayHTMLString>{UNSAFE}</DisplayHTMLString>,
    );
    expectSanitized(container);
  });
});
