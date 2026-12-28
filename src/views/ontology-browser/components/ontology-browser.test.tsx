import { ChakraProvider } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import { useRouter } from 'next/router';
import React from 'react';
import { formatText } from 'src/components/rich-text';
import { system } from 'src/theme';
import { useLocalStorage } from 'usehooks-ts';

import {
  fetchChildrenCounts,
  fetchChildrenFromBioThingsAPI,
  fetchLineageFromBioThingsAPI,
  fetchPortalCounts,
} from '../utils/api-helpers';
import { OntologyBrowser } from './ontology-browser';
import { DEFAULT_ONTOLOGY_BROWSER_SETTINGS } from './settings';
import { transformSettingsToLocalStorageConfig } from './settings/helpers';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('usehooks-ts', () => ({
  useLocalStorage: jest.fn(),
}));

jest.mock('../utils/api-helpers', () => ({
  fetchChildrenCounts: jest.fn(),
  fetchChildrenFromBioThingsAPI: jest.fn(),
  fetchLineageFromBioThingsAPI: jest.fn(),
  fetchPortalCounts: jest.fn(),
}));

describe('OntologyBrowser', () => {
  let queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // Disable retry in tests only
      },
    },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={system}>{children}</ChakraProvider>
    </QueryClientProvider>
  );
  const renderComponent = (props = {}) => {
    return render(
      <OntologyBrowser searchList={[]} setSearchList={jest.fn()} {...props} />,
      { wrapper },
    );
  };
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false, // Disable retry in tests only
        },
      },
    });
    (useRouter as jest.Mock).mockReturnValue({
      query: { id: '1', ontology: 'ncbitaxon', q: '__all__' },
      isReady: true,
    });

    (useLocalStorage as jest.Mock).mockReturnValue([
      DEFAULT_ONTOLOGY_BROWSER_SETTINGS,
    ]);
  });

  it('shows loading spinner, then renders lineage data', async () => {
    (fetchLineageFromBioThingsAPI as jest.Mock).mockResolvedValue({
      lineage: [
        {
          id: '1',
          commonName: '',
          hasChildren: true,
          iri: 'http://purl.obolibrary.org/obo/NCBITaxon_1',
          label: 'root',
          ontologyName: 'ncbitaxon',
          parentTaxonId: null,
          rank: 'no rank',
          state: {
            opened: false,
            selected: true,
          },
          taxonId: '1',
        },
      ],
    });

    (fetchPortalCounts as jest.Mock).mockResolvedValue([
      {
        id: '1',
        commonName: '',
        hasChildren: true,
        iri: 'http://purl.obolibrary.org/obo/NCBITaxon_1',
        label: 'root',
        ontologyName: 'ncbitaxon',
        parentTaxonId: null,
        rank: 'no rank',
        state: {
          opened: false,
          selected: true,
        },
        taxonId: '1',
        counts: {
          termCount: 0,
          termAndChildrenCount: 30,
        },
      },
    ]);
    renderComponent({
      searchList: [],
      setSearchList: jest.fn(),
    });

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    await waitFor(() => {
      expect(fetchLineageFromBioThingsAPI).toHaveBeenCalled();
      expect(fetchPortalCounts).toHaveBeenCalled();
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      // expect(screen.getByText('root')).toBeInTheDocument();
    });
  });

  it('renders error message on API failure', async () => {
    (fetchLineageFromBioThingsAPI as jest.Mock).mockRejectedValueOnce(
      new Error('API Error'),
    );

    renderComponent({
      searchList: [],
      setSearchList: jest.fn(),
    });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        ONTOLOGY_BROWSER_COPY.tree.error.title,
      );
    });
  });

  it('adds a node from the search list when clicked', async () => {
    const setSearchListMock = jest.fn();
    const mockData = {
      id: '1',
      commonName: '',
      hasChildren: true,
      iri: 'http://purl.obolibrary.org/obo/NCBITaxon_1',
      label: 'root',
      ontologyName: 'ncbitaxon',
      parentTaxonId: null,
      state: {
        opened: false,
        selected: true,
      },
      taxonId: '1',
    };

    // Mock the API response
    (fetchLineageFromBioThingsAPI as jest.Mock).mockResolvedValue({
      lineage: [mockData],
    });

    (fetchPortalCounts as jest.Mock).mockResolvedValue([
      {
        ...mockData,
        counts: {
          termCount: 0,
          termAndChildrenCount: 30,
        },
      },
    ]);

    renderComponent({
      searchList: [],
      setSearchList: setSearchListMock,
    });

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getAllByText('root')[0]).toBeInTheDocument();
    });

    const list = screen.getByRole('list');
    const firstItem = within(list).getAllByRole('listitem')[0];
    expect(firstItem).toBeInTheDocument();
    // Simulate adding the node to the search list.

    const searchButton = within(firstItem).getByRole('button', {
      name: formatText(
        ONTOLOGY_BROWSER_COPY.tree.node.addToSearchListAriaLabel,
        {
          label: 'root',
        },
      ),
    });
    expect(searchButton).toBeInTheDocument();

    await userEvent.click(searchButton);
    expect(setSearchListMock).toHaveBeenCalled();

    expect(setSearchListMock).toHaveBeenCalledWith(expect.any(Function));

    const updater = setSearchListMock.mock.calls[0][0];
    const result = updater([]);

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          counts: {
            termCount: 0,
            termAndChildrenCount: 30,
          },
          label: mockData.label,
          ontologyName: mockData.ontologyName,
          taxonId: mockData.taxonId,
        }),
      ]),
    );
  });
  it('removes a node from the search list when clicked', async () => {
    const setSearchListMock = jest.fn();
    const mockData = {
      id: '1',
      commonName: '',
      hasChildren: true,
      iri: 'http://purl.obolibrary.org/obo/NCBITaxon_1',
      label: 'root',
      ontologyName: 'ncbitaxon',
      parentTaxonId: null,
      state: {
        opened: false,
        selected: true,
      },
      taxonId: '1',
    };

    // Mock the API response
    (fetchLineageFromBioThingsAPI as jest.Mock).mockResolvedValue({
      lineage: [mockData],
    });

    (fetchPortalCounts as jest.Mock).mockResolvedValue([
      {
        ...mockData,
        counts: {
          termCount: 0,
          termAndChildrenCount: 30,
        },
      },
    ]);

    renderComponent({
      searchList: [
        {
          counts: {
            termCount: 0,
            termAndChildrenCount: 30,
          },
          label: mockData.label,
          ontologyName: mockData.ontologyName,
          taxonId: mockData.taxonId,
        },
      ],
      setSearchList: setSearchListMock,
    });

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getAllByText('root')[0]).toBeInTheDocument();
    });

    const list = screen.getByRole('list');
    const firstItem = within(list).getAllByRole('listitem')[0];
    expect(firstItem).toBeInTheDocument();
    // Simulate adding the node to the search list.

    const searchButton = within(firstItem).getByRole('button', {
      name: /Remove root from search list/i,
    });
    expect(searchButton).toBeInTheDocument();

    await userEvent.click(searchButton);
    expect(setSearchListMock).toHaveBeenCalled();

    expect(setSearchListMock).toHaveBeenCalledWith(expect.any(Function));

    const updater = setSearchListMock.mock.calls[0][0];
    const result = updater([
      {
        counts: {
          termCount: 0,
          termAndChildrenCount: 30,
        },
        label: mockData.label,
        ontologyName: mockData.ontologyName,
        taxonId: mockData.taxonId,
      },
    ]);

    expect(result).toEqual([]);
  });

  describe('condensed view', () => {
    /*
    Seven terms, more than the five the browser shows before condensing the
    lineage to its last three.
    */
    const TERMS = [
      ['1', 'root'],
      ['131567', 'cellular organisms'],
      ['2759', 'Eukaryota'],
      ['33154', 'Opisthokonta'],
      ['33208', 'Metazoa'],
      ['6072', 'Eumetazoa'],
      ['33213', 'Bilateria'],
    ];

    const buildLineage = (terms: string[][]) =>
      terms.map(([taxonId, label], index) => ({
        id: taxonId,
        commonName: '',
        hasChildren: true,
        iri: `http://purl.obolibrary.org/obo/NCBITaxon_${taxonId}`,
        label,
        ontologyName: 'ncbitaxon',
        parentTaxonId: index === 0 ? null : terms[index - 1][0],
        state: {
          opened: index < terms.length - 1,
          selected: index === terms.length - 1,
        },
        taxonId,
      }));

    const mockViewSettings = (isCondensed: boolean) =>
      (useLocalStorage as jest.Mock).mockReturnValue([
        transformSettingsToLocalStorageConfig({
          isCondensed: { label: '', value: isCondensed },
          hideEmptyCounts: { label: '', value: false },
        }),
        jest.fn(),
      ]);

    // Labels of the terms counts were requested for, in order.
    const requestedLabels = () =>
      (fetchPortalCounts as jest.Mock).mock.calls.flatMap(([nodes]) =>
        nodes.map((node: { label: string }) => node.label),
      );

    beforeEach(() => {
      (fetchLineageFromBioThingsAPI as jest.Mock).mockResolvedValue({
        lineage: buildLineage(TERMS),
      });
      (fetchPortalCounts as jest.Mock).mockImplementation(async nodes =>
        nodes.map((node: object) => ({
          ...node,
          counts: { termCount: 1, termAndChildrenCount: 10 },
        })),
      );
    });

    it('shows the last three terms, with breadcrumbs for the rest', async () => {
      mockViewSettings(true);
      renderComponent();

      await screen.findByRole('link', { name: 'Metazoa' });
      ['Metazoa', 'Eumetazoa', 'Bilateria'].forEach(label =>
        expect(screen.getByRole('link', { name: label })).toBeInTheDocument(),
      );
      ['root', 'cellular organisms', 'Eukaryota', 'Opisthokonta'].forEach(
        label => {
          expect(
            screen.getByRole('button', { name: label }),
          ).toBeInTheDocument();
          expect(
            screen.queryByRole('link', { name: label }),
          ).not.toBeInTheDocument();
        },
      );
    });

    it('fetches counts for the visible terms before the hidden ones', async () => {
      mockViewSettings(true);
      renderComponent();

      await waitFor(() =>
        expect(fetchPortalCounts).toHaveBeenCalledTimes(TERMS.length),
      );
      expect(requestedLabels()).toEqual([
        'Metazoa',
        'Eumetazoa',
        'Bilateria',
        'root',
        'cellular organisms',
        'Eukaryota',
        'Opisthokonta',
      ]);
    });

    it('selects the deepest term once all counts have merged', async () => {
      mockViewSettings(true);
      renderComponent();

      await waitFor(() =>
        expect(fetchPortalCounts).toHaveBeenCalledTimes(TERMS.length),
      );
      expect(
        screen.getByRole('link', { name: /view ncbi classification/i }),
      ).toHaveAttribute('href', expect.stringMatching(/id=33213$/));
    });

    it('expands the tree from a breadcrumb', async () => {
      const user = userEvent.setup();
      mockViewSettings(true);
      renderComponent();

      await screen.findByRole('link', { name: 'Metazoa' });
      await user.click(screen.getByRole('button', { name: 'Eukaryota' }));

      expect(
        screen.getByRole('link', { name: 'Eukaryota' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'Opisthokonta' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: 'Eukaryota' }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'cellular organisms' }),
      ).toBeInTheDocument();
    });

    it('shows the whole lineage when the condensed view is off', async () => {
      mockViewSettings(false);
      renderComponent();

      expect(
        await screen.findByRole('link', { name: 'root' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: ONTOLOGY_BROWSER_COPY.tree.showParent.label,
        }),
      ).not.toBeInTheDocument();
      expect(requestedLabels()).toEqual(TERMS.map(([, label]) => label));
    });

    it('does not condense a lineage of five terms', async () => {
      (fetchLineageFromBioThingsAPI as jest.Mock).mockResolvedValue({
        lineage: buildLineage(TERMS.slice(0, 5)),
      });
      mockViewSettings(true);
      renderComponent();

      expect(
        await screen.findByRole('link', { name: 'root' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', {
          name: ONTOLOGY_BROWSER_COPY.tree.showParent.label,
        }),
      ).not.toBeInTheDocument();
    });
  });
});

