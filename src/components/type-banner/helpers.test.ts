import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';

import {
  getTypeColors,
  getTypeDefinition,
  isProgramCollectionResource,
  isProgramCollectionType,
} from './helpers';

const sourceOrganization = [{ name: 'A program' }] as any;
const collectionType = 'Program Collection';

describe('isProgramCollectionType', () => {
  it('matches "Program Collection" as a string or within a list', () => {
    expect(isProgramCollectionType('Program Collection')).toBe(true);
    expect(isProgramCollectionType(['Database', 'Program Collection'])).toBe(
      true,
    );
  });

  it('does not match other or missing collection types', () => {
    expect(isProgramCollectionType('Database')).toBe(false);
    expect(isProgramCollectionType(['Database'])).toBe(false);
    expect(isProgramCollectionType([])).toBe(false);
    expect(isProgramCollectionType(null)).toBe(false);
    expect(isProgramCollectionType(undefined)).toBe(false);
  });
});

describe('isProgramCollectionResource', () => {
  it('returns true for a ResourceCatalog whose collectionType is Program Collection', () => {
    expect(
      isProgramCollectionResource({
        '@type': 'ResourceCatalog',
        collectionType,
      }),
    ).toBe(true);
    expect(
      isProgramCollectionResource({
        '@type': 'ResourceCatalog',
        collectionType: ['Database', collectionType],
      }),
    ).toBe(true);
  });

  it('returns false when collectionType is not Program Collection', () => {
    expect(isProgramCollectionResource({ '@type': 'ResourceCatalog' })).toBe(
      false,
    );
    expect(
      isProgramCollectionResource({
        '@type': 'ResourceCatalog',
        collectionType: 'Database',
      }),
    ).toBe(false);
    expect(isProgramCollectionResource(undefined)).toBe(false);
  });

  it('ignores sourceOrganization', () => {
    expect(
      isProgramCollectionResource({
        '@type': 'ResourceCatalog',
        sourceOrganization,
      } as any),
    ).toBe(false);
  });

  it('returns false for non-ResourceCatalog types', () => {
    expect(
      isProgramCollectionResource({ '@type': 'Dataset', collectionType }),
    ).toBe(false);
  });
});

describe('getTypeColors', () => {
  it('matches types case-insensitively', () => {
    expect(getTypeColors('dataset')).toEqual(getTypeColors('Dataset'));
  });

  it('groups tool and software types together', () => {
    expect(getTypeColors('ComputationalTool')).toEqual(
      getTypeColors('SoftwareApplication'),
    );
  });

  it('falls back to the NIAID colours for other or missing types', () => {
    const fallback = { label: 'niaid.500', banner: 'niaid.500' };
    expect(getTypeColors('Sample')).toEqual(fallback);
    expect(getTypeColors()).toEqual(fallback);
  });

  it('overrides the type colours for program collections, and retired over both', () => {
    const program = getTypeColors('ResourceCatalog', {
      isProgramCollection: true,
    });
    const retired = getTypeColors('ResourceCatalog', { isRetired: true });

    expect(program).not.toEqual(getTypeColors('ResourceCatalog'));
    expect(retired).not.toEqual(program);
    expect(
      getTypeColors('ResourceCatalog', {
        isRetired: true,
        isProgramCollection: true,
      }),
    ).toEqual(retired);
  });
});

describe('getTypeDefinition', () => {
  it('returns the schema copy for a resource type', () => {
    expect(getTypeDefinition('Dataset')).toBe(
      SCHEMA_DEFINITIONS['@type'].abstract.Dataset,
    );
  });

  it('returns undefined for missing types or types the schema does not define', () => {
    expect(getTypeDefinition()).toBeUndefined();
    expect(getTypeDefinition('Disease')).toBeUndefined();
    expect(getTypeDefinition('ProgramCollection')).toBeUndefined();
  });

  it('returns the "Program Collection" collectionType definition for program collections', () => {
    const expected =
      'A manually curated record about a research program or network.';
    expect(
      getTypeDefinition('ResourceCatalog', { isProgramCollection: true }),
    ).toBe(expected);
    expect(
      getTypeDefinition('ProgramCollection', { isProgramCollection: true }),
    ).toBe(expected);
  });
});
