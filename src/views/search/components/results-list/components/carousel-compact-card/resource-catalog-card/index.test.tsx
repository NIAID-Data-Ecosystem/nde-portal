import '@testing-library/jest-dom';

import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { system } from 'src/theme';

import { ResourceCatalogCard } from '.';

const renderWithChakra = (ui: React.ReactElement) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

const makeData = (overrides: Record<string, unknown> = {}) =>
  ({
    id: 'abc123',
    '@type': 'ResourceCatalog',
    name: 'A resource catalog',
    ...overrides,
  } as any);

describe('ResourceCatalogCard', () => {
  describe('content types', () => {
    it('renders a tag per entry of an about array', () => {
      renderWithChakra(
        <ResourceCatalogCard
          data={makeData({
            about: [{ displayName: 'Genomic' }, { displayName: 'Clinical' }],
          })}
        />,
      );

      expect(screen.getByText('Content Types')).toBeInTheDocument();
      expect(screen.getByText('Genomic')).toBeInTheDocument();
      expect(screen.getByText('Clinical')).toBeInTheDocument();
    });

    it('normalizes a single about object into a list of one', () => {
      // The API can return `about` as a single object rather than an array —
      // mapping it directly used to throw.
      renderWithChakra(
        <ResourceCatalogCard
          data={makeData({ about: { displayName: 'Genomic' } })}
        />,
      );

      expect(screen.getByText('Content Types')).toBeInTheDocument();
      expect(screen.getByText('Genomic')).toBeInTheDocument();
    });

    it('omits the content types block when about is absent', () => {
      renderWithChakra(
        <ResourceCatalogCard data={makeData({ about: null })} />,
      );

      expect(screen.queryByText('Content Types')).not.toBeInTheDocument();
    });

    it('omits the content types block when about is an empty array', () => {
      renderWithChakra(<ResourceCatalogCard data={makeData({ about: [] })} />);

      expect(screen.queryByText('Content Types')).not.toBeInTheDocument();
    });
  });

  describe('type banner', () => {
    const collectionType = 'Program Collection';

    it('labels catalogs without a Program Collection type as Resource Catalog', () => {
      renderWithChakra(<ResourceCatalogCard data={makeData()} />);

      expect(screen.getByText('Resource Catalog')).toBeInTheDocument();
    });

    it('labels catalogs with a sourceOrganization but no Program Collection type as Resource Catalog', () => {
      renderWithChakra(
        <ResourceCatalogCard
          data={makeData({
            sourceOrganization: [{ name: 'A program' }],
            collectionType: 'Database',
          })}
        />,
      );

      expect(screen.getByText('Resource Catalog')).toBeInTheDocument();
      expect(screen.queryByText('Program Collection')).not.toBeInTheDocument();
    });

    it('labels catalogs whose collectionType is Program Collection as Program Collection', () => {
      renderWithChakra(
        <ResourceCatalogCard
          data={makeData({
            collectionType,
            sameAs: 'https://example.org/program',
          })}
        />,
      );

      expect(screen.getByText('Program Collection')).toBeInTheDocument();
    });
  });
});
