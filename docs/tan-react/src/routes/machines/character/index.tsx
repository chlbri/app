import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { CharacterPage } from './-page';
import { createCharacterService } from './-service';

/**
 * File route for the game character example.
 *
 * Exposes a fresh type {@linkcode CharacterService} through route context
 * and renders {@linkcode CharacterPage} with it.
 */
export const Route = createFileRoute('/machines/character/')({
  context: () => ({ machineService: createCharacterService() }),
  staticData: { title: 'Game character' },
  head: () => ({
    meta: [
      { title: 'Game character — machine examples' },
      {
        name: 'description',
        content:
          'A game character with a parent alive state, inherited hit handling and a dead state.',
      },
    ],
  }),
  component: function CharacterRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <CharacterPage service={service} />
      </>
    );
  },
});
