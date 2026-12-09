import { HStack, StackSeparator, Text, VStack } from '@chakra-ui/react';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import { Link } from 'src/components/link';

import { OntologyLineageItemWithCounts } from '../types';

/**
 * OntologyBrowserHeader
 *
 * A component that displays the selected taxonomy term in the ontology browser.
 * - Shows the label of the selected node with a link to its external page.
 * - Provides a link to the taxonomy term.
 */
export const OntologyBrowserHeader = ({
  selectedNode,
}: {
  selectedNode?: OntologyLineageItemWithCounts | null;
}) => {
  return (
    <VStack
      alignItems='flex-start'
      fontSize='sm'
      lineHeight='moderate'
      gap={1}
      flex={1}
    >
      {selectedNode && (
        <>
          <Text fontWeight='normal'>
            {ONTOLOGY_BROWSER_COPY.selectedTerm.label}
          </Text>
          <HStack gap={2} separator={<StackSeparator borderColor='gray.200' />}>
            <Text as='span' fontWeight='medium'>
              {selectedNode.label}
            </Text>
            {/* <!--  Link to the external page for the selected taxonomy node. --> */}
            <Link
              href={`https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=${selectedNode.taxonId}`}
              isExternal
              _visited={{ color: 'inherit' }}
            >
              {ONTOLOGY_BROWSER_COPY.selectedTerm.ncbiLinkLabel}
            </Link>
          </HStack>
        </>
      )}
    </VStack>
  );
};
