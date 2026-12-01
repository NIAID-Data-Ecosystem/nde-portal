import SHARED_COPY from 'configs/content/shared.json';
import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';
import { uniqueId } from 'lodash';
import {
  SchemaDefinition,
  SchemaDefinitions,
} from 'scripts/generate-schema-definitions/types';
import {
  FormattedResource,
  SampleAggregate,
  SampleCollection,
} from 'src/utils/api/types';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import { formatLicense } from 'src/utils/helpers';

import { OntologyButtonProps, SearchButtonProps } from './components/buttons';

// Sort [SORT_ORDER] based on: https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/214
export const SORT_ORDER = [
  'infectiousAgent',
  'species',
  'healthCondition',
  'measurementTechnique',
  'variableMeasured',
  'sample',
  'funding',
  'license',
  'usageInfo',
  'topicCategory',
];

export const SORT_ORDER_COMPTOOL = [
  'input',
  'featureList',
  'output',
  'availableOnDevice',
  'softwareRequirements',
  'softwareHelp',
  'funding',
  'license',
  'softwareVersion',
];

// Sorts an array of metadata objects based on the [SORT_ORDER] defined above. Prioritizes the enabled items over the disabled items.

export const sortMetadataArray = (
  arr: MetadataContentProps[],
  sort_order: string[] = SORT_ORDER,
) => {
  // Sort function that respects the sortOrder
  const customSort = (a: MetadataContentProps, b: MetadataContentProps) => {
    let indexA = sort_order.indexOf(a.property);
    let indexB = sort_order.indexOf(b.property);

    // Handle items not in sort_order by putting them at the end
    if (indexA === -1) indexA = sort_order.length;
    if (indexB === -1) indexB = sort_order.length;

    return indexA - indexB;
  };

  // Separate the disabled and non-disabled items
  const enabledItems = arr.filter(item => !item.disabled).sort(customSort);
  const disabledItems = arr.filter(item => item.disabled).sort(customSort);

  // Concatenate the sorted enabled items with the sorted disabled items
  return [...enabledItems, ...disabledItems];
};

export interface MetadataItem {
  key: string;
  name?: string;
  img?: { src: string; alt: string };
  url?: string;
  scientificName?: string;
  ontologyProps?: OntologyButtonProps;
  searchProps?: SearchButtonProps;
  tags?: {
    label: string;
    value: string;
    url?: string | null;
    tooltipLabel?: string;
  }[];
}

export interface MetadataContentProps {
  id: string;
  label: string;
  property: string;
  glyph?: string;
  disabled: boolean;
  img?: { src: string; alt: string };
  url?: string;
  items?: MetadataItem[];
}

interface Data extends Partial<FormattedResource> {}

// This function generates metadata content based on the provided data.
export const generateMetadataContent = (
  data?: Data | null,
  showItems = true,
): MetadataContentProps[] => {
  if (!data) {
    return [];
  }
  const id = data.id as FormattedResource['id'];
  // Define the structure for each metadata type
  const createContentForProperty = (
    id: FormattedResource['id'],
    property: string,
    data: Data,
  ): MetadataContentProps | undefined => {
    switch (property) {
      case 'funding':
        return createFundingContent(id, property, data?.funding, showItems);
      case 'healthCondition':
        return createHealthConditionContent(
          id,
          property,
          data?.healthCondition,
          showItems,
        );
      case 'license':
        return createLicenseContent(id, property, data?.license, showItems);
      case 'measurementTechnique':
        return createMeasurementTechniqueContent(
          id,
          property,
          data?.measurementTechnique,
          showItems,
        );
      case 'infectiousAgent':
        return createInfectiousAgentContent(
          id,
          property,
          data?.infectiousAgent,
          showItems,
        );
      case 'sample':
        return createSampleContent(id, property, data?.sample, showItems);
      case 'species':
        return createSpeciesContent(id, property, data?.species, showItems);
      case 'topicCategory':
        return createTopicCategoryContent(
          id,
          property,
          data?.topicCategory,
          showItems,
        );
      case 'usageInfo':
        return createUsageInfoContent(id, property, data?.usageInfo, showItems);
      case 'variableMeasured':
        return createVariableMeasuredContent(
          id,
          property,
          data?.variableMeasured,
          showItems,
        );
      default:
        return undefined;
    }
  };

  // Generate content for each property and filter out any undefined values.
  const generatedContent = Object.keys(data)
    .map(property => createContentForProperty(id, property, data))
    .filter(
      (content): content is MetadataContentProps => content !== undefined,
    );

  return generatedContent;
};

