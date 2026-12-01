import { Flex, NativeSelect } from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import { formatText } from 'src/components/rich-text';

import { ChartType } from '../../types';

export const ChartTypePicker = (props: {
  value: ChartType;
  options: ChartType[];
  onChange: (next: ChartType) => void;
  disabled?: boolean;
  /** Name of the chart this picker controls, for an accessible label. */
  label?: string;
}) => {
  return (
    <Flex justifyContent='flex-end'>
      <NativeSelect.Root size='xs' disabled={props.disabled}>
        {/* On the Field, not the Root: the Root is a plain div, so a label there names nothing. */}
        <NativeSelect.Field
          aria-label={
            props.label
              ? formatText(SEARCH_COPY.visualSummary.chart.typeAriaLabel, {
                  label: props.label,
                })
              : SEARCH_COPY.visualSummary.chart.typeAriaLabelFallback
          }
          width='unset'
          value={props.value}
          onChange={e => props.onChange(e.target.value as ChartType)}
          style={{ textTransform: 'capitalize' }}
        >
          {props.options.map(o => (
            <option key={o} value={o}>
              {formatText(SEARCH_COPY.visualSummary.chart.typeOption, {
                type: o,
              })}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
    </Flex>
  );
};
