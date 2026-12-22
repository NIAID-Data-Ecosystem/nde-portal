import {
  Box,
  BoxProps,
  Skeleton,
  Spinner,
  Text,
  useSlotRecipe,
  VisuallyHidden,
} from '@chakra-ui/react';
import dynamic from 'next/dynamic';
import React, {
  useCallback,
  useDeferredValue,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Alert } from 'src/components/alert';
import { formatText } from 'src/components/rich-text';

import {
  DataTableInstance,
  nextSort,
  useDataTable,
  UseDataTableOptions,
} from '../hooks/useDataTable';
import { useScrollViewport } from '../hooks/useScrollViewport';
import TABLE_COPY from '../table-copy.json';
import type { ResolvedColumn } from '../types';
import { HeaderCell } from './HeaderCell';

// The shared pagination bar, loaded only by tables that paginate: it and its
// page combobox are ~60 kB (18 kB gzipped) that every other table, the
// Repository Matcher's included, would otherwise ship for nothing.
const TablePagination = dynamic(() =>
  import('./TablePagination').then(mod => mod.TablePagination),
);

export interface DataTableStatus {
  /**
   * Data is loading. With no rows yet, skeleton rows stand in for them. With
   * rows already showing (e.g. a background refetch), they stay up and a
   * small "Loading…" indicator shows under the header until it ends.
   */
  loading?: boolean;
  /** Shown in place of the rows when set; `true` uses a default message. */
  error?: React.ReactNode;
  /** Shown when there are no rows. Defaults to "No results". */
  empty?: React.ReactNode;
}

interface DataTableDisplayProps {
  /** The table's accessible name (a visually hidden caption). */
  label: string;
  status?: DataTableStatus;
  /**
   * The table's maximum height, as any CSS max-height: fixed (`'400px'`),
   * responsive (`{ base: '60vh', md: '80vh' }`) or parent-relative (`'100%'`
   * inside a parent with a definite height). Defaults to one screen
   * (`100dvh`); the table scrolls inside it with its header stuck, and a
   * table with fewer rows only takes the space it needs. A flex-column
   * parent can also size it: the table shrinks into the space its siblings
   * leave. `'none'` lets the table grow with its rows (the page scrolls; the
   * header scrolls away with it). A responsive value replaces the default at
   * every breakpoint, so include `base`.
   */
  maxHeight?: BoxProps['maxHeight'];
  /** A second horizontal scrollbar above the table. Off by default. */
  topScrollbar?: boolean;
  /** Highlight rows on hover. */
  interactive?: boolean;
  /**
   * A vertical line between columns, like Chakra's `Table.Root
   * showColumnBorder`. Off by default.
   */
  showColumnBorder?: boolean;
  /**
   * The palette for the table's accents (row and header hover, the pressed
   * header, focus rings, the loading spinner), like Chakra's `Table.Root
   * colorPalette`. Cell content with no palette of its own inherits it too.
   * Defaults to `primary`.
   */
  colorPalette?: BoxProps['colorPalette'];
  /** Placeholder rows while loading with no data. Defaults to 5. */
  skeletonRows?: number;
}

export type DataTableProps<TRow> = DataTableDisplayProps &
  (
    | { table: DataTableInstance<TRow> }
    | (UseDataTableOptions<TRow> & { table?: never })
  );

/* ------------------------------------------------------------------------- */

const DataCell = React.memo(function DataCell<TRow>({
  row,
  column,
}: {
  row: TRow;
  column: ResolvedColumn<TRow>;
}) {
  return (
    <td
      style={column.cellStyle}
      data-align={column.align === 'end' ? 'end' : undefined}
      data-wrap={column.wrap === 'normal' ? undefined : column.wrap}
    >
      {column.renderCell(row)}
    </td>
  );
}) as <TRow>(props: {
  row: TRow;
  column: ResolvedColumn<TRow>;
}) => React.ReactElement;

/*
Rows memoize on the row object and the visible-columns array. Re-sorting moves
keyed rows without re-rendering them; changing which columns show re-renders
the row, but each cell memoizes on its own column, so only new cells render.
*/
const DataRow = React.memo(function DataRow<TRow>({
  row,
  columns,
}: {
  row: TRow;
  columns: ResolvedColumn<TRow>[];
}) {
  return (
    <tr>
      {columns.map(column => (
        <DataCell key={column.id} row={row} column={column} />
      ))}
    </tr>
  );
}) as <TRow>(props: {
  row: TRow;
  columns: ResolvedColumn<TRow>[];
}) => React.ReactElement;

