import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { useCallback, useEffect, useRef, type PointerEvent } from 'react';

import type { StageName } from '../../../-data';

export const useHooks = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.roadmapService,
  });

  const hooks = useService(service);

  /**
   * Whether the current pause was triggered by hovering the stage detail.
   * Kept in a ref so a manual pause (via the button) is never undone on leave.
   */
  const hoverPaused = useRef(false);

  const pause = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (hoverPaused.current) return;
      // Only real mouse hover should pause; touch and pen taps shouldn't.
      if (event.pointerType !== 'mouse') return;

      const { status } = service;
      if (status === 'idle' || status === 'stopped' || status === 'paused') return;

      hoverPaused.current = true;
      service.pause();
    },

    [service, hoverPaused.current],
  );

  const resume = useCallback(() => {
    if (!hoverPaused.current) return;

    hoverPaused.current = false;
    service.resume();
  }, [service, hoverPaused.current]);

  /**
   * Navigation must resume a paused service before sending.
   *
   * The detail panel pauses the service on hover, and the step buttons live
   * inside it, so a click is dispatched while paused. The interpreter still
   * applies the transition but keeps subscribers closed, and the send flips
   * the status to `'working'`; the later `resume()` (guarded by
   * `status === 'paused'`) is then a no-op and the view never updates.
   */
  const resumeIfPaused = useCallback(() => {
    hoverPaused.current = false;
    if (service.status === 'paused') service.resume();
  }, [service]);

  const goTo = useCallback(
    (target: StageName) => {
      const event = target.toUpperCase() as Uppercase<StageName>;
      resumeIfPaused();
      service.send(event);
    },
    [resumeIfPaused, service],
  );

  const next = useCallback(() => {
    resumeIfPaused();
    service.send('NEXT');
    service.pause();
    hoverPaused.current = true;
  }, [resumeIfPaused, service]);

  const prev = useCallback(() => {
    resumeIfPaused();
    service.send('PREV');
    service.pause();
    hoverPaused.current = true;
  }, [resumeIfPaused, service]);

  const cleanup = () => {
    if (hoverPaused.current) service.resume();
  };

  // Don't leave the machine paused if the page unmounts while hovered.
  useEffect(() => cleanup, [service]);

  const switcher = (show = true) => {
    // A manual toggle owns the pause state from now on.
    hoverPaused.current = false;
    return show ? service.resume() : service.pause();
  };

  return { prev, next, goTo, pause, resume, Wrapper: hooks.Wrapper, switcher };
};
