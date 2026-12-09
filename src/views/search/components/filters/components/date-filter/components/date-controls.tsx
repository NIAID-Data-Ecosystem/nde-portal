import { Checkbox, Flex, Text } from '@chakra-ui/react';
import React from 'react';
import { formatText, pluralForm } from 'src/components/rich-text';
import { formatNumber } from 'src/utils/helpers';

import FILTERS_COPY from '../../../filters-copy.json';
import { FilterItem } from '../../../types';
import { DatePicker } from './date-picker';

interface DateControlsProps {
  colorPalette: string;
  selectedDates: string[];
  resourcesWithNoDate: FilterItem[];
  onDateSelect: (dates: string[]) => void;
  onResetFilter: () => void;
}

export const DateControls: React.FC<DateControlsProps> = ({
  colorPalette,
  selectedDates,
  resourcesWithNoDate,
  onDateSelect,
  onResetFilter,
}) => {
  const handleToggleNoDateResources = () => {
    let updatedDates = [...selectedDates];

    // If toggled when no selection is made, show only resources with dates
    if (selectedDates.length === 0) {
      updatedDates.push('_exists_');
    }
    // If toggled when resources with dates is showing, remove this filter
    else if (selectedDates.includes('_exists_')) {
      updatedDates = selectedDates.filter(d => !d.includes('_exists_'));
    }
    // User toggles to include/exclude resources with no dates
    else {
      if (updatedDates.includes('-_exists_')) {
        updatedDates = selectedDates.filter(d => !d.includes('-_exists_'));
      } else {
        updatedDates.push('-_exists_');
      }
    }

    onDateSelect(updatedDates);
  };

  const noDateTotal = resourcesWithNoDate[0]?.count ?? 0;
  const noDateCount =
    resourcesWithNoDate.length && resourcesWithNoDate[0].count
      ? formatNumber(resourcesWithNoDate[0].count)
      : '';

  const isNoDateCheckboxChecked =
    selectedDates.length === 0 || selectedDates.includes('-_exists_');

  return (
    <Flex bg='secondary.50' flexDirection='column' px={4} py={2} gap={4}>
      <DatePicker
        colorPalette={colorPalette}
        selectedDates={selectedDates}
        handleSelectedFilter={onDateSelect}
        resetFilter={onResetFilter}
      />
      {/* Checkbox to toggle items with/without dates. Default behavior shows all resources. */}
      <Checkbox.Root
        onCheckedChange={handleToggleNoDateResources}
        disabled={!resourcesWithNoDate.length}
        checked={isNoDateCheckboxChecked}
      >
        <Checkbox.HiddenInput />
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <Checkbox.Label>
          {formatText(
            pluralForm(FILTERS_COPY.dateFilter.includeNoDate, noDateTotal),
            { count: noDateCount },
          )}
        </Checkbox.Label>
      </Checkbox.Root>
    </Flex>
  );
};
