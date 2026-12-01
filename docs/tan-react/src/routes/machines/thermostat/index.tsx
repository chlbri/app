import { createThermostatService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { ThermostatPage } from './-page';

export const Route = createFileRoute('/machines/thermostat/')({
  context: () => ({ machineService: createThermostatService() }),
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
    return <ThermostatPage service={service} />;
  },
});
