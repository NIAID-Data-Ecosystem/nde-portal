import RESOURCES_COPY from 'configs/content/resources.json';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import { getSchemaLabel } from 'src/utils/schema-definitions';

const SECTION_TITLES = RESOURCES_COPY.sectionTitles;

// A section named after one property takes its schema label (labels are the
// same for every type that has the property; this is a type that does).
const schemaTitle = (property: string, type: APIResourceType = 'Dataset') =>
  getSchemaLabel(property, { type, casing: 'title' }) as string;

export const RESOURCE_SECTIONS = {
  routes: [
    {
      title: SECTION_TITLES.overview,
      hash: 'overview',
      properties: [
        'about',
        'availableOnDevice',
        'collectionSize',
        'doi',
        'exampleOfWork.about',
        'featureList',
        'genre',
        'healthCondition',
        'infectiousAgent',
        'inLanguage',
        'input',
        'license',
        'locationNames',
        'measurementTechnique',
        'nctid',
        'output',
        'programmingLanguage',
        'softwareHelp',
        'softwareRequirements',
        'softwareVersion',
        'spatialCoverage',
        'species',
        'temporalCoverage',
        'topicCategory',
        'variableMeasured',
      ],
      ui: {
        showInNavigation: true,
        showEmptyState: true,
      },
    },
    {
      title: schemaTitle('keywords'),
      hash: 'keywords',
      properties: ['keywords'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: schemaTitle('applicationCategory', 'ComputationalTool'),
      hash: 'applicationCategory',
      properties: ['applicationCategory'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: schemaTitle('programmingLanguage', 'ComputationalTool'),
      hash: 'programmingLanguage',
      properties: ['programmingLanguage'],
      ui: {
        showInNavigation: true,
      },
    },

    {
      title: schemaTitle('description'),
      hash: 'description',
      properties: ['description'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: SECTION_TITLES.samples,
      hash: 'samples',
      properties: ['sample', 'sample.numberOfItems', 'sample.sampleQuantity'],
      ui: {
        showInNavigation: true,
        showEmptyState: false,
      },
    },
    {
      title: SECTION_TITLES.provenance,
      hash: 'provenance',
      properties: ['includedInDataCatalog', 'url', 'sdPublisher'],
      ui: {
        showInNavigation: true,
        showEmptyState: true,
      },
    },
    {
      title: SECTION_TITLES.downloads,
      hash: 'downloads',
      properties: ['distribution', 'downloadUrl'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: schemaTitle('funding'),
      hash: 'funding',
      properties: ['funding'],
      ui: {
        showInNavigation: true,
        showEmptyState: true,
      },
    },
    {
      title: schemaTitle('isBasedOn'),
      hash: 'isBasedOn',
      properties: ['isBasedOn'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: schemaTitle('exampleOfWork', 'DataCollection'),
      hash: 'exampleOfWork',
      properties: [
        'exampleOfWork.encodingFormat',
        'exampleOfWork.schemaVersion',
        'exampleOfWork.additionalProperty',
      ],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: schemaTitle('citedBy'),
      hash: 'citedBy',
      properties: ['citedBy'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: SECTION_TITLES.relatedResources,
      hash: 'relatedResources',
      properties: ['hasPart', 'isBasisFor', 'isRelatedTo', 'isPartOf'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: SECTION_TITLES.metadata,
      hash: 'metadata',
      properties: ['rawData'],
      ui: {
        showInNavigation: true,
      },
    },
  ],
};
