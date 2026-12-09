import { Button, ButtonProps } from '@chakra-ui/react';
import { FaBookmark, FaRegBookmark } from 'react-icons/fa6';

import BOOKMARK_BUTTONS_COPY from './bookmark-buttons-copy.json';

export const BookmarkButton: React.FC<
  ButtonProps & {
    isFavorited: boolean;
  }
> = ({ children, colorPalette = 'primary', isFavorited, onClick, ...rest }) => {
  return (
    <Button
      colorPalette={colorPalette}
      onClick={onClick}
      size='sm'
      variant='ghost'
      {...rest}
    >
      {isFavorited ? <FaBookmark /> : <FaRegBookmark />}
      {children ||
        (isFavorited
          ? BOOKMARK_BUTTONS_COPY.button.saved
          : BOOKMARK_BUTTONS_COPY.button.save)}
    </Button>
  );
};
