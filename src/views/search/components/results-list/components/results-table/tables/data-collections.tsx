import SEARCH_COPY from 'configs/content/search.json';
import React from 'react';
import { LinkListCell } from 'src/components/table';

import {
  getContentTypeLabel,
  getContentTypeTerms,
} from '../../../utils/content-type';
import { resourceColumns, searchColumn, SearchColumnDef } from '../columns';
import { createSearchTable } from '../create-search-table';
import { exportLinks, exportText } from '../export';
import { toBasedOnActionNames, toCollectionSizes } from '../shaping';

/*
The Data Collections tab's table view. Name and Source always show and lead.
Ids are the ones the pre-DataTable table persisted, so saved preferences
migrate. All columns are shown by default.

The lists here keep the wider spacing (`gap={2}`) the legacy table gave them.
*/

const textEntries = (values: string[]) => values.map(label => ({ label }));

export const DATA_COLLECTION_COLUMNS: SearchColumnDef[] = [
  { ...resourceColumns.name(), hideable: false },
  { ...resourceColumns.source(), hideable: false },
  searchColumn({
    id: 'contentType',
    header: SEARCH_COPY.resultsTable.dataCollections.columns.contentType,
    type: 'list',
    // `about` and `exampleOfWork.about` together, sorted, each linked to its
    // ontology entry when it has one.
    accessor: row =>
      getContentTypeTerms(row)
        .map(term => ({
          label: getContentTypeLabel(term),
          url: term.url ?? null,
        }))
        .filter(entry => entry.label)
        .sort((a, b) => a.label.localeCompare(b.label)),
    cell: ({ value, column }) => (
      <LinkListCell entries={value} gap={2} toggleContext={column.header} />
    ),
    exportEntries: exportLinks,
  }),
  resourceColumns.conditionsOfAccess(),
  resourceColumns.date(),
  resourceColumns.description(),
  resourceColumns.terms({
    id: 'healthCondition',
    header: SEARCH_COPY.resultsTable.dataCollections.columns.healthCondition,
  }),
  resourceColumns.terms({
    id: 'infectiousAgent',
    header: SEARCH_COPY.resultsTable.dataCollections.columns.infectiousAgent,
  }),
  resourceColumns.terms({
    id: 'species',
    header: SEARCH_COPY.resultsTable.dataCollections.columns.species,
  }),
  resourceColumns.topicCategory(),
  searchColumn({
    id: 'isBasedOn',
    header: SEARCH_COPY.resultsTable.dataCollections.columns.isBasedOn,
    type: 'list',
    // The names of the Actions it's based on, as plain text.
    accessor: row => toBasedOnActionNames(row.isBasedOn),
    cell: ({ value, column }) => (
      <LinkListCell
        entries={textEntries(value)}
        gap={2}
        toggleContext={column.header}
      />
    ),
    exportEntries: exportText,
  }),
  searchColumn({
    id: 'collectionSize',
    header: SEARCH_COPY.resultsTable.dataCollections.columns.collectionSize,
    type: 'list',
    // "≥ 1,000 samples", one per entry.
    accessor: row => toCollectionSizes(row.collectionSize),
    cell: ({ value, column }) => (
      <LinkListCell
        entries={textEntries(value)}
        gap={2}
        toggleContext={column.header}
      />
    ),
    exportEntries: exportText,
  }),
];

export const dataCollectionsTable = createSearchTable({
  tableId: 'search-data-collections',
  label: SEARCH_COPY.resultsTable.dataCollections.label,
  sheetName: SEARCH_COPY.resultsTable.dataCollections.sheetName,
  columns: DATA_COLLECTION_COLUMNS,
  legacyKeys: {
    visible: 'search-visible-data-collection-columns',
    order: 'search-data-collection-column-order',
  },
  // "Clear All" leaves the required Name and Source (the default).
});
