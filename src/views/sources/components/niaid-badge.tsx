import { BadgeProps, VisuallyHidden } from '@chakra-ui/react';
import SOURCES_COPY from 'configs/content/sources.json';
import { BadgeWithTooltip } from 'src/components/badges';

const { label, description } = SOURCES_COPY.common.niaidBadge;

// Marks a NIAID-funded source: "NIAID" on screen, with what it means in the
// tooltip and for screen readers.
export const NiaidBadge = (props: BadgeProps) => (
  <BadgeWithTooltip
    colorPalette='blue'
    variant='subtle'
    tooltipProps={{ content: description }}
    {...props}
  >
    <span aria-hidden='true'>{label}</span>
    <VisuallyHidden>{description}</VisuallyHidden>
  </BadgeWithTooltip>
);
