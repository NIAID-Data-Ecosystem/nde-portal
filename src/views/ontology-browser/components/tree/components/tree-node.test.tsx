import { ChakraProvider, List } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import React from 'react';
import { formatText } from 'src/components/rich-text';
import { system } from 'src/theme';
import { useLocalStorage } from 'usehooks-ts';

import {
  fetchChildrenFromBioThingsAPI,
  fetchPortalCounts,
} from '../../../utils/api-helpers';
import { transformSettingsToLocalStorageConfig } from '../../settings/helpers';
import { Tree, TreeProps } from '..';
import { mockBiothingsChildrenApiResponse } from '../__mocks__/mockBiothingsChildrenApiResponse';
import { mockBiothingsLineageFromBioThingsAPIResponse } from '../__mocks__/mockBiothingsLineageFromBioThingsAPIResponse';
import { mockPortalCountsResponse } from '../__mocks__/mockPortalCountsResponse';
import { TreeNode } from './tree-node';

let viewSettingsMock = transformSettingsToLocalStorageConfig({
  isCondensed: { label: 'Show condensed view?', value: true },
  hideEmptyCounts: { label: 'Hide Empty counts?', value: true },
});

const mockSetViewConfig = jest.fn();

jest.mock('usehooks-ts', () => ({
  useLocalStorage: jest.fn(key => [
    viewSettingsMock,
    (newValue: any) => {
      viewSettingsMock = newValue; // Persist the new value
      mockSetViewConfig(newValue); // Call the mock function too
    },
  ]),
}));

jest.mock('../../../utils/api-helpers', () => ({
  ...jest.requireActual('../../../utils/api-helpers'),
  fetchChildrenFromBioThingsAPI: jest.fn(),
  fetchLineageFromBioThingsAPI: jest.fn(),
  fetchPortalCounts: jest.fn(),
}));

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

const addToSearch = jest.fn();
const isIncludedInSearch = jest.fn();
const updateLineage = jest.fn();