// This function generates metadata content for computational tool cards based on the provided data
export const generateMetadataContentforCompToolCard = (
  data?: Data | null,
  showItems = true,
): MetadataContentProps[] => {
  if (!data) {
    return [];
  }
  const id = data.id as FormattedResource['id'];
  // Define the structure for each metadata type
  const createContentForProperty = (
    id: FormattedResource['id'],
    property: string,
    data: Data,
  ): MetadataContentProps | undefined => {
    switch (property) {
      case 'availableOnDevice':
        return createAvailableOnDeviceContent(
          id,
          property,
          data?.availableOnDevice,
          showItems,
        );
      case 'featureList':
        return createFeatureListContent(
          id,
          property,
          data?.featureList,
          showItems,
        );
      case 'funding':
        return createFundingContent(id, property, data?.funding, showItems);
      case 'input':
        return createInputContent(id, property, data?.input, showItems);
      case 'license':
        return createLicenseContent(id, property, data?.license, showItems);
      case 'output':
        return createOutputContent(id, property, data?.output, showItems);
      case 'softwareHelp':
        return createSoftwareHelpContent(
          id,
          property,
          data?.softwareHelp,
          showItems,
        );
      case 'softwareRequirements':
        return createSoftwareRequirementsContent(
          id,
          property,
          data?.softwareRequirements,
          showItems,
        );
      case 'softwareVersion':
        return createSoftwareVersionContent(
          id,
          property,
          data?.softwareVersion,
          showItems,
        );
      case 'topicCategory':
        return createTopicCategoryContent(
          id,
          property,
          data?.topicCategory,
          showItems,
        );
      default:
        return undefined;
    }
  };

  // Generate content for each property and filter out any undefined values.
  const generatedContent = Object.keys(data)
    .map(property => createContentForProperty(id, property, data))
    .filter(
      (content): content is MetadataContentProps => content !== undefined,
    );

  return generatedContent;
};

// Generates content specific to available on device.
const createAvailableOnDeviceContent = (
  id: FormattedResource['id'],
  property: string,
  availableOnDevice?: FormattedResource['availableOnDevice'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Available on Device',
    property,
    disabled: !availableOnDevice,
    items:
      showItems && availableOnDevice
        ? availableOnDevice.map((requirement, idx) => {
            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name: requirement,
              searchProps: {
                ['aria-label']: `Search for results with "${availableOnDevice}" requirement`,
                property,
                value: requirement,
              },
            };
          })
        : [],
  };
};

// Generates content specific to feature list.
const createFeatureListContent = (
  id: FormattedResource['id'],
  property: string,
  featureList?: FormattedResource['featureList'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Feature List',
    property,
    disabled: !featureList || featureList.every(item => !item.name),
    items:
      showItems && featureList
        ? featureList.map((feature, idx) => {
            const name = Array.isArray(feature.name)
              ? feature.name.join(', ')
              : feature.name;

            const termSet = feature?.inDefinedTermSet?.toLowerCase();

            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              searchProps: {
                ['aria-label']: `Search for results with feature "${name}"`,
                property: 'featureList.name',
                value: Array.isArray(feature.name)
                  ? feature.name.join('" OR "')
                  : feature.name,
              },
              ontologyProps: {
                ['aria-label']:
                  termSet && termSet === 'other'
                    ? 'See ontology information.'
                    : `See ${feature?.inDefinedTermSet} ontology information.`,
                value: feature?.url,
                label: feature?.inDefinedTermSet,
              },
            };
          })
        : [],
  };
};

