import { useMemo } from 'react';
import { REPOSITORY_MATCHER_COLUMNS } from 'src/views/repository-matcher/table-config';
import { RepositoryMatcherItem } from '../types';
import { Source, useSourcesList } from 'src/hooks/api/useSourcesList';

export type RepositoryMatcherRow = {
  _id: string;
  _raw: RepositoryMatcherItem;
  /** Lowercased concatenation of every column's searchable text. Built once
   * at data-load so the search hook can do a single substring check per row700b93708562e68559b760bfbcba53e50397a8f4
   * instead of re-deriving search values on every keystroke. */
  _search: string;
} & Record<string, unknown>;

export const defaultSearchValue = (
  value: unknown,
): string | string[] | null => {
  if (value == null) return null;
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (
    Array.isArray(value) &&
    value.every(v => typeof v === 'string' || typeof v === 'number')
  ) {
    return value.map(String);
  }
  return null;
};

const isUnnamedDefinedTerm = (v: unknown): boolean =>
  typeof v === 'object' &&
  v !== null &&
  (v as Record<string, unknown>)['@type'] === 'DefinedTerm' &&
  !(v as Record<string, unknown>).name;

/** Drops `DefinedTerm` objects without a `name` from array values so they
 * don't render as empty tags or produce blank filter options. Non-array
 * values are returned unchanged. */
export const removeUnnamedDefinedTerms = <T>(value: T): T =>
  Array.isArray(value)
    ? (value.filter(v => !isUnnamedDefinedTerm(v)) as T)
    : value;

/** Whether a source is listed in the Repository Matchmaker. The curator-set
 * `_repoMatcherApproved` flag decides when it is present. Sources without it
 * (API environments that don't send it yet, and standalone resource catalog
 * records) fall back to `creativeWorkStatus === 'Accepting Data'`. */
export const isRepoMatcherApproved = (
  item?: Pick<Source, '_repoMatcherApproved' | 'creativeWorkStatus'> | null,
): boolean =>
  typeof item?._repoMatcherApproved === 'boolean'
    ? item._repoMatcherApproved
    : item?.creativeWorkStatus === 'Accepting Data';

export const useRepositoryMatcherData = (fields: string[] = ['@type']) => {
  /****** Source + Resource Catalog Data ******/
  // `useSourcesList` merges standalone resource catalogs into the metadata
  // sources list until the two data sources are consolidated on one endpoint.
  // Pass the requested `fields` through so resource catalogs carry the columns
  // the matcher table renders on, plus the fields `isRepoMatcherApproved`
  // filters on (`_repoMatcherApproved`, `creativeWorkStatus`).
  const {
    isLoading,
    error,
    data: sources,
  } = useSourcesList(
    { refetchOnWindowFocus: false, refetchOnMount: false },
    fields,
  );

  const data = useMemo<RepositoryMatcherRow[]>(() => {
    if (isLoading) return [];
    const rows: RepositoryMatcherRow[] = [];
    (sources || [])
      .filter(item => isRepoMatcherApproved(item))
      .forEach(item => {
        const row = {
          _id: item._id || '',
          // _raw: item,
        } as RepositoryMatcherRow;
        const searchParts: string[] = [];
        for (const col of REPOSITORY_MATCHER_COLUMNS) {
          const value = removeUnnamedDefinedTerms(col.transform(item));
          row[col.id] = value;
          const searchValue = col.getSearchValue
            ? col.getSearchValue(value)
            : defaultSearchValue(value);
          if (searchValue == null) continue;
          searchParts.push(
            Array.isArray(searchValue) ? searchValue.join(' ') : searchValue,
          );
        }
        row._search = searchParts.join(' ').toLowerCase();
        rows.push(row);
      });
    return rows;
  }, [sources, isLoading]);

  return {
    data,
    isLoading,
    error,
  };
};
