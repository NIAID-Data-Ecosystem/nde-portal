import { Grid, GridItem, VStack } from '@chakra-ui/react';
import React from 'react';
import type { FormattedResource } from 'src/utils/api/types';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import { ContentHeader } from '../section';
import { RelatedResourceBlock } from './components/block';
import { RelatedResourceSectionWrapper } from './components/section';

// Adding trailing comma explicitly tells TypeScript that this is not JSX but rather a generic declaration
const hasValidProperties = <T,>(
  items: Array<T | null | undefined> | null | undefined,
  properties: (keyof T)[],
) => {
  return (
    Array.isArray(items) &&
    items.some(item => properties.some(prop => Boolean(item?.[prop])))
  );
};

export const RelatedResources = ({
  data,
}: {
  data?: Pick<
    FormattedResource,
    '@type' | 'hasPart' | 'isBasisFor' | 'isPartOf' | 'isRelatedTo'
  >;
}) => {
  const type = data?.['@type'] || 'Dataset';
  // Headings are Title Case; the scroll regions' aria-labels, sentence case.
  const heading = (property: string) =>
    getSchemaLabel(property, { type, casing: 'title' });
  const regionLabel = (property: string) =>
    getSchemaLabel(property, { type, casing: 'sentence' });

  const hasIsBasisFor = hasValidProperties(data?.isBasisFor, [
    'doi',
    'identifier',
    'name',
    'url',
  ]);
  const hasIsRelatedTo = hasValidProperties(data?.isRelatedTo, [
    'identifier',
    'name',
    'url',
  ]);

  const hasIsPartOf = hasValidProperties(data?.isPartOf, [
    'identifier',
    'name',
    'url',
  ]);

  const hasHasPart = hasValidProperties(data?.hasPart, [
    'identifier',
    'name',
    'url',
  ]);
  return (
    <VStack className='related-resource' gap={6}>
      {/* Side-by-side: isBasisFor | isRelatedTo  */}
      {(hasIsBasisFor || hasIsRelatedTo) && (
        <Grid
          gridAutoFlow={{ base: 'row', xl: 'column' }}
          templateRows='auto 1fr'
          templateColumns={{
            base: 'repeat(auto-fit, minmax(350px, 1fr))',
            xl: 'repeat(auto-fit, minmax(300px, 1fr))',
          }}
          rowGap={{ base: 4, xl: 2 }}
          columnGap={{ base: 4, xl: 6 }}
          width='100%'
          alignItems='stretch'
        >
          {/* Is Basis For Content */}
          {hasIsBasisFor && (
            <>
              <GridItem colSpan={1}>
                <ContentHeader
                  title={heading('isBasisFor')}
                  subtitle={getSchemaDefinition('isBasisFor', { type })}
                />
              </GridItem>
              <GridItem colSpan={1}>
                <RelatedResourceSectionWrapper
                  regionLabel={regionLabel('isBasisFor')}
                >
                  {data?.isBasisFor?.map((item, index) => (
                    <RelatedResourceBlock
                      key={`isBasisFor-${
                        item['name'] || item['identifier'] || ''
                      }-${index}`}
                      data={item}
                    />
                  ))}
                </RelatedResourceSectionWrapper>
              </GridItem>
            </>
          )}

          {/* Is Related To Content */}
          {hasIsRelatedTo && (
            <>
              <GridItem colSpan={1}>
                <ContentHeader
                  title={heading('isRelatedTo')}
                  subtitle={getSchemaDefinition('isRelatedTo', { type })}
                />
              </GridItem>
              <GridItem colSpan={1}>
                <RelatedResourceSectionWrapper
                  regionLabel={regionLabel('isRelatedTo')}
                >
                  {data?.isRelatedTo?.map((item, index) => (
                    <RelatedResourceBlock
                      key={`isRelatedTo-${
                        item['name'] || item['identifier'] || ''
                      }-${index}`}
                      data={item}
                    />
                  ))}
                </RelatedResourceSectionWrapper>
              </GridItem>
            </>
          )}
        </Grid>
      )}
      {/* Side-by-side: isPartOf | hasPartOf  */}
      {(hasIsPartOf || hasHasPart) && (
        <Grid
          gridAutoFlow={{ base: 'row', xl: 'column' }}
          templateRows='auto 1fr'
          templateColumns={{
            base: 'repeat(auto-fit, minmax(350px, 1fr))',
            xl: 'repeat(auto-fit, minmax(300px, 1fr))',
          }}
          rowGap={{ base: 4, xl: 2 }}
          columnGap={{ base: 4, xl: 6 }}
          width='100%'
          alignItems='stretch'
        >
          {/* Is Part Of Content */}
          {hasIsPartOf && (
            <>
              <GridItem colSpan={1} width='100%'>
                <ContentHeader
                  title={heading('isPartOf')}
                  subtitle={getSchemaDefinition('isPartOf', { type })}
                />
              </GridItem>
              <GridItem colSpan={1}>
                <RelatedResourceSectionWrapper
                  regionLabel={regionLabel('isPartOf')}
                >
                  {data?.isPartOf?.map((item, index) => (
                    <RelatedResourceBlock
                      key={`isPartOf-${
                        item['name'] || item['identifier'] || ''
                      }-${index}`}
                      data={item}
                    />
                  ))}
                </RelatedResourceSectionWrapper>
              </GridItem>
            </>
          )}

          {/* Is Related To Content */}
          {hasHasPart && (
            <>
              <GridItem colSpan={1}>
                <ContentHeader
                  title={heading('hasPart')}
                  subtitle={getSchemaDefinition('hasPart', { type })}
                />
              </GridItem>
              <GridItem colSpan={1}>
                <RelatedResourceSectionWrapper
                  regionLabel={regionLabel('hasPart')}
                >
                  {data?.hasPart?.map((item, index) => {
                    return (
                      <RelatedResourceBlock
                        key={`hasPart-${
                          item['name'] || item['identifier'] || ''
                        }-${index}`}
                        data={item}
                      />
                    );
                  })}
                </RelatedResourceSectionWrapper>
              </GridItem>
            </>
          )}
        </Grid>
      )}
    </VStack>
  );
};