// Generates content specific to funding.
const createFundingContent = (
  id: FormattedResource['id'],
  property: string,
  funding?: FormattedResource['funding'],
  showItems = true,
) => {
  const getFundingDetails = (funding?: FormattedResource['funding']) => {
    if (!funding) return null;
    return (
      funding?.filter(funding => {
        return (
          funding.identifier ||
          funding.url ||
          (Array.isArray(funding.funder)
            ? funding.funder.some(funder => {
                return funder?.name;
              })
            : funding?.funder?.name)
        );
      }) || null
    );
  };

  const fundingDetails = getFundingDetails(funding);
  const SHOW_MAX_FUNDER_NAMES = 5;
  return {
    id: `${property}-${id}`,
    label: 'Funding',
    glyph: property,
    property,
    disabled: !fundingDetails || fundingDetails.length === 0,
    items:
      (showItems &&
        fundingDetails?.map((funding, idx) => {
          const name = Array.isArray(funding.funder)
            ? funding.funder
                .filter(funder => !!funder?.name)
                .slice(0, SHOW_MAX_FUNDER_NAMES)
                .map(funder => funder.name)
                .join(', ') +
              (funding.funder.length > SHOW_MAX_FUNDER_NAMES ? '...' : '')
            : funding?.funder?.name;

          return {
            key: uniqueId(`${property}-${id}-${idx}`),
            name: name || '',
            scientificName: '',
            searchProps: {
              ['aria-label']: `Search for results with funding "${name}"`,
              property: 'funding.funder.name',
              value: Array.isArray(funding.funder)
                ? funding.funder.filter(funder => !!funder?.name).join('" OR "')
                : funding?.funder?.name,
            },
            tags:
              funding?.identifier || funding?.url
                ? [
                    {
                      label: 'ID',
                      value: funding?.identifier || 'Funding ID',
                      url: funding?.url,
                      tooltipLabel: funding?.identifier || '',
                    },
                  ]
                : [],
          };
        })) ||
      [],
  };
};

// Generates content specific to health conditions.
const createHealthConditionContent = (
  id: FormattedResource['id'],
  property: string,
  healthCondition?: FormattedResource['healthCondition'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Health Condition',
    property,
    glyph: property,
    disabled: !healthCondition || healthCondition.every(item => !item.name),
    items:
      showItems && healthCondition
        ? healthCondition.map((healthCondition, idx) => {
            const name = Array.isArray(healthCondition.name)
              ? healthCondition.name.join(', ')
              : healthCondition.name;

            const termSet = healthCondition?.inDefinedTermSet?.toLowerCase();

            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              scientificName: '',
              searchProps: {
                ['aria-label']: `Search for results with health condition "${name}"`,
                property: 'healthCondition.name',
                value: Array.isArray(healthCondition.name)
                  ? healthCondition.name.join('" OR "')
                  : healthCondition.name,
              },
              ontologyProps: {
                ['aria-label']: termSet
                  ? termSet === 'other'
                    ? 'See term information in OLS.'
                    : `See ${healthCondition.inDefinedTermSet} ontology information.`
                  : 'See taxonomy information.',
                value: healthCondition?.url,
                label: healthCondition?.inDefinedTermSet,
                inDefinedTermSet: healthCondition?.inDefinedTermSet,
              },
            };
          })
        : [],
  };
};

