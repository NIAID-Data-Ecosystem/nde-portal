import { Switch } from '@chakra-ui/react';
import React from 'react';

import FILTERS_COPY from '../filters-copy.json';
import { FilterSelectionStyle } from '../types';

/*
[COMPONENT INFO]:
Switches every filter between the two selection designs while the team
compares them (SHOW_FILTER_SELECTION_TAG_OPTION).
*/
export const FiltersSelectionStyleSwitch = ({
  value,
  onChange,
  colorPalette,
}: {
  value: FilterSelectionStyle;
  onChange: (value: FilterSelectionStyle) => void;
  colorPalette?: string;
}) => (
  <Switch.Root
    size='sm'
    colorPalette={colorPalette}
    checked={value === 'tag'}
    onCheckedChange={e => onChange(e.checked ? 'tag' : 'text')}
  >
    <Switch.HiddenInput />
    <Switch.Control>
      <Switch.Thumb />
    </Switch.Control>
    <Switch.Label fontSize='xs' fontWeight='normal'>
      {FILTERS_COPY.sidebar.selectionTagSwitch}
    </Switch.Label>
  </Switch.Root>
);
