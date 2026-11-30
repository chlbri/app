import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { CONTROLS } from '../../-data';
import { ControlButton } from './ControlButton';

/** Event buttons, each subscribed to its own structural capability. */
export const Controls: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);

  return (
    <div className='flex w-full flex-col items-center'>
      <div className='text-2xs xs:text-xs flex gap-2 md:text-base'>
        {CONTROLS.map(({ event, variant, hint }) => (
          <hooks.Wrapper
            key={event}
            selector={({ status }) =>
              status !== 'idle' && status !== 'stopped' && service.canEvents(event)
            }
          >
            {enabled => (
              <ControlButton
                label={event}
                {...{ variant, hint }}
                disabled={!enabled}
                onClick={() => service.send(event)}
              />
            )}
          </hooks.Wrapper>
        ))}
      </div>
    </div>
  );
};
