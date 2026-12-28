export interface BioThingsLineageAPIResponseItem {
  data: {
    _id: string;
    _version: number;
    authority: string[];
    children?: number[];
    genbank_common_name: string;
    has_gene: true;
    lineage: number[];
    parent_taxid: number;
    rank: string;
    scientific_name: string;
    taxid: number;
    uniprot_name: string;
  };
}

export interface BioThingsDetailedLineageAPIResponseItem {
  _id: string;
  _version: number;
  children: number[];
  common_name?: string;
  genbank_common_name?: string;
  parent_taxid: number;
  rank: string;
  scientific_name: string;
  taxid: number;
}

// BioThings batch POST returns this in place of a record for ids it doesn't
// know (e.g. taxa deleted or merged in NCBI but still in the portal index).
export interface BioThingsNotFoundItem {
  query: string;
  notfound: true;
}

export interface OLSAPIResponseItem {
  iri: string;
  label: string;
  ontology_name: string;
  ontology_prefix: string;
  short_form: string;
  synonyms: string[];
  has_children: boolean;
}

export interface OntologyChildrenRequestParams {
  node: OntologyLineageItemWithCounts;
  q: string;
  id: string;
  ontology: string;
  from: number;
  lang?: string;
  size: number;
}

export interface OntologyLineageRequestParams {
  id: string;
  ontology: string;
  lang?: string;
  size?: string;
}

export interface OntologyLineageItem {
  id: string;
  commonName: string | string[];
  hasChildren: boolean;
  iri: string;
  label: string;
  ontologyName: string;
  parentTaxonId: string | null;
  state: {
    opened: boolean;
    selected: boolean;
  };
  taxonId: string;
  // What's known about the counts before fetching them, to pick the cheapest
  // requests: one or both of the counts, or that they may be very large.
  countsHint?:
    | { termAndChildrenCount: number; termCount?: number }
    | 'maybe-large';
}

export interface CountsType {
  termCount?: number;
  termAndChildrenCount?: number;
}

export interface OntologyLineageItemWithCounts extends OntologyLineageItem {
  counts?: CountsType;
  // Set while `counts` is missing: still being fetched, or the request failed.
  countsStatus?: 'loading' | 'error';
}

export interface OntologyPagination {
  hasMore: boolean;
  numPage: number;
  totalPages: number;
  totalElements: number;
}
