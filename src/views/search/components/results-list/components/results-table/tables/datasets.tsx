import SEARCH_COPY from 'configs/content/search.json';

import {
  linkListCell,
  resourceColumns,
  searchColumn,
  SearchColumnDef,
} from '../columns';
import { createSearchTable } from '../create-search-table';
import { exportLinks, exportText } from '../export';
import { SampleEntry, toSampleEntry, toUsageInfoEntries } from '../shaping';

// The count and its kind, as the card's sample pill shows it.
const sampleText = (value: SampleEntry | null) =>
  value ? `${value.count.toLocaleString()} (${value.kind})` : null;

/*
The Datasets tab's table view. Columns mirror the metadata the Dataset card
displays: the card header fields (name, source, date, author, access badge,
description), then the properties in the card's metadata accordion, in its
SORT_ORDER. Ids are the ones the pre-DataTable table persisted, so saved
preferences migrate. All are shown by default.
*/
export const DATASET_COLUMNS: SearchColumnDef[] = [
  resourceColumns.name(),
  resourceColumns.source(),
  resourceColumns.date(),
  resourceColumns.author(),
  resourceColumns.conditionsOfAccess(),
  resourceColumns.description(),
  resourceColumns.terms({
    id: 'infectiousAgent',
    header: SEARCH_COPY.resultsTable.datasets.columns.infectiousAgent,
  }),
  resourceColumns.terms({
    id: 'species',
    header: SEARCH_COPY.resultsTable.datasets.columns.species,
  }),
  resourceColumns.terms({
    id: 'healthCondition',
    header: SEARCH_COPY.resultsTable.datasets.columns.healthCondition,
  }),
  resourceColumns.measurementTechnique(),
  resourceColumns.terms({
    id: 'variableMeasured',
    header: SEARCH_COPY.resultsTable.datasets.columns.variableMeasured,
  }),
  searchColumn({
    id: 'samples',
    header: SEARCH_COPY.resultsTable.datasets.columns.samples,
    accessor: row => toSampleEntry(row.sample),
    cell: ({ value }) => sampleText(value),
    exportEntries: value => exportText(sampleText(value)),
  }),
  resourceColumns.funder(),
  resourceColumns.fundingId(),
  resourceColumns.license(),
  searchColumn({
    id: 'usageInfo',
    header: SEARCH_COPY.resultsTable.datasets.columns.usageInfo,
    type: 'link',
    accessor: row => toUsageInfoEntries(row.usageInfo),
    cell: linkListCell,
    exportEntries: exportLinks,
  }),
  resourceColumns.terms({
    id: 'topicCategory',
    header: SEARCH_COPY.resultsTable.datasets.columns.topicCategory,
  }),
];

export const datasetsTable = createSearchTable({
  tableId: 'search-datasets',
  label: SEARCH_COPY.resultsTable.datasets.label,
  sheetName: SEARCH_COPY.resultsTable.datasets.sheetName,
  columns: DATASET_COLUMNS,
  legacyKeys: {
    visible: 'search-visible-dataset-columns',
    order: 'search-dataset-column-order',
  },
  // Every column can be hidden; "Clear All" leaves Name.
  fallbackIds: ['name'],
});
