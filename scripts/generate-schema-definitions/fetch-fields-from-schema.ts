import axios from 'axios';

import { RESOURCE_TYPES, ResourceType } from '.';

// Fetch details for each field from the DDE NDE schema.
interface SchemaResponseField {
  label: string;
  dotfield: string;
  description?: string;
  abstract?: string;
  // UI label for the property.
  alternateName?: string;
  // Structured definitions of enum values ("Value: definition; ...").
  disambiguatingDescription?: string;
  type?: string;
  enum?: string[];
  format?: string;
  properties?: any[];
}
const SCHEMA_API_URL = 'https://discovery.biothings.io/api/registry/nde';
export const getDotfieldNotation = (
  field: Pick<SchemaResponseField, 'dotfield' | 'label'>,
) => {
  // Create a dynamic regular expression from the TYPES array
  // const typesRegex = new RegExp(`(${RESOURCE_TYPES.join('|')})`, 'g');

  const typesRegex = new RegExp(`(@type)`, 'g');

  // Replace occurrences of any type in TYPES from the dotfield
  const newDotfield = field.dotfield.replace(typesRegex, '');

  // Append the label with a dot prefix if newDotfield is not empty
  return `${newDotfield ? newDotfield + '.' : ''}${field.label}`;
};

// Transform a schema object into an array of SchemaResponseField objects.
export const getNestedSchemaProperties = (
  schemaObject: any,
): SchemaResponseField[] => {
  // Check if schemaObject is not empty before processing
  return Object.keys(schemaObject || {}).length > 0
    ? Object.keys(schemaObject).map(key => {
        const item = schemaObject[key];
        // Return a new SchemaResponseField object for each key
        return {
          ...item,
          label: key,
          dotfield: key,
          properties: item.items,
          // `properties` is overwritten above, so keep the sub-properties
          // listed directly on the item (not wrapped in oneOf/anyOf).
          childProperties: item.properties,
        };
      })
    : [];
};

// Define the structure for detailed schema field information.
export interface SchemaFieldDetails {
  [key: string]: {
    name: string;
    dotfield: string;
    description?: { [key: string]: string };
    abstract?: { [key: string]: string };
    alternateName?: { [key: string]: string };
    disambiguatingDescription?: { [key: string]: string };
    enum?: string[];
    format?: string;
    schemaType?: string;
  };
}

