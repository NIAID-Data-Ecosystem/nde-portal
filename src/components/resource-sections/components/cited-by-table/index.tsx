import { Span, Stack, Text } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import { ColumnDef, DataTable, LinkCell } from 'src/components/table';
import { TagWithUrl } from 'src/components/tag-with-url';
import { formatDate } from 'src/utils/api/helpers';
import { CitedBy as CitedByType } from 'src/utils/api/types';
import { formatAPIResourceTypeForDisplay } from 'src/utils/formatting/formatResourceType';
import { getSchemaLabel } from 'src/utils/schema-definitions';

import { ContentHeader, ContentHeaderProps } from '../section';

/*
The resource page's "Cited By" table (the shared DataTable; see
src/components/table/README.md).

Sizes are content widths: the cells' 2 × 16px padding comes on top. Each is the
legacy table's border-box width minus that padding (280px, and 200px for the
date), fixed: the legacy columns overflowed the resource page's content, so
they sat at those widths.
*/

const COPY = RESOURCES_COPY.citedBy;
const { noName, identifierTags } = RESOURCES_COPY.common;

// A column's label, for the property it shows. Labels are the same for every
// type. `citedBy.@type` has none, so the Type column takes `@type`'s.
const citedByLabel = (property: string) =>
  getSchemaLabel(`citedBy.${property}`, {
    type: 'Dataset',
    casing: 'title',
  }) as string;

const fixed = (width: number) => ({ min: width, max: width });

/** The title (linked when it has a url) and the work's ID, PMID and DOI. */
const NameCell = ({ item }: { item: CitedByType }) => (
  <>
    {item.url ? (
      <Span lineClamp={3}>
        <LinkCell href={item.url} label={item.name || item.url} external />
      </Span>
    ) : (
      // Untitled works read and look like the funding table's unnamed rows.
      <Text
        fontWeight='medium'
        fontStyle={item.name ? undefined : 'italic'}
        lineClamp={3}
        mb={2}
      >
        {item.name || noName}
      </Text>
    )}
    <Stack gap={1} mt={1}>
      {item.identifier && (
        <TagWithUrl label={identifierTags.id}>{item.identifier}</TagWithUrl>
      )}
      {item.pmid && (
        <TagWithUrl label={identifierTags.pmid}>{item.pmid}</TagWithUrl>
      )}
      {item.doi && (
        <TagWithUrl label={identifierTags.doi}>{item.doi}</TagWithUrl>
      )}
    </Stack>
  </>
);

export const CITED_BY_COLUMNS: ColumnDef<CitedByType>[] = [
  {
    id: 'name',
    header: citedByLabel('name'),
    sort: true,
    size: fixed(248),
    // "No data" only when there's nothing at all to show.
    cell: ({ row }) =>
      row.name || row.url || row.identifier || row.pmid || row.doi ? (
        <NameCell item={row} />
      ) : null,
  },
  {
    id: '@type',
    header: getSchemaLabel('@type', { casing: 'title' }) as string,
    sort: true,
    size: fixed(248),
    // Citing works can be of types the portal doesn't hold: those without a
    // label show as sent.
    accessor: row =>
      row['@type']
        ? formatAPIResourceTypeForDisplay(row['@type'], { fallback: 'type' })
        : row['@type'],
  },
  {
    id: 'journalName',
    header: citedByLabel('journalName'),
    sort: true,
    size: fixed(248),
    cell: ({ value }) => (value ? <Span lineClamp={3}>{value}</Span> : null),
  },
  {
    id: 'datePublished',
    header: citedByLabel('datePublished'),
    type: 'date',
    sort: true,
    size: fixed(168),
    accessor: row => formatDate(row.datePublished),
  },
];

// Their order in the record is stable, and nothing in them is unique.
const getCitedByRowId = (_: CitedByType, index: number) => String(index);

interface CitedByTableProps {
  loading: boolean;
  data: CitedByType[];
  subtitle?: ContentHeaderProps['subtitle'];
}

// Renders a table with citedby data.
export const CitedByTable: React.FC<CitedByTableProps> = ({
  data,
  loading,
  subtitle,
}) => {
  if (!loading && data.length === 0) {
    return <Text>{COPY.emptyState}</Text>;
  }

  return (
    <Stack gap={4}>
      {subtitle && <ContentHeader subtitle={subtitle} />}
      <DataTable
        label={COPY.table.label}
        data={data}
        columns={CITED_BY_COLUMNS}
        getRowId={getCitedByRowId}
        pagination
        status={{ loading }}
      />
    </Stack>
  );
};