// Generates content specific to input.
const createInputContent = (
  id: FormattedResource['id'],
  property: string,
  input?: FormattedResource['input'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Input',
    property,
    disabled: !input || input.every(item => !item.name),
    items:
      showItems && input
        ? input.map((input, idx) => {
            const name = Array.isArray(input.name)
              ? input.name.join(', ')
              : input.name;

            const termSet = input?.inDefinedTermSet?.toLowerCase();

            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              searchProps: {
                ['aria-label']: `Search for results with input "${name}"`,
                property: 'input.name',
                value: Array.isArray(input.name)
                  ? input.name.join('" OR "')
                  : input.name,
              },
              ontologyProps: {
                ['aria-label']:
                  termSet && termSet === 'other'
                    ? 'See ontology information.'
                    : `See ${input?.inDefinedTermSet} ontology information.`,
                value: input?.url,
                label: input?.inDefinedTermSet,
              },
            };
          })
        : [],
  };
};

// Generates content specific to licensing.
const createLicenseContent = (
  id: FormattedResource['id'],
  property: string,
  licenseData?: FormattedResource['license'],
  showItems = true,
) => {
  const license = licenseData ? formatLicense(licenseData) : null;

  return {
    id: `${property}-${id}`,
    label: 'License',
    property,
    glyph: property,
    disabled: !license,
    items: license
      ? [
          {
            key: uniqueId(`${property}-${id}-0`),
            name: license.title,
            url: license?.url,
          },
        ]
      : [],
    img:
      showItems && license?.img && license?.type
        ? { src: license?.img, alt: license?.type }
        : undefined,
  };
};

// Generates content specific to measurement techniques.
const createMeasurementTechniqueContent = (
  id: FormattedResource['id'],
  property: string,
  measurementTechnique?: FormattedResource['measurementTechnique'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Measurement Technique',
    property,
    glyph: property,
    disabled:
      !measurementTechnique || measurementTechnique.every(item => !item.name),
    items:
      showItems && measurementTechnique
        ? measurementTechnique.map((measurementTechnique, idx) => {
            const name = Array.isArray(measurementTechnique.name)
              ? measurementTechnique.name.join(', ')
              : measurementTechnique.name;

            const termSet = measurementTechnique?.inDefinedTermSet;
            const ontologyLabel = termSet
              ? `${termSet?.toUpperCase().includes('EDAM') ? 'EDAM' : termSet}`
              : '';

            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              searchProps: {
                ['aria-label']: `Search for results with measurement technique "${name}"`,
                property: 'measurementTechnique.name',
                value: Array.isArray(measurementTechnique.name)
                  ? measurementTechnique.name.join('" OR "')
                  : measurementTechnique.name,
              },
              ontologyProps: {
                ['aria-label']: termSet
                  ? `See ${ontologyLabel} taxonomy information.`
                  : 'See taxonomy information.',
                label: ontologyLabel,
                inDefinedTermSet: measurementTechnique?.inDefinedTermSet,
                value: measurementTechnique?.url,
              },
            };
          })
        : [],
  };
};

// Generates content specific to infectious agents.
const createInfectiousAgentContent = (
  id: FormattedResource['id'],
  property: string,
  infectiousAgent?: FormattedResource['infectiousAgent'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Pathogen',
    property,
    glyph: property,
    disabled: !infectiousAgent || infectiousAgent.every(item => !item.name),
    items:
      showItems && infectiousAgent
        ? infectiousAgent.map((pathogen, idx) => {
            const scientificName = Array.isArray(pathogen.name)
              ? pathogen.name.join(', ')
              : pathogen.name;

            const name = Array.isArray(pathogen.commonName)
              ? pathogen.commonName.join(', ')
              : pathogen.commonName;

            const termSet = pathogen?.inDefinedTermSet;

            const ontologyLabel = termSet
              ? `${pathogen?.inDefinedTermSet}${
                  termSet?.toLowerCase() === 'uniprot' ? ' Taxon' : ''
                }`
              : '';

            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              scientificName,
              searchProps: {
                ['aria-label']: `Search for results with pathogen "${scientificName}"`,
                property: 'infectiousAgent.name',
                value: Array.isArray(pathogen.name)
                  ? pathogen.name.join('" OR "')
                  : pathogen.name,
              },
              ontologyProps: {
                ['aria-label']: termSet
                  ? `See ${pathogen?.inDefinedTermSet} taxonomy information.`
                  : 'See taxonomy information.',
                inDefinedTermSet: pathogen?.inDefinedTermSet,
                label: ontologyLabel,
                value: pathogen?.url,
              },
            };
          })
        : [],
  };
};