export const fetchFieldDetails = async () => {
  try {
    const fields = {} as SchemaFieldDetails;
    // Recursive function to format field details.
    const formatFieldDetails = async (
      schemaField: SchemaResponseField,
      resourceType: ResourceType,
    ) => {
      const {
        abstract,
        alternateName,
        disambiguatingDescription,
        description,
        dotfield,
        format,
        label,
        type,
        properties,
        ...rest
      } = schemaField;

      if (properties && properties.length > 0) {
        for (let i = 0; i < properties.length; i++) {
          const item = properties[i];

          const currentDotfield = getDotfieldNotation({
            dotfield,
            label: item.label,
          });

          let nestedProperties = [] as any[];
          let nestedEnum = item?.enum;

          // Sub-properties listed directly on the item, as an object
          // (`properties`) or as an array of objects (`items.properties`).
          if (item?.childProperties) {
            nestedProperties = [
              ...nestedProperties,
              ...getNestedSchemaProperties(item.childProperties),
            ];
          }
          if (
            item?.items &&
            !Array.isArray(item.items) &&
            item.items.properties
          ) {
            nestedProperties = [
              ...nestedProperties,
              ...getNestedSchemaProperties(item.items.properties),
            ];
          }

          if (item?.oneOf && Array.isArray(item?.oneOf)) {
            item?.oneOf.map((oneOfItem: any) => {
              if (oneOfItem?.items?.properties) {
                nestedProperties = [
                  ...nestedProperties,
                  ...getNestedSchemaProperties(oneOfItem?.items?.properties),
                ];
              }
              if (oneOfItem?.properties) {
                nestedProperties = [
                  ...nestedProperties,
                  ...getNestedSchemaProperties(oneOfItem?.properties),
                ];
              }
              if (oneOfItem?.items && !Array.isArray(oneOfItem?.items)) {
                nestedEnum = oneOfItem?.items.enum;
              }
            });
          }

          if (item?.anyOf && Array.isArray(item?.anyOf)) {
            item?.anyOf.map((anyOfItem: any) => {
              if (anyOfItem?.enum) {
                nestedEnum = anyOfItem.enum;
              }
              if (anyOfItem?.items?.properties) {
                nestedProperties = [
                  ...nestedProperties,
                  ...getNestedSchemaProperties(anyOfItem?.items?.properties),
                ];
              }
              if (anyOfItem?.properties) {
                nestedProperties = [
                  ...nestedProperties,
                  ...getNestedSchemaProperties(anyOfItem?.properties),
                ];
              }
            });
          }

          formatFieldDetails(
            {
              label: item.label,
              dotfield: currentDotfield,
              description: item.description,
              abstract: item.abstract,
              alternateName: item.alternateName,
              disambiguatingDescription: item.disambiguatingDescription,
              type: item.type,
              enum: item.enum || nestedEnum,
              properties: nestedProperties,
            },
            resourceType,
          );
        }
      }

      // if field already exists, add the new resourceType to the description, abstract, alternateName and disambiguatingDescription
      if (fields[dotfield]) {
        if (abstract) {
          fields[dotfield].abstract ||= {}; // Ensure abstract object exists
          // @ts-ignore
          fields[dotfield].abstract[resourceType] = abstract;
        }
        if (alternateName) {
          fields[dotfield].alternateName ||= {}; // Ensure alternateName object exists
          // @ts-ignore
          fields[dotfield].alternateName[resourceType] = alternateName;
        }
        if (disambiguatingDescription) {
          fields[dotfield].disambiguatingDescription ||= {}; // Ensure disambiguatingDescription object exists
          // @ts-ignore
          fields[dotfield].disambiguatingDescription[resourceType] =
            disambiguatingDescription;
        }
        if (description) {
          fields[dotfield].description ||= {}; // Ensure description object exists
          // @ts-ignore
          fields[dotfield].description[resourceType] = description;
        }

        fields[dotfield] = {
          ...fields[dotfield],
          format,
          schemaType: type,
          enum: schemaField.enum,
        };
        return;
      }

      const fieldDetails = {
        ...rest,
        name: label,
        property: label,
        dotfield,
        format,
        schemaType: type,
        ...(description && { description: { [resourceType]: description } }),
        ...(abstract && { abstract: { [resourceType]: abstract } }),
        ...(alternateName && {
          alternateName: { [resourceType]: alternateName },
        }),
        ...(disambiguatingDescription && {
          disambiguatingDescription: {
            [resourceType]: disambiguatingDescription,
          },
        }),
      } as SchemaFieldDetails[string];

      fields[dotfield] = fieldDetails;
    };

    await axios
      .get(SCHEMA_API_URL)
      .then(
        (response: { data: { hits: any[]; source: { '@graph': any[] } } }) => {
          // `hits` and `source['@graph']` do not have a one-to-on relationship.
          // They can differ in length and order, and `@graph` also contains
          // property definitions. Match schema types by their class label
          // instead of relying on their array positions.
          const abstractsByLabel = new Map<string, string>(
            (response.data.source?.['@graph'] || []).map((entry: any) => [
              entry?.['rdfs:label'],
              entry?.abstract || '',
            ]),
          );

          const types_enum = [] as string[];
          return response.data.hits.map(schema => {
            let schemaType;
            if (schema?.label && RESOURCE_TYPES.includes(schema.label)) {
              schemaType = schema.label;
              types_enum.push(schema.label);
              const properties = [
                ...schema?.properties,
                ...getNestedSchemaProperties(schema?.validation?.properties),
              ];
              // Every resource type in `hits` must have a corresponding class
              // in `@graph`. Throw if it is missing so a missing schema
              // definition does not go unnoticed. An existing entry without
              // an abstract is valid. Falls back to `description`.
              if (!abstractsByLabel.has(schema.label)) {
                throw new Error(
                  `No '@graph' entry found for schema type '${schema.label}' — cannot resolve its abstract.`,
                );
              }
              const abstract = abstractsByLabel.get(schema.label) || '';
              // Create a type field with the definitions of the schema type
              formatFieldDetails(
                {
                  label: '@type',
                  dotfield: '@type',
                  description: schema.description,
                  abstract,
                  type: schema.type,
                  properties,
                  enum: types_enum,
                },
                schemaType,
              );

              return;
            }
          });
        },
      );

    return fields;
  } catch (error: any) {
    console.error(`Error fetching field details:`, error.message);
    throw error;
  }
};
