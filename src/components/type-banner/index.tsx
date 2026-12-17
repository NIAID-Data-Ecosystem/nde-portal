import { Flex, Span } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import React from 'react';
import Tooltip from 'src/components/tooltip';
import {
  SHOW_PROGRAM_RESOURCE_UI,
  SHOW_RETIRED_RESOURCE_CATALOG_UI,
} from 'src/utils/feature-flags';

import { getTypeColors, getTypeDefinition } from './helpers';
import TYPE_BANNER_COPY from './type-banner-copy.json';
import { TypeBannerProps } from './types';

// A skewed tab with a white outline. The shape is drawn on ::before so the
// text stays upright, and fills the label's full height.
const Label = ({ bg, children }: { bg: string; children: React.ReactNode }) => (
  <Flex
    alignItems='center'
    position='relative'
    zIndex={0}
    mx={2}
    px={4}
    py={2}
    color='white'
    fontSize='sm'
    fontWeight='semibold'
    lineHeight={1.5}
    textTransform='uppercase'
    whiteSpace='nowrap'
    _before={{
      content: '""',
      position: 'absolute',
      inset: 0,
      zIndex: -1,
      bg,
      boxShadow: '0 0 0 5px white',
      transform: 'skew(-12deg)',
    }}
  >
    {children}
  </Flex>
);

const TypeBanner: React.FC<TypeBannerProps> = ({
  label,
  type,
  isNiaidFunded,
  creativeWorkStatus,
  isProgramCollection,
  pl,
  children,
  ...props
}) => {
  // Gated behind SHOW_RETIRED_RESOURCE_CATALOG_UI until approved for production.
  const isRetired =
    SHOW_RETIRED_RESOURCE_CATALOG_UI &&
    type === 'ResourceCatalog' &&
    creativeWorkStatus === 'Retired';
  // Gated behind SHOW_PROGRAM_RESOURCE_UI until approved for production.
  const showProgramCollection =
    SHOW_PROGRAM_RESOURCE_UI && !!isProgramCollection;
  const colors = getTypeColors(type, {
    isRetired,
    isProgramCollection: showProgramCollection,
  });
  const definition = getTypeDefinition(type, {
    isProgramCollection: showProgramCollection,
  });

  return (
    <Flex flexWrap='wrap' w='100%' bg={colors.banner} {...props}>
      {/* Clips each label's outline to its slanted sides. */}
      <Flex overflow='hidden' px={{ base: 2, lg: 4 }} pl={pl}>
        <Label bg={colors.label}>
          <Tooltip content={definition} disabled={!definition}>
            {/* Without a type (e.g. while a card loads), keep the label's
            footprint but hide its text. */}
            <Span visibility={type ? 'visible' : 'hidden'}>
              {showProgramCollection
                ? TYPE_BANNER_COPY.programCollection
                : label || TYPE_BANNER_COPY.unknownType}
            </Span>
          </Tooltip>
        </Label>
        {isNiaidFunded && (
          // White text needs a dark fill, so on the light retired and data
          // collection banners this label borrows the type label's.
          <Label
            bg={
              isRetired || type === 'DataCollection'
                ? colors.label
                : colors.banner
            }
          >
            {GLOBAL_COPY.niaidFunded.label}
          </Label>
        )}
      </Flex>
      {children}
    </Flex>
  );
};

export default TypeBanner;
