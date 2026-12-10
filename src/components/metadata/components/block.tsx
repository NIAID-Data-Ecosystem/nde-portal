import { Box, Flex, Text } from '@chakra-ui/react';
import React from 'react';
import { InfoLabel, InfoLabelProps } from 'src/components/info-label';

import { getMetadataColorPalette } from '../helpers';
import METADATA_COPY from '../metadata-copy.json';

interface MetadataBlockProps {
  label: string;
  property: string;
  disabled?: boolean;
  children?: React.ReactNode;
  bg?: string;
  tooltipProps?: InfoLabelProps['tooltipProps'];
}

export const MetadataBlock = ({
  disabled,
  label,
  property,
  children,
  bg,
  tooltipProps,
}: MetadataBlockProps) => {
  // Disabled text is gray.500, the lightest grey that passes AA on white (4.83:1; gray.400 is 2.56:1).
  return (
    <Box flexDirection='column' color={disabled ? 'gray.500' : 'text.body'}>
      <Flex alignItems='baseline'>
        <MetadataLabel
          tooltipProps={
            tooltipProps?.content
              ? { ...tooltipProps, content: tooltipProps.content, disabled }
              : undefined
          }
          color='inherit'
          iconProps={{ color: 'inherit' }}
        >
          {label}
        </MetadataLabel>
      </Flex>

      <Box
        mb={2}
        py={0.5}
        bg={
          disabled
            ? 'gray.300'
            : bg || `${getMetadataColorPalette(property)}.300`
        }
        borderRadius='semi'
      />

      <Box fontSize='sm' mx={1} lineHeight='moderate'>
        {disabled ? <>{METADATA_COPY.emptyValue}</> : children}
      </Box>
    </Box>
  );
};

export const MetadataLabel = (props: InfoLabelProps) => {
  return (
    <InfoLabel
      textTransform='uppercase'
      fontSize='xs'
      fontWeight='medium'
      {...props}
    />
  );
};
