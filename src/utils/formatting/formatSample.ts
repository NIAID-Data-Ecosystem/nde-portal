import { getSchemaLabel } from 'src/utils/schema-definitions';

/*
 * Column headers and captions for sample properties: each key's schema label
 * for Sample (CONTENT_RULES_AND_CONVENTIONS.md → "Schema definitions"). Keys
 * are the sample tables' property keys; most are the property itself, the
 * collection's own fields are under `sample.`. A key not listed here is shown
 * as written.
 */
const SAMPLE_PROPERTIES: Record<string, string> = {
  alternateIdentifier: 'alternateIdentifier',
  anatomicalStructure: 'anatomicalStructure',
  anatomicalSystem: 'anatomicalSystem',
  associatedGenotype: 'associatedGenotype',
  associatedPhenotype: 'associatedPhenotype',
  cellType: 'cellType',
  developmentalStage: 'developmentalStage',
  environmentalSystem: 'environmentalSystem',
  healthCondition: 'healthCondition',
  identifier: 'identifier',
  infectiousAgent: 'infectiousAgent',
  itemListElement: 'sample.itemListElement',
  numberOfItems: 'sample.numberOfItems',
  sampleAvailability: 'sampleAvailability',
  sampleQuantity: 'sampleQuantity',
  sampleState: 'sampleState',
  sampleType: 'sampleType',
  sex: 'sex',
  species: 'species',
};

export const formatSampleLabelFromProperty = (
  property: string,
  casing: 'title' | 'sentence' = 'title',
) => {
  const schemaProperty = SAMPLE_PROPERTIES[property];
  return (
    (schemaProperty &&
      getSchemaLabel(schemaProperty, { type: 'Sample', casing })) ||
    property
  );
};
