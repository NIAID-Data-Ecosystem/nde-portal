/*
 * Metadata terminology from configs/schema-definitions.json, the single source
 * of truth for property labels and definitions (CONTENT_RULES_AND_CONVENTIONS.md
 * → "Schema definitions"). The file is generated and read-only: never patch its
 * values here, flag them for the source instead.
 *
 * - Labels: `alternateName`, cased for where they're shown.
 * - Definitions: `abstract`, falling back to `description`.
 * - Enum value definitions: `disambiguatingDescription`.
 *
 * Every field is keyed by resource `@type`. A lookup tries the given type, then
 * any type (in the file's order), then its fallback.
 */
import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';
import {
  SchemaDefinition,
  SchemaDefinitions,
} from 'scripts/generate-schema-definitions/types';
import { toSentenceCase, toTitleCase } from 'src/utils/formatting/formatCase';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';

type ByType = SchemaDefinition['abstract'];

export interface SchemaLookupOptions {
  /** The resource `@type` the text is shown for. */
  type?: APIResourceType;
}

export interface SchemaLabelOptions extends SchemaLookupOptions {
  /** `title`: headings, filter names, column headers. `sentence`: inside text, tooltips, aria labels. */
  casing: 'title' | 'sentence';
}

const SCHEMA = SCHEMA_DEFINITIONS as SchemaDefinitions;

const getDefinition = (property: string): SchemaDefinition | undefined => {
  const definition = SCHEMA[property];
  if (!definition && process.env.NODE_ENV === 'development') {
    console.warn(`[schema-definitions] Unknown property: ${property}`);
  }
  return definition;
};

const byType = (values: ByType, type?: APIResourceType) => {
  if (!values) return undefined;
  if (type && values[type]) return values[type];
  return Object.values(values).find(Boolean);
};

/**
 * A property's display label: `alternateName` for the type, then any type's,
 * then `name`.
 */
export const getSchemaLabel = (
  property: string,
  { type, casing }: SchemaLabelOptions,
): string | undefined => {
  const definition = getDefinition(property);
  const label = byType(definition?.alternateName, type) || definition?.name;
  if (!label) return undefined;
  return casing === 'title' ? toTitleCase(label) : toSentenceCase(label);
};

/**
 * A property's short definition: `abstract` for the type, then any type's,
 * then `description` the same way. `undefined` when it has neither.
 */
export const getSchemaDefinition = (
  property: string,
  { type }: SchemaLookupOptions = {},
): string | undefined => {
  const definition = getDefinition(property);
  return (
    byType(definition?.abstract, type) ||
    byType(definition?.description, type) ||
    undefined
  );
};

const parentOf = (dotfield: string) =>
  dotfield.includes('.')
    ? dotfield.slice(0, dotfield.lastIndexOf('.'))
    : undefined;

// A nested `name` holds its parent's value (`healthCondition.name` is the
// health condition), so it's shown as the parent. One without a label of its
// own isn't: its `name` fallback already includes the parent ("Funding Name").
const getNamedParent = (dotfield: string, type?: APIResourceType) =>
  dotfield.endsWith('.name') &&
  byType(getDefinition(dotfield)?.alternateName, type)
    ? parentOf(dotfield)
    : undefined;

/**
 * A nested property's label where its parent isn't shown, as in a list of every
 * field: the parents' labels, then its own (`citation.pmid` → "Citation PubMed
 * ID"). A `.name` takes its parent's label (`healthCondition.name` → "Health
 * Condition"). Without an `alternateName`, it's `name`, the full path already.
 */
export const getSchemaPathLabel = (
  dotfield: string,
  options: SchemaLabelOptions,
): string | undefined => {
  const namedParent = getNamedParent(dotfield, options.type);
  if (namedParent) return getSchemaPathLabel(namedParent, options);

  const label = getSchemaLabel(dotfield, options);
  const parent = parentOf(dotfield);
  if (!parent || !byType(getDefinition(dotfield)?.alternateName)) return label;
  return [getSchemaPathLabel(parent, options), label].filter(Boolean).join(' ');
};

/** The definition that goes with `getSchemaPathLabel`: a `.name` takes its parent's. */
export const getSchemaPathDefinition = (
  dotfield: string,
  options: SchemaLookupOptions = {},
): string | undefined =>
  getSchemaDefinition(
    getNamedParent(dotfield, options.type) ?? dotfield,
    options,
  );

/**
 * Definitions of a property's enum values, keyed by the value as the API sends
 * it (`{ Open: 'freely available', … }`), parsed from
 * `disambiguatingDescription` (`"Open: freely available; Restricted: …"`).
 *
 * Keys match `enum` case-insensitively. Parts that match no enum value, or have
 * no `:`, are dropped. Definitions are returned as written. A property without
 * `enum` keeps the keys as written.
 */
export const getEnumDefinitions = (
  property: string,
  { type }: SchemaLookupOptions = {},
): Record<string, string> => {
  const definition = getDefinition(property);
  const text = byType(definition?.disambiguatingDescription, type);
  if (!text) return {};

  const enumValues = definition?.enum;
  const result: Record<string, string> = {};

  for (const part of text.split(';')) {
    const separator = part.indexOf(':');
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (!key || !value) continue;

    const enumValue = enumValues
      ? enumValues.find(v => v.toLowerCase() === key.toLowerCase())
      : key;
    if (enumValue) result[enumValue] = value;
  }

  return result;
};
