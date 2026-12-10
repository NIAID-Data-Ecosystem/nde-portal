import { Box, Flex, FlexProps } from '@chakra-ui/react';
import { ParentSize } from '@visx/responsive';
import SOURCES_COPY from 'configs/content/sources.json';
import { MetadataSource } from 'src/hooks/api/types';

import { InfoLabel } from '../info-label';
import { CompatibilityBadge } from './components/badge';

export const MetadataCompatibilitySourceBadge: React.FC<
  FlexProps & {
    data: MetadataSource['sourceInfo']['metadata_completeness'] | null;
  }
> = ({ data, ...flexProps }) => {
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

      {/* Fluid up to 350px so ParentSize reports the real available width and
      the badge wraps its bins onto extra rows on narrow screens. */}
      <Box w='100%' maxW='350px'>
        <ParentSize>
          {({ width }) => <CompatibilityBadge width={width} data={data} />}
        </ParentSize>
      </Box>
    </Flex>
  );
};
