import { BadgeProps, VisuallyHidden } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import { BadgeWithTooltip } from 'src/components/badges';

const { label, description } = GLOBAL_COPY.niaidFunded;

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
