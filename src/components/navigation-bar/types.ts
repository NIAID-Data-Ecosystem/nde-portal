import { IconType } from 'react-icons';

export interface NavigationItem {
  label: string;
  description?: string;
  icon?: IconType;
  isExternal?: boolean;
  href?: string;
  onClick?: () => void;
  isOpen?: boolean;
}

export interface NavigationRoute {
  page: string;
}

export interface NavigationSection {
  label: string;
  page?: string;
  routes?: NavigationRoute[];
}

export interface Navigation {
  primary: NavigationSection[];
  /** The signed-in user's menu: its fallback label and its links. */
  account: NavigationSection;
}

export interface TransformedNavigationDropdown extends NavigationItem {
  env?: string[];
  href?: string;
  routes?: TransformedNavigationDropdown[];
}