const StatusRow = ({
  colSpan,
  children,
}: {
  colSpan: number;
  children: React.ReactNode;
}) => (
  <tr>
    <td className='nde-status-cell' colSpan={Math.max(colSpan, 1)}>
      <div>{children}</div>
    </td>
  </tr>
);

/* ------------------------------------------------------------------------- */

/** Rows rendered in the first pass when data arrives; the rest follow. */
const FIRST_PAINT_ROWS = 20;

const DataTableView = <TRow,>({
  table,
  label,
  status,
  maxHeight,
  topScrollbar = false,
  interactive = false,
  showColumnBorder = false,
  colorPalette,
  skeletonRows = 5,
}: DataTableDisplayProps & { table: DataTableInstance<TRow> }) => {
  const recipe = useSlotRecipe({ key: 'dataTable' });
  const styles = useMemo(() => recipe(), [recipe]);
  const captionId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const topScrollbarRef = useRef<HTMLDivElement>(null);
  const floatingScrollbarRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const { columns, sort, toggleSort, pinFirstColumn, pagination } = table;
  // A new set of rows (filtering, clearing a search, a page of results)
  // renders in a time-sliced background pass, so it never blocks input; the
  // previous rows stay up until it's ready. When there were no rows before
  // (data just arrived), the first screenful renders straight away instead.
  const deferredRows = useDeferredValue(table.rows);
  const rowsPending = deferredRows !== table.rows;
  const rows =
    rowsPending && deferredRows.length === 0
      ? table.rows.slice(0, FIRST_PAINT_ROWS)
      : deferredRows;
  const loading = !!status?.loading;
  // While the first rows are still on their way, keep the skeleton rather
  // than flashing the empty state. Only while loading: a new set of rows with
  // none before already shows its first ones (above), so the only rows still
  // pending with nothing to show are another empty set, e.g. a search that
  // still matches nothing as the user types on, which keeps the empty state.
  const showSkeleton = loading && rows.length === 0;
  // Loading with rows on screen: they stay up, and a small indicator says
  // newer ones are on the way. It stays until those rows are on screen, not
  // just until loading ends: the new rows render in the background pass
  // above, which can take a while after the data arrives (~500 ms for a page
  // of Search results in dev).
  const showingPreviousRows = rowsPending && deferredRows.length > 0;
  // Starts at `loading`, which is what the line below would set it to on the
  // first render, so that render never updates state. In React 18, an update
  // during a component's first render, here alongside its `useId`, gives every
  // `useId` below it a different value on the client than on the server, and
  // a server-rendered table (the Repository Matcher's, which first renders
  // loading) fails to hydrate its header tooltips' ids.
  const [awaitingRows, setAwaitingRows] = useState(loading);
  const nextAwaitingRows = loading || (awaitingRows && showingPreviousRows);
  if (nextAwaitingRows !== awaitingRows) setAwaitingRows(nextAwaitingRows);
  const showLoadingIndicator =
    nextAwaitingRows && rows.length > 0 && !status?.error;

  useScrollViewport(
    {
      root: rootRef,
      viewport: viewportRef,
      topScrollbar: topScrollbarRef,
      floatingScrollbar: floatingScrollbarRef,
      sentinel: sentinelRef,
    },
    [pinFirstColumn, topScrollbar],
  );

  // Announced after a header click: `aria-sort` alone isn't re-read by most
  // screen readers while focus stays on the button.
  const [announcement, setAnnouncement] = useState('');
  const handleSort = useCallback(
    (columnId: string) => {
      const column = columns.find(c => c.id === columnId);
      if (column) {
        const next = nextSort(sort, column);
        setAnnouncement(
          formatText(TABLE_COPY.header.sortAnnouncement[next.direction], {
            column: column.header,
          }),
        );
      }
      toggleSort(columnId);
    },
    [columns, sort, toggleSort],
  );

  // A new page starts at its first row, not wherever the rows of the last one
  // were scrolled to inside the viewport.
  const setPageIndex = pagination?.setPageIndex;
  const goToPage = useCallback(
    (index: number) => {
      if (viewportRef.current) viewportRef.current.scrollTop = 0;
      setPageIndex?.(index);
    },
    [setPageIndex],
  );
  // Only while there are rows to page through: not over an error, a loading
  // skeleton or an empty table.
  const pager =
    pagination && table.rowCount > 0 && !status?.error ? pagination : null;

  let body: React.ReactNode;
  if (status?.error) {
    body = (
      <StatusRow colSpan={columns.length}>
        <Alert
          status='error'
          role='alert'
          title={TABLE_COPY.status.error.title}
        >
          {status.error === true ? TABLE_COPY.status.error.body : status.error}
        </Alert>
      </StatusRow>
    );
  } else if (showSkeleton) {
    body = Array.from({ length: skeletonRows }, (_, index) => (
      <tr key={`skeleton-${index}`}>
        {columns.map(column => (
          <td key={column.id} style={column.cellStyle}>
            <Skeleton height='3.5' width='80%' my={1} />
          </td>
        ))}
      </tr>
    ));
  } else if (rows.length === 0) {
    body = (
      <StatusRow colSpan={columns.length}>
        {status?.empty ?? (
          <Text textAlign='center' color='fg.muted'>
            {TABLE_COPY.status.empty}
          </Text>
        )}
      </StatusRow>
    );
  } else {
    body = rows.map(row => (
      <DataRow key={row.id} row={row.original} columns={columns} />
    ));
  }

  return (
    <Box
      ref={rootRef}
      className='nde-data-table'
      css={styles.root}
      maxHeight={maxHeight}
      colorPalette={colorPalette}
      data-pinned={pinFirstColumn ? '' : undefined}
      data-interactive={interactive ? '' : undefined}
      data-column-border={showColumnBorder ? '' : undefined}
    >
      {topScrollbar && (
        <Box
          ref={topScrollbarRef}
          className='nde-synced-scrollbar'
          css={styles.scrollbar}
          aria-hidden='true'
          tabIndex={-1}
        >
          <div style={{ height: 1 }} />
        </Box>
      )}
      <Box ref={viewportRef} css={styles.viewport} aria-labelledby={captionId}>
        <Box asChild css={styles.table}>
          <table aria-busy={loading || rowsPending || undefined}>
            <VisuallyHidden asChild>
              <caption id={captionId}>{label}</caption>
            </VisuallyHidden>
            <thead>
              <tr>
                {columns.map(column => (
                  <HeaderCell
                    key={column.id}
                    column={column}
                    direction={
                      sort?.columnId === column.id ? sort.direction : undefined
                    }
                    onSort={handleSort}
                    disabled={showSkeleton}
                  />
                ))}
              </tr>
            </thead>
            <tbody>{body}</tbody>
          </table>
        </Box>
      </Box>
      <div
        ref={sentinelRef}
        aria-hidden='true'
        // `flexShrink: 0`: the bounded root (a flex column) would otherwise
        // shrink it to almost nothing, as with the top scrollbar.
        style={{ height: 1, marginTop: -1, flexShrink: 0 }}
      />
      <Box
        ref={floatingScrollbarRef}
        className='nde-synced-scrollbar nde-floating-scrollbar'
        css={styles.scrollbar}
        aria-hidden='true'
        tabIndex={-1}
      >
        <div style={{ height: 1 }} />
      </Box>
      {showLoadingIndicator && (
        <div className='nde-table-loading' role='status'>
          <Spinner
            size='xs'
            color='colorPalette.solid'
            css={{ '--spinner-track-color': 'colors.gray.200' }}
          />
          {TABLE_COPY.status.loading}
        </div>
      )}
      {/* Inside the root, so a bounded table keeps its pager in view. */}
      {pager && (
        <TablePagination
          className='nde-table-pager'
          total={table.rowCount}
          size={pager.pageSize}
          setSize={pager.setPageSize}
          from={pager.pageIndex}
          setFrom={goToPage}
          numPages={pager.pageCount}
          pageSizeOptions={pager.pageSizes}
        />
      )}
      <VisuallyHidden aria-live='polite'>{announcement}</VisuallyHidden>
    </Box>
  );
};

