import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import { withAccessDisplayNames } from 'src/utils/formatting/conditionsOfAccessDefinitions';
import {
  getSchemaDefinition,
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

// Fields read as another one. A `.name` is its parent, but the helpers only
// know that when it has a label of its own, which this one lacks.
const READ_AS: Record<string, string> = {
  'isBasedOn.additionalType.name': 'isBasedOn.additionalType',
};

/** A field's display name. `undefined` when the schema doesn't have the field. */
export const getFieldLabel = (dotfield: string): string | undefined => {
  return (
    FIELD_LABELS[dotfield] ??
    getSchemaPathLabel(READ_AS[dotfield] ?? dotfield, {
      type: SCHEMA_TYPE,
      casing: 'title',
    })
  );
};

/** A field's definition, if the schema has one. */
export const getFieldDefinition = (dotfield: string): string | undefined => {
  if (dotfield === '@type') {
    // The schema only defines each type, not `@type` itself (a JSON-LD
    // keyword). `type` defines it, as in the search bar's Type menu.
    return getSchemaDefinition('type', { type: SCHEMA_TYPE });
  }
  if (dotfield === 'conditionsOfAccess') {
    // ResourceCatalog's text, as on home: it also covers Varied and Unknown.
    return withAccessDisplayNames(
      getSchemaDefinition(dotfield, { type: 'ResourceCatalog' }) ?? '',
    );
  }
  return getSchemaPathDefinition(READ_AS[dotfield] ?? dotfield, {
    type: SCHEMA_TYPE,
  });
};
