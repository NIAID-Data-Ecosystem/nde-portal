import SEARCH_COPY from 'configs/content/search.json';
import React from 'react';
import { LinkCell, LinkListCell } from 'src/components/table';

import { resourceColumns, searchColumn, SearchColumnDef } from '../columns';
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
    header: SEARCH_COPY.resultsTable.samples.columns.identifier,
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
    header: SEARCH_COPY.resultsTable.samples.columns.alternateIdentifier,
    size: { min: 200 },
  }),
  terms({
    id: 'name',
    header: SEARCH_COPY.resultsTable.samples.columns.name,
    apiSortField: 'name.raw',
    size: { min: 200, max: 320 },
  }),
  resourceColumns.date(),
  searchColumn({
    id: 'includedInDataCatalog',
    header: SEARCH_COPY.resultsTable.samples.columns.includedInDataCatalog,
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
    header: SEARCH_COPY.resultsTable.samples.columns.healthCondition,
  }),
  terms({
    id: 'infectiousAgent',
    header: SEARCH_COPY.resultsTable.samples.columns.infectiousAgent,
  }),
  terms({
    id: 'species',
    header: SEARCH_COPY.resultsTable.samples.columns.species,
  }),
  resourceColumns.conditionsOfAccess(),
  terms({
    id: 'creativeWorkStatus',
    header: SEARCH_COPY.resultsTable.samples.columns.creativeWorkStatus,
    apiSortField: 'creativeWorkStatus',
  }),
  terms({
    id: 'variableMeasured',
    header: SEARCH_COPY.resultsTable.samples.columns.variableMeasured,
  }),
  resourceColumns.measurementTechnique(),
  terms({
    id: 'anatomicalStructure',
    header: SEARCH_COPY.resultsTable.samples.columns.anatomicalStructure,
    size: { min: 200 },
  }),
  terms({
    id: 'anatomicalSystem',
    header: SEARCH_COPY.resultsTable.samples.columns.anatomicalSystem,
  }),
  terms({
    id: 'sampleType',
    header: SEARCH_COPY.resultsTable.samples.columns.sampleType,
  }),
  terms({
    id: 'sampleAvailability',
    header: SEARCH_COPY.resultsTable.samples.columns.sampleAvailability,
    apiSortField: 'sampleAvailability',
    size: { min: 200 },
  }),
  terms({
    id: 'sampleQuantity',
    header: SEARCH_COPY.resultsTable.samples.columns.sampleQuantity,
  }),
  terms({
    id: 'instrument',
    header: SEARCH_COPY.resultsTable.samples.columns.instrument,
  }),
  terms({
    id: 'sex',
    header: SEARCH_COPY.resultsTable.samples.columns.sex,
    apiSortField: 'sex',
  }),
  terms({
    id: 'developmentalStage',
    header: SEARCH_COPY.resultsTable.samples.columns.developmentalStage,
    size: { min: 200 },
  }),
  terms({
    id: 'associatedGenotype',
    header: SEARCH_COPY.resultsTable.samples.columns.associatedGenotype,
    size: { min: 200 },
  }),
  terms({
    id: 'associatedPhenotype',
    header: SEARCH_COPY.resultsTable.samples.columns.associatedPhenotype,
    size: { min: 200 },
  }),
  terms({
    id: 'cellType',
    header: SEARCH_COPY.resultsTable.samples.columns.cellType,
  }),
  terms({
    id: 'locationOfOrigin',
    header: SEARCH_COPY.resultsTable.samples.columns.locationOfOrigin,
  }),
  terms({
    id: 'itemLocation',
    header: SEARCH_COPY.resultsTable.samples.columns.itemLocation,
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
