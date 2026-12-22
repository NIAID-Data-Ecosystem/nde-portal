import React from 'react';
import {
  BadgeWithTooltip,
  getConditionsOfAccessPreset,
} from 'src/components/badges';
import type { AccessTypes } from 'src/utils/api/types';
import type { APIResourceType } from 'src/utils/formatting/formatResourceType';

import { EmptyValue } from './EmptyValue';

interface AccessBadgeCellProps {
  value?: AccessTypes | null;
  /** The record's `@type`, which the tooltip's definition is written for. */
  type: APIResourceType;
}

/**
 * Conditions of Access as the result cards show it: a coloured badge with an
 * explanatory tooltip. The "No data" placeholder when there's no value.
 */
export const AccessBadgeCell = ({ value, type }: AccessBadgeCellProps) =>
  value ? (
    <BadgeWithTooltip preset={getConditionsOfAccessPreset(value, type)} />
  ) : (
    <EmptyValue />
  );