describe('OntologyBrowser tree state', () => {
  const makeNode = (id: number, parent: number | null, opened = false) => ({
    id: `${id}`,
    commonName: '',
    hasChildren: true,
    iri: '',
    label: `Term ${id}`,
    ontologyName: 'ncbitaxon',
    parentTaxonId: parent === null ? null : `${parent}`,
    state: { opened, selected: false },
    taxonId: `${id}`,
  });
  // Condensed to Term 5 > 6 > 7. Term 7 is the selected one.
  const LINEAGE = [1, 2, 3, 4, 5, 6, 7].map(id =>
    makeNode(id, id === 1 ? null : id - 1, id < 7),
  );

  type CountsRequest = { taxonId: string; q: string; isBackground: boolean };
  // Resolves to the count to show, or throws.
  let getCount: (request: CountsRequest) => Promise<number>;

  const mockRoute = (q: string) =>
    (useRouter as jest.Mock).mockReturnValue({
      query: { id: '7', q },
      isReady: true,
    });

  const deferred = () => {
    let resolve = () => {};
    const promise = new Promise<void>(r => (resolve = r));
    return { promise, resolve };
  };

  const renderBrowser = () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const ui = () => (
      <QueryClientProvider client={queryClient}>
        <ChakraProvider value={system}>
          <OntologyBrowser searchList={[]} setSearchList={jest.fn()} />
        </ChakraProvider>
      </QueryClientProvider>
    );
    const { rerender } = render(ui());
    return { rerender: () => rerender(ui()) };
  };

  const term = (id: number) =>
    screen.queryByRole('link', { name: `Term ${id}` });
  const row = (id: number) => within(term(id)?.closest('li') as HTMLElement);
  const toggle = (id: number) =>
    userEvent.click(
      screen.getByRole('button', {
        name: formatText(ONTOLOGY_BROWSER_COPY.tree.node.expandAriaLabel, {
          label: `Term ${id}`,
        }),
      }),
    );
  const showMore = () =>
    screen.getByRole('button', {
      name: formatText(
        ONTOLOGY_BROWSER_COPY.tree.pagination.showMoreAriaLabel,
        { label: 'Term 7' },
      ),
    });
  const selectedTermHref = () =>
    screen
      .getByRole('link', {
        name: ONTOLOGY_BROWSER_COPY.selectedTerm.ncbiLinkLabel,
      })
      .getAttribute('href');

  beforeEach(() => {
    jest.clearAllMocks();
    mockRoute('__all__');
    (useLocalStorage as jest.Mock).mockReturnValue([
      { isCondensed: true, hideEmptyCounts: false },
      jest.fn(),
    ]);
    getCount = async () => 10;
    (fetchLineageFromBioThingsAPI as jest.Mock).mockResolvedValue({
      lineage: LINEAGE,
    });
    (fetchChildrenFromBioThingsAPI as jest.Mock).mockResolvedValue({
      children: [makeNode(70, 7), makeNode(71, 7)],
      pagination: { hasMore: false, totalElements: 2 },
    });
    (fetchPortalCounts as jest.Mock).mockImplementation(
      async ([node], { q }, { isBackground }) => {
        const count = await getCount({
          taxonId: node.taxonId,
          q,
          isBackground,
        });
        return [
          {
            ...node,
            counts: { termCount: count, termAndChildrenCount: count },
          },
        ];
      },
    );
  });

  it('keeps loaded children when background counts arrive', async () => {
    const background = deferred();
    getCount = async ({ isBackground }) => {
      if (isBackground) await background.promise;
      return 10;
    };
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);
    await waitFor(() => expect(term(70)).toBeInTheDocument());

    await act(async () => {
      background.resolve();
      await new Promise(resolve => setTimeout(resolve, 50));
    });
    expect(term(70)).toBeInTheDocument();

    // The background counts did arrive: Term 1 was off screen until now.
    await userEvent.click(screen.getByRole('button', { name: 'Term 1' }));
    expect(row(1).getAllByText('10')).not.toHaveLength(0);
  });

  it('does not request children again when a node is reopened', async () => {
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);
    await waitFor(() => expect(term(70)).toBeInTheDocument());
    await toggle(7);
    expect(term(70)).not.toBeInTheDocument();
    await toggle(7);

    expect(term(70)).toBeInTheDocument();
    expect(fetchChildrenFromBioThingsAPI).toHaveBeenCalledTimes(1);
  });

  it("does not request the children of the selected term's ancestors", async () => {
    renderBrowser();
    await waitFor(() => expect(row(7).getAllByText('10')).toHaveLength(2));

    expect(fetchChildrenFromBioThingsAPI).not.toHaveBeenCalled();
  });

  it('keeps showing the selected term when children load', async () => {
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);
    await waitFor(() => expect(term(71)).toBeInTheDocument());

    expect(selectedTermHref()).toMatch(/id=7$/);
  });

  it('only refetches counts when the query changes', async () => {
    getCount = async ({ q }) => (q === 'malaria' ? 3 : 10);
    const { rerender } = renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);
    await waitFor(() => expect(row(70).getAllByText('10')).toHaveLength(2));

    mockRoute('malaria');
    rerender();
    await waitFor(() => expect(row(7).getAllByText('3')).toHaveLength(2));
    await toggle(7);
    await waitFor(() => expect(row(70).getAllByText('3')).toHaveLength(2));

    // None of the previous query's counts are left.
    expect(screen.queryByText('10')).not.toBeInTheDocument();
    expect(fetchLineageFromBioThingsAPI).toHaveBeenCalledTimes(1);
  });

  it("aborts the previous query's count requests", async () => {
    getCount = () => new Promise(() => {});
    const { rerender } = renderBrowser();
    const signalsFor = (query: string): AbortSignal[] =>
      (fetchPortalCounts as jest.Mock).mock.calls
        .filter(([, { q }]) => q === query)
        .map(([, , { signal }]) => signal);
    await waitFor(() => expect(signalsFor('__all__')).toHaveLength(3));

    mockRoute('malaria');
    rerender();
    await waitFor(() => expect(signalsFor('malaria')).toHaveLength(3));

    expect(signalsFor('__all__').every(signal => signal.aborted)).toBe(true);
    expect(signalsFor('malaria').some(signal => signal.aborted)).toBe(false);
  });

  it('shows terms and children before their counts', async () => {
    getCount = () => new Promise(() => {});
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);

    await waitFor(() => expect(term(70)).toBeInTheDocument());
    expect(term(71)).toBeInTheDocument();
    // A count that hasn't loaded isn't shown as 0.
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it("does not show the previous page's counts on the next page", async () => {
    const secondPage = deferred();
    getCount = async ({ taxonId }) => {
      if (taxonId === '80') {
        await secondPage.promise;
        return 3;
      }
      return 10;
    };
    (fetchChildrenFromBioThingsAPI as jest.Mock).mockImplementation(
      async ({ from }) => ({
        children: [makeNode(from === 0 ? 70 : 80, 7)],
        pagination: { hasMore: from === 0, totalElements: 2 },
      }),
    );
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);
    await waitFor(() => expect(row(70).getAllByText('10')).toHaveLength(2));

    await userEvent.click(showMore());
    await waitFor(() => expect(term(80)).toBeInTheDocument());
    expect(row(80).queryByText('10')).not.toBeInTheDocument();

    await act(async () => secondPage.resolve());
    await waitFor(() => expect(row(80).getAllByText('3')).toHaveLength(2));
    expect(row(70).getAllByText('10')).toHaveLength(2);
  });

  describe('when children can be counted together', () => {
    const hintsOf = (id: string) =>
      (fetchPortalCounts as jest.Mock).mock.calls
        .filter(([[node]]) => node.taxonId === id)
        .map(([[node]]) => node.countsHint);

    beforeEach(() => {
      (fetchChildrenFromBioThingsAPI as jest.Mock).mockResolvedValue({
        children: [makeNode(70, 7), makeNode(71, 7)],
        canCountTogether: true,
        pagination: { hasMore: false, totalElements: 2 },
      });
    });

    it('only leaves the others to be counted separately', async () => {
      const counts = { termCount: 4, termAndChildrenCount: 6 };
      (fetchChildrenCounts as jest.Mock).mockResolvedValue({ 70: counts });
      renderBrowser();
      await waitFor(() => expect(term(7)).toBeInTheDocument());
      await toggle(7);
      await waitFor(() => expect(row(71).getAllByText('10')).toHaveLength(2));

      expect(hintsOf('70')).toEqual([counts]);
      expect(hintsOf('71')).toEqual([undefined]);
    });

    it('counts each child separately if that fails', async () => {
      (fetchChildrenCounts as jest.Mock).mockRejectedValue(new Error('500'));
      renderBrowser();
      await waitFor(() => expect(term(7)).toBeInTheDocument());
      await toggle(7);

      await waitFor(() => expect(row(70).getAllByText('10')).toHaveLength(2));
      expect(hintsOf('70')).toEqual([undefined]);
    });
  });

  it('keeps expanded and collapsed rows when a breadcrumb is picked', async () => {
    (fetchChildrenFromBioThingsAPI as jest.Mock).mockImplementation(
      async ({ id, from }) =>
        id === '70'
          ? {
              children: [makeNode(700, 70)],
              pagination: { hasMore: false, totalElements: 1 },
            }
          : {
              children: [makeNode(from === 0 ? 70 : 80, 7)],
              pagination: { hasMore: from === 0, totalElements: 2 },
            },
    );
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);
    await waitFor(() => expect(term(70)).toBeInTheDocument());
    await toggle(70);
    await waitFor(() => expect(term(700)).toBeInTheDocument());
    await waitFor(() => expect(showMore()).toBeEnabled());
    await userEvent.click(showMore());
    await waitFor(() => expect(row(80).getAllByText('10')).toHaveLength(2));
    const requests = (fetchChildrenFromBioThingsAPI as jest.Mock).mock.calls
      .length;

    await userEvent.click(screen.getByRole('button', { name: 'Term 3' }));
    expect(term(3)).toBeInTheDocument();
    [70, 700, 80].forEach(id => expect(term(id)).toBeInTheDocument());

    await toggle(7);
    await userEvent.click(screen.getByRole('button', { name: 'Term 2' }));
    expect(term(2)).toBeInTheDocument();
    expect(term(7)).toBeInTheDocument();
    expect(term(70)).not.toBeInTheDocument();
    expect(fetchChildrenFromBioThingsAPI).toHaveBeenCalledTimes(requests);
  });

  it('waits for the counts of a page before offering the next one', async () => {
    const firstPage = deferred();
    getCount = async ({ taxonId }) => {
      if (taxonId === '70') await firstPage.promise;
      return 10;
    };
    (fetchChildrenFromBioThingsAPI as jest.Mock).mockResolvedValue({
      children: [makeNode(70, 7)],
      pagination: { hasMore: true, totalElements: 2 },
    });
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    await toggle(7);
    await waitFor(() => expect(term(70)).toBeInTheDocument());

    // Otherwise the page's counts would be dropped, and its rows never finish.
    expect(showMore()).toBeDisabled();
    await act(async () => firstPage.resolve());
    await waitFor(() => expect(showMore()).toBeEnabled());
  });

  it('marks only the terms whose counts failed', async () => {
    getCount = async ({ taxonId }) => {
      if (taxonId === '7' || taxonId === '70') throw new Error('429');
      return 10;
    };
    renderBrowser();
    await waitFor(() => expect(term(7)).toBeInTheDocument());
    const unavailable = ONTOLOGY_BROWSER_COPY.tree.countError.label;
    await waitFor(() =>
      expect(row(7).getAllByText(unavailable)).toHaveLength(2),
    );
    await toggle(7);

    await waitFor(() =>
      expect(row(70).getAllByText(unavailable)).toHaveLength(2),
    );
    expect(row(71).getAllByText('10')).toHaveLength(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('transformSettingsToLocalStorageConfig', () => {
  it('transforms BrowserSettings to a LocalStorageConfig', () => {
    const browserSettings = {
      isCondensed: { label: '', value: true },
      hideEmptyCounts: { label: '', value: false },
    };

    const result = transformSettingsToLocalStorageConfig(browserSettings);

    expect(result).toEqual({
      isCondensed: true,
      hideEmptyCounts: false,
    });
  });
});
