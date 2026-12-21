import { Icon, IconButton, IconButtonProps, Text } from '@chakra-ui/react';
import { FaChartPie } from 'react-icons/fa6';
import { formatText, RichText } from 'src/components/rich-text';

import FILTERS_COPY from '../filters-copy.json';

export const FiltersDisclaimer = () => {
  return (
    <Text
      fontSize='sm'
      lineHeight='moderate'
      textAlign='start'
      // The copy puts a space either side of each icon, so the margins only
      // top it up to the original gap.
      _icon={{ verticalAlign: 'baseline', mx: 0.5 }}
    >
      <RichText
        text={FILTERS_COPY.chartToggle.disclaimer}
        components={{
          inactiveIcon: <Icon as={FaChartPie} color='gray.500' />,
          activeIcon: <Icon as={FaChartPie} color='secondary.500' />,
        }}
      />
    </Text>
  );
};

export const FiltersChartToggle = ({
  isActive,
  name,
  onClick,
  ...props
}: {
  isActive: boolean;
  name: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
} & Omit<IconButtonProps, 'onClick' | 'aria-label'>) => {
  return (
    <IconButton
      aria-label={formatText(
        isActive
          ? FILTERS_COPY.chartToggle.removeLabel
          : FILTERS_COPY.chartToggle.addLabel,
        { name },
      )}
      variant='surface'
      size='sm'
      onClick={onClick}
      colorPalette={isActive ? 'secondary' : 'gray'}
      color='colorPalette.500'
      my={0.5}
      {...props}
    >
      <FaChartPie />
    </IconButton>
  );
};
