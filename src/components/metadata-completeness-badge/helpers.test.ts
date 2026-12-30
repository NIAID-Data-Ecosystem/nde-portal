import {
  getMetadataListByType,
  getTooltipDetails,
  isShownField,
} from './helpers';

describe('completeness badge fields', () => {
  it('leaves out creator', () => {
    expect(isShownField('creator')).toBe(false);
    expect(isShownField('author')).toBe(true);

    const list = getMetadataListByType('DataCollection');
    expect(list?.recommended).toContain('author');
    expect(list?.recommended).not.toContain('creator');
  });

  it('has no list for types without a badge', () => {
    expect(getMetadataListByType('Sample')).toBeNull();
  });

  it('gives every field in a list its own label', () => {
    (
      [
        'Dataset',
        'ComputationalTool',
        'ResourceCatalog',
        'DataCollection',
      ] as const
    ).forEach(type => {
      const list = getMetadataListByType(type);
      [list?.required, list?.recommended].forEach(fields => {
        const labels = getTooltipDetails(fields ?? [], type).map(
          ({ label }) => label,
        );
        expect(labels.length).toBeGreaterThan(0);
        expect(new Set(labels).size).toBe(labels.length);
      });
    });
  });
});
