import { chakra, Icon, Link, Portal, Text, TextProps } from '@chakra-ui/react';
import React, { useId } from 'react';
import { FaInfo } from 'react-icons/fa6';
import { formatText } from 'src/components/rich-text';
import type { TooltipProps } from 'src/components/tooltip';
import Tooltip from 'src/components/tooltip';

import INFO_LABEL_COPY from './info-label-copy.json';

export interface InfoLabelProps extends TextProps {
  children?: string;
  label?: string;
  /** Renders the label text as a link. */
  href?: string;
  tooltipProps?: Omit<TooltipProps, 'children'>;
  iconProps?: Omit<React.ComponentProps<typeof Icon>, 'children'>;
  /**
   * For a label inside another control (an accordion trigger, a button): the
   * id to give the tooltip's text, for that control's `aria-describedby`. The
   * icon then stays a plain icon, since a button can't sit inside another.
   */
  descriptionId?: string;
}

export const InfoIcon = (
  props: Omit<React.ComponentProps<typeof Icon>, 'children'> & {
    disabled?: boolean;
  },
) => (
  <Icon
    as={FaInfo}
    className='tooltip-icon'
    boxSize={3.5}
    border='1px solid'
    borderRadius='full'
    color='gray.500'
    mx={1}
    mt='-0.5rem'
    p={0.5}
    {...props}
  />
);

export const InfoLabel: React.FC<InfoLabelProps> = ({
  children,
  label,
  href,
  tooltipProps,
  iconProps,
  descriptionId,
  ...textProps
}) => {
  const content = tooltipProps?.content ?? '';
  const disabled = !tooltipProps || !content || tooltipProps.disabled;
  const text = label || children;
  const ownDescriptionId = useId();

  const icon = tooltipProps && content && (
    <InfoIcon disabled={tooltipProps?.disabled} {...iconProps} />
  );
  // Hover opens the tooltip from anywhere on the label, but only a focusable
  // element reaches keyboard and screen-reader users: the icon is a button,
  // described by the tooltip's text (a hidden copy, as the tooltip itself only
  // mounts while open).
  const isIconButton = !disabled && !descriptionId;

  return (
    <>
      <Tooltip {...tooltipProps} content={content} disabled={disabled}>
        <Text
          fontSize='sm'
          color='text.body'
          userSelect='none'
          alignItems='center'
          w='fit-content'
          cursor={disabled ? 'auto' : 'pointer'}
          _hover={{
            '& .tooltip-icon': {
              bg: disabled ? 'auto' : 'blue.100',
              color: disabled ? 'gray.500' : 'blue.500',
            },
          }}
          {...textProps}
        >
          {/* [chakra-to-do]: might want to replace with interactive option */}
          {href ? (
            <Link href={href} color='gray.700'>
              {text}
            </Link>
          ) : (
            text
          )}
          {isIconButton ? (
            <chakra.button
              type='button'
              aria-label={
                text
                  ? formatText(INFO_LABEL_COPY.trigger.ariaLabel, {
                      label: text,
                    })
                  : INFO_LABEL_COPY.trigger.ariaLabelFallback
              }
              aria-describedby={ownDescriptionId}
              display='inline'
              verticalAlign='baseline'
              bg='transparent'
              border='none'
              p={0}
              m={0}
              color='inherit'
              font='inherit'
              cursor='inherit'
              _focusVisible={{
                outline: '2px solid',
                outlineColor: 'blue.500',
                outlineOffset: '1px',
                borderRadius: 'full',
              }}
            >
              {icon}
            </chakra.button>
          ) : (
            icon
          )}
        </Text>
      </Tooltip>
      {!disabled && (
        // In a portal, so it never affects the label's layout or nesting.
        <Portal>
          <chakra.span hidden id={descriptionId ?? ownDescriptionId}>
            {content}
          </chakra.span>
        </Portal>
      )}
    </>
  );
};
