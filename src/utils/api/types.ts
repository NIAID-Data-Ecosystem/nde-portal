import { CreativeWorkStatusDatasetType } from 'src/hooks/api/types';

import {
  APIResourceType,
  CollectionType,
} from '../formatting/formatResourceType';

export interface FetchSearchResultsResponse {
  results: FormattedResource[];
  total: number;
  facets: Facet;
}

export interface Facet {
  [key: string]: {
    missing: number;
    other: number;
    terms: FacetTerm[];
    total: number;
    _type: string;
  };
}

type NestedFacet =
  | {
      missing: number;
      other: number;
      terms: FacetTerm[];
      total: number;
      _type: string;
    }
  | number
  | string;

export interface FacetTerm {
  count: number;
  term: string;
  [key: string]: NestedFacet;
}

export interface About {
  description: string;
  displayName: string;
  name: string;
  url: string;
  inDefinedTermSet?: string;
}
// Conditions of access for dataset or tool.
export type AccessTypes =
  | 'Open'
  | 'Controlled'
  | 'Embargoed'
  | 'Registered'
  | 'Restricted'
  | 'Varied'
  | 'Unknown';

export interface AdditionalProperty {
  '@type'?: string;
  name?: string;
  propertyID?: string;
  unitText?: string;
  value?: string;
}

export interface AdditionalType {
  name?: string;
  url?: string;
}

interface AggregateRating {
  '@type'?: string;
  ratingCount?: number;
  ratingValue?: number;
  reviewAspect?: string;
}

interface ApplicationSubCategory {
  identifier?: string;
  name: string;
  url?: string;
}

export interface Author {
  identifier?: string | null; // orcid id
  type?: string | null;
  affiliation?: { name: string; sameAs?: string } | null;
  name?: string | null;
  email?: string | null;
  familyName?: string | null;
  givenName?: string | null;
  role?: string | null;
  title?: string | null;
  url?: string | null;
}

export interface Citation {
  abstract?: string | null;
  author: Author[] | null;
  citation?: string | null;
  datePublished?: string | null;
  description?: string | null;
  doi?: string | null;
  id?: string | null;
  issueNumber?: string | null;
  journalName?: string | null;
  journalNameAbbrev?: string | null;
  name?: string | null;
  pagination?: string | null;
  pmcid?: string | null;
  pmid?: string | null;
  url?: string | null;
  volumeNumber?: string | null;
}

export interface CitedBy {
  '@type': string | null;
  abstract: string | null;
  citation: string | null;
  datePublished: string | null;
  description: string | null;
  doi: string | null;
  identifier: string | null;
  name: string | null;
  pmid: string | null;
  url: string | null;
  journalName: string | null;
  journalNameAbbrev: string | null;
  issueNumber: string | null;
}

export interface Distribution {
  encodingFormat: string[] | string | null;
  contentSize: number | null;
  contentUrl: string | null;
  dateCreated: string | null;
  dateModified: string | null;
  datePublished: string | null;
  description: string | null;
  name: string | null;
  '@id': string | null;
}

export type Domain =
  | 'Generalist'
  | 'IID'
  | 'Basic science'
  | 'Biomedical'
  | 'Other'
  | 'Metadata';

export interface Error {
  status: string;
  message: string;
}

export interface Funder {
  '@type'?: string;
  identifier?: string | null;
  alternateName?: string | string[] | null;
  class?: string | string[] | null;
  description?: string | null;
  employee?: {
    givenName?: string | null;
    familyName?: string | null;
    name?: string | string[] | null;
  }[];
  name?: string | null;
  parentOrganization?: string | string[] | null;
  role?: string | string[] | null;
  url?: string | null;
}

export interface Funding {
  '@type'?: string;
  identifier?: string | null;
  endDate?: string | null;
  funder?: Funder | Funder[] | null;
  isBasedOn?: {
    identifier?: string | null;
  };
  name?: string | null;
  startDate?: string | null;
  url?: string | null;
}

