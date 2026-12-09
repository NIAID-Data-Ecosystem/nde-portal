import {
  Box,
  Flex,
  Heading,
  HeadingProps,
  HStack,
  Icon,
  IconButton,
  IconButtonProps,
  IconProps,
} from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import { FaExpand, FaXmark } from 'react-icons/fa6';
import Tooltip from 'src/components/tooltip';

interface CardHeaderProps {
  label: string;
  hasEmptyData: boolean;
  isActive: boolean;
  onExpand: () => void;
  onRemove: () => void;
}

export const VisualizationCardHeading = ({
  label,
}: HeadingProps & { label: string }) => {
  return (
    <Heading as='h2' fontSize='xs' fontWeight='semibold' lineClamp={1}>
      {label}
    </Heading>
  );
};

export const VisualizationCardIconButton = ({
  icon,
  ariaLabel,
  tooltipContent,
  onClick,
}: Omit<IconButtonProps, 'aria-label' | 'as' | 'icon'> & {
  ariaLabel: string;
  tooltipContent: string;
  icon: React.ReactElement<IconProps>;
}) => {
  return (
    <Tooltip content={tooltipContent}>
      <IconButton
        aria-label={ariaLabel}
        onClick={onClick}
        variant='ghost'
        cursor='pointer'
        colorPalette='gray'
        size='xs'
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
};

export const CardHeader = ({
  label,
  hasEmptyData,
  isActive,
  onExpand,
  onRemove,
}: CardHeaderProps) => {
  return (
    <Flex mb={2} justify='space-between' align='center' lineHeight='shorter'>
      <VisualizationCardHeading label={label} />
      <HStack gap={2}>
        {!hasEmptyData && (
          <VisualizationCardIconButton
            ariaLabel={SEARCH_COPY.visualSummary.chart.expandAriaLabel}
            tooltipContent={SEARCH_COPY.visualSummary.chart.expandTooltip}
            icon={<Icon as={FaExpand} />}
            onClick={onExpand}
            disabled={!isActive}
          />
        )}
        <VisualizationCardIconButton
          ariaLabel={SEARCH_COPY.visualSummary.chart.removeAriaLabel}
          tooltipContent={SEARCH_COPY.visualSummary.chart.removeTooltip}
          icon={<Icon as={FaXmark} />}
          onClick={onRemove}
          disabled={!isActive}
        />
      </HStack>
    </Flex>
  );
};
