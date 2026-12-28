import METADATA_COMPLETENESS_FIELDS from 'src/components/metadata-completeness-badge/fields.json';
import { FormattedResource } from 'src/utils/api/types';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import { getSchemaLabel } from 'src/utils/schema-definitions';

// Use the same list of required and recommended fields
// https://github.com/NIAID-Data-Ecosystem/nde-crawlers/blob/main/biothings-hub/files/nde-hub/scores.py
export const getMetadataListByType = (type: FormattedResource['@type']) => {
  return (
    METADATA_COMPLETENESS_FIELDS[
      type as keyof typeof METADATA_COMPLETENESS_FIELDS
    ] || null
  );
};

// The tooltip's rows. A field's id is shown only when another field in the list
// has the same label.
export const getTooltipDetails = (fields: string[], type: APIResourceType) => {
  const labels = fields.map(
    field => getSchemaLabel(field, { type, casing: 'title' }) ?? field,
  );

  return fields.map((field, index) => {
    const label = labels[index];
    const isAmbiguous = labels.some(
      (other, otherIndex) => otherIndex !== index && other === label,
    );
    // The id adds nothing when it reads the same as the label.
    const isSameAsId =
      label.replace(/\s+/g, '').toLowerCase() === field.toLowerCase();

    return {
      label,
      subLabel: isAmbiguous && !isSameAsId ? field : '',
      property: field,
    };
  });
};