export interface HasPart {
  '@id'?: string;
  '@type'?: string;
  additionalType?: AdditionalType;
  author?: Author | Author[];
  datePublished?: string;
  encodingFormat?: string | string[];
  identifier?: string;
  journalName?: string;
  name?: string;
  pmid?: string;
  url?: string;
}

export interface IncludedInDataCatalog {
  '@type'?: string | null;
  name: string;
  url?: string | null; //source repo url
  versionDate?: string | null;
  archivedAt: string[] | string | null;
}

export interface InfectiousAgent extends PropertyWithPubtator {
  identifier?: string;
  displayName: string;
}

export interface InteractionStatistics {
  '@type'?: string | null;
  userInteractionCount: number | null;
  interactionType: string | null;
}

export interface IsBasedOnActionProcess {
  '@type': string;
  // may be a single step or a list of steps.
  step?: string | string[];
}

export interface IsBasedOn {
  '@type'?: string;
  abstract?: string;
  additionalType?: AdditionalType;
  citation?: string;
  codeRepository?: string;
  datePublished?: string;
  disambiguatingDescription?: string;
  description?: string;
  doi?: string;
  identifier?: string;
  name?: string;
  pmid?: string;
  url?: string;
  actionProcess?: IsBasedOnActionProcess;
}

export interface IsBasisFor {
  '@type'?: string;
  author?: Author | Author[];
  datePublished?: string;
  fromPMID?: boolean;
  identifier?: string;
  journalName?: string;
  name?: string;
  doi?: string;
  pmid?: string;
  pmcid?: string;
  url?: string;
}

export interface IsPartOf {
  '@type'?: string;
  alternateName?: string;
  author?: Author | Author[];
  datePublished?: string;
  name?: string;
  id?: string;
  identifier?: string;
  journalName?: string;
  pmid?: string;
  url?: string;
}

export interface IsRelatedTo {
  '@type'?: string;
  _id?: string; // a unique NDE identifier for the resource
  citation?: {
    pmid?: string;
    url?: string;
  };
  identifier?: string;
  name?: string;
  includedInDataCatalog?: IncludedInDataCatalog;
  hasPart?: {
    '@type'?: string;
    identifier?: string;
  };
  relationship?: string;
  url?: string;
}

export interface MeasurementTechnique extends PropertyWithPubtator {
  curie?: string;
  identifier?: string;
  score?: number;
}

export interface PropertyNameWithURL {
  name?: string | string[];
  url?: string;
}

export interface Publisher {
  '@type': string;
  name: string;
}

export interface SdPublisher {
  identifier?: string;
  name?: string;
  url?: string;
}

export interface SourceOrganization {
  '@type': string;
  name: string;
  abstract?: string;
  alternateName?: string[];
  correctionApproved?: boolean;
  description?: string;
  parentOrganization?: string | string[];
  sameAs?: string | string[] | null;
  url?: string;
}

export interface SpatialCoverage {
  identifier?: string;
  geo?: {
    latitude?: number;
    longitude?: number;
  };
  name?: string;
  // On Samples: "collection" (where it was collected) or "item location"
  // (where it's held). The API may send one value or several.
  locationType?: string | string[];
}

interface PropertyWithPubtator extends PropertyNameWithURL {
  inDefinedTermSet?: string;
  alternateName?: string[];
  originalName?: string | string[];
  commonName?: string | string[];
  isCurated?: boolean;
  curatedBy?: {
    name?: string;
    url?: string;
    dateModified?: string;
  };
}

export interface Species extends PropertyWithPubtator {
  additionalType?: AdditionalType;
  identifier?: string;
  displayName: string;
}

export interface TemporalCoverage {
  duration?: string[];
  endDate?: string;
  name?: string;
  startDate?: string;
  temporalType?: string;
}

export interface TopicCategory {
  description?: string;
  name?: string;
  url?: string;
  curatedBy?: {
    name?: string;
    url?: string;
  };
  inDefinedTermSet?: string;
}

