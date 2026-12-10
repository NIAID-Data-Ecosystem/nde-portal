import RESOURCES_COPY from 'configs/content/resources.json';

const SECTION_TITLES = RESOURCES_COPY.sectionTitles;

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
      title: SECTION_TITLES.keywords,
      hash: 'keywords',
      properties: ['keywords'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: SECTION_TITLES.applicationCategory,
      hash: 'applicationCategory',
      properties: ['applicationCategory'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: SECTION_TITLES.programmingLanguage,
      hash: 'programmingLanguage',
      properties: ['programmingLanguage'],
      ui: {
        showInNavigation: true,
      },
    },

    {
      title: SECTION_TITLES.description,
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
      title: SECTION_TITLES.funding,
      hash: 'funding',
      properties: ['funding'],
      ui: {
        showInNavigation: true,
        showEmptyState: true,
      },
    },
    {
      title: SECTION_TITLES.isBasedOn,
      hash: 'isBasedOn',
      properties: ['isBasedOn'],
      ui: {
        showInNavigation: true,
      },
    },
    {
      title: SECTION_TITLES.exampleOfWork,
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
      title: SECTION_TITLES.citedBy,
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
