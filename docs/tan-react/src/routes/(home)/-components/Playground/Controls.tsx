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
    <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
      {CONTROLS.map(control => (
        <hooks.Wrapper
          key={control.event}
          selector={({ status }) =>
            status !== 'idle' &&
            status !== 'stopped' &&
            service.canEvents(control.event)
          }
        >
          {enabled => (
            <ControlButton
              label={control.event}
              hint={control.hint}
              variant={control.variant}
              disabled={!enabled}
              onClick={() => service.send(control.event)}
            />
          )}
        </hooks.Wrapper>
      ))}
    </div>
  );
};
