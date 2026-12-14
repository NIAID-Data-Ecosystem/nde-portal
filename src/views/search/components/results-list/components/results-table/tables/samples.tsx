import SEARCH_COPY from 'configs/content/search.json';
import React from 'react';
import { LinkCell, LinkListCell } from 'src/components/table';

import {
  columnHeader,
  resourceColumns,
  searchColumn,
  SearchColumnDef,
} from '../columns';
import { createSearchTable } from '../create-search-table';
import { exportLinks } from '../export';
import { toCatalogEntries, toSampleIdentifier } from '../shaping';

/*
The Samples tab's table (it has no card view). The Identifier always shows and
leads; ten columns show by default and the rest are offered in Customize
Columns. Ids are the ones the pre-DataTable table persisted, so saved
preferences migrate.

Unlike the other tabs, a sample's Name is plain text (capitalized, as before)
and Source lists every catalog the sample is in.
*/

/** Shown until the user customizes, as before. The rest start hidden. */
const DEFAULT_VISIBLE_IDS = [
  'identifier',
  'name',
  'date',
  'includedInDataCatalog',
  'description',
  'conditionsOfAccess',
  'sex',
  'species',
  'funder',
  'fundingId',
];

const { terms } = resourceColumns;

const COLUMNS: SearchColumnDef[] = [
  searchColumn({
    id: 'identifier',
    header: columnHeader('identifier', 'Sample'),
    type: 'identifier',
    hideable: false,
    accessor: row => ({ label: toSampleIdentifier(row), url: row.url }),
    // Linked to the sample's own page at its source.
    cell: ({ value }) => (
      <LinkCell href={value.url} label={value.label} external />
    ),
    exportEntries: value => exportLinks([value]),
  }),
  terms({
    id: 'alternateIdentifier',
    header: columnHeader('alternateIdentifier', 'Sample'),
    size: { min: 200 },
  }),
  terms({
    id: 'name',
    header: columnHeader('name', 'Sample'),
    apiSortField: 'name.raw',
    size: { min: 200, max: 320 },
  }),
  resourceColumns.date(),
  searchColumn({
    id: 'includedInDataCatalog',
    header: columnHeader('includedInDataCatalog', 'Sample'),
    type: 'link',
    apiSortField: 'includedInDataCatalog.name',
    // Every catalog the sample is in, one per line.
    accessor: row =>
      toCatalogEntries(row.includedInDataCatalog).map(({ name, url }) => ({
        label: name,
        url,
      })),
    cell: ({ value, column }) => (
      <LinkListCell entries={value} toggleContext={column.header} />
    ),
    exportEntries: exportLinks,
  }),
  resourceColumns.description(),
  terms({
    id: 'healthCondition',
    header: columnHeader('healthCondition', 'Sample'),
  }),
  terms({
    id: 'infectiousAgent',
    header: columnHeader('infectiousAgent', 'Sample'),
  }),
  terms({
    id: 'species',
    header: columnHeader('species', 'Sample'),
  }),
  resourceColumns.conditionsOfAccess(),
  terms({
    id: 'creativeWorkStatus',
    header: columnHeader('creativeWorkStatus', 'Sample'),
    apiSortField: 'creativeWorkStatus',
  }),
  terms({
    id: 'variableMeasured',
    header: columnHeader('variableMeasured', 'Sample'),
  }),
  resourceColumns.measurementTechnique(),
  terms({
    id: 'anatomicalStructure',
    header: columnHeader('anatomicalStructure', 'Sample'),
    size: { min: 200 },
  }),
  terms({
    id: 'anatomicalSystem',
    header: columnHeader('anatomicalSystem', 'Sample'),
  }),
  terms({
    id: 'sampleType',
    header: columnHeader('sampleType', 'Sample'),
  }),
  terms({
    id: 'sampleAvailability',
    header: columnHeader('sampleAvailability', 'Sample'),
    apiSortField: 'sampleAvailability',
    size: { min: 200 },
  }),
  terms({
    id: 'sampleQuantity',
    header: columnHeader('sampleQuantity', 'Sample'),
  }),
  terms({
    id: 'instrument',
    header: columnHeader('instrument', 'Sample'),
  }),
  terms({
    id: 'sex',
    header: columnHeader('sex', 'Sample'),
    apiSortField: 'sex',
  }),
  terms({
    id: 'developmentalStage',
    header: columnHeader('developmentalStage', 'Sample'),
    size: { min: 200 },
  }),
  terms({
    id: 'associatedGenotype',
    header: columnHeader('associatedGenotype', 'Sample'),
    size: { min: 200 },
  }),
  terms({
    id: 'associatedPhenotype',
    header: columnHeader('associatedPhenotype', 'Sample'),
    size: { min: 200 },
  }),
  terms({
    id: 'cellType',
    header: columnHeader('cellType', 'Sample'),
  }),
  terms({
    id: 'locationOfOrigin',
    header: columnHeader('locationOfOrigin', 'Sample'),
  }),
  terms({
    id: 'itemLocation',
    header: columnHeader('itemLocation', 'Sample'),
  }),
  resourceColumns.funder(),
  // Sample funding IDs run long ("75N93021C00045-0-9999-1"): at least the
  // legacy column's content width (280px less padding), so each fits a line.
  { ...resourceColumns.fundingId(), size: { min: 248, max: 320 } },
];

export const SAMPLE_COLUMNS: SearchColumnDef[] = COLUMNS.map(column => ({
  ...column,
  defaultVisible: DEFAULT_VISIBLE_IDS.includes(column.id),
}));

export const samplesTable = createSearchTable({
  tableId: 'search-samples',
  label: SEARCH_COPY.resultsTable.samples.label,
  sheetName: SEARCH_COPY.resultsTable.samples.sheetName,
  columns: SAMPLE_COLUMNS,
  legacyKeys: {
    visible: 'search-visible-sample-columns',
    order: 'search-sample-column-order',
  },
  // "Clear All" leaves the required Identifier (the default).
});
