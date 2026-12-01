import { createCharacterService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { CharacterPage } from './-page';

export const Route = createFileRoute('/machines/character/')({
  context: () => ({ machineService: createCharacterService() }),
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
    return <CharacterPage service={service} />;
  },
});
