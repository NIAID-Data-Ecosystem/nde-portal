import { getAccessibleForFreePreset, getHasAPIPreset } from './config';

// The tooltips read the real configs/schema-definitions.json. If a regenerated
// file changes a value, update the expectation; never edit the file.
describe('getAccessibleForFreePreset', () => {
  it('labels each value and explains it with the property definition', () => {
    const tooltip = 'Whether the resource can be accessed at no cost.';
    expect(getAccessibleForFreePreset(true, 'Dataset')).toEqual({
      label: 'No Cost Access',
      colorPalette: 'green',
      tooltip,
    });
    expect(getAccessibleForFreePreset(false, 'Dataset')).toEqual({
      label: 'Paid Access',
      colorPalette: 'gray',
      tooltip,
    });
  });

  it("uses the definition for the record's type", () => {
    expect(getAccessibleForFreePreset(true, 'Sample').tooltip).toBe(
      'Whether the resource can be accessed at no cost (not including shipping).',
    );
  });
});

describe('getHasAPIPreset', () => {
  it('labels each value and explains it with the property definition', () => {
    const tooltip =
      'Whether the resource provides an API for programmatic access.';
    expect(getHasAPIPreset(true, 'ResourceCatalog')).toEqual({
      label: 'API Available',
      colorPalette: 'green',
      tooltip,
    });
    expect(getHasAPIPreset(false, 'ResourceCatalog')).toEqual({
      label: 'API Not Available',
      colorPalette: 'gray',
      tooltip,
    });
  });
});
