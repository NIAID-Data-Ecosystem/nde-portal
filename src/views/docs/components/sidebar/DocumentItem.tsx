import {
  Box,
  Flex,
  Icon,
  IconButton,
  List,
  SkeletonText,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import KNOWLEDGE_CENTER_COPY from 'configs/content/knowledge-center.json';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';
import { FaAngleDown, FaAngleRight } from 'react-icons/fa6';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';

import { MAX_HEADING_DEPTH } from '../../constants';
import type { ContentHeading, DocumentItemProps } from '../../types';
import { extractMarkdownHeadings } from '../../utils/markdown';
import { TocItem } from './TocItem';

export const DocumentItem = ({
  item,
  selectedSlug,
  colorPalette,
  loading,
  activePageSlug,
}: DocumentItemProps) => {
  const isSelected = selectedSlug === item.slug;
  const bg = isSelected ? `${colorPalette}.100` : 'transparent';
  const color = isSelected ? `${colorPalette}.600` : 'text.body';

  // Extract section and subsection names from description
  const tocItems: ContentHeading[] = item.description
    ? extractMarkdownHeadings(item.description, MAX_HEADING_DEPTH)
    : [];

  const hasToc = tocItems.length > 0;

  // Expand only if this is the selected page
  const [isExpanded, setIsExpanded] = useState(isSelected);

  // Update expansion state when activePageSlug changes (force collapse all except active)
  useEffect(() => {
    setIsExpanded(isSelected);
  }, [isSelected, activePageSlug]);

  return (
    <List.Item w='100%' display='flex' flexDirection='column'>
      <Flex w='100%' alignItems='center'>
        <Link
          asChild
          // Navigation row, not prose: no underline, and the colour is set here
          // rather than by the link's (visited) states.
          variant='unstyled'
          display='flex'
          flex={1}
          fontSize='sm'
          px={8}
          py={1}
          lineHeight='tall'
          color={color}
          bg={bg}
          // While loading the item name is hidden by the skeleton, so give the
          // link an accessible name to satisfy link-name.
          aria-label={loading ? GLOBAL_COPY.status.loading : undefined}
          _hover={{
            bg: isSelected ? bg : 'blackAlpha.50',
            borderRadius: 'sm',
          }}
        >
          <NextLink href={item.href}>
            <SkeletonText loading={loading} width={loading ? '75%' : '100%'}>
              {item.name}
            </SkeletonText>
          </NextLink>
        </Link>
        <Box
          w='40px'
          display='flex'
          justifyContent='center'
          alignItems='center'
          mr={2}
        >
          {hasToc && !loading && (
            <IconButton
              aria-label={formatText(
                isExpanded
                  ? KNOWLEDGE_CENTER_COPY.sidebar.sections.collapseAriaLabel
                  : KNOWLEDGE_CENTER_COPY.sidebar.sections.expandAriaLabel,
                { name: item.name },
              )}
              aria-expanded={isExpanded}
              size='sm'
              variant='ghost'
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Icon as={isExpanded ? FaAngleDown : FaAngleRight} boxSize={4} />
            </IconButton>
          )}
        </Box>
      </Flex>
      {/* Table of contents (TOC) items (sections and subsections): only render depth 2 items, their children will be nested */}
      {hasToc && isExpanded && (
        <List.Root ps={0} mt={1}>
          {tocItems
            .filter(tocItem => tocItem.depth === 2)
            .map((tocItem, idx) => (
              <TocItem
                key={idx}
                tocItem={tocItem}
                pageSlug={item.slug as string}
                indent={4}
                parentTocItems={tocItems}
                isParentSelected={isSelected}
                activePageSlug={activePageSlug}
              />
            ))}
        </List.Root>
      )}
    </List.Item>
  );
};
