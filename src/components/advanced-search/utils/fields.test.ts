import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';
import { SchemaDefinitions } from 'scripts/generate-schema-definitions/types';
import { getSchemaDefinition } from 'src/utils/schema-definitions';

import { filterFields } from '../components/Search/components/FieldSelect';
import { getFieldDefinition, getFieldLabel } from './fields';

describe('getFieldLabel', () => {
  it.each([
    ['conditionsOfAccess', 'Conditions of Access'],
    // The parents' labels come first, and a `.name` is its parent.
    ['citation.pmid', 'Citation PubMed ID'],
    ['distribution.encodingFormat', 'File Format'],
    ['healthCondition.name', 'Health Condition'],
    // Its own has no schema label, so it's read as its parent.
    ['isBasedOn.additionalType.name', 'Based On Also Classified As'],
    // No schema label: the schema's `name`, which has the full path.
    ['funding.name', 'Funding Name'],
    // Approved exceptions.
    ['author.identifier', 'Author ORCID ID'],
    ['isAccessibleForFree', 'Cost of Access free'],
    ['sample.sex', 'Population Sample Sex'],
    ['sample.aggregateElement.sex', 'Experimental Sample Sex'],
  ])('names %s "%s"', (dotfield, label) => {
    expect(getFieldLabel(dotfield)).toBe(label);
  });

  it('gives every field in the menu its own name', () => {
    const labels = Object.values(SCHEMA_DEFINITIONS as SchemaDefinitions)
      .filter(filterFields)
      .map(({ dotfield }) => getFieldLabel(dotfield));
    expect(labels.length).toBeGreaterThan(0);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe('filterFields', () => {
  const schema = SCHEMA_DEFINITIONS as SchemaDefinitions;

  it('keeps a listed field', () => {
    expect(filterFields(schema.description)).toBe(true);
  });

  // Not properties to show in the UI (schema owner, 2026-12-30).
  it.each([
    'disambiguatingDescription',
    'healthCondition.fromEXTRACT',
    'infectiousAgent.fromEXTRACT',
    'species.fromEXTRACT',
  ])('leaves out %s', dotfield => {
    expect(schema[dotfield]).toBeDefined();
    expect(filterFields(schema[dotfield])).toBe(false);
  });
});

describe('getFieldDefinition', () => {
  it('defines a `.name` as its parent, and other fields by their own text', () => {
    expect(getFieldDefinition('healthCondition.name')).toBe(
      getSchemaDefinition('healthCondition', { type: 'Dataset' }),
    );
    expect(getFieldDefinition('healthCondition.isCurated')).toBe(
      getSchemaDefinition('healthCondition.isCurated', { type: 'Dataset' }),
    );
    const additionalType = getSchemaDefinition('isBasedOn.additionalType', {
      type: 'Dataset',
    });
    expect(additionalType).toBeDefined();
    expect(getFieldDefinition('isBasedOn.additionalType.name')).toBe(
      additionalType,
    );
    expect(getFieldDefinition('funding.name')).toBeUndefined();
  });

  it('defines the Type field, not the Dataset type', () => {
    expect(getFieldDefinition('@type')).toBe(
      getSchemaDefinition('type', { type: 'Dataset' }),
    );
  });

  it("defines Conditions of Access under the portal's names, with Varied and Unknown", () => {
    const definition = getFieldDefinition('conditionsOfAccess');
    expect(definition).toMatch(/Controlled.*Registered.*Varied.*Unknown/);
    expect(definition).not.toMatch(/Restricted|Closed/);
  });
});
