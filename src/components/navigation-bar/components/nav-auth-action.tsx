import { Button, ButtonProps } from '@chakra-ui/react';
import SITE_CONFIG from 'configs/site.config.json';
import React from 'react';
import { FaCircleUser } from 'react-icons/fa6';
import { SiteConfig } from 'src/components/page-container/types';
import { useAuth } from 'src/hooks/useAuth';
import { ENABLE_AUTH } from 'src/utils/feature-flags';

import NAVIGATION_BAR_COPY from '../navigation-bar-copy.json';
import { buildAccountNavigationFromConfig } from '../utils';
import { NavDropdown, NavDropdownTrigger } from './nav-desktop-dropdown';
import { NavDropdownItem } from './nav-dropdown-item';
import { MobileNavItem } from './nav-mobile-item';

const siteConfig = SITE_CONFIG as SiteConfig;

// The menu's label and links come from site.config.json (navigation.account
// and its pages' nav), and the login button reads the login page's nav label.
const ACCOUNT_NAVIGATION = buildAccountNavigationFromConfig(siteConfig);
const LOGIN_LABEL = siteConfig.pages['/login']?.nav?.label ?? '';
const COPY = NAVIGATION_BAR_COPY.account;

const getDisplayName = (name?: string, username?: string) => {
  if (name && name.trim()) return name;
  if (username && username.trim()) return username;
  return ACCOUNT_NAVIGATION.label;
};

const useAuthActionData = () => {
  const { user, isAuthenticated, loading, login, logout } = useAuth();

  return {
    displayName: getDisplayName(user?.name, user?.username),
    isAuthenticated,
    loading,
    login,
    logout,
  };
};

const DesktopLoginAction = ({
  loading,
  onLogin,
}: {
  loading?: boolean;
  onLogin: () => void;
}) => {
  return (
    <Button
      loading={loading}
      variant='outline'
      colorPalette='niaid'
      alignSelf='center'
      _hover={{ bg: 'whiteAlpha.300' }}
      onClick={() => onLogin()}
      size='sm'
      ml={2}
    >
      {LOGIN_LABEL}
    </Button>
  );
};

const LogoutButton = ({
  onLogout,
  ...buttonProps
}: ButtonProps & { onLogout: () => void }) => {
  return (
    <Button
      size='sm'
      colorPalette='red'
      color='red.500'
      onClick={onLogout}
      variant='ghost'
      justifyContent='flex-start'
      fontWeight='semibold'
      px={2}
      {...buttonProps}
    >
      {COPY.logout}
    </Button>
  );
};

const DesktopAccountAction = ({
  displayName,
  loading,
  onLogout,
}: {
  displayName: string;
  loading: boolean;
  onLogout: () => void;
}) => {
  const label = loading ? ACCOUNT_NAVIGATION.label : displayName;
  return (
    <NavDropdownTrigger
      label={label}
      icon={FaCircleUser}
      loading={loading}
      disabled={loading}
      // Cap long display names so they don't squeeze the logo in the nav bar.
      maxW='12rem'
      title={label}
    >
      {!loading && (
        <NavDropdown>
          {ACCOUNT_NAVIGATION.routes.map(route => (
            <NavDropdownItem key={`${route.href ?? route.label}`} {...route} />
          ))}
          <LogoutButton onLogout={onLogout} />
        </NavDropdown>
      )}
    </NavDropdownTrigger>
  );
};

const MobileLoadingAction = () => {
  return (
    <Button
      loading={true}
      size='sm'
      w='100%'
      colorPalette='niaid'
      variant='ghost'
    >
      {COPY.loading}
    </Button>
  );
};

const MobileLoginAction = ({ onLogin }: { onLogin: () => void }) => {
  return (
    <Button size='sm' w='100%' colorPalette='niaid' onClick={() => onLogin()}>
      {LOGIN_LABEL}
    </Button>
  );
};

const MobileAccountAction = ({
  displayName,
  onLogout,
}: {
  displayName: string;
  onLogout: () => void;
}) => {
  return (
    <>
      <MobileNavItem
        label={displayName}
        icon={FaCircleUser}
        routes={ACCOUNT_NAVIGATION.routes}
      />

      <LogoutButton onLogout={onLogout} width='100%' />
    </>
  );
};

export const DesktopAuthAction = () => {
  const { displayName, isAuthenticated, loading, login, logout } =
    useAuthActionData();

  if (!ENABLE_AUTH) return null;

  if (loading) {
    return <DesktopLoginAction loading={false} onLogin={login} />;
  }

  if (isAuthenticated) {
    return (
      <DesktopAccountAction
        loading={loading}
        displayName={displayName ?? ACCOUNT_NAVIGATION.label}
        onLogout={logout}
      />
    );
  }

  return <DesktopLoginAction loading={loading} onLogin={login} />;
};

export const MobileAuthAction = () => {
  const { displayName, isAuthenticated, loading, login, logout } =
    useAuthActionData();
  if (!ENABLE_AUTH) return null;

  if (loading) {
    return <MobileLoadingAction />;
  }

  if (!isAuthenticated) {
    return <MobileLoginAction onLogin={login} />;
  }

  return <MobileAccountAction displayName={displayName} onLogout={logout} />;
};
