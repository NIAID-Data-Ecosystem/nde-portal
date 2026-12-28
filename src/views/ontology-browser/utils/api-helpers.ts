import axios from 'axios';
import { fetchSearchResults, Params } from 'src/utils/api';

import {
  BioThingsDetailedLineageAPIResponseItem,
  BioThingsLineageAPIResponseItem,
  BioThingsNotFoundItem,
  CountsType,
  OLSAPIResponseItem,
  OntologyChildrenRequestParams,
  OntologyLineageItem,
  OntologyLineageItemWithCounts,
  OntologyLineageRequestParams,
  OntologyPagination,
} from '../types';
import { enqueueRequest } from './request-queue';

export type OntologyOption = {
  name: string;
  value: SearchParams['ontology'][number];
  relatedPortalSchemaProperties: string[];
};

export const ONTOLOGY_BROWSER_OPTIONS = [
  {
    name: 'NCBI Taxonomy',
    value: 'ncbitaxon',
    relatedPortalSchemaProperties: [
      'infectiousAgent.displayName',
      'infectiousAgent.displayName.raw',
      'infectiousAgent.identifier',
      'infectiousAgent.name',
      'species.displayName',
      'species.displayName.raw',
      'species.identifier',
      'species.name',
    ],
  },
  // {
  //   name: 'EDAM',
  //   value: 'edam',
  //   relatedPortalSchemaProperties: [
  //     'topicCategory.identifier',
  //     'topicCategory.name',
  //   ],
  // },
] as OntologyOption[];

const OLS_API_URL = process.env.NEXT_PUBLIC_OLS_API_URL;
const BIOTHINGS_API_URL = process.env.NEXT_PUBLIC_BIOTHINGS_API_URL;

/********************************************************
 *
 *  SEARCH FUNCTIONALITY
 *  [TO DO]: Refactor this to also use the BioThings API
 *
 *******************************************************/

export interface SearchParams {
  q: string;
  ontology: ('edam' | 'ncbitaxon')[];
  biothingsFields: ('_id' | 'rank' | 'scientific_name')[];
  olsFields: ('iri' | 'label' | 'ontology_name' | 'short_form' | 'type')[];
  exact?: boolean;
  obsoletes?: boolean;
  local?: boolean;
  rows?: number;
  start?: number;
  format?: string;
  lang?: string;
  userquery?: 'nde';
}

interface SearchResponse {
  _id: string;
  definingOntology: string;
  label: string;
  rank: string;
  definingAPI: 'biothings' | 'ols';
}

