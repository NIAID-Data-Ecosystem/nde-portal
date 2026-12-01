import { isUrl, normalizeUrl } from 'src/utils/helpers';

describe('normalizeUrl', () => {
  it('gives a bare www. address https:// (the portal standard)', () => {
    expect(normalizeUrl('www.example.org/data')).toBe(
      'https://www.example.org/data',
    );
    expect(normalizeUrl('WWW.example.org')).toBe('https://WWW.example.org');
  });

  it('strips surrounding whitespace', () => {
    expect(normalizeUrl('  www.example.org/data\n')).toBe(
      'https://www.example.org/data',
    );
    expect(normalizeUrl(' https://example.org/data ')).toBe(
      'https://example.org/data',
    );
  });

  it('returns anything else as given, including http:// URLs', () => {
    [
      'http://example.org/data',
      'https://example.org/data',
      '/search?q=flu',
      'PRJ123',
    ].forEach(value => expect(normalizeUrl(value)).toBe(value));
  });
});

describe('isUrl', () => {
  it('accepts only absolute http(s) URLs', () => {
    expect(isUrl('https://example.org')).toBe(true);
    expect(isUrl('http://example.org')).toBe(true);
    expect(isUrl('www.example.org')).toBe(false);
    expect(isUrl('httpie client')).toBe(false);
    expect(isUrl('javascript:alert(1)')).toBe(false);
  });
});
