import { formatText } from 'src/components/rich-text';
import type { CreativeWorkStatusDatasetType } from 'src/hooks/api/types';
import type { AccessTypes, FormattedResource } from 'src/utils/api/types';
import { getAccessDefinition } from 'src/utils/formatting/conditionsOfAccessDefinitions';
import {
  getColorPalette,
  transformConditionsOfAccessLabel,
} from 'src/utils/formatting/formatConditionsOfAccess';
import type { APIResourceType } from 'src/utils/formatting/formatResourceType';
import {
  getEnumDefinitions,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import BADGES_COPY from './badges-copy.json';
import type { BadgePreset } from './types';

const COPY = BADGES_COPY;

/**
 * Badge copy and coloring, keyed by the metadata value it describes.
 *
 * Values that map to a fixed set of badges live in a lookup below. Values whose
 * badge is derived elsewhere (conditions of access) or partly dynamic (has
 * download) get a `get*Preset` helper instead, so the components stay free of
 * branching.
 */

/** `isAccessibleForFree` — whether the resource costs money to use. */
export const ACCESSIBLE_FOR_FREE: Record<'free' | 'paid', BadgePreset> = {
  free: {
    label: COPY.accessibleForFree.free.label,
    colorPalette: 'green',
    tooltip: COPY.accessibleForFree.free.tooltip,
  },
  paid: {
    label: COPY.accessibleForFree.paid.label,
    colorPalette: 'gray',
    tooltip: COPY.accessibleForFree.paid.tooltip,
  },
};

/** `hasAPI` — whether the resource can be queried programmatically. */
export const HAS_API: Record<'available' | 'unavailable', BadgePreset> = {
  available: {
    label: COPY.hasApi.available.label,
    colorPalette: 'green',
    tooltip: COPY.hasApi.available.tooltip,
  },
  unavailable: {
    label: COPY.hasApi.unavailable.label,
    colorPalette: 'gray',
    tooltip: COPY.hasApi.unavailable.tooltip,
  },
};

/**
 * `creativeWorkStatus` — only "Retired" carries a badge today. Its tooltip is
 * the schema's definition of the value for the record's type. Give another
 * status a badge by adding an entry here; the component needs no change.
 */
const CREATIVE_WORK_STATUS: Partial<
  Record<CreativeWorkStatusDatasetType, Omit<BadgePreset, 'tooltip'>>
> = {
  Retired: {
    label: COPY.creativeWorkStatus.retired.label,
    colorPalette: 'red',
  },
};

export const getCreativeWorkStatusPreset = (
  creativeWorkStatus: FormattedResource['creativeWorkStatus'],
  type?: APIResourceType,
): BadgePreset | undefined => {
  const status = creativeWorkStatus as CreativeWorkStatusDatasetType;
  const preset = CREATIVE_WORK_STATUS[status];
  if (!preset) return undefined;
  return {
    ...preset,
    tooltip: getEnumDefinitions('creativeWorkStatus', { type })[status] ?? '',
  };
};

/**
 * `hasDownload` — how much of the resource can be downloaded. Matched
 * case-insensitively, since the casing the API sends is not guaranteed.
 */
const HAS_DOWNLOAD_GREEN = ['all content', 'partial content', 'record-level'];

/**
 * Label: the schema's property label and the value, in the schema enum's
 * casing when it is a known value. Tooltip: the schema's definition of the
 * value. Unrecognized values still render — the record reported something, so
 * say what it was — but have no definition to explain them with.
 */
export const getHasDownloadPreset = (
  hasDownload: FormattedResource['hasDownload'],
  type?: APIResourceType,
): BadgePreset => {
  const definitions = getEnumDefinitions('hasDownload', { type });
  const value =
    Object.keys(definitions).find(
      key => key.toLowerCase() === hasDownload?.toLowerCase(),
    ) ?? hasDownload;

  return {
    label: formatText(COPY.hasDownload.label, {
      label: getSchemaLabel('hasDownload', { type, casing: 'title' }) as string,
      value,
    }),
    colorPalette: HAS_DOWNLOAD_GREEN.includes(hasDownload?.toLowerCase())
      ? 'green'
      : 'gray',
    tooltip: definitions[value] ?? '',
  };
};

/**
 * `conditionsOfAccess` — built from the shared formatters rather than a lookup
 * here, because the search filters and disease charts label and explain the
 * same values and must not drift from the badge. Tooltip: the schema's
 * definition of the value for the record's type.
 */
export const getConditionsOfAccessPreset = (
  conditionsOfAccess: AccessTypes,
  type: APIResourceType,
): BadgePreset => ({
  label: transformConditionsOfAccessLabel(conditionsOfAccess),
  colorPalette: getColorPalette(conditionsOfAccess),
  tooltip: getAccessDefinition(conditionsOfAccess, type),
});