export const fetchOLSSearchAPI = async (
  params: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse[]> => {
  if (!params.q) {
    return [];
  }
  const { q, olsFields } = params;
  try {
    const { data } = await axios.get(`${OLS_API_URL}/search?`, {
      params: {
        q: q + '*',
        ontology: params.ontology.join(','),
        queryFields: olsFields.join(','),
        exact: params?.exact || false,
        obsoletes: params?.obsoletes || false,
        local: params?.local || false,
        rows: params?.rows || 5,
        start: params?.start || 0,
        format: params?.format || 'json',
        lang: params?.lang || 'en',
      },
      signal,
    });
    const results = await data.response.docs
      .map(
        (result: {
          iri: string;
          label: string;
          ontology_name: string;
          short_form: string;
          type: string;
        }) => {
          return {
            _id: result.iri.split('/').pop() || result.short_form,
            definingAPI: 'ols',
            definingOntology: result.ontology_name,
            label: result.label,
            rank: result.type,
          };
        },
      )
      .filter((result: SearchResponse) => result.rank === 'class');
    return results;
  } catch (err: any) {
    console.error(
      'Error in fetching search results from the OLS API:',
      err.message,
    );
    throw err;
  }
};

export const fetchBioThingsSearchAPI = async (
  params: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse[]> => {
  if (!params.q) {
    return [];
  }
  const { q, biothingsFields, userquery } = params;
  try {
    const { data } = await axios.get(`${BIOTHINGS_API_URL}/query?`, {
      params: {
        q,
        fields: biothingsFields.join(','),
        size: 8,
        userquery,
      },
      signal,
    });
    const results = await data.hits.map(
      (result: { _id: string; scientific_name: string; rank: string }) => {
        return {
          _id: result._id,
          definingAPI: 'biothings',
          definingOntology: 'ncbitaxon',
          label: result.scientific_name,
          rank: result.rank,
        };
      },
    );
    return results;
  } catch (error: any) {
    if (axios.isCancel(error)) {
      console.log('Request canceled due to update:', error.message);
      return [];
    }
    console.error(
      'Error in fetching search results from the BioThings API:',
      error.message,
    );
    throw error;
  }
};

export const searchOntologyAPI = async (
  params: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse[]> => {
  if (!params.q) {
    return [];
  }
  const searchResults = [];
  if (params.ontology.includes('ncbitaxon')) {
    const biothingsResults = await fetchBioThingsSearchAPI(
      { ...params, ontology: ['ncbitaxon'] },
      signal,
    );
    searchResults.push(...biothingsResults);
  }
  // const ontology = params.ontology.filter(ontology => ontology !== 'ncbitaxon');
  // if (ontology.length > 0) {
  //   const olsResults = await fetchOLSSearchAPI({ ...params, ontology }, signal);
  //   searchResults.push(...olsResults);
  // }

  return searchResults;
};

/********************************************************
 *
 *  ONTOLOGY LINEAGE
 *
 *******************************************************/

/**
 * Generates a formatted IRI (Internationalized Resource Identifier) based on the given ID and ontology.
 *
 * @param id - The unique identifier for the ontology term.
 * @param ontology - The ontology name (e.g., "edam", "ncbitaxon").
 * @returns {string} - The formatted IRI corresponding to the ID and ontology.
 *
 */
export const formatIRI = (
  id: OntologyLineageRequestParams['id'],
  ontology: OntologyLineageRequestParams['ontology'],
): string => {
  // Handle "edam" ontology, formatting the ID with a "topic_" prefix
  if (ontology.toLowerCase() === 'edam') {
    return `http://edamontology.org/${id}`;
  }
  // Handle "ncbitaxon" ontology, formatting the ID with the "NCBITaxon_" prefix
  else if (ontology.toLowerCase() === 'ncbitaxon') {
    return `http://purl.obolibrary.org/obo/NCBITaxon_${id}`;
  }
  // Default case for other ontologies
  return `http://purl.obolibrary.org/obo/${id}`;
};

/**
 * [fetchLineageFromBioThingsAPI]: Fetch lineage information for a given taxon ID from the Biothings API
 * and return structured ontology lineage items.
 *
 * NOTE: We use the BioThings API to fetch lineage information for the NCBI Taxonomy ontology.
 * It follows the NCBI Taxonomy more closely than the OLS API. (ex: TAXON ID 3366610 is not available in OLS)
 *
 * @param params - The search parameters used to fetch the lineage.
 * @returns An array of lineage items.
 */

export const fetchLineageFromBioThingsAPI = async (
  params: OntologyLineageRequestParams,
  signal?: AbortSignal,
): Promise<{ lineage: OntologyLineageItem[] }> => {
  if (!params?.id) {
    throw new Error('No id provided');
  }
  try {
    // Fetch lineage data from the BioThings API
    const lineageAPIResponse: BioThingsLineageAPIResponseItem = await axios.get(
      `${BIOTHINGS_API_URL}/taxon/${params.id}?include_children`,
      { signal },
    );
    const rawLineageData = lineageAPIResponse.data.lineage;

    if (!Array.isArray(rawLineageData)) {
      throw new Error('lineage data is not available or invalid');
    }
    const detailedLineageParams = {
      ids: rawLineageData.join(','), // Stringify the lineage array
      fields: [
        'common_name',
        'genbank_common_name',
        'children',
        'parent_taxid',
        'rank',
        'scientific_name',
        'taxid',
        'children',
      ],
    };

    // Fetch the detailed lineage information for each taxonId
    const {
      data: detailedLineageData,
    }: { data: BioThingsDetailedLineageAPIResponseItem[] } = await axios.post(
      `${BIOTHINGS_API_URL}/taxon`,
      detailedLineageParams,
      {
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        signal,
      },
    );
    const processedLineage = detailedLineageData
      .map((item: BioThingsDetailedLineageAPIResponseItem, idx: number) => {
        // Must set the parent to empty string if it is the root node.
        const isRootNode = item.parent_taxid === item.taxid;
        const taxonId = item.taxid.toString();
        return {
          id: taxonId,
          commonName: item?.genbank_common_name || item?.common_name || '',
          hasChildren: item?.children.length > 0, // [TO DO]:BioThings API does not provide this information
          iri: formatIRI(taxonId, params.ontology),
          label: item.scientific_name,
          ontologyName: params.ontology,
          parentTaxonId: isRootNode ? null : item.parent_taxid.toString(),
          rank: item.rank,
          state: {
            opened: idx != 0, // Open all nodes except the deepest one
            selected: idx == 0, // select the first node (most specific) by default
          },
          taxonId,
          countsHint: 'maybe-large' as const,
        };
      })
      .reverse(); // reverse the array to start from the root node.
    // Return or process the POST response
    return { lineage: processedLineage };
  } catch (error: any) {
    if (!signal?.aborted) {
      console.error('Error in fetching BioThings data:', error.message);
    }
    throw error;
  }
};

const ROOT_TAXON_ID = 1;

const isUnfiltered = (q?: string) => !q || q === '__all__';

// An entry of the `lineage` facet's `childTaxonCounts`. `count` includes
// sub-terms. API versions before `directCount` leave it out.
interface ChildTaxonCount {
  taxonId: number;
  count: number;
  directCount?: number;
}

/**
 * Query params for a taxon's portal counts (the API's `lineage` facet).
 *
 * The facet only counts records that mention the taxon, but with `__all__` the
 * API still aggregates over the whole index, which takes several seconds per
 * taxon. Matching just those records gives the same counts much faster.
 *
 * Left as is:
 * - the root taxon: too many records match for narrowing to help.
 * - user queries: combining free text with other clauses changes what the API
 *   matches, and so the counts.
 */
export const getLineageCountsParams = (taxonId: number, q?: string) => {
  return {
    q:
      q && !isUnfiltered(q)
        ? q
        : taxonId === ROOT_TAXON_ID
        ? '__all__'
        : `_meta.lineage.taxon:${taxonId} OR species.identifier:${taxonId} OR infectiousAgent.identifier:${taxonId}`,
    size: 0,
    lineage: taxonId,
  };
};

/**
 * From about this many matching records, the `lineage` facet takes a second or
 * more (close to five for the largest taxa) unless the API has it cached.
 */
const LARGE_TAXON_COUNT = 500_000;

/**
 * Asks for all of a taxon's children that have datasets, not just the top 10,
 * so that they can be ordered across pages. This is the API's maximum: it
 * rejects anything higher. API versions without `lineage_size` ignore it.
 */
const MAX_LINEAGE_SIZE = 50_000;

/**
 * [fetchChildrenFromBioThingsAPI]: Fetch the children information for a given ontology ID from the OLS API [docs](https://www.ebi.ac.uk/ols4/help)
 * and return structured ontology lineage items.
 *
 * NOTE: The OLS API does not provide lineage information for all taxon IDs. In such cases, we use the BioThings API.
 *
 * @param params - The search parameters used to fetch the lineage.
 * @returns An array of lineage items.
 */

export const fetchChildrenFromBioThingsAPI = async (
  params: OntologyChildrenRequestParams,
  signal?: AbortSignal,
): Promise<{
  children: OntologyLineageItem[];
  pagination: OntologyPagination;
  // Whether `fetchChildrenCounts` is worth calling for these children.
  canCountTogether?: boolean;
}> => {
  if (!params?.id) {
    throw new Error('No ID provided for the OLS API request.');
  }

  try {
    // Fetch children data from the BioThings API. Only these can render under
    // this node: the tree attaches a child by its BioThings `parent_taxid`.
    const childrenIdsRequest: Promise<number[]> = axios
      .get(`${BIOTHINGS_API_URL}/taxon/${params.id}?include_children`, {
        signal,
      })
      .then(res =>
        Array.isArray(res?.data?.children) ? res.data.children : [],
      );

    // The portal counts decide which children go on the first page. They're slow
    // for a large node, and not needed when all of its children fit on one page.
    const nodeCount = params.node.counts?.termAndChildrenCount;
    const isLargeNode =
      nodeCount === undefined || nodeCount >= LARGE_TAXON_COUNT;
    const isSinglePage =
      isLargeNode && (await childrenIdsRequest).length <= params.size;

    const [childrenWithCounts, biothingsChildrenIds]: [
      ChildTaxonCount[],
      number[],
    ] = await Promise.all([
      isSinglePage
        ? []
        : // Fetch the children with counts from the portal data.
          fetchSearchResults(
            {
              ...getLineageCountsParams(+params.node.id, params.q),
              lineage_size: MAX_LINEAGE_SIZE,
            },
            signal,
          ).then(
            response => response?.facets.lineage.children.childTaxonCounts,
          ),
      childrenIdsRequest,
    ]);
    const portalCounts = new Map(
      childrenWithCounts.map(child => [`${child.taxonId}`, child]),
    );
    // Without a user query, the request above only matches records in this node's
    // lineage. Some records mention a child but have no lineage, so its
    // `directCount` is too low then.
    const hasDirectCounts = childrenWithCounts.some(
      child => child.directCount !== undefined,
    );
    const areDirectCountsExact = !isUnfiltered(params.q);

    const biothingsChildrenSet = new Set(biothingsChildrenIds.map(Number));

    // Children with portal datasets go first (by count). Skip portal ids that
    // BioThings doesn't list under this node (deleted or re-parented in NCBI
    // but stale in the portal index): they'd never render here, so counting
    // them leaves pages short and inflates the total.
    const portalChildrenIds = childrenWithCounts
      .map(({ taxonId }) => +taxonId)
      .filter(taxonId => biothingsChildrenSet.has(taxonId));
    const portalChildrenSet = new Set(portalChildrenIds);

    const allChildrenIds = [
      ...portalChildrenIds,
      ...biothingsChildrenIds.filter(child => !portalChildrenSet.has(+child)),
    ];

    // No children found, return empty array
    if (!Array.isArray(allChildrenIds) || allChildrenIds.length === 0) {
      return {
        children: [],
        pagination: {
          hasMore: false,
          numPage: 0,
          totalPages: 0,
          totalElements: 0,
        },
      };
    }

    // select children ids based on pagination parameters
    const selectedChildrenIds = allChildrenIds.slice(
      params.from * params.size,
      (params.from + 1) * params.size,
    );

    // Fetch the detailed children information for each taxonId
    const {
      data: detailedLineageData,
    }: {
      data: (BioThingsDetailedLineageAPIResponseItem | BioThingsNotFoundItem)[];
    } = await axios.post(
      `${BIOTHINGS_API_URL}/taxon`,
      {
        ids: selectedChildrenIds.join(','), // Stringify the lineage array
        fields: [
          'common_name',
          'genbank_common_name',
          'parent_taxid',
          'rank',
          'scientific_name',
          'taxid',
          'children',
        ],
      },
      {
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        signal,
      },
    );

    const processedChildrenData = detailedLineageData
      // Safety net: never crash on a record without `taxid`.
      .filter(
        (item): item is BioThingsDetailedLineageAPIResponseItem =>
          !('notfound' in item) && item.taxid != null,
      )
      .map((item: BioThingsDetailedLineageAPIResponseItem, idx: number) => {
        // Must set the parent to empty string if it is the root node.
        const isRootNode = item.parent_taxid === item.taxid;
        const taxonId = item.taxid.toString();
        const portalChild = portalCounts.get(taxonId);
        return {
          id: taxonId,
          commonName: item?.genbank_common_name || item?.common_name || '',
          hasChildren: item?.children.length > 0, // [TO DO]:BioThings API does not provide this information
          iri: formatIRI(taxonId, params.ontology),
          label: item.scientific_name,
          ontologyName: params.ontology,
          parentTaxonId: isRootNode ? null : item.parent_taxid.toString(),
          rank: item.rank,
          state: {
            opened: false,
            selected: idx == 0, // select the first node (most specific) by default
          },
          taxonId,
          countsHint:
            portalChild !== undefined
              ? {
                  termAndChildrenCount: portalChild.count,
                  termCount: areDirectCountsExact
                    ? portalChild.directCount
                    : undefined,
                }
              : isSinglePage
              ? ('maybe-large' as const)
              : undefined,
        };
      });
    // Return or process the POST response
    return {
      children: processedChildrenData,
      canCountTogether:
        hasDirectCounts && !areDirectCountsExact && !isLargeNode,
      pagination: {
        hasMore: allChildrenIds.length > (params.from + 1) * params.size,
        numPage: params.from,
        totalPages: Math.ceil(allChildrenIds.length / params.size),
        totalElements: allChildrenIds.length,
      },
    };
  } catch (error: any) {
    if (!signal?.aborted) {
      console.error('Error in fetching from the BioThings API:', error.message);
    }
    throw error;
  }
};

/**
 * [fetchChildrenCounts]: Fetch both counts of a page of children in one request,
 * when there is no user query.
 *
 * Matches the records of these children only, whether or not they have a
 * lineage. That gives the same counts as `__all__`, which takes several seconds.
 *
 * @returns Counts by taxon ID, without the children the API doesn't list.
 */
export const fetchChildrenCounts = async (
  parentId: string,
  children: OntologyLineageItem[],
  signal?: AbortSignal,
): Promise<Record<string, Required<CountsType>>> => {
  const ids = `(${children.map(({ taxonId }) => taxonId).join(' OR ')})`;
  const response = await enqueueRequest(
    () =>
      fetchSearchResults(
        {
          q: `_meta.lineage.taxon:${ids} OR species.identifier:${ids} OR infectiousAgent.identifier:${ids}`,
          size: 0,
          lineage: +parentId,
          lineage_size: MAX_LINEAGE_SIZE,
        },
        signal,
      ),
    { signal },
  );
  const requested = new Set(children.map(({ taxonId }) => taxonId));
  const counts: ChildTaxonCount[] =
    response?.facets?.lineage?.children?.childTaxonCounts ?? [];
  return Object.fromEntries(
    counts.flatMap(({ taxonId, count, directCount }) =>
      requested.has(`${taxonId}`) && directCount !== undefined
        ? [[taxonId, { termCount: directCount, termAndChildrenCount: count }]]
        : [],
    ),
  );
};

/**
 * [fetchLineageFromOLSAPI]: Fetch lineage information for a given ontology ID from the OLS API [docs](https://www.ebi.ac.uk/ols4/help)
 * and return structured ontology lineage items.
 *
 * NOTE: The OLS API does not provide lineage information for all taxon IDs. In such cases, we use the BioThings API.
 *
 * @param params - The search parameters used to fetch the lineage.
 * @returns An array of lineage items.
 */

export const fetchLineageFromOLSAPI = async (
  params: OntologyLineageRequestParams,
  signal?: AbortSignal,
): Promise<{ lineage: OntologyLineageItem[] }> => {
  if (!params?.id) {
    throw new Error('No ID provided for the OLS API request.');
  }

  try {
    // Note: IRIs must be double URL encoded according to OLS documentation.
    const iri = formatIRI(params.id, params.ontology);
    const encodedIri = encodeURIComponent(encodeURIComponent(iri));

    // Fetch the term data from the main endpoint
    const { data: termData }: { data: OLSAPIResponseItem } = await axios.get(
      `${OLS_API_URL}/ontologies/${params.ontology}/terms/${encodedIri}`,
      {
        params: {
          lang: params.lang || 'en', // Default to English
        },
        signal: signal,
      },
    );

    // Fetch the ancestors data from the second endpoint
    const ancestorsData: OLSAPIResponseItem[] = await axios
      .get(
        `${OLS_API_URL}/ontologies/${params.ontology}/terms/${encodedIri}/ancestors`,
        {
          params: {
            lang: params.lang || 'en', // Default to English
            size: params?.size || 100, // Default size to 100 if not provided
          },
          signal: signal,
        },
      )
      .then(response => {
        return response?.data?._embedded?.terms || [];
      });

    // Combine term data with ancestors into a lineage list
    const lineageItems = [
      termData, // Prepend the term response
      ...ancestorsData, // Spread the terms from the ancestors response
    ];

    // Structure the lineage data.
    const processedLineage = lineageItems
      .map((item: OLSAPIResponseItem, idx: number) => {
        const taxonId = item.short_form.replace(/[^0-9]/g, '');
        const parentTaxonId =
          idx === lineageItems.length - 1
            ? null // Last term(root) has no parent
            : lineageItems[idx + 1].short_form.replace(/[^0-9]/g, '');

        return {
          id: item.short_form,
          commonName: item?.synonyms?.[0] || '',
          hasChildren: item.has_children,
          iri: item.iri,
          label: item.label,
          ontologyName: item.ontology_name,
          parentTaxonId,
          state: {
            opened: idx != 0, // Open all nodes except the deepest one
            selected: idx == 0, // Mark the first item as selected
          },
          taxonId,
        };
      })
      .reverse();

    return { lineage: processedLineage };
  } catch (error: any) {
    console.error('Error in fetching from the OLS:', error.message);
    throw error;
  }
};

/**
 * [fetchChildrenFromOLSAPI]: Fetch the children information for a given ontology ID from the OLS API [docs](https://www.ebi.ac.uk/ols4/help)
 * and return structured ontology lineage items.
 *
 * NOTE: The OLS API does not provide lineage information for all taxon IDs. In such cases, we use the BioThings API.
 *
 * @param params - The search parameters used to fetch the lineage.
 * @returns An array of lineage items.
 */

export const fetchChildrenFromOLSAPI = async (
  params: OntologyChildrenRequestParams,
  signal?: AbortSignal,
): Promise<{
  children: OntologyLineageItem[];
  pagination: OntologyPagination;
}> => {
  if (!params?.id) {
    throw new Error('No ID provided for the OLS API request.');
  }

  try {
    // Note: IRIs must be double URL encoded according to OLS documentation.
    const iri = formatIRI(params.id, params.ontology);
    const encodedIri = encodeURIComponent(encodeURIComponent(iri));

    // Fetch the ancestors data from the second endpoint
    const childrenData: {
      items: OLSAPIResponseItem[];
      pagination: {
        hasMore: boolean;
        numPage: number;
        totalPages: number;
        totalElements: number;
      };
    } = await axios
      .get(
        `${OLS_API_URL}/ontologies/${params.ontology}/terms/${encodedIri}/children`,
        {
          params: {
            lang: params.lang || 'en', // Default to English
            size: params?.size || 100, // Default size to 100 if not provided
          },
          signal: signal,
        },
      )
      .then(response => {
        const data = response.data;
        const hasMore = data.page.number < data.page.totalPages - 1;
        const items = response?.data?._embedded?.terms || [];
        return {
          items,
          pagination: {
            hasMore,
            numPage: data.page.number,
            totalPages: data.page.totalPages,
            totalElements: data.page.totalElements,
          },
        };
      });
    const { items } = childrenData;

    // Structure the children data.
    const processedChildren = items.map((item: OLSAPIResponseItem) => {
      const taxonId = item.short_form.replace(/[^0-9]/g, '');
      return {
        id: item.short_form,
        commonName: item?.synonyms?.[0] || '',
        hasChildren: item.has_children,
        iri: item.iri,
        label: item.label,
        ontologyName: item.ontology_name,
        parentTaxonId: params.id, // Parent is the current node
        state: {
          opened: false,
          selected: false, // Mark the first item as selected
        },
        taxonId,
      };
    });
    return { children: processedChildren, pagination: childrenData.pagination };
  } catch (error: any) {
    console.error('Error in fetching from the OLS:', error.message);
    throw error;
  }
};

/**
 * [fetchPortalCounts]: Fetch counts for each node in the lineage array from the NDE API.
 * Counts include:
 * - The number of datasets directly associated with the node (term count).
 * - The total number of datasets associated with the node and its children (lineage count).
 * Also check if node hasChildren
 *
 * The `lineage` facet has both counts in one request, but is slow for large
 * taxa. The totals of two filtered searches are the same numbers, and fast for
 * any taxon. `node.countsHint` decides which to use, and counts it already has
 * aren't requested.
 *
 * @param lineage - An array of ontology lineage items.
 * @param params - The search parameters used to fetch the counts.
 * @param options.isBackground - Let other count requests go first. For counts
 * that aren't on screen, so they don't hold up a node the user expands.
 * @param options.signal - Aborts the requests, including those still queued.
 * @returns An array of lineage items with counts.
 */
export const fetchPortalCounts = async (
  lineage: OntologyLineageItem[],
  params: { q?: string },
  {
    isBackground = false,
    signal,
  }: { isBackground?: boolean; signal?: AbortSignal } = {},
): Promise<OntologyLineageItemWithCounts[]> => {
  const search = (searchParams: Params) =>
    enqueueRequest(() => fetchSearchResults(searchParams, signal), {
      isBackground,
      signal,
    });

  // Number of records of the user's query that match a filter. A filter, unlike
  // an added clause, doesn't change what the query itself matches.
  const fetchTotal = async (filter: string): Promise<number> => {
    const response = await search({
      q: params.q || '__all__',
      extra_filter: filter,
      size: 0,
    });
    if (typeof response?.total !== 'number') {
      throw new Error(`No total returned for ${filter}`);
    }
    return response.total;
  };

  const processNode = async (
    node: OntologyLineageItem,
  ): Promise<OntologyLineageItemWithCounts> => {
    // Extract the numeric taxon ID from the node
    const taxonId = +node.taxonId.replace(/[^0-9]/g, '');

    if (node.countsHint) {
      const known: CountsType =
        node.countsHint === 'maybe-large' ? {} : node.countsHint;
      const [termCount, termAndChildrenCount] = await Promise.all([
        known.termCount ??
          fetchTotal(
            `species.identifier:${taxonId} OR infectiousAgent.identifier:${taxonId}`,
          ),
        known.termAndChildrenCount ??
          fetchTotal(`_meta.lineage.taxon:${taxonId}`),
      ]);
      return {
        ...node,
        hasChildren: node.hasChildren || termAndChildrenCount > termCount,
        counts: { termCount, termAndChildrenCount },
      };
    }

    const response = await search(getLineageCountsParams(taxonId, params.q));
    const facet = response?.facets?.lineage;
    // Datasets directly related to this taxon ID
    const termCount = facet?.totalRecords || 0;
    // Datasets associated with this taxon ID and its children
    const termAndChildrenCount = facet?.totalLineageRecords || 0;
    return {
      ...node,
      hasChildren:
        node.hasChildren ||
        // [NOTE]: This only checks if the node has children in the NDE API.
        facet?.children?.childTaxonCounts?.length > 0 ||
        termAndChildrenCount > termCount,
      counts: { termCount, termAndChildrenCount },
    };
  };

  try {
    return await Promise.all(lineage.map(processNode));
  } catch (error: any) {
    if (!signal?.aborted) {
      console.error('Error in fetching Portal counts data:', error.message);
    }
    throw error;
  }
};
