import { Flex, Icon, Menu, Portal, Text } from '@chakra-ui/react';
import KNOWLEDGE_CENTER_COPY from 'configs/content/knowledge-center.json';
import NextLink from 'next/link';
import { FaArrowsUpDown } from 'react-icons/fa6';

import { DEFAULT_COLOR_SCHEME } from '../../constants';
import type { SidebarMobileProps } from '../../types';

export const SidebarMobile = ({
  loading,
  menuTitle,
  sections,
  selectedSlug,
  colorPalette = DEFAULT_COLOR_SCHEME,
}: SidebarMobileProps) => {
  return (
    <Menu.Root positioning={{ sameWidth: true }}>
      <Flex bg='white'>
        <Menu.Trigger
          bg='blackAlpha.100'
          borderRadius='semi'
          // Not text.placeholder: phones have no hover to darken it, and it is
          // 2.2:1 on this background.
          color='text.body'
          mx={2}
          my={2}
          flex={1}
          disabled={loading || !sections?.length}
        >
          <Flex px={4} py={2} alignItems='center' justifyContent='center'>
            <Text as='span' fontSize='sm' flex={1} color='inherit'>
              {menuTitle || KNOWLEDGE_CENTER_COPY.sidebar.mobileMenuLabel}
            </Text>
            <Icon as={FaArrowsUpDown} />
          </Flex>
        </Menu.Trigger>
      </Flex>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            {!loading &&
              sections?.map(category => (
                <Menu.ItemGroup key={category.id}>
                  <Menu.ItemGroupLabel>{category.name}</Menu.ItemGroupLabel>
                  {category.items.map(item => {
                    if (!item?.slug) return null;
                    const isSelected = selectedSlug === item.slug;
                    return (
                      // Compose the link onto the Menu.Item so the `menuitem` role is on
                      // the anchor itself. Wrapping a Menu.Item in NextLink instead puts
                      // a bare <a> as a direct child of role="menu", which fails axe's
                      // `aria-required-children` (a menu may only contain menuitems).
                      <Menu.Item
                        key={item.id}
                        value={`${item.id}`}
                        pl={6}
                        fontSize='sm'
                        // Unselected items leave `bg` to the recipe: a style
                        // prop outranks its `_highlighted` background, which
                        // is the keyboard focus indicator.
                        color={isSelected ? `${colorPalette}.600` : undefined}
                        bg={isSelected ? `${colorPalette}.100` : undefined}
                        asChild
                      >
                        <NextLink href={item.href}>{item.name}</NextLink>
                      </Menu.Item>
                    );
                  })}
                </Menu.ItemGroup>
              ))}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
};
