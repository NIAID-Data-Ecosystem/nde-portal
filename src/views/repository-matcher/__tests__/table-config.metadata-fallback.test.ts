// Loads table-config with the schema helpers stubbed to return nothing so the
// module-level `?? ''` fallbacks in its `label` / `definition` helpers execute
// (the real helpers return text for every property the table uses).
jest.mock('src/utils/schema-definitions', () => ({
  getSchemaLabel: () => undefined,
  getSchemaDefinition: () => undefined,
  getEnumDefinitions: () => ({}),
}));

import { REPOSITORY_MATCHER_COLUMNS } from '../table-config';

describe('table-config with empty schema definitions', () => {
  it('falls back to empty labels and descriptions', () => {
    const name = REPOSITORY_MATCHER_COLUMNS.find(c => c.id === 'name');
    // header = getSchemaLabel('name', …) ?? '' -> ''
    expect(name?.header).toBe('');

    const healthCondition = REPOSITORY_MATCHER_COLUMNS.find(
      c => c.id === 'healthCondition',
    );
    expect(healthCondition?.description).toBe('');
  });
});
