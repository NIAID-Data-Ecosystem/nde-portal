import { Flex } from '@chakra-ui/react';
import { SHOW_AI_ASSISTED_SEARCH } from 'src/utils/feature-flags';

import { Search } from '.';

/** Portal-wide dataset search, for `PageContainer`'s `searchBar` slot. */
export const SearchBarSection = () => (
  <Search.Wrapper>
    <Flex
      justifyContent='space-between'
      alignItems='baseline'
      flexWrap='wrap'
      gap={2}
    >
      {SHOW_AI_ASSISTED_SEARCH && <Search.AIToggle />}
      <Search.AdvancedSearchLink />
    </Flex>
    <Search.Input />
  </Search.Wrapper>
);
