import { useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';

/**
 * Structural contract for a route-owned machine service.
 *
 * The gallery only needs the current status plus lifecycle methods to start
 * and stop a session around the component lifetime.
 */
type ManagedService = { status: string; start: () => void; stop: () => void };

/**
 * Starts a route-owned service on mount and stops it on unmount.
 *
 * The service is created by the route's `beforeLoad` and lives in the route
 * context, so navigation creates and destroys a complete machine session.
 *
 * @param service - Route-owned service to start on mount and stop on unmount.
 *
 * @see -- type {@linkcode ManagedService}
 */
export const useStartMachine = (service: ManagedService) => {
  useEffect(() => {
    service.start();
    return service.stop;
  }, [service]);
};

export const usePathStartWith = (...values: string[]) => {
  const router = useRouter();
  const path = router.latestLocation.pathname;
  return values.some(v => path.startsWith(v));
};