export interface InputProperties {
  description?: string;
  identifier?: string;
  name?: string;
  encodingFormat?: string | string[];
  url?: string;
  inDefinedTermSet?: string;
}

export interface CollectionSize {
  maxValue?: number;
  minValue?: number;
  unitText?: string;
  value?: number;
}

export interface OutputProperties {
  identifier?: string;
  name?: string;
  encodingFormat?: string | string[];
  url?: string;
  inDefinedTermSet?: string;
}

interface exampleOfWorkEncodingFormat {
  '@type': string;
  inDefinedTermSet?: string;
  identifier?: string;
  name?: string;
  url?: string;
}

export interface ExampleOfWork {
  '@type'?: string;
  about?: {
    '@type': string;
    displayName?: string;
    inDefinedTermSet?: string;
    name?: string;
    termCode?: string;
    url?: string;
  };
  encodingFormat?: exampleOfWorkEncodingFormat | exampleOfWorkEncodingFormat[];
  potentialAction?: {
    '@type'?: string;
    name?: string;
    target?: string;
  };
  schemaVersion?: string;
  additionalProperty?: AdditionalProperty | AdditionalProperty[];
}

export interface FeatureListProperties {
  identifier?: string;
  name?: string;
  encodingFormat?: string | string[];
  url?: string;
  inDefinedTermSet?: string;
}

export interface DefinedTerm {
  '@type'?: string;
  identifier?: string;
  name?: string;
  url?: string;
  inDefinedTermSet?: string;
}

export interface QuantitativeValue {
  '@type'?: string;
  maxValue?: number;
  minValue?: number;
  name?: string;
  unitCode?: string;
  unitText?: string;
  value?: number;
}

export interface SampleAggregate {
  '@type': 'Sample';
  _id?: string;
  additionalProperty?: AdditionalProperty | AdditionalProperty[];
  anatomicalStructure?: DefinedTerm[];
  anatomicalSystem?: DefinedTerm[];
  associatedGenotype?: (string | DefinedTerm)[];
  associatedPhenotype?: DefinedTerm[];
  cellType?: DefinedTerm[];
  collectionMethod?: string[];
  developmentalStage?: (QuantitativeValue | DefinedTerm)[];
  identifier?: string;
  includedInDataCatalog?: {
    '@type'?: string;
    archivedAt?: string[];
    name?: string;
    url?: string;
    versionDate?: string;
  }[];
  sampleAvailability?: boolean;
  sampleQuantity?: QuantitativeValue | QuantitativeValue[];
  sampleType?: {
    name?: string;
    url?: string;
  }[];
  sex?: string[];
  url?: string;
}

export interface SampleCollection {
  '@type': 'SampleCollection';
  aggregateElement?: SampleAggregate;
  itemListElement?: {
    _id?: string;
    identifier?: string;
    url?: string;
  }[];
  numberOfItems?: QuantitativeValue;
}
export interface UsageInfo {
  name?: string | null;
  url?: string | null;
  description?: string | null;
}

