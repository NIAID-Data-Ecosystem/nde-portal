/**
 * The bookmark controls as they appear inside instructions ("use the bookmark
 * icon…", "use the Save button…"), so the copy shows what the user will see.
 * Used by the welcome and saved pages.
 */

import { Icon, IconProps, Text } from '@chakra-ui/react';
import { ReactNode } from 'react';
import { FaRegBookmark } from 'react-icons/fa6';

/** The bookmark icon, sized and aligned to sit in a line of text. */
export const BookmarkInlineIcon = (props: IconProps) => (
  <Icon
    as={FaRegBookmark}
    aria-hidden='true'
    verticalAlign='-0.15em'
    strokeWidth='20'
    {...props}
  />
);

/** A Save button's label in a sentence: its icon and word, kept on one line. */
export const SaveButtonLabel = ({ children }: { children: ReactNode }) => (
  <Text as='span' fontWeight='semibold' whiteSpace='nowrap'>
    <BookmarkInlineIcon stroke='currentColor' /> {children}
  </Text>
);
