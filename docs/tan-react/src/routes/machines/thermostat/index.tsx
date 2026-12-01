import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { ThermostatPage } from './-page';
import { createThermostatService } from './-service';

/**
 * File-based route for the thermostat example, mounting
 * {@linkcode ThermostatPage} with a dedicated machine service exposed through
 * route context.
 */
export const Route = createFileRoute('/machines/thermostat/')({
  context: () => ({ machineService: createThermostatService() }),
  staticData: { title: 'Thermostat' },
  head: () => ({
    meta: [
      { title: 'Thermostat — machine examples' },
      {
        name: 'description',
        content:
          'A thermostat with target and current context, heating and cooling states.',
      },
    ],
  }),
  component: function ThermostatRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <ThermostatPage service={service} />
      </>
    );
  },
});
