import { Flex, FlexProps, Icon, Span } from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import React from 'react';
import { FaComputer } from 'react-icons/fa6';
import { formatText } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';
import { operatingSystemIcons } from 'src/utils/helpers/operating-system-icons';

interface OperatingSystemProps extends FlexProps {
  data: string[];
}

const OperatingSystems: React.FC<OperatingSystemProps> = ({ data }) => {
  return (
    <Flex whiteSpace='nowrap' alignItems='start'>
      {data.map(item => {
        const osIcon = operatingSystemIcons.find(obj => obj.os === item)?.icon;

        return (
          <Tooltip
            key={`${item}`}
            content={formatText(SEARCH_COPY.resultCard.operatingSystemTooltip, {
              os: item,
            })}
          >
            {/* The tooltip trigger is `asChild` and hands its child a ref, which
            react-icons can't take, so wrap the icon in an element. */}
            <Span display='flex' mr={2}>
              <Icon as={osIcon ?? FaComputer} />
            </Span>
          </Tooltip>
        );
      })}
    </Flex>
  );
};

export default OperatingSystems;
