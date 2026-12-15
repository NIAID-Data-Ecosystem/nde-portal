import { Table } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import { formatText } from 'src/components/rich-text';
import { FormattedResource } from 'src/utils/api/types';
import { getSchemaLabel } from 'src/utils/schema-definitions';

const COPY = RESOURCES_COPY.overview.collectionSize;

interface ResourceCatalogCollectionProps {
  collectionSize?: FormattedResource['collectionSize'];
}

export const ResourceCatalogCollection = ({
  collectionSize,
}: ResourceCatalogCollectionProps) => {
  if (!collectionSize) return <></>;

  const collectionSizeRows = collectionSize
    .map(collection => {
      let valueText = COPY.unknownValue;
      let value = 0;
      if (collection?.minValue) {
        value = collection.minValue;
        valueText = formatText(COPY.minValue, {
          value: collection.minValue.toLocaleString(),
        });
      } else if (collection?.maxValue) {
        value = collection.maxValue;

        valueText = formatText(COPY.maxValue, {
          value: collection.maxValue.toLocaleString(),
        });
      } else if (collection?.value) {
        value = collection.value;
        valueText = collection.value.toLocaleString();
      }

      return { value, valueText, unitText: collection?.unitText };
    })
    .filter(collection => collection.unitText)
    .sort((a, b) => b.value - a.value);

  return (
    <Table.ScrollArea rounded='md' borderWidth='1px' maxHeight='200px'>
      <Table.Root
        size='sm'
        colorPalette='gray'
        variant='outline'
        stickyHeader
        showColumnBorder
      >
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader textAlign='end'>
              {COPY.columns.quantity}
            </Table.ColumnHeader>
            <Table.ColumnHeader textTransform='none'>
              {getSchemaLabel('collectionSize.unitText', {
                type: 'ResourceCatalog',
                casing: 'title',
              })}
            </Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {collectionSizeRows.map((collection, idx) => {
            return (
              <Table.Row key={idx}>
                <Table.Cell textAlign='end'>{collection?.valueText}</Table.Cell>
                <Table.Cell>{collection?.unitText}</Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Table.ScrollArea>
  );
};
