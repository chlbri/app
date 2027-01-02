import { useEffect, useRef } from 'react';

/**
 * Structural contract for a service managed by
 * {@linkcode useStartMachine}.
 *
 * The hook only needs the current status plus the lifecycle methods to start
 * and stop a session around the component lifetime.
 */
export type StartableService = {
  /** Current interpreter status. */
  status: string;
  /** Starts the interpreter session. */
  start: () => void;
  /** Stops the interpreter session. */
  stop: () => void;
};

/**
 * Starts a service on mount and stops it on unmount.
 *
 * `stop()` is terminal on an interpreter, so it cannot run synchronously in
 * the effect cleanup: React StrictMode runs setup, cleanup and setup again,
 * which would leave the remounted component bound to a stopped service. The
 * stop is therefore deferred to the next task and cancelled when the same
 * service is mounted again.
 *
 * @param service - Service of type {@linkcode StartableService} to start on
 * mount and stop on unmount.
 */
export const useStartMachine = (service: StartableService) => {
  const pendingStop = useRef<{
    service: StartableService;
    timeout: ReturnType<typeof setTimeout>;
  } | null>(null);

  useEffect(() => {
    const pending = pendingStop.current;
    if (pending) {
      clearTimeout(pending.timeout);
      pendingStop.current = null;
      if (pending.service !== service) pending.service.stop();
    }
    service.start();

    return () => {
      const timeout = setTimeout(() => {
        pendingStop.current = null;
        service.stop();
      }, 0);
      pendingStop.current = { service, timeout };
    };
  }, [service]);
};
