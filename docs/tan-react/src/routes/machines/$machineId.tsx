import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Boxes } from 'lucide-react';

import { getMachineMeta } from '#/machines/catalog';

/**
 * Dynamic fallback route for `/machines/$machineId`.
 *
 * Static routes exist for all twenty known machines, so this entry renders the
 * "unknown machine" 404 page and derives its document title from the catalog.
 *
 * @see {@linkcode getMachineMeta}
 */
export const Route = createFileRoute('/machines/$machineId')({
  head: ({ params }) => {
    const meta = getMachineMeta(params.machineId);
    return {
      meta: [
        {
          title: meta
            ? `${meta.title} — machine examples`
            : 'Unknown machine — machine examples',
        },
      ],
    };
  },
  component: function UnknownMachineRoute() {
    const { machineId } = Route.useParams();

    return (
      <div className='px-4 py-20 text-center sm:py-28'>
        <Boxes className='text-mono-comment mx-auto h-10 w-10' />
        <p className='text-mono-orange-light mt-4 font-mono text-xs tracking-widest uppercase'>
          // 404 — unknown machine
        </p>
        <h1 className='text-mono-fg mt-2 font-sans text-3xl font-bold tracking-tight'>
          {machineId} has no page
        </h1>
        <p className='text-mono-dim mx-auto mt-3 max-w-md font-sans text-sm leading-relaxed'>
          The gallery only declares twenty machines. A static route exists for every
          one of them, so this path fell through the dynamic fallback.
        </p>
        <Link
          to='/machines'
          className='border-mono-line bg-mono-panel text-mono-fg hover:bg-mono-raise mt-6 inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm transition-colors'
        >
          <ArrowLeft className='h-4 w-4' /> Back to the gallery
        </Link>
      </div>
    );
  },
});
