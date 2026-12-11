import { renderHook } from '@testing-library/react';
import mockRouter from 'next-router-mock';

import { useSearchQueryFromURL } from '../useSearchQueryFromURL';

describe('useSearchQueryFromURL', () => {
  // The program collections page links to search with `sourceOrganization.name`.
  it('reads a program collection link as a Program Collection selection', () => {
    mockRouter.setCurrentUrl({
      pathname: '/search',
      query: {
        q: '',
        applyDefaultDate: 'false',
        filters: '(sourceOrganization.name:("NIAID CFAR Program"))',
      },
    });

    const { result } = renderHook(() => useSearchQueryFromURL());

    expect(result.current.filters?.['sourceOrganization.name.raw']).toEqual([
      'NIAID CFAR Program',
    ]);
    expect(result.current.filters).not.toHaveProperty(
      'sourceOrganization.name',
    );
  });

  it('restores Unspecified combined with values from the URL', () => {
    const PATHOGEN = 'infectiousAgent.displayName.raw';
    mockRouter.setCurrentUrl({
      pathname: '/search',
      query: {
        q: '',
        applyDefaultDate: 'false',
        filters: `(${PATHOGEN}:("Enterovirus" OR "Zika virus") OR (-_exists_:("${PATHOGEN}")))`,
      },
    });

    const { result } = renderHook(() => useSearchQueryFromURL());

    expect(result.current.filters?.[PATHOGEN]).toEqual([
      'Enterovirus',
      'Zika virus',
      { '-_exists_': [PATHOGEN] },
    ]);
  });
});
