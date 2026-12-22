import { getEnumDefinitions } from 'src/utils/schema-definitions';

import {
  getAccessDefinition,
  withAccessDisplayNames,
} from '../conditionsOfAccessDefinitions';
import { APIResourceType } from '../formatResourceType';
import FORMATTING_COPY from '../formatting-copy.json';

const { varied, unknown } = FORMATTING_COPY.conditionsOfAccess.descriptions;

const schema = (type: APIResourceType) =>
  getEnumDefinitions('conditionsOfAccess', { type });

describe('withAccessDisplayNames', () => {
  it('renames Restricted and Closed, and nothing else', () => {
    expect(
      withAccessDisplayNames('Open, Restricted, Closed (restricted use)'),
    ).toBe('Open, Controlled, Registered (restricted use)');
  });
});

describe('getAccessDefinition', () => {
  it.each<APIResourceType>([
    'Dataset',
    'ComputationalTool',
    'ResourceCatalog',
    'Sample',
    'DataCollection',
  ])("gives %s the type's definition, by display name", type => {
    expect(schema(type).Open).toBeTruthy();
    expect(getAccessDefinition('Open', type)).toBe(schema(type).Open);
    expect(getAccessDefinition('Controlled', type)).toBe(
      schema(type).Restricted,
    );
    expect(getAccessDefinition('Registered', type)).toBe(schema(type).Closed);
  });

  it("uses Dataset's definition for a value the type doesn't define", () => {
    expect(schema('Dataset').Embargoed).toBeTruthy();
    expect(getAccessDefinition('Embargoed', 'ResourceCatalog')).toBe(
      schema('Dataset').Embargoed,
    );
  });

  it('uses copy for the values missing in the schema', () => {
    expect(getAccessDefinition('Varied', 'ResourceCatalog')).toBe(varied);
    expect(getAccessDefinition('Unknown', 'Dataset')).toBe(unknown);
  });

  it('gives types the schema does not know no definition', () => {
    expect(getAccessDefinition('Open', 'Disease' as APIResourceType)).toBe('');
  });
});
