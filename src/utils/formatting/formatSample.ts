import RESOURCES_COPY from 'configs/content/resources.json';

// Column headers and captions for sample properties, keyed by property name.
export const SAMPLE_PROPERTY_LABELS: { [key: string]: { label: string } } =
  Object.fromEntries(
    Object.entries(RESOURCES_COPY.samples.propertyLabels).map(
      ([property, label]) => [property, { label }],
    ),
  );

export const formatSampleLabelFromProperty = (property: string) => {
  return SAMPLE_PROPERTY_LABELS[property]?.label || property;
};
