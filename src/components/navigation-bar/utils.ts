import { SiteConfig } from '../page-container/types';
import { NavigationItem, TransformedNavigationDropdown } from './types';

// Helper function to filter navigation routes display based on the current environment (development, staging, production).
export function filterRoutesByEnv(
  navigation: TransformedNavigationDropdown[],
  environment: string,
): TransformedNavigationDropdown[] {
  if (!environment) {
    return navigation;
  }

  const filter = (
    routes: TransformedNavigationDropdown[],
  ): TransformedNavigationDropdown[] => {
    return routes
      .filter(route => {
        if (route.env && !route.env.includes(environment)) {
          return false;
        }
        return true;
      })
      .map(route => {
        if (route.routes) {
          return { ...route, routes: filter(route.routes) };
        }
        return route;
      });
  };

  return filter(navigation);
}

export const buildNavigationFromConfig = (
  config: SiteConfig,
): TransformedNavigationDropdown[] => {
  const navigationRoutes = config.navigation.primary.reduce(
    (navRoutes, item) => {
      if (item.routes) {
        navRoutes.push({
          label: item.label,
          routes: item.routes.map(route => {
            const pageConfig = config.pages[route.page];
            const itemHref = pageConfig?.nav?.href || route.page;

            return {
              ...pageConfig?.nav,
              href: itemHref,
              env: pageConfig?.env,
            } as TransformedNavigationDropdown;
          }),
        });
      } else if (item.page) {
        const pageData = {
          ...config.pages[item.page]?.nav,
          label: item.label,
          href: item.page,
        } as TransformedNavigationDropdown;

        navRoutes.push(pageData);
      }

      return navRoutes;
    },
    [] as TransformedNavigationDropdown[],
  );

  return navigationRoutes;
};

/**
 * The account menu from `navigation.account`: its label (shown while the user
 * is loading or has no name) and its links, each from its page's `nav`. Not
 * filtered by `env`: the menu only shows to signed-in users.
 */
export const buildAccountNavigationFromConfig = (
  config: SiteConfig,
): { label: string; routes: NavigationItem[] } => ({
  label: config.navigation.account.label,
  routes: (config.navigation.account.routes ?? []).map(route => {
    const nav = config.pages[route.page]?.nav;
    return {
      label: nav?.label ?? route.page,
      description: nav?.description,
      href: nav?.href || route.page,
    };
  }),
});