// Generates content specific to output.
const createOutputContent = (
  id: FormattedResource['id'],
  property: string,
  output?: FormattedResource['output'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Output',
    property,
    disabled: !output || output.every(item => !item.name),
    items:
      showItems && output
        ? output.map((output, idx) => {
            const name = Array.isArray(output.name)
              ? output.name.join(', ')
              : output.name;

            const termSet = output?.inDefinedTermSet?.toLowerCase();

            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              searchProps: {
                ['aria-label']: `Search for results with output "${name}"`,
                property: 'output.name',
                value: Array.isArray(output.name)
                  ? output.name.join('" OR "')
                  : output.name,
              },
              ontologyProps: {
                ['aria-label']:
                  termSet && termSet === 'other'
                    ? 'See ontology information.'
                    : `See ${output?.inDefinedTermSet} ontology information.`,
                value: output?.url,
                label: output?.inDefinedTermSet,
              },
            };
          })
        : [],
  };
};

// Generates content specific to sample data.
// - SampleAggregate (@type: 'Sample') is displayed as "Population Sample (n)"
//   where n is sampleQuantity.value when it is a single QuantitativeValue and
//   the value field is present; falls back to "Population Sample" otherwise.
// - SampleCollection (@type: 'SampleCollection') is displayed as
//   "Experimental Samples (n)" when numberOfItems.value is present,
//   or "Experimental Samples" when it is absent.
const createSampleContent = (
  id: FormattedResource['id'],
  property: string,
  sample?: FormattedResource['sample'],
  showItems = true,
) => {
  const getSampleDisplayName = (
    sample: SampleAggregate | SampleCollection,
  ): string => {
    if (sample['@type'] === 'SampleCollection') {
      const sampleCollection = sample as SampleCollection;
      const count = sampleCollection.numberOfItems?.value;
      return count !== undefined
        ? `Experimental Samples (${count.toLocaleString()})`
        : 'Experimental Samples';
    }
    const sampleAggregate = sample as SampleAggregate;
    if (
      sampleAggregate.sampleQuantity &&
      !Array.isArray(sampleAggregate.sampleQuantity) &&
      sampleAggregate.sampleQuantity.value !== undefined
    ) {
      return `Population Sample (${sampleAggregate.sampleQuantity.value.toLocaleString()})`;
    }
    return 'Population Sample';
  };

  const displayName = sample ? getSampleDisplayName(sample) : undefined;

  // Build the resource URL for the #samples anchor so MetadataContent can
  // render it as a link.
  const resourceUrl = id ? `/resources?id=${id}#samples` : undefined;

  return {
    id: `${property}-${id}`,
    label: 'Sample',
    property,
    glyph: property,
    disabled: !sample,
    url: resourceUrl,
    items:
      showItems && displayName
        ? [
            {
              key: uniqueId(`${property}-${id}-label`),
              name: displayName,
            },
          ]
        : [],
  };
};

// Generates content specific to software help.
const createSoftwareHelpContent = (
  id: FormattedResource['id'],
  property: string,
  softwareHelp?: FormattedResource['softwareHelp'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Software Help',
    property,
    disabled: !softwareHelp,
    items:
      showItems && softwareHelp
        ? softwareHelp
            .filter(resource => resource?.url)
            .map((resource, idx) => {
              const name = Array.isArray(resource.name)
                ? resource.name.filter(Boolean).join(', ') || resource.url
                : resource.name || resource.url;

              return {
                key: uniqueId(`${property}-${id}-${idx}`),
                name,
                url: resource.url,
              };
            })
        : [],
  };
};

