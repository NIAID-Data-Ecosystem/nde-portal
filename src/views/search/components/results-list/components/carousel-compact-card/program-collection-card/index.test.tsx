import '@testing-library/jest-dom';

import { ChakraProvider } from '@chakra-ui/react';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { system } from 'src/theme';

import { ProgramCollectionCard } from '.';

const renderWithChakra = (ui: React.ReactElement) =>
  render(<ChakraProvider value={system}>{ui}</ChakraProvider>);

const makeData = (overrides: Record<string, unknown> = {}) =>
  ({
    id: 'a-program',
    term: 'A Program',
    count: 3,
    sourceOrganization: {
      name: 'A Program Name',
      abstract: 'About this program.',
    },
    ...overrides,
  } as any);

describe('ProgramCollectionCard', () => {
  it('renders the Program Collection banner label', () => {
    renderWithChakra(<ProgramCollectionCard data={makeData()} />);

    expect(screen.getByText('Program Collection')).toBeInTheDocument();
  });

  it('links the title to the anchored program collections entry', () => {
    renderWithChakra(<ProgramCollectionCard data={makeData()} />);

    expect(
      screen.getByRole('link', { name: 'A Program Name' }),
    ).toHaveAttribute('href', '/program-collections#a-program');
  });

  it('falls back to the term when there is no sourceOrganization', () => {
    renderWithChakra(
      <ProgramCollectionCard data={makeData({ sourceOrganization: null })} />,
    );

    expect(screen.getByRole('link', { name: 'A Program' })).toBeInTheDocument();
  });

  it('renders the description', () => {
    renderWithChakra(<ProgramCollectionCard data={makeData()} />);

    expect(screen.getByText('About this program.')).toBeInTheDocument();
  });
});
