import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import { withAccessDisplayNames } from 'src/utils/formatting/conditionsOfAccessDefinitions';
import {
  getSchemaDefinition,
  getSchemaLabel,
  getSchemaPathDefinition,
  getSchemaPathLabel,
} from 'src/utils/schema-definitions';

/*
Names and definitions of the metadata fields, for the field menu and the query
builder's items. They come from the schema: a nested field's name includes its
parents', since many fields share a label (35 are "Name"). Exceptions
(developer, 2026-12-23) are below.
*/

// The menu covers every type; Dataset's text is the general one.
const SCHEMA_TYPE = 'Dataset';

// Fields whose name is copy, by dotfield.
const FIELD_LABELS: Record<string, string> =
  ADVANCED_SEARCH_COPY.addTerms.fieldSelect.fieldLabels;

// Fields named by their own label alone: "File Format", not "File File Format".
const WITHOUT_PARENT_LABEL = ['distribution.encodingFormat'];

/** A field's display name. `undefined` when the schema doesn't have the field. */
export const getFieldLabel = (dotfield: string): string | undefined => {
  const options = { type: SCHEMA_TYPE, casing: 'title' } as const;
  return (
    FIELD_LABELS[dotfield] ??
    (WITHOUT_PARENT_LABEL.includes(dotfield)
      ? getSchemaLabel(dotfield, options)
      : getSchemaPathLabel(dotfield, options))
  );
};

/** A field's definition, if the schema has one. */
export const getFieldDefinition = (dotfield: string): string | undefined => {
  if (dotfield === '@type') {
    // `@type` only defines each type, not the property. `type` defines it, as
    // in the search bar's Type menu.
    return getSchemaDefinition('type', { type: SCHEMA_TYPE });
  }
  if (dotfield === 'conditionsOfAccess') {
    // ResourceCatalog's text, as on home: it also covers Varied and Unknown.
    return withAccessDisplayNames(
      getSchemaDefinition(dotfield, { type: 'ResourceCatalog' }) ?? '',
    );
  }
  return getSchemaPathDefinition(dotfield, { type: SCHEMA_TYPE });
};
