import { Button, Flex, Text } from '@chakra-ui/react';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import { RichText } from 'src/components/rich-text';
import { OntologyLineageItemWithCounts } from 'src/views/ontology-browser/types';

interface WarningProps {
  // The current node being displayed.
  node: OntologyLineageItemWithCounts;
  // Callback to show hidden children
  onClick: () => void;
}

export const Warning = ({ node, onClick }: WarningProps) => {
  return (
    <Flex
      ml={4}
      pl={10}
      pr={4}
      flexDirection='column'
      alignItems='flex-start'
      lineHeight='shorter'
    >
      <Text pr={4}>
        <RichText
          text={ONTOLOGY_BROWSER_COPY.tree.hiddenChildren.body}
          values={{ label: node.label, taxonId: node.taxonId }}
          components={{ nodeName: <Text as='span' fontWeight='semibold' /> }}
        />{' '}
      </Text>
      {/* Button to update config to show hidden dataset */}
      <Button
        variant='unstyled'
        underline
        color='yellow.700'
        size='sm'
        onClick={onClick}
        fontSize='inherit'
      >
        {ONTOLOGY_BROWSER_COPY.tree.hiddenChildren.showLabel}
      </Button>
    </Flex>
  );
};
