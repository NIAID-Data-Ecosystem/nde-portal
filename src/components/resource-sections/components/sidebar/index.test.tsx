import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';
import { formatText } from 'src/components/rich-text';
import { ResourceData } from 'src/pages/resources';

import { Sidebar } from '.';

jest.mock('next/router', () => require('next-router-mock'));

const sourcesPageLink = (name: string) =>
  formatText(RESOURCES_COPY.sidebar.sourcesPageLink, { name });
const programCollectionsPageLink = (name: string) =>
  formatText(RESOURCES_COPY.sidebar.programCollectionsPageLink, { name });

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
      name: sourcesPageLink('Adaptive Laboratory Evolution database (ALEdb)'),
    });
    expect(link).toHaveAttribute('href', '/sources#dde_11bb8ccc46a23eb7');
    expect(
      screen.queryByText(
        programCollectionsPageLink(
          'Adaptive Laboratory Evolution database (ALEdb)',
        ),
      ),
    ).toBeNull();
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
      name: programCollectionsPageLink(
        'Centers for Research in Emerging Infectious Diseases',
      ),
    });
    expect(link).toHaveAttribute(
      'href',
      '/program-collections#centers-for-research-in-emerging-infectious-diseases',
    );
    expect(
      screen.queryByText(
        sourcesPageLink('Centers for Research in Emerging Infectious Diseases'),
      ),
    ).toBeNull();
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
