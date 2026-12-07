import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';
import { ResourceData } from 'src/pages/resources';

import { Sidebar } from '.';

jest.mock('next/router', () => require('next-router-mock'));

const makeResource = (overrides: Record<string, unknown> = {}) =>
  ({
    '@type': 'ResourceCatalog',
    _id: 'dde_11bb8ccc46a23eb7',
    name: 'Adaptive Laboratory Evolution database (ALEdb)',
    ...overrides,
  } as ResourceData);

describe('Sidebar source link', () => {
  it('links a resource catalog to its entry on the sources page', () => {
    render(<Sidebar data={makeResource()} loading={false} sections={[]} />);

    const link = screen.getByRole('link', {
      hidden: true,
      name: 'Learn more about Adaptive Laboratory Evolution database (ALEdb) in the sources page',
    });
    expect(link).toHaveAttribute('href', '/sources#dde_11bb8ccc46a23eb7');
    expect(screen.queryByText(/program collections page/)).toBeNull();
  });

  it('links a program collection to its entry on the program collections page', () => {
    render(
      <Sidebar
        data={makeResource({
          name: 'Centers for Research in Emerging Infectious Diseases',
          collectionType: 'Program Collection',
        })}
        loading={false}
        sections={[]}
      />,
    );

    const link = screen.getByRole('link', {
      hidden: true,
      name: 'Learn more about Centers for Research in Emerging Infectious Diseases in the program collections page',
    });
    expect(link).toHaveAttribute(
      'href',
      '/program-collections#centers-for-research-in-emerging-infectious-diseases',
    );
    expect(screen.queryByText(/in the sources page/)).toBeNull();
  });

  it('shows no source link for other resource types', () => {
    render(
      <Sidebar
        data={makeResource({ '@type': 'Dataset' })}
        loading={false}
        sections={[]}
      />,
    );

    expect(screen.queryByText(/Learn more about/)).toBeNull();
  });
});
