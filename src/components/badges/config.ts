import { formatText } from 'src/components/rich-text';
import type { CreativeWorkStatusDatasetType } from 'src/hooks/api/types';
import type { AccessTypes, FormattedResource } from 'src/utils/api/types';
import {
  getColorPalette,
  getConditionsOfAccessTooltip,
  transformConditionsOfAccessLabel,
} from 'src/utils/formatting/formatConditionsOfAccess';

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
 * `creativeWorkStatus` — only "Retired" carries a badge today. Give another
 * status a badge by adding an entry here; the component needs no change.
 */
export const CREATIVE_WORK_STATUS: Partial<
  Record<CreativeWorkStatusDatasetType, BadgePreset>
> = {
  Retired: {
    label: COPY.creativeWorkStatus.retired.label,
    colorPalette: 'red',
    tooltip: COPY.creativeWorkStatus.retired.tooltip,
  },
};

/**
 * `hasDownload` — how much of the resource can be downloaded. Keyed by the
 * lowercased API value, since the casing the API sends is not guaranteed; the
 * label spells the value back out in its canonical casing.
 */
type HasDownloadKey = Lowercase<FormattedResource['hasDownload']>;

const HAS_DOWNLOAD: Record<HasDownloadKey, BadgePreset> = {
  'all content': {
    label: COPY.hasDownload.allContent.label,
    colorPalette: 'green',
    tooltip: COPY.hasDownload.allContent.tooltip,
  },
  'partial content': {
    label: COPY.hasDownload.partialContent.label,
    colorPalette: 'green',
    tooltip: COPY.hasDownload.partialContent.tooltip,
  },
  'record-level': {
    label: COPY.hasDownload.recordLevel.label,
    colorPalette: 'green',
    tooltip: COPY.hasDownload.recordLevel.tooltip,
  },
  'no downloads': {
    label: COPY.hasDownload.noDownloads.label,
    colorPalette: 'gray',
    tooltip: COPY.hasDownload.noDownloads.tooltip,
  },
};

/**
 * Unrecognized values still render — the record reported something, so say what
 * it was — but there is no copy to explain them with.
 */
export const getHasDownloadPreset = (
  hasDownload: FormattedResource['hasDownload'],
): BadgePreset =>
  HAS_DOWNLOAD[hasDownload?.toLowerCase() as HasDownloadKey] ?? {
    label: formatText(COPY.hasDownload.other.label, { value: hasDownload }),
    colorPalette: 'gray',
    tooltip: '',
  };

/**
 * `conditionsOfAccess` — built from the shared formatter rather than a lookup
 * here, because the search filters and disease charts label and explain the
 * same values and must not drift from the badge.
 */
export const getConditionsOfAccessPreset = (
  conditionsOfAccess: AccessTypes,
): BadgePreset => ({
  label: transformConditionsOfAccessLabel(conditionsOfAccess),
  colorPalette: getColorPalette(conditionsOfAccess),
  tooltip: getConditionsOfAccessTooltip(conditionsOfAccess),
});
