import {
  Box,
  Flex,
  HStack,
  Stack,
  Table,
  Text,
  VisuallyHidden,
} from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import { useId } from 'react';
import { Link } from 'src/components/link';
import { ScrollContainer } from 'src/components/scroll-container';
import { ExampleOfWork } from 'src/utils/api/types';
import { isUrl, normalizeUrl } from 'src/utils/helpers';
import { getSchemaLabel } from 'src/utils/schema-definitions';

const COPY = RESOURCES_COPY.exampleOfWork;

// Only data collections have an example of work.
const label = (property: string, casing: 'title' | 'sentence' = 'title') =>
  getSchemaLabel(`exampleOfWork.${property}`, {
    type: 'DataCollection',
    casing,
  }) as string;

// A value's link target, if it is one: the value is shown as the API sent it,
// and only the href is normalized (a bare `www.` address gets `https://`).
// Anything that isn't then an absolute http(s) URL is shown as text.
const toUrl = (value?: string) => {
  if (!value) return undefined;
  const href = normalizeUrl(value);
  return isUrl(href) ? href : undefined;
};

export const ExampleOfWorkDisplay = ({
  additionalProperty,
  encodingFormat,
  schemaVersion,
}: ExampleOfWork) => {
  // Names the properties' scroll region.
  const propertiesLabelId = useId();

  const properties = Array.isArray(additionalProperty)
    ? additionalProperty
    : additionalProperty
    ? [additionalProperty]
    : [];

  const encodingFormats = Array.isArray(encodingFormat)
    ? encodingFormat
    : encodingFormat
    ? [encodingFormat]
    : [];
  return (
    <Stack mt={4} lineHeight='moderate' gap={4} fontSize='sm'>
      {schemaVersion && (
        <Box>
          <Text fontWeight='semibold' lineHeight='moderate' mb={0.5}>
            {label('schemaVersion')}
          </Text>
          <Link href={schemaVersion} isExternal>
            {schemaVersion}
          </Link>
        </Box>
      )}

      {encodingFormats.length > 0 && (
        <Box>
          <Text fontWeight='semibold' lineHeight='moderate' mb={0.5}>
            {label('encodingFormat')}
          </Text>
          <HStack
            gap={1}
            wrap='wrap'
            separator={
              <Text color='gray.400' mx={1} borderWidth={0} aria-hidden>
                |
              </Text>
            }
          >
            {encodingFormats.map((format, index) => (
              <Flex key={index}>
                {format.url ? (
                  <Link href={format.url} isExternal>
                    {format.name}
                  </Link>
                ) : (
                  <Text>{format.name}</Text>
                )}
              </Flex>
            ))}
          </HStack>
        </Box>
      )}

      {properties.length > 0 && (
        <Box>
          <Text
            id={propertiesLabelId}
            fontWeight='semibold'
            lineHeight='moderate'
            mb={0.5}
          >
            {label('additionalProperty')}
          </Text>

          <ScrollContainer
            // Keyboard users must be able to scroll the properties table, which
            // routinely overflows 400px and often holds no focusable content
            // (axe `scrollable-region-focusable`). Same treatment as the raw
            // metadata JSON viewer's scroll container. Focusable, so it is a
            // named region rather than zag's `presentation` root.
            tabIndex={0}
            role='region'
            aria-labelledby={propertiesLabelId}
            overflow='auto'
            maxHeight='400px'
            border='1px solid'
            borderColor='gray.100'
            borderRadius='semi'
            fontSize='sm'
            py={0}
          >
            <Table.Root size='sm' fontSize='sm'>
              <VisuallyHidden asChild>
                <caption>{label('additionalProperty', 'sentence')}</caption>
              </VisuallyHidden>
              {/* Header cells for screen readers only: collapsed to no height,
              with their text visually hidden, so the table looks as before. */}
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader p={0} borderWidth={0}>
                    <VisuallyHidden>
                      {label('additionalProperty.name')}
                    </VisuallyHidden>
                  </Table.ColumnHeader>
                  <Table.ColumnHeader p={0} borderWidth={0}>
                    <VisuallyHidden>
                      {label('additionalProperty.value')}
                    </VisuallyHidden>
                  </Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {properties.map((property, index) => (
                  <Table.Row key={index} lineHeight='moderate' fontSize='sm'>
                    <Table.Cell
                      fontSize='inherit'
                      fontWeight='medium'
                      borderRight='1px solid'
                      borderRightColor='primary.100'
                    >
                      {property.name ||
                        property.propertyID ||
                        COPY.unknownProperty}
                    </Table.Cell>
                    <Table.Cell fontSize='inherit' lineHeight='inherit'>
                      {toUrl(property.value) ? (
                        <Link href={toUrl(property.value)} isExternal>
                          {property.value}
                        </Link>
                      ) : (
                        <>{property.value || COPY.unknownValue}</>
                      )}
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </ScrollContainer>
        </Box>
      )}
    </Stack>
  );
};
