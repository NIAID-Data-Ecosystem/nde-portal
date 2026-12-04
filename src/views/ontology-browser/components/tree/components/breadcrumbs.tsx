import { Button, Flex, HStack, Icon, IconButton } from '@chakra-ui/react';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import { FaAngleRight, FaEllipsis } from 'react-icons/fa6';
import Tooltip from 'src/components/tooltip';

import { OntologyLineageItemWithCounts } from '../../../types';

/**
 * OntologyTreeBreadcrumbs
 *
 * A component that displays a breadcrumb-style navigation for the ontology tree.
 * - Shows the lineage of ontology lineageNodes as clickable buttons.
 * - Allows navigation to a specific node by clicking on its label.
 * - Includes a "Show parent" button to navigate to higher-level parent lineageNodes.
 * - Dynamically updates the view based on the selected node index.
 *
 * Props:
 * @param margin: number - The left margin for the breadcrumbs.
 * @param lineageNodes: OntologyLineageItemWithCounts[] - The lineage nodes to display.
 * @param showFromIndex: number - The index of the selected node in the lineage.
 * @param updateShowFromIndex: (index: number) => void - Function to update the selected node index.
 */
export const OntologyTreeBreadcrumbs = ({
  lineageNodes,
  showFromIndex,
  updateShowFromIndex,
}: {
  lineageNodes: OntologyLineageItemWithCounts[];
  showFromIndex: number;
  updateShowFromIndex: (index: number) => void;
}) => {
  return (
    <>
      {/*
      Render the lineage nodes as clickable buttons with an arrow divider.
      - The buttons display the label of each node.
      - Clicking on a button updates the selected node index.
      */}
      <HStack
        alignItems='center'
        borderColor='gray.200'
        px={4}
        py={2}
        pl={4}
        flexWrap='wrap'
        gap={0}
      >
        {lineageNodes.map((node, index) => (
          // Each crumb and its chevron wrap as one unit, so a chevron never
          // starts a line on its own.
          <Flex key={node.id} alignItems='center'>
            {/* v3's `xs` is v2's `sm` (32px). */}
            <Button
              colorPalette='gray'
              variant='ghost'
              size='xs'
              px={1}
              _hover={{ textDecoration: 'underline' }}
              // Update the selected node index when clicked
              onClick={() => updateShowFromIndex(index)}
            >
              {node.label}
            </Button>
            {/* Rendered by hand rather than via HStack's `separator`, which
                would give the icon a separator's border. */}
            {index < lineageNodes.length - 1 && (
              <Icon as={FaAngleRight} color='gray.400' boxSize={3} />
            )}
          </Flex>
        ))}
      </HStack>
      {/*
      Include a "Show parent" button to navigate to higher-level parent lineageNodes.
      - The button updates the selected node index to show the parent node.
      - The button is disabled when the selected node is the root node.
      */}
      <Tooltip content={ONTOLOGY_BROWSER_COPY.tree.showParent.label}>
        <Flex
          alignItems='center'
          borderY='0.25px solid'
          borderColor='gray.200'
          px={4}
          py={2}
          pl={4}
          onClick={() => {
            updateShowFromIndex(showFromIndex < 1 ? 0 : showFromIndex - 1);
          }}
          cursor='pointer'
          _hover={{
            bg: 'blackAlpha.100',
          }}
        >
          <IconButton
            aria-label={ONTOLOGY_BROWSER_COPY.tree.showParent.label}
            variant='ghost'
            colorPalette='gray'
            size='xs'
            color='currentColor'
            justifyContent='flex-start'
            px={2}
          >
            <FaEllipsis />
          </IconButton>
        </Flex>
      </Tooltip>
    </>
  );
};
