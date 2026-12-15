import { Box, Heading, Text, TextProps } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import RESOURCES_COPY from 'configs/content/resources.json';
import React, { useId, useMemo, useState } from 'react';
import { CollapsibleTextTrigger } from 'src/components/collapsible-text';
import { formatText, pluralForm } from 'src/components/rich-text';
import {
  ColumnDef,
  DataTable,
  EmptyValue,
  LinkCell,
} from 'src/components/table';
import { TagWithUrl } from 'src/components/tag-with-url';
import { formatDate } from 'src/utils/api/helpers';
import { Funder, Funding as FundingType } from 'src/utils/api/types';
import { getSchemaLabel } from 'src/utils/schema-definitions';

/*
The resource page's funding table (the shared DataTable; see
src/components/table/README.md).

Sizes are content widths: the cells' 2 × 16px padding comes on top. Each is the
legacy table's border-box width minus that padding (280px, and 200px for the
dates), fixed: the legacy columns overflowed the resource page's content, so
they sat at those widths.

The funders' details (behind "Show more") were a drawer row under each funding
row. They're now under the funders, in the Funder cell.
*/

const COPY = RESOURCES_COPY.funding;

// A funding property's label. Labels are the same for every type with
// funding. The date headers and the name / identifier column stay copy
// (developer, 2026-12-15; see follow-ups).
const fundingLabel = (property: string) =>
  getSchemaLabel(`funding.${property}`, {
    type: 'Dataset',
    casing: 'title',
  }) as string;

const SHOW_MAX_FUNDER_NAMES = 5;

const fixed = (width: number) => ({ min: width, max: width });

interface FundingRow extends FundingType {
  /** The funders' names, comma-joined: what the Funder column sorts on. */
  funderName?: string;
  funders: (Funder | null | undefined)[];
  /** Whether any funder has details beyond its name and identifier. */
  hasFunderDetails: boolean;
}

const toArray = (value?: string | string[] | null) =>
  value == null ? [] : Array.isArray(value) ? value : [value];

/** The details shown under "Show more". */
const hasDetails = (funder?: Funder | null) =>
  Boolean(
    funder &&
      (toArray(funder.alternateName).length ||
        toArray(funder.class).length ||
        toArray(funder.role).length ||
        toArray(funder.parentOrganization).length ||
        funder.employee?.length),
  );

const toRow = (funding: FundingType): FundingRow => {
  const funders = Array.isArray(funding?.funder)
    ? funding.funder
    : [funding?.funder];
  return {
    ...funding,
    name: funding?.name || '',
    funderName: Array.isArray(funding?.funder)
      ? funding?.funder?.map(f => f?.name).join(', ')
      : funding?.funder?.name ?? undefined,
    funders,
    hasFunderDetails: funders.some(hasDetails),
  };
};

/** A name (linked when it has a url) and its identifier as a tag. */
const ContentWithTag = React.memo(
  ({
    url,
    label,
    identifier,
    name,
  }: {
    identifier?: string | null;
    label?: string;
    name?: string | null;
    url?: string | null;
  }) => {
    if (!url && !identifier && !name) {
      return <EmptyValue />;
    }

    const href = url
      ? url
      : // check if it's a ror identifier
      identifier?.startsWith('https://ror.org/')
      ? identifier
      : '';

    return (
      <>
        {href && !identifier ? (
          <LinkCell
            href={href}
            label={name || COPY.linkLabelFallback}
            external
          />
        ) : (
          <Text fontWeight='medium' fontStyle={!name ? 'italic' : 'normal'}>
            {name || RESOURCES_COPY.common.noName}
          </Text>
        )}

        {identifier && (
          <TagWithUrl
            colorPalette='orange'
            href={href || ''}
            label={label}
            isExternal
            mt={0.5}
          >
            {identifier}
          </TagWithUrl>
        )}
      </>
    );
  },
);

/****** Funder details ******/

// The legacy drawer's label style.
const Label = (props: TextProps) => (
  <Text color='gray.600' lineHeight='moderate' {...props} />
);

// Label and value run on as one line of text, which wraps in the narrow cell
// (side by side, a long label became a column of its own).
const DetailRow = ({ label, values }: { label: string; values: string[] }) =>
  values.length ? (
    <div>
      <Label as='dt' display='inline' fontWeight='medium'>
        {label}:
      </Label>{' '}
      <Text as='dd' display='inline'>
        {values.join(', ')}
      </Text>
    </div>
  ) : null;