// Generates content specific to software requirements.
const createSoftwareRequirementsContent = (
  id: FormattedResource['id'],
  property: string,
  softwareRequirements?: FormattedResource['softwareRequirements'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Software Requirements',
    property,
    disabled: !softwareRequirements,
    items:
      showItems && softwareRequirements
        ? softwareRequirements.map((requirement, idx) => {
            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name: requirement,
              searchProps: {
                ['aria-label']: `Search for results with software requirement"${requirement}"`,
                property,
                value: requirement,
              },
            };
          })
        : [],
  };
};

// Generates content specific to software version.
const createSoftwareVersionContent = (
  id: FormattedResource['id'],
  property: string,
  softwareVersion?: FormattedResource['softwareVersion'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Software Version',
    property,
    disabled: !softwareVersion,
    items:
      showItems && softwareVersion
        ? softwareVersion.map((version, idx) => {
            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name: version,
            };
          })
        : [],
  };
};

// Generates content specific to species.
const createSpeciesContent = (
  id: FormattedResource['id'],
  property: string,
  species?: FormattedResource['species'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Species',
    property,
    glyph: property,
    disabled: !species || species.every(item => !item.name),
    items:
      showItems && species
        ? species.map((species, idx) => {
            const scientificName = Array.isArray(species.name)
              ? species.name.join(', ')
              : species.name;

            const name = Array.isArray(species.commonName)
              ? species.commonName.join(', ')
              : species.commonName;

            const termSet = species?.inDefinedTermSet;
            const ontologyLabel = termSet
              ? `${species?.inDefinedTermSet}${
                  species?.inDefinedTermSet?.toLowerCase() === 'uniprot'
                    ? ' Taxon'
                    : ''
                }`
              : '';

            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              scientificName,
              searchProps: {
                ['aria-label']: `Search for results with species "${scientificName}"`,
                property: 'species.name',
                value: Array.isArray(species.name)
                  ? species.name.join('" OR "')
                  : species.name,
              },
              ontologyProps: {
                ['aria-label']: termSet
                  ? `See ${species?.inDefinedTermSet} taxonomy information.`
                  : 'See taxonomy information.',
                label: ontologyLabel,
                inDefinedTermSet: species?.inDefinedTermSet,
                value: species?.url,
              },
            };
          })
        : [],
  };
};

// Generates content specific to topic categories.
const createTopicCategoryContent = (
  id: FormattedResource['id'],
  property: string,
  topicCategory?: FormattedResource['topicCategory'],
  showItems = true,
) => {
  // Sorts topic categories alphabetically
  const filteredTopicCategories =
    topicCategory
      ?.filter(item => !!item.name && typeof item.name === 'string')
      .sort((a, b) => (a.name as string).localeCompare(b.name as string)) || [];
  return {
    id: `${property}-${id}`,
    label: 'Topic Category',
    property,
    disabled:
      !filteredTopicCategories.length ||
      filteredTopicCategories.every(item => !item.name),
    items:
      showItems && filteredTopicCategories
        ? filteredTopicCategories.map((topicCategory, idx) => {
            const name = Array.isArray(topicCategory.name)
              ? topicCategory.name.join(', ')
              : topicCategory.name;
            const termSet = topicCategory?.inDefinedTermSet;
            return {
              key: uniqueId(`${property}-${id}-${idx}`),
              name,
              searchProps: {
                ['aria-label']: `Search for results with topic category "${name}"`,
                property: 'topicCategory.name',
                value: Array.isArray(topicCategory.name)
                  ? topicCategory.name.join('" OR "')
                  : topicCategory.name,
              },
              ontologyProps: {
                ['aria-label']: termSet
                  ? `See ${topicCategory?.inDefinedTermSet} taxonomy information.`
                  : 'See taxonomy information.',
                label: topicCategory?.inDefinedTermSet,
                inDefinedTermSet: topicCategory?.inDefinedTermSet,
                value: topicCategory?.url,
              },
            };
          })
        : [],
  };
};

