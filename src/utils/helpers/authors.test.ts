import { FormattedResource } from 'src/utils/api/types';

import { formatAuthorsList2String, getDisplayAuthors } from './authors';

const names = (resource: Pick<FormattedResource, 'author' | 'creator'>) =>
  formatAuthorsList2String(getDisplayAuthors(resource));

describe('getDisplayAuthors', () => {
  it('lists the creators after the authors', () => {
    expect(
      names({
        author: [{ name: 'Johnson & Johnson' }],
        creator: [{ name: 'Clinical Trial Unit' }],
      }),
    ).toBe('Johnson & Johnson and Clinical Trial Unit');
  });

  it('lists someone who is both once, with the author details', () => {
    expect(
      getDisplayAuthors({
        author: [{ name: 'UniProt', url: 'https://www.uniprot.org' }],
        creator: { '@type': 'Organization', name: 'uniprot ' },
      }),
    ).toEqual([{ name: 'UniProt', url: 'https://www.uniprot.org' }]);
  });

  it('matches names however they are written', () => {
    expect(
      names({
        author: [{ name: 'Rubin, Leah' }],
        creator: [{ givenName: 'Leah', familyName: 'Rubin' }],
      }),
    ).toMatch(/^\s*Leah Rubin$/);
  });

  it('shows the creators when there are no authors', () => {
    expect(names({ author: null, creator: { name: 'Michael Plankey' } })).toBe(
      'Michael Plankey',
    );
  });

  it("keeps a creator's name as written when it has a comma", () => {
    expect(
      names({ author: null, creator: { name: 'Bernard Chaitman, MD' } }),
    ).toBe('Bernard Chaitman, MD');
  });

  it('skips creators without a name, and repeated ones', () => {
    expect(
      names({
        author: null,
        creator: [
          { url: 'https://x.org' },
          { name: 'Leah Rubin' },
          { name: 'Leah Rubin' },
        ],
      }),
    ).toBe('Leah Rubin');
  });

  it("leaves out creators that don't name anyone", () => {
    const creator = [{ name: 'Study Director' }, { name: 'Leah Rubin' }];
    expect(names({ author: [{ name: 'Takeda' }], creator })).toBe(
      'Takeda and Leah Rubin',
    );
    expect(
      getDisplayAuthors({ author: null, creator: { name: 'Study Director' } }),
    ).toBeNull();
  });

  it('returns null when there is nobody', () => {
    expect(getDisplayAuthors({ author: null })).toBeNull();
    expect(getDisplayAuthors({ author: [], creator: [] })).toBeNull();
  });
});