const UncontrolledDataTable = <TRow,>({
  label,
  status,
  maxHeight,
  topScrollbar,
  interactive,
  showColumnBorder,
  colorPalette,
  skeletonRows,
  ...options
}: DataTableDisplayProps & UseDataTableOptions<TRow>) => {
  const table = useDataTable(options);
  return (
    <DataTableView
      table={table}
      label={label}
      status={status}
      maxHeight={maxHeight}
      topScrollbar={topScrollbar}
      interactive={interactive}
      showColumnBorder={showColumnBorder}
      colorPalette={colorPalette}
      skeletonRows={skeletonRows}
    />
  );
};

/**
 * The shared data table: native table markup with sticky headers, sortable
 * columns, an optional pinned first column, and consistent cells.
 *
 * Pass `data` + `columns` (+ `getRowId`) for a self-contained table, or a
 * `table` from `useDataTable` when something outside the table (a column
 * customizer, a results count) needs the same state — the same split as
 * Chakra's `Root` and `RootProvider`.
 */
export const DataTable = <TRow,>(props: DataTableProps<TRow>) =>
  props.table ? (
    <DataTableView {...props} table={props.table} />
  ) : (
    <UncontrolledDataTable
      {...(props as DataTableDisplayProps & UseDataTableOptions<TRow>)}
    />
  );
