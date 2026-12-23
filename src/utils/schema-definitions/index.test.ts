import {
  getEnumDefinitions,
  getSchemaDefinition,
  getSchemaLabel,
  getSchemaPathDefinition,
  getSchemaPathLabel,
} from 'src/utils/schema-definitions';

// These read the real configs/schema-definitions.json. If a regenerated file
// changes a value, update the expectation; never edit the file.
describe('getSchemaLabel', () => {
  it('uses alternateName for the type', () => {
    expect(
      getSchemaLabel('species', { type: 'Dataset', casing: 'title' }),
    ).toBe('Host Species');
  });

  it("falls back to another type's alternateName", () => {
    // measurementTechnique has no ComputationalTool alternateName.
    expect(
      getSchemaLabel('measurementTechnique', {
        type: 'ComputationalTool',
        casing: 'title',
      }),
    ).toBe('Measurement Technique');
    expect(getSchemaLabel('hasAPI', { casing: 'title' })).toBe('API Available');
  });

  it('falls back to name when there is no alternateName', () => {
    expect(getSchemaLabel('@id', { casing: 'title' })).toBe('ID');
  });

  it('applies the casing rules to the schema value', () => {
    // alternateName: "Conditions of Access", "Pathogen species".
    expect(getSchemaLabel('conditionsOfAccess', { casing: 'title' })).toBe(
      'Conditions of Access',
    );
    expect(getSchemaLabel('conditionsOfAccess', { casing: 'sentence' })).toBe(
      'Conditions of access',
    );
    expect(getSchemaLabel('infectiousAgent', { casing: 'title' })).toBe(
      'Pathogen Species',
    );
    expect(getSchemaLabel('nctid', { casing: 'sentence' })).toBe(
      'ClinicalTrials.gov ID',
    );
  });

  it('returns undefined for an unknown property', () => {
    expect(getSchemaLabel('notAProperty', { casing: 'title' })).toBeUndefined();
  });
});

describe('getSchemaDefinition', () => {
  it('uses abstract, not the long description', () => {
    expect(
      getSchemaDefinition('measurementTechnique', { type: 'Dataset' }),
    ).toBe('Methods or technologies used to generate the resource.');
  });

  it("falls back to another type's abstract", () => {
    expect(
      getSchemaDefinition('measurementTechnique', {
        type: 'ComputationalTool',
      }),
    ).toBe('Methods or technologies used to generate the resource.');
  });

  it('returns undefined when there is no abstract or description', () => {
    expect(getSchemaDefinition('@id')).toBeUndefined();
    expect(getSchemaDefinition('notAProperty')).toBeUndefined();
  });
});

describe('getSchemaPathLabel', () => {
  const label = (dotfield: string) =>
    getSchemaPathLabel(dotfield, { type: 'Dataset', casing: 'title' });

  it("puts the parents' labels before a nested property's own", () => {
    expect(label('citation.pmid')).toBe('Citation PubMed ID');
    expect(label('funding.funder.parentOrganization')).toBe(
      'Funding Funder Parent Organization',
    );
    expect(label('date')).toBe('Date');
  });

  it("gives a nested name its parent's label", () => {
    expect(label('infectiousAgent.curatedBy.name')).toBe(
      'Pathogen Species Curated By',
    );
    expect(label('name')).toBe('Name');
  });

  it("doesn't repeat the parents for a property without an alternateName", () => {
    expect(label('funding.name')).toBe('Funding Name');
  });

  it('returns undefined for an unknown property', () => {
    expect(label('notAProperty')).toBeUndefined();
  });
});

describe('getSchemaPathDefinition', () => {
  it("gives a nested name its parent's definition", () => {
    expect(getSchemaPathDefinition('author.name', { type: 'Dataset' })).toBe(
      'Individual(s) or organization(s) who created the resource.',
    );
    expect(
      getSchemaPathDefinition('author.familyName', { type: 'Dataset' }),
    ).toBe("An individual's family name or surname.");
    // No alternateName, so it keeps its own label and (missing) definition.
    expect(getSchemaPathDefinition('funding.name')).toBeUndefined();
  });
});

describe('getEnumDefinitions', () => {
  it('parses definitions per type, keyed by the enum value', () => {
    expect(
      getEnumDefinitions('conditionsOfAccess', { type: 'Dataset' }),
    ).toEqual({
      Open: 'Freely available.',
      Restricted: 'Limits on use.',
      Closed: 'Registration or approval required.',
      Embargoed: 'Not yet available.',
    });
    // ResourceCatalog doesn't define Embargoed. It defines Varied and Unknown,
    // but the enum doesn't list them (a source inconsistency), so they're
    // dropped.
    expect(
      Object.keys(
        getEnumDefinitions('conditionsOfAccess', { type: 'ResourceCatalog' }),
      ),
    ).toEqual(['Open', 'Restricted', 'Closed']);
  });

  it('matches enum values case-insensitively and keeps the enum casing', () => {
    // The file says "Exposure:" and "Screening:"; the enum is lowercase.
    const definitions = getEnumDefinitions('temporalCoverage.temporalType', {
      type: 'Dataset',
    });
    expect(definitions.exposure).toMatch(/^Time period in which the subject/);
    expect(definitions.screening).toBe(
      'Time period in which subjects were screened.',
    );
    expect(definitions['study date']).toBeDefined();
  });

  it('drops parts that match no enum value and returns text as written', () => {
    // creativeWorkStatus's enum holds only the Sample statuses, so
    // ResourceCatalog's Draft/Active/… are dropped.
    expect(
      getEnumDefinitions('creativeWorkStatus', { type: 'ResourceCatalog' }),
    ).toEqual({
      Retired: 'No longer available.',
    });
    expect(
      getEnumDefinitions('creativeWorkStatus', { type: 'Sample' }),
    ).toEqual({
      Bespoke: 'Made-to-order.',
      Available: 'Currently available.',
      Backordered: 'Temporarily unavailable or out-of-stock.',
      Retired: 'No longer available.',
    });
  });

  it('keeps keys as written for a property without enum', () => {
    expect(
      Object.keys(getEnumDefinitions('additionalType', { type: 'Sample' })),
    ).toEqual(['ExperimentalRunSample', 'BioSample']);
  });

  it('returns an empty object when there is nothing to parse', () => {
    expect(getEnumDefinitions('measurementTechnique')).toEqual({});
    expect(getEnumDefinitions('notAProperty')).toEqual({});
  });
});

describe('fallbacks the current file has no example of', () => {
  const load = () => {
    let mod: typeof import('src/utils/schema-definitions') | undefined;
    jest.isolateModules(() => {
      jest.doMock('configs/schema-definitions.json', () => ({
        onlyDescription: {
          name: 'Only Description',
          description: { Sample: 'Sample text', Dataset: 'Dataset text' },
        },
        noAlternateName: { name: 'Example Of Work' },
      }));
      mod = require('src/utils/schema-definitions');
    });
    return mod!;
  };

  it('falls back to description when there is no abstract', () => {
    const { getSchemaDefinition } = load();
    expect(getSchemaDefinition('onlyDescription', { type: 'Dataset' })).toBe(
      'Dataset text',
    );
    expect(
      getSchemaDefinition('onlyDescription', { type: 'ComputationalTool' }),
    ).toBe('Sample text');
  });

  it('cases a name used as the fallback label', () => {
    const { getSchemaLabel } = load();
    expect(getSchemaLabel('noAlternateName', { casing: 'title' })).toBe(
      'Example of Work',
    );
  });
});
