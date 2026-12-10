import { Button, Flex, Text } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import React from 'react';
import { formatText, pluralForm, RichText } from 'src/components/rich-text';
import { OntologyLineageItemWithCounts } from 'src/views/ontology-browser/types';

interface PaginationProps {
  hasMore: boolean;
  disabled: boolean;
  loading: boolean;
  // The current node being displayed.
  node: OntologyLineageItemWithCounts;
  // The total number of possible children for the node.id.
  numChildrenDisplayed: number;
  // Callback to load more children
  onShowMore: () => void;
  // The total number of children regardless of view settings (impacted by pagination).
  totalElements: number;
}

export const Pagination = ({
  hasMore,
  disabled,
  loading,
  node,
  numChildrenDisplayed,
  onShowMore,
  totalElements,
}: PaginationProps) => {
  return (
    <Flex
      ml={4}
      pl={10}
      pr={4}
      flexDirection='row'
      alignItems='baseline'
      flex={1}
      fontSize='xs'
      lineHeight='shorter'
    >
      <Text>
        <RichText
          text={pluralForm(
            ONTOLOGY_BROWSER_COPY.tree.pagination.status,
            totalElements,
          )}
          values={{
            displayed: numChildrenDisplayed,
            total: totalElements.toLocaleString(),
            label: node.label,
            taxonId: node.taxonId,
          }}
          components={{ nodeName: <Text as='span' fontWeight='semibold' /> }}
        />
      </Text>
      {hasMore && (
        <Button
          // While loading, v3 hides the label with `visibility: hidden`, which
          // drops it from the accessible name (v2 only faded it).
          aria-label={formatText(
            ONTOLOGY_BROWSER_COPY.tree.pagination.showMoreAriaLabel,
            { label: node.label },
          )}
          disabled={disabled}
          loading={loading}
          size='sm'
          variant='unstyled'
          underline
          onClick={onShowMore}
          fontSize='inherit'
          mx={2}
        >
          {GLOBAL_COPY.toggles.showMore}
        </Button>
      )}
    </Flex>
  );
};