const FunderDetailsContent = ({
  funders,
}: {
  funders: FundingRow['funders'];
}) => (
  <>
    <Label textTransform='uppercase' mb={2}>
      {pluralForm(COPY.funderDetails.title, funders.length)}
    </Label>
    {funders.map((funder, idx) => (
      <Box
        as='dl'
        key={`${funder?.identifier}-${funder?.name}-${idx}`}
        mb={2}
        lineHeight='moderate'
        wordBreak='break-word'
      >
        {funder?.name && (
          <div>
            <Label as='dt'>{fundingLabel('funder')}</Label>
            <dd>
              <Text fontWeight='semibold'>{funder.name}</Text>
              {funder.alternateName && (
                <Text color='gray.600'>
                  {/* An empty list shows a single '-', so it reads as one. */}
                  {pluralForm(
                    COPY.funderDetails.alternateName,
                    toArray(funder.alternateName).length || 1,
                  )}{' '}
                  {toArray(funder.alternateName).join(', ') || '-'}
                </Text>
              )}
            </dd>
          </div>
        )}
        <DetailRow
          label={COPY.funderDetails.class}
          values={toArray(funder?.class)}
        />
        <DetailRow
          label={COPY.funderDetails.role}
          values={toArray(funder?.role)}
        />
        <DetailRow
          label={fundingLabel('funder.parentOrganization')}
          values={toArray(funder?.parentOrganization)}
        />
        <DetailRow
          label={COPY.funderDetails.employee}
          values={(funder?.employee ?? []).flatMap(employee =>
            toArray(employee.name),
          )}
        />
      </Box>
    ))}
  </>
);

/**
 * "Show more" about the funders, under their names. The details only
 * mount once opened, as the legacy drawer's did.
 */
const FunderDetails = ({ funders }: { funders: FundingRow['funders'] }) => {
  const [open, setOpen] = useState(false);
  const contentId = useId();
  // Names the toggle after its funders, so each row's toggle is distinct. With
  // no names, the visible label names it.
  const name = funders
    .map(funder => funder?.name)
    .filter(Boolean)
    .join(', ');
  return (
    <Box mt={2}>
      <CollapsibleTextTrigger
        isOpen={open}
        aria-controls={contentId}
        aria-label={
          name
            ? formatText(
                open
                  ? COPY.funderDetails.hideAriaLabel
                  : COPY.funderDetails.showMoreAriaLabel,
                { name },
              )
            : undefined
        }
        onClick={() => setOpen(prev => !prev)}
      >
        {open ? GLOBAL_COPY.toggles.hide : GLOBAL_COPY.toggles.showMore}
      </CollapsibleTextTrigger>
      <Box id={contentId} hidden={!open} mt={2}>
        {open && <FunderDetailsContent funders={funders} />}
      </Box>
    </Box>
  );
};

/**
 * The funders, then their details. With details, up to five funders and a
 * count of the rest, which the details toggle reveals; without, there is
 * nothing to reveal them, so every funder is listed.
 */
const FunderCell = ({ row }: { row: FundingRow }) => {
  const { funders } = row;
  const shown = row.hasFunderDetails
    ? funders.slice(0, SHOW_MAX_FUNDER_NAMES)
    : funders;
  return (
    <>
      {shown.map((funder, idx) => (
        <React.Fragment key={`${funder?.identifier}-${funder?.name}-${idx}`}>
          <Box as='span' display='block' mb={funders.length > 1 ? 2 : 0}>
            <ContentWithTag
              label={COPY.funderIdLabel}
              identifier={funder?.identifier}
              url={funder?.url}
              name={funder?.name}
            />
          </Box>
          {shown.length < funders.length && idx === shown.length - 1 && (
            <Text as='span'>
              {`${formatText(COPY.moreFunders, {
                count: funders.length - shown.length,
              })} `}
            </Text>
          )}
        </React.Fragment>
      ))}
      {row.hasFunderDetails && <FunderDetails funders={funders} />}
    </>
  );
};

/****** Columns ******/

const dateColumn = (
  id: 'startDate' | 'endDate',
  header: string,
): ColumnDef<FundingRow> => ({
  id,
  header,
  type: 'date',
  sort: true,
  size: fixed(168),
  accessor: row => formatDate(row[id]),
});

export const FUNDING_COLUMNS: ColumnDef<FundingRow>[] = [
  {
    id: 'name',
    header: COPY.table.columns.name,
    sort: true,
    size: fixed(248),
    cell: ({ row }) =>
      row.url || row.identifier || row.name ? (
        <ContentWithTag
          label={COPY.fundingIdLabel}
          identifier={row.identifier}
          url={row.url}
          name={row.name}
        />
      ) : null,
  },
  {
    id: 'funderName',
    header: fundingLabel('funder'),
    sort: true,
    size: fixed(248),
    cell: ({ row }) =>
      row.hasFunderDetails ||
      row.funders.some(f => f?.url || f?.identifier || f?.name) ? (
        <FunderCell row={row} />
      ) : null,
  },
  dateColumn('startDate', COPY.table.columns.startDate),
  dateColumn('endDate', COPY.table.columns.endDate),
];

// Their order in the record is stable, and identifiers can repeat or be
// missing.
const getFundingRowId = (_: FundingRow, index: number) => String(index);

interface FundingProps {
  loading: boolean;
  data: FundingType[];
}

// Main Funding component - renders a table with funding data.
export const Funding: React.FC<FundingProps> = ({ data, loading }) => {
  const rows = useMemo(() => data.map(toRow), [data]);

  if (!loading && rows.length === 0) {
    return <Text>{COPY.emptyState}</Text>;
  }
  return (
    <>
      <Heading as='h3' fontSize='sm' mx={1} mb={4} fontWeight='semibold'>
        {COPY.heading}
      </Heading>
      <DataTable
        label={COPY.table.label}
        data={rows}
        columns={FUNDING_COLUMNS}
        getRowId={getFundingRowId}
        pagination
        status={{ loading }}
      />
    </>
  );
};
