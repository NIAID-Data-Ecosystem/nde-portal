import {
  getEnumDefinitions,
  getSchemaDefinition,
  getSchemaLabel,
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
    // alternateName: "Conditions Of Access", "Pathogen species".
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
    ).toBe('Methods or technologies used to generate the resource');
  });

  it("falls back to another type's abstract", () => {
    expect(
      getSchemaDefinition('measurementTechnique', {
        type: 'ComputationalTool',
      }),
    ).toBe('Methods or technologies used to generate the resource');
  });

  it('returns undefined when there is no abstract or description', () => {
    expect(getSchemaDefinition('@id')).toBeUndefined();
    expect(getSchemaDefinition('notAProperty')).toBeUndefined();
  });
});

describe('getEnumDefinitions', () => {
  it('parses definitions per type, keyed by the enum value', () => {
    expect(
      getEnumDefinitions('conditionsOfAccess', { type: 'Dataset' }),
    ).toEqual({
      Open: 'freely available',
      Restricted: 'limits on use',
      Closed: 'registration or approval required',
      Embargoed: 'not yet available',
    });
    // ResourceCatalog also defines Varied and Unknown, but the enum no longer
    // lists them (a source inconsistency), so they're dropped.
    expect(
      Object.keys(
        getEnumDefinitions('conditionsOfAccess', { type: 'ResourceCatalog' }),
      ),
    ).toEqual(['Open', 'Restricted', 'Closed', 'Embargoed']);
  });

  it('matches enum values case-insensitively and keeps the enum casing', () => {
    // The file says "Exposure:" and "screening:"; the enum is lowercase.
    const definitions = getEnumDefinitions('temporalCoverage.temporalType', {
      type: 'Dataset',
    });
    expect(definitions.exposure).toMatch(/^time period in which the subject/);
    expect(definitions.screening).toBe(
      'time period in which subjects were screened',
    );
    expect(definitions['study date']).toBeDefined();
  });

  it('drops parts that match no enum value and returns text as written', () => {
    // creativeWorkStatus's enum holds only the Sample statuses, so
    // ResourceCatalog's Draft/Active/… are dropped. The stray ")" is the
    // file's, to be fixed at the source.
    expect(
      getEnumDefinitions('creativeWorkStatus', { type: 'ResourceCatalog' }),
    ).toEqual({
      Retired: 'No longer available).',
    });
    expect(
      getEnumDefinitions('creativeWorkStatus', { type: 'Sample' }),
    ).toEqual({
      Bespoke: 'Made-to-order)',
      Available: 'Currently available)',
      Backordered: 'Temporarily unavailable or out-of-stock',
      Retired: 'No longer available',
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