describe('TreeNode', () => {
  let queryClient: QueryClient = createQueryClient();

  beforeEach(() => {
    queryClient = createQueryClient();

    viewSettingsMock = transformSettingsToLocalStorageConfig({
      isCondensed: { label: 'Show condensed view?', value: true },
      hideEmptyCounts: { label: 'Hide Empty counts?', value: true },
    });

    jest.clearAllMocks();
    jest.resetModules();

    (fetchChildrenFromBioThingsAPI as jest.Mock).mockResolvedValue(
      mockBiothingsChildrenApiResponse,
    );

    (fetchPortalCounts as jest.Mock).mockImplementation(
      mockPortalCountsResponse,
    );

    queryClient.clear();
  });

  afterEach(() => {
    cleanup();
    queryClient.clear();
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={system}>{children}</ChakraProvider>
    </QueryClientProvider>
  );

  const renderComponent = (props?: TreeProps) => {
    const queryParams = props?.params || {
      q: '',
      id: '9606',
      ontology: 'ncbitaxon',
    };
    const lineage = mockBiothingsLineageFromBioThingsAPIResponse(queryParams);
    // Select a lineage item that is two ancestors up 9606.
    const showFromIndex =
      lineage.findIndex(item => item.taxonId === queryParams.id) - 2;
    return render(
      <Tree
        addToSearch={addToSearch}
        isIncludedInSearch={isIncludedInSearch}
        lineage={lineage}
        params={queryParams}
        showFromIndex={showFromIndex}
        updateLineage={updateLineage}
        {...props}
      />,
      { wrapper },
    );
  };

  it('renders node details correctly', async () => {
    renderComponent();
    expect(screen.getByText('ncbitaxon | 207598')).toBeInTheDocument();
    expect(screen.getByText(/homininae/i)).toBeInTheDocument();
    const termCount = screen.getByText('0');
    expect(termCount).toBeInTheDocument();
    const termAndChildrenCount = screen.getByText('260,329');
    expect(termAndChildrenCount).toBeInTheDocument();
  });

  it('toggles node open/closed state on click', async () => {
    renderComponent();

    const toggleButton = screen.getByRole('button', {
      name: /Show all children of homininae/i,
    });

    expect(toggleButton).toBeInTheDocument();
    expect(screen.getByText('2,661')).toBeInTheDocument();

    // Click to toggle closed then open, which loads the children
    fireEvent.click(toggleButton);
    fireEvent.click(toggleButton);

    const withStatus = (status: object) =>
      expect.arrayContaining(
        ['gorilla', 'pan', 'homo'].map(label =>
          expect.objectContaining({ label, ...status }),
        ),
      );
    // Names first, then their counts.
    await waitFor(() => expect(updateLineage).toHaveBeenCalledTimes(2));
    expect(updateLineage).toHaveBeenNthCalledWith(
      1,
      withStatus({ countsStatus: 'loading' }),
    );
    expect(updateLineage).toHaveBeenNthCalledWith(
      2,
      withStatus({ counts: expect.any(Object) }),
    );
  });

  it('clears fetchedChildren when childrenData is empty or node is not toggled', async () => {
    renderComponent();

    // Simulate toggling the node closed
    const toggleButton = screen.getByRole('button', {
      name: /Show all children of homininae/i,
    });
    fireEvent.click(toggleButton);

    // Verify that fetchedChildren is cleared
    await waitFor(() => {
      expect(updateLineage).not.toHaveBeenCalled();
    });
  });

  it('renders node details and links to the correct search URL', () => {
    renderComponent();

    const nodeDetails = screen.getByText(/ncbitaxon\s*\|\s*207598/i);
    expect(nodeDetails).toBeInTheDocument();

    const nodeLabelLink = screen.getByRole('link', { name: /homininae/i });
    expect(nodeLabelLink).toBeInTheDocument();

    // Verify the href links to search and includes the expected id
    expect(nodeLabelLink).toHaveAttribute(
      'href',
      expect.stringContaining('/search'),
    );
    expect(nodeLabelLink).toHaveAttribute(
      'href',
      expect.stringContaining('207598'),
    );
  });

  it('renders toggle button with correct state and functionality', async () => {
    renderComponent();

    const toggleButton = screen.getByRole('button', {
      name: /Show all children of homininae/i,
    });

    expect(toggleButton).toBeInTheDocument();
    expect(toggleButton).toHaveStyle('cursor: pointer');
    const toggleButtonIcon = document.querySelector(
      `[aria-label="${formatText(
        ONTOLOGY_BROWSER_COPY.tree.node.expandAriaLabel,
        { label: 'homininae' },
      )}"]`,
    );
    expect(toggleButtonIcon).toHaveStyle('transform: rotate(90deg)');
    // simulate close.
    fireEvent.click(toggleButton);
    // simulate open which fetches all the children.
    fireEvent.click(toggleButton);
    await waitFor(() => {
      expect(updateLineage).toHaveBeenCalledTimes(2);
      expect(toggleButtonIcon).toHaveStyle('transform: rotate(90deg)');
    });
    // simulate close.
    fireEvent.click(toggleButton);
    expect(updateLineage).toHaveBeenCalledTimes(2);
    expect(toggleButton).not.toHaveStyle('transform: rotate(90deg)');
  });

  it('renders counts with correct values and styles', () => {
    renderComponent();

    const termCount = screen.getByText('0');
    expect(termCount).toBeInTheDocument();

    const termAndChildrenCount = screen.getByText('260,329');
    expect(termAndChildrenCount).toBeInTheDocument();
  });

  it('renders search icon button and handles click correctly', () => {
    renderComponent();

    const toggleButton = screen.getByRole('button', {
      name: /Show all children of homininae/i,
    });

    // The toggle is now the chevron IconButton, so the row container is one
    // level up (IconButton → left Flex → row Flex) from the toggle button.
    const parentElement = toggleButton.parentElement?.parentElement;
    expect(parentElement).toBeInTheDocument();
    const searchButton = within(parentElement as HTMLElement).getByRole(
      'button',
      {
        name: formatText(
          ONTOLOGY_BROWSER_COPY.tree.node.addToSearchListAriaLabel,
          {
            label: 'homininae',
          },
        ),
      },
    );
    expect(searchButton).toBeInTheDocument();

    fireEvent.click(searchButton);
    expect(addToSearch).toHaveBeenCalledWith({
      counts: expect.any(Object),
      label: 'homininae',
      ontologyName: 'ncbitaxon',
      taxonId: '207598',
    });
  });

  it('renders nothing when shouldHideNode is true', () => {
    // Ensure that the empty counts are hidden
    const settings = {
      isCondensed: { label: 'Show condensed view?', value: true },
      hideEmptyCounts: { label: 'Hide Empty counts?', value: true },
    };
    (useLocalStorage as jest.Mock).mockReturnValue([
      transformSettingsToLocalStorageConfig(settings),
      mockSetViewConfig,
    ]);
    const props = {
      addToSearch,
      depth: 0,
      isIncludedInSearch,
      lineage: [],
      node: {
        counts: { termCount: 0, termAndChildrenCount: 0 },
        hasChildren: false,
        state: { opened: false, selected: false },
        taxonId: '12345',
        commonName: '',
        parentTaxonId: '1',
        ontologyName: 'testOntology',
        label: 'Test Node',
        iri: 'http://example.com',
        id: '12345',
      },
      params: { q: '', id: '12345', ontology: 'testOntology' },
      updateLineage,
    };
    (fetchChildrenFromBioThingsAPI as jest.Mock).mockResolvedValue([]);
    const { container } = render(
      <List.Root as='ul'>
        <TreeNode {...props} />
      </List.Root>,
      { wrapper },
    );
    const ulElement = container.querySelector('ul');
    expect(ulElement).toBeInTheDocument();

    // Ensure that `<ul>` is empty i.e. (has no children)
    expect(ulElement?.childElementCount).toBe(0);
  });

  it('requests the next page on "Show more" when empty children are hidden', async () => {
    (useLocalStorage as jest.Mock).mockReturnValue([
      transformSettingsToLocalStorageConfig({
        isCondensed: { label: 'Show condensed view?', value: true },
        hideEmptyCounts: { label: 'Hide Empty counts?', value: true },
      }),
      mockSetViewConfig,
    ]);
    const makeNode = (id: number, count: number, parentTaxonId = '10239') => ({
      id: `${id}`,
      taxonId: `${id}`,
      parentTaxonId,
      label: `taxon ${id}`,
      commonName: '',
      hasChildren: false,
      iri: '',
      ontologyName: 'ncbitaxon',
      state: { opened: false, selected: false },
      counts: { termCount: count, termAndChildrenCount: count },
    });
    // A full first page (SIZE = 20) where 2 children have no datasets, so
    // only 18 are visible with hideEmptyCounts on.
    const firstPage = Array.from({ length: 20 }, (_, i) =>
      makeNode(i + 1, i < 2 ? 0 : 100 - i),
    );
    (fetchChildrenFromBioThingsAPI as jest.Mock).mockResolvedValue({
      children: firstPage,
      pagination: {
        hasMore: true,
        numPage: 0,
        totalPages: 2,
        totalElements: 40,
      },
    });
    (fetchPortalCounts as jest.Mock).mockImplementation(async c => c);

    render(
      <List.Root as='ul'>
        <TreeNode
          addToSearch={addToSearch}
          depth={0}
          isIncludedInSearch={isIncludedInSearch}
          lineage={firstPage}
          node={{ ...makeNode(10239, 1000, '1'), hasChildren: true }}
          params={{ q: '', id: '10239', ontology: 'ncbitaxon' }}
          updateLineage={updateLineage}
        />
      </List.Root>,
      { wrapper },
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: formatText(ONTOLOGY_BROWSER_COPY.tree.node.expandAriaLabel, {
          label: 'taxon 10239',
        }),
      }),
    );
    const showMore = await screen.findByRole('button', { name: /Show more/ });
    expect(screen.getByText(/Displaying 18 of 40/)).toBeInTheDocument();
    expect(showMore).toBeEnabled();

    fireEvent.click(showMore);
    await waitFor(() =>
      expect(fetchChildrenFromBioThingsAPI).toHaveBeenLastCalledWith(
        expect.objectContaining({ from: 1 }),
        expect.any(AbortSignal),
      ),
    );
  });
});