export interface VariableMeasured {
  description?: string;
  identifier?: string;
  name: string;
  url?: string;
}
// Formatting standardized resource fields
export interface FormattedResource {
  [key: string]: any;
  _meta?: {
    completeness: {
      augmented_recommended_ratio: number;
      augmented_required_ratio: number;
      recommended_max_score: number;
      recommended_score: number;
      recommended_score_ratio: number;
      required_max_score: number;
      required_ratio: number;
      required_score: number;
      total_max_score: number;
      total_recommended_augmented: number;
      total_required_augmented: number;
      total_score: number;
      weighted_score: number;
    };
    recommended_augmented_fields: string[];
    required_augmented_fields: string[];
    recommended_fields: string[];
    required_fields: string[];
  };
  _id: string;
  id: string;
  '@type': APIResourceType; // "Dataset" | "ComputationalTool" | "Resource Catalog"
  name: string;
  about: About | About[] | null;
  abstract: string | null;
  aggregateRating: AggregateRating | null;
  alternateName: string[] | string | null;
  applicationCategory: string[] | null;
  applicationSubCategory: ApplicationSubCategory[] | null;
  applicationSuite: string[] | null;
  author: Author[] | null;
  availableOnDevice: string[] | null;
  citation: Citation[] | null;
  citedBy: CitedBy[] | null;
  codeRepository: string[] | string | null;
  collectionSize?: CollectionSize[];
  collectionType?: CollectionType | CollectionType[] | null;
  condition: string | null;
  conditionsOfAccess: AccessTypes | null;
  creativeWorkStatus?: CreativeWorkStatusDatasetType | string | null;
  creditText: string | null;
  date: string | null;
  dateCreated: string | null;
  dateModified: string | null;
  datePublished: string | null;
  description: string | null;
  disambiguatingDescription: string | null;
  discussionUrl: string[] | null;
  disease: string | null;
  distribution: Distribution[] | null;
  doi: string | null;
  downloadUrl: { name: string }[] | null;
  exampleOfWork: ExampleOfWork | null;
  featureList: FeatureListProperties[] | null;
  funding: Funding[] | null;
  genre: Domain | string[] | null;
  hasAPI: boolean | null;
  hasDownload:
    | 'All content'
    | 'Partial content'
    | 'Record-level'
    | 'no downloads';
  hasPart: HasPart[] | null;
  healthCondition: PropertyWithPubtator[] | null;
  includedInDataCatalog: IncludedInDataCatalog[] | IncludedInDataCatalog;
  infectiousAgent: InfectiousAgent[] | null;
  inLanguage: {
    alternateName: string | null;
    name: string | null;
  } | null;
  input: InputProperties[] | null;
  interactionStatistics: InteractionStatistics | null;
  isAccessibleForFree: boolean | null;
  isBasedOn: IsBasedOn[] | null;
  isBasisFor: IsBasisFor[] | null;
  isPartOf: IsPartOf[] | null;
  isRelatedTo: IsRelatedTo[] | null;
  keywords: string[] | null;
  license: string | null;
  mainEntityOfPage: string | null;
  measurementTechnique: MeasurementTechnique[] | null;
  nctid: string | null;
  operatingSystem: string[] | null;
  output: OutputProperties[] | null;
  processorRequirements: string[] | null;
  programmingLanguage: string[] | null;
  publisher: Publisher | null;
  publishingPrinciples?: string | null;
  rawData?: any;
  sameAs: string | null;
  sample?: SampleAggregate | SampleCollection | null;
  softwareAddOn: { identifier: string }[] | null;
  softwareHelp: { name?: string; url: string }[] | null;
  softwareRequirements: string[] | null;
  softwareVersion: string[] | null;
  sourceOrganization: SourceOrganization[] | null;
  sdPublisher: SdPublisher | SdPublisher[] | null;
  spatialCoverage: SpatialCoverage[] | null;
  species: Species[] | null;
  temporalCoverage: TemporalCoverage[] | null;
  topicCategory: TopicCategory[] | null;
  url: string | null; // link to dataset in the source repo.
  usageInfo?: UsageInfo | UsageInfo[];
  variableMeasured: string[] | VariableMeasured[] | null;
  version: number | null;
}

// Raw shapes returned by the /query endpoint, before formatting.

// The API may send a single item where FormattedResource holds a list.
export type OneOrMany<T> = T | T[];

export interface APIAuthor {
  identifier?: string; // orcid id
  '@type'?: string;
  affiliation?: { name: string; sameAs?: string };
  email?: string;
  name?: string;
  familyName?: string;
  givenName?: string;
  role?: string;
  title?: string;
  url?: string;
}

export interface APICitation {
  abstract?: string | null;
  author?: Author[] | null;
  citation?: string | null;
  datePublished?: string | null;
  description?: string | null;
  doi?: string | null;
  identifier?: string | null;
  issueNumber?: string | null;
  journalName?: string | null;
  journalNameAbbrev?: string | null;
  name?: string | null;
  pagination?: string | null;
  pmcid?: string | null;
  pmid?: string | null;
  url?: string | null;
  volumeNumber?: string | null;
}

