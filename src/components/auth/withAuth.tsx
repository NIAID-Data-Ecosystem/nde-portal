/**
 * Higher-Order Component for protecting pages that require authentication
 * Use this to wrap pages that should only be accessible to logged-in users
 */

import { Box, Spinner, Text } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import SITE_CONFIG from 'configs/site.config.json';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { ComponentType, useEffect } from 'react';
import { useAuth } from 'src/hooks/useAuth';

interface WithAuthOptions {
  /**
   * Where to redirect if not authenticated
   * Defaults to '/login'
   */
  redirectTo?: string;
  /**
   * Custom loading component
   */
  LoadingComponent?: ComponentType;
}

/**
 * HOC to protect pages requiring authentication
 *
 * @example
 * // Basic usage - redirects to /login if not authenticated
 * export default withAuth(DashboardPage);
 *
 * @example
 * // With redirect
 * export default withAuth(DashboardPage, { redirectTo: '/' });
 */
export function withAuth<P extends object>(
  WrappedComponent: ComponentType<P>,
  options: WithAuthOptions = {
    redirectTo: '/login',
  },
): ComponentType<P> {
  const { redirectTo, LoadingComponent } = options;

  function AuthenticatedComponent(props: P) {
    const router = useRouter();
    const { isAuthenticated, loading } = useAuth();

    useEffect(() => {
      if (!loading && !isAuthenticated && redirectTo) {
        // Store current path to redirect back after login
        sessionStorage.setItem('auth_return_to', router.asPath);
        router.replace(redirectTo);
      }
    }, [loading, isAuthenticated, router]);

    // Show loading state
    if (loading) {
      if (LoadingComponent) {
        return <LoadingComponent />;
      }
      return (
        <>
          {/* The protected page's PageContainer (which sets the document title)
              isn't mounted yet, so provide a title for this loading paint —
              otherwise the statically exported HTML ships with no <title>. */}
          <Head>
            <title>{`${GLOBAL_COPY.status.loading} | ${SITE_CONFIG.site.seo.title}`}</title>
          </Head>
          <Box
            display='flex'
            flexDirection='column'
            alignItems='center'
            justifyContent='center'
            minHeight='50vh'
          >
            <Spinner size='lg' color='blue.500' />
            <Text mt={4} color='gray.600'>
              {GLOBAL_COPY.status.loading}
            </Text>
          </Box>
        </>
      );
    }

    // User is authenticated, render the component
    if (isAuthenticated) {
      return <WrappedComponent {...props} />;
    }

    // Redirecting...
    return null;
  }

  // Copy display name for debugging
  AuthenticatedComponent.displayName = `withAuth(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return AuthenticatedComponent;
}
