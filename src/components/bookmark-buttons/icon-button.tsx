import { Icon, IconButton, IconButtonProps } from '@chakra-ui/react';
import { FaBookmark, FaRegBookmark } from 'react-icons/fa6';

import Tooltip from '../tooltip';
import BOOKMARK_BUTTONS_COPY from './bookmark-buttons-copy.json';

export const BookmarkIconButton: React.FC<
  Omit<IconButtonProps, 'aria-label'> & {
    isFavorited: boolean;
    'aria-label'?: IconButtonProps['aria-label'];
  }
> = ({ isFavorited, onClick, 'aria-label': ariaLabel, ...props }) => {
  const label =
    ariaLabel ||
    (isFavorited
      ? BOOKMARK_BUTTONS_COPY.iconButton.removeAriaLabel
      : BOOKMARK_BUTTONS_COPY.iconButton.saveAriaLabel);

  return (
    <Tooltip content={label}>
      <IconButton
        aria-label={label}
        onClick={onClick}
        variant='ghost'
        size='xs'
        colorPalette='niaid'
        rounded='full'
        {...props}
      >
        <Icon
          as={isFavorited ? FaBookmark : FaRegBookmark}
          fill={isFavorited ? 'link' : 'text.placeholder'}
          p={0.25}
        />
      </IconButton>
    </Tooltip>
  );
};
