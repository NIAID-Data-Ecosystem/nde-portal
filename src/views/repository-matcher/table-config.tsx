import { Circle, Tag } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import REPOSITORY_MATCHER_COPY from 'configs/content/repository-matcher.json';
import React from 'react';
import { RichText } from 'src/components/rich-text';
import { ExpandableText, LinkCell } from 'src/components/table';
import Tooltip from 'src/components/tooltip';
import { formatDate } from 'src/utils/api/helpers';
import { AccessTypes, DefinedTerm } from 'src/utils/api/types';
import { USE_MERGED_SOURCES_AND_CATALOGS } from 'src/utils/feature-flags';
import {
  getAccessDefinition,
  withAccessDisplayNames,
} from 'src/utils/formatting/conditionsOfAccessDefinitions';
import {
  formatConditionsOfAccess,
  getColorPalette,
  transformConditionsOfAccessLabel,
} from 'src/utils/formatting/formatConditionsOfAccess';
import {
  getEnumDefinitions,
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import {
  NameValue,
  RepositoryMatcherColumn,
  RepositoryMatcherItem,
} from './types';
import { itemTypes } from './utils';

/*
Column definitions for the repository matcher table (the shared DataTable; see
src/components/table). Most columns only set a `type`: the tag
columns get the shared tag list (12 shown, then "Show N More") and the text
columns the shared text, link and "No data" handling. Only cells with their
own look (name link, access badge, temporal coverage, license, type) set
`cell`.

Headers, descriptions and term definitions come from the schema
(configs/schema-definitions.json, through src/utils/schema-definitions) for
ResourceCatalog: the rows are sources and resource catalogs. Approved
exceptions (developer, 2026-12-21): the Type header stays page copy, and the
Conditions of Access description, terms and badge tooltips use the display
names (Restricted → Controlled, Closed → Registered), as on home. The Varied
Access term and the research domain terms stay page copy: the schema doesn't
define them. The dictionary terms' `label`s stay here: they're the data values the
table and filters show, and the dictionary lists a term only when its label is
present in the data.

Commented-out columns further down still use the pre-DataTable column shape
(`label`, `columns`, `component`) and need converting before re-enabling.
*/

const COPY = REPOSITORY_MATCHER_COPY.table.columns;

// The table lists repositories and resource catalogs.
const SCHEMA_TYPE = 'ResourceCatalog';

const label = (property: string) =>
  getSchemaLabel(property, { type: SCHEMA_TYPE, casing: 'title' }) ?? '';

const definition = (property: string) =>
  getSchemaDefinition(property, { type: SCHEMA_TYPE }) ?? '';

// The access terms the dictionary lists, by the label each badge shows. The
// schema's ResourceCatalog definitions, looked up by display name
// (getAccessDefinition maps Controlled → Restricted, Registered → Closed).
const ACCESS_TERMS = [
  {
    label: 'Controlled Access',
    description: getAccessDefinition('Controlled', SCHEMA_TYPE),
  },
  {
    label: 'Open Access',
    description: getAccessDefinition('Open', SCHEMA_TYPE),
  },
  {
    label: 'Registered Access',
    description: getAccessDefinition('Registered', SCHEMA_TYPE),
  },
  {
    // The schema defines Varied, but its enum doesn't list it, so the
    // helper drops it: page copy until the source adds it.
    label: 'Varied Access',
    description: COPY.access.terms.variedAccess.description,
  },
];

// The access values the table can show, to find a badge's value by its label.
const DISPLAYED_ACCESS_TYPES: AccessTypes[] = [
  'Open',
  'Controlled',
  'Registered',
  'Embargoed',
  'Varied',
  'Unknown',
];

/** A badge's tooltip: its dictionary term, else the shared definition. */
const getAccessTooltip = (label: string) => {
  const term = ACCESS_TERMS.find(t => t.label === label);
  if (term) return term.description;
  const access = DISPLAYED_ACCESS_TYPES.find(
    t => transformConditionsOfAccessLabel(t) === label,
  );
  return access ? getAccessDefinition(access, SCHEMA_TYPE) : '';
};

const COLLECTION_TYPE_DEFINITIONS = getEnumDefinitions('collectionType', {
  type: SCHEMA_TYPE,
});

const SEMIBOLD: React.CSSProperties = { fontWeight: 600 };

// The line breaks in the temporal coverage's date range.
const DATE_RANGE_COMPONENTS = { br: <br /> };

const toArray = <T,>(value: T | T[] | null | undefined): T[] =>
  Array.isArray(value) ? value : value ? [value] : [];

const termNames = (value: DefinedTerm[]) =>
  value?.map(v => v.name).filter((name): name is string => !!name) ?? [];

/** The shape shared by the DefinedTerm tag columns (health condition, species…). */
const definedTermTagColumn = ({
  field,
  ...column
}: Pick<RepositoryMatcherColumn<DefinedTerm[]>, 'id' | 'header' | 'size'> & {
  field: keyof RepositoryMatcherItem;
  description?: string;
}): RepositoryMatcherColumn<DefinedTerm[]> => ({
  ...column,
  type: 'tags',
  fields: [field],
  transform: item =>
    toArray(item[field] as DefinedTerm | DefinedTerm[] | undefined),
  getSearchValue: termNames,
  filter: { getFilterValues: termNames },
});

export const REPOSITORY_MATCHER_COLUMNS: RepositoryMatcherColumn[] = [
  {
    id: 'name',
    header: label('name'),
    fields: ['name', '_id', 'identifier', 'url', '@type', 'collectionType'],
    hideable: false,
    size: { min: 200, max: 320 },
    sort: { value: (value: NameValue) => value?.label },
    transform: (item): NameValue => ({
      label: item.name || item._id || '',
      url: item?.url || '',
      _id: item._id || '',
    }),
    getSearchValue: (value: NameValue) => value.label,
    // Links to the source's anchor on the `/sources` page when
    // USE_MERGED_SOURCES_AND_CATALOGS is on, otherwise to the record's `url`.
    // Always client-side, as before.
    cell: ({ value }: { value: NameValue }) => (
      <LinkCell
        href={
          USE_MERGED_SOURCES_AND_CATALOGS
            ? `/sources#${value?._id || ''}`
            : value?.url || ''
        }
        label={value?.label}
        external={false}
      />
    ),
  },
  {
    id: 'description',
    header: label('description'),
    fields: ['description'],
    type: 'longText',
    size: { min: 320, max: 560 },
    sort: true,
    transform: (item): RepositoryMatcherItem['description'] =>
      item.description || '',
    // Eight lines before "Show more", as before (the shared default is four).
    cell: ({ value, column }) =>
      value ? (
        <ExpandableText
          text={value}
          noOfLines={8}
          lineHeight='shorter'
          toggleContext={column.header}
        />
      ) : null,
  },
  // {
  //   id: 'abstract',
  //   label: label('abstract'),
  //   fields: ['abstract'],
  //   columns: { isSortable: true, isDefault: false },
  //   transform: (item): RepositoryMatcherItem['abstract'] => item.abstract || '',
  //   component: ({
  //     value,
  //     loading,
  //   }: {
  //     value: RepositoryMatcherItem['abstract'];
  //     loading?: boolean;
  //   }) => <TextCell value={value || ''} loading={loading} lineClamp={3} />,
  // },
  {
    id: 'researchDomain',
    header: label('genre'),
    description: definition('genre'),
    fields: ['genre'],
    type: 'tags',
    sort: true,
    transform: item => toArray(item.genre as string | string[] | undefined),
    filter: {
      getFilterValues: (value: string[]) => value ?? [],
    },
    info: {
      // `genre` has no enum definitions in the schema: global.json's.
      terms: [
        {
          label: GLOBAL_COPY.researchDomains.generalist.label,
          description: GLOBAL_COPY.researchDomains.generalist.description,
        },
        {
          label: GLOBAL_COPY.researchDomains.iid.label,
          description: GLOBAL_COPY.researchDomains.iid.description,
        },
      ],
    },
  },
  {
    id: 'coa',
    header: label('conditionsOfAccess'),
    description: withAccessDisplayNames(definition('conditionsOfAccess')),
    fields: ['conditionsOfAccess'],
    size: { min: 170 },
    sort: true,
    transform: (item): string =>
      transformConditionsOfAccessLabel(
        formatConditionsOfAccess(item.conditionsOfAccess),
      ) || '',
    cell: ({ value }: { value: string }) => {
      if (!value) return null;
      const colorPalette = getColorPalette(value as AccessTypes);
      const tooltip = getAccessTooltip(value);
      return (
        <Tooltip content={tooltip} disabled={!tooltip}>
          <Tag.Root
            colorPalette={colorPalette}
            variant='subtle'
            borderColor='transparent'
            borderRadius='full'
            outlineColor='transparent'
            gap={2}
            boxShadow='none'
          >
            <Circle size='8px' bg={`${colorPalette}.500`} />
            <Tag.Label>{value}</Tag.Label>
          </Tag.Root>
        </Tooltip>
      );
    },
    filter: {
      getFilterValues: (value: string) => (value ? [value] : []),
    },
    info: { terms: ACCESS_TERMS },
  },
  definedTermTagColumn({
    id: 'healthCondition',
    header: label('healthCondition'),
    field: 'healthCondition',
    description: definition('healthCondition'),
  }),
  definedTermTagColumn({
    id: 'infectiousAgent',
    header: label('infectiousAgent'),
    field: 'infectiousAgent',
    description: definition('infectiousAgent'),
  }),

  definedTermTagColumn({
    id: 'species',
    header: label('species'),
    field: 'species',
    description: definition('species'),
  }),
  definedTermTagColumn({
    id: 'meas-technique',
    header: label('measurementTechnique'),
    field: 'measurementTechnique',
    size: { min: 300 },
    description: definition('measurementTechnique'),
  }),
  definedTermTagColumn({
    id: 'topic',
    header: label('topicCategory'),
    field: 'topicCategory',
    description: definition('topicCategory'),
  }),
  {
    id: 'temporalCoverage',
    header: label('temporalCoverage'),
    description: definition('temporalCoverage'),
    fields: ['temporalCoverage'],
    size: { min: 200 },
    // Sorts on the first coverage's start date (or its name for named
    // periods), newest first.
    sort: {
      value: (value?: RepositoryMatcherItem['temporalCoverage']) =>
        value?.[0]?.startDate || value?.[0]?.name,
      descFirst: true,
    },
    transform: item => {
      return item.temporalCoverage;
    },
    getSearchValue: (value: RepositoryMatcherItem['temporalCoverage']) => {
      return (
        value?.map(v => {
          if (!v.startDate && !v.endDate && v.name) return v.name;
          return `${v.startDate},${v.endDate}`;
        }) ?? []
      );
    },
    // Each coverage as "start / to / end" (ISO dates), or its name for a
    // named period. Plain elements: this renders on every row.
    cell: ({
      value,
    }: {
      value?: RepositoryMatcherItem['temporalCoverage'];
    }) => {
      if (!value || value.length === 0) return null;
      return value.map((tc, index) =>
        !tc.startDate && !tc.endDate && tc.name ? (
          <div key={index}>{tc.name}</div>
        ) : (
          <div key={index}>
            <RichText
              text={COPY.temporalCoverage.dateRange}
              values={{
                start: formatDate(tc.startDate) || '-',
                end: formatDate(tc.endDate) || '-',
              }}
              components={DATE_RANGE_COMPONENTS}
            />
          </div>
        ),
      );
    },
  },
  {
    id: 'license',
    header: label('license'),
    description: definition('license'),
    fields: ['license'],
    // `link` for its wrapping: a bare URL may break anywhere instead of
    // stretching the column to its full length.
    type: 'link',
    size: { max: 200 },
    sort: true,
    transform: item => item.license || '',
    cell: ({ value }: { value: string }) =>
      value && (value.startsWith('http') || value.startsWith('www')) ? (
        <LinkCell href={value} label={value} />
      ) : (
        value || null
      ),
  },
  {
    id: 'type',
    // The values are `collectionType`s (useSourcesList). The header stays
    // "Type", not the schema's "Resource Type": an approved exception for
    // this page, as on home (developer, 2026-12-21).
    header: COPY.type.label,
    description: definition('collectionType'),
    fields: ['@type', 'collectionType', 'type'],
    size: { min: 160, max: 220 },
    sort: { value: (value: string[]) => value?.[0] },
    transform: (item): string[] => itemTypes(item),
    cell: ({ value }: { value: string[] }) =>
      value?.length ? <span style={SEMIBOLD}>{value.join(', ')}</span> : null,
    filter: {
      getFilterValues: (value: string[]) => value ?? [],
    },
    info: {
      terms: [
        'Dataset Repository',
        'Resource Catalog',
        'Computational Tool Repository',
        'Sample Repository',
        'Data Repository',
      ].map(type => ({
        label: type,
        description: COLLECTION_TYPE_DEFINITIONS[type],
      })),
    },
  },
];

export const FILTERABLE_REPOSITORY_MATCHER_COLUMNS: RepositoryMatcherColumn[] =
  REPOSITORY_MATCHER_COLUMNS.filter(c => Boolean(c.filter));