export interface APIDistribution {
  '@id'?: string | null;
  '@type'?: string;
  encodingFormat?: string | null;
  contentSize?: number | null;
  contentUrl?: string | null;
  dateCreated?: string | null;
  dateModified?: string | null;
  datePublished?: string | null;
  description?: string | null;
  name?: string | null;
}

// A single hit from /query. Lists the fields formatAPIResource reshapes; any
// other field is passed through to FormattedResource as-is.
export interface APIResource {
  [key: string]: unknown;
  _id: string;
  '@id'?: string | null;
  '@type': APIResourceType;
  aggregateRating?: AggregateRating | null;
  applicationCategory?: OneOrMany<string> | null;
  applicationSubCategory?: OneOrMany<ApplicationSubCategory> | null;
  applicationSuite?: OneOrMany<string> | null;
  author?: OneOrMany<APIAuthor> | null;
  availableOnDevice?: string[] | null;
  citation?: OneOrMany<APICitation> | null;
  citedBy?: OneOrMany<CitedBy> | null;
  codeRepository?: OneOrMany<string> | null;
  collectionSize?: OneOrMany<CollectionSize> | null;
  condition?: string | null;
  conditionsOfAccess?: string | null;
  date?: string | null;
  dateCreated?: string | null;
  dateModified?: string | null;
  datePublished?: string | null;
  description?: OneOrMany<string> | null;
  discussionUrl?: OneOrMany<string> | null;
  disease?: string | null;
  // A bare string is the distribution's content URL.
  distribution?: OneOrMany<APIDistribution> | string | null;
  doi?: string | null;
  downloadUrl?: OneOrMany<{ name: string }> | null;
  funding?: OneOrMany<Funding> | null;
  genre?: Domain | string[] | null;
  hasPart?: OneOrMany<HasPart> | null;
  healthCondition?: OneOrMany<PropertyWithPubtator> | null;
  includedInDataCatalog?: OneOrMany<IncludedInDataCatalog> | null;
  infectiousAgent?: OneOrMany<InfectiousAgent> | null;
  inLanguage?:
    | string
    | { alternateName?: string | null; name?: string | null }
    | null;
  input?: OneOrMany<InputProperties> | null;
  interactionStatistics?: InteractionStatistics | null;
  isAccessibleForFree?: boolean | null;
  isBasedOn?: OneOrMany<IsBasedOn> | null;
  isBasisFor?: OneOrMany<IsBasisFor> | null;
  isPartOf?: OneOrMany<IsPartOf> | null;
  isRelatedTo?: OneOrMany<IsRelatedTo> | null;
  keywords?: OneOrMany<string> | null;
  license?: string | null;
  mainEntityOfPage?: string | null;
  measurementTechnique?: OneOrMany<MeasurementTechnique> | null;
  name?: string | null;
  nctid?: string | null;
  output?: OneOrMany<OutputProperties> | null;
  processorRequirements?: OneOrMany<string> | null;
  programmingLanguage?: OneOrMany<string> | null;
  publisher?: Publisher | null;
  sameAs?: string | null;
  sdPublisher?: OneOrMany<SdPublisher> | null;
  softwareAddOn?: OneOrMany<{ identifier: string }> | null;
  softwareHelp?: OneOrMany<{ name?: string; url: string }> | null;
  softwareRequirements?: OneOrMany<string> | null;
  softwareVersion?: OneOrMany<string> | null;
  sourceOrganization?: OneOrMany<SourceOrganization> | null;
  spatialCoverage?: OneOrMany<SpatialCoverage> | null;
  species?: OneOrMany<Species> | null;
  temporalCoverage?: OneOrMany<TemporalCoverage> | null;
  topicCategory?: OneOrMany<TopicCategory> | null;
  url?: string | null;
  usageInfo?: OneOrMany<UsageInfo> | null;
  variableMeasured?: OneOrMany<string> | OneOrMany<VariableMeasured> | null;
  version?: number | null;
}