// Generates content specific to usage info.
const createUsageInfoContent = (
  id: FormattedResource['id'],
  property: string,
  usageInfo?: FormattedResource['usageInfo'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Usage Info',
    property,
    glyph: property,
    disabled: !usageInfo,
    items: Array.isArray(usageInfo)
      ? usageInfo?.map((usage, idx) => ({
          key: uniqueId(`${property}-${id}-${idx}`),
          name: usage?.name || SHARED_COPY.common.usageInfoFallback,
          url: usage?.url || '',
        }))
      : [
          {
            key: uniqueId(`${property}-${id}`),
            name: usageInfo?.name || SHARED_COPY.common.usageInfoFallback,
            url: usageInfo?.url || '',
          },
        ],
  };
};

// Generates content specific to variable measured.
const createVariableMeasuredContent = (
  id: FormattedResource['id'],
  property: string,
  variableMeasured?: FormattedResource['variableMeasured'],
  showItems = true,
) => {
  return {
    id: `${property}-${id}`,
    label: 'Variable Measured',
    property,
    glyph: property,
    disabled: !variableMeasured,
    items:
      showItems && variableMeasured
        ? (variableMeasured
            .map((variable, idx) => {
              if (typeof variable === 'string') {
                return {
                  key: uniqueId(`${property}-${id}-${idx}`),
                  name: variable,
                  searchProps: {
                    ['aria-label']: `Search for results with variable measured "${variable}"`,
                    property,
                    value: variable,
                  },
                };
              } else if (typeof variable === 'object') {
                return {
                  key: uniqueId(`${property}-${id}-${idx}`),
                  name: variable.name,
                  searchProps: {
                    ['aria-label']: `Search for results with variable measured "${variable.name}"`,
                    property: 'variableMeasured.name',
                    value: variable.name,
                  },
                };
              } else {
                return null;
              }
            })
            .filter(item => item !== null) as MetadataItem[])
        : [],
  };
};

export const getMetadataName = (property: string, accessor?: () => {}) => {
  const schema = SCHEMA_DEFINITIONS as SchemaDefinitions;
  const metadata = (
    accessor ? Object.values(schema).find(accessor) : schema[property]
  ) as SchemaDefinition | undefined;
  return metadata?.name || property;
};

export const getMetadataDescription = (
  property: string,
  type?: APIResourceType,
  useAbstract: boolean = false,
  accessor?: () => {},
) => {
  const schema = SCHEMA_DEFINITIONS as SchemaDefinitions;

  const metadata = (
    accessor ? Object.values(schema).find(accessor) : schema[property]
  ) as SchemaDefinition | undefined;

  const description =
    (useAbstract ? metadata?.abstract : metadata?.description) || '';

  if (description) {
    if (type && description?.[type]) {
      // if record type exists use it to get a more specific definition if available.
      return description?.[type];
    } else {
      // return general definition if specific one does not exist.
      let descriptions = Object.values(description);
      return descriptions.length === 0 ? '' : descriptions[0];
    }
  }
};

// Chakra color palette for each metadata property. Keys are lowercase so the
// lookup is case-insensitive.
const METADATA_COLOR_PALETTES = new Map<string, string>([
  ['availableondevice', 'blue'],
  ['license', 'blue'],
  ['usageinfo', 'blue'],
  ['featurelist', 'cyan'],
  ['variablemeasured', 'cyan'],
  ['sample', 'purple'],
  ['measurementtechnique', 'purple'],
  ['softwarehelp', 'purple'],
  ['infectiousagent', 'pink'],
  ['output', 'pink'],
  ['softwareversion', 'red'],
  ['healthcondition', 'red'],
  ['funding', 'orange'],
  ['softwarerequirements', 'orange'],
  ['input', 'green'],
  ['species', 'green'],
  ['topiccategory', 'teal'],
]);

export const getMetadataColorPalette = (property?: string) =>
  (property && METADATA_COLOR_PALETTES.get(property.toLowerCase())) || 'gray';
