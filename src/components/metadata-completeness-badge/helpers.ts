import METADATA_COMPLETENESS_FIELDS from 'src/components/metadata-completeness-badge/fields.json';
import { FormattedResource } from 'src/utils/api/types';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import { getSchemaLabel } from 'src/utils/schema-definitions';

// Fields the badges leave out although the API still scores them. `creator` is
// now optional (schema owner, 2026-12-30). Remove this once scores.py (below)
// drops it and the scores are recalculated: follow-ups.md, O10.
const HIDDEN_FIELDS = ['creator'];

export const isShownField = (field: string) => !HIDDEN_FIELDS.includes(field);

// Use the same list of required and recommended fields
// https://github.com/NIAID-Data-Ecosystem/nde-crawlers/blob/main/biothings-hub/files/nde-hub/scores.py
export const getMetadataListByType = (type: FormattedResource['@type']) => {
  const list =
    METADATA_COMPLETENESS_FIELDS[
      type as keyof typeof METADATA_COMPLETENESS_FIELDS
    ];
  if (!list) return null;
  return {
    required: list.required.filter(isShownField),
    recommended: list.recommended.filter(isShownField),
  };
};

// The tooltip's rows: each field with its schema label.
export const getTooltipDetails = (fields: string[], type: APIResourceType) =>
  fields.map(field => ({
    label: getSchemaLabel(field, { type, casing: 'title' }) ?? field,
    property: field,
  }));
