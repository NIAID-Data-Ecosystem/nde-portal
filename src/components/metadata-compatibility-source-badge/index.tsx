import { Box, Flex, FlexProps } from '@chakra-ui/react';
import { useParentSize } from '@visx/responsive';
import SOURCES_COPY from 'configs/content/sources.json';
import { MetadataSource } from 'src/hooks/api/types';

import { InfoLabel } from '../info-label';
import { CompatibilityBadge } from './components/badge';

export const MetadataCompatibilitySourceBadge: React.FC<
  FlexProps & {
    data: MetadataSource['sourceInfo']['metadata_completeness'] | null;
  }
> = ({ data, ...flexProps }) => {
  // visx 4's <ParentSize> lays its children out in an absolutely positioned
  // box, so it needs a parent with a set height and collapses this badge, whose
  // height comes from its rows. The hook measures the wrapper's width only.
  const { parentRef, width } = useParentSize();

  if (!data) {
    return <></>;
  }

  return (
    <Flex flexDirection='column' {...flexProps}>
      <InfoLabel
        href={SOURCES_COPY.compatibilityBadge.href}
        tooltipProps={{
          interactive: true,
          content: SOURCES_COPY.compatibilityBadge.tooltip,
        }}
      >
        {SOURCES_COPY.compatibilityBadge.label}
      </InfoLabel>

      {/* Fluid up to 350px so the measured width is the real available width
      and the badge wraps its bins onto extra rows on narrow screens. */}
      <Box ref={parentRef} w='100%' maxW='350px'>
        <CompatibilityBadge width={width} data={data} />
      </Box>
    </Flex>
  );
};
