import { createFileRoute, Link } from '@tanstack/react-router';

import { useLocale } from '#locale';

import { DocGrid, QaHero } from './-components';
import { translate } from './-i18n/qa.i18n';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

const QaIndex = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <div className='px-4 py-8 sm:px-8'>
          <div className='mx-auto max-w-7xl space-y-16'>
            <QaHero />
            <DocGrid />

            <section className='border-mono-line bg-mono-panel/50 rounded-2xl border p-6 sm:p-8'>
              <p className='text-mono-orange-light text-2xs font-mono tracking-widest uppercase'>
                {translate('promo.kicker').to(locale)}
              </p>
              <h2 className='text-mono-fg mt-2 font-sans text-xl font-bold tracking-tight'>
                {translate('promo.title').to(locale)}
              </h2>
              <p className='text-mono-dim mt-2 max-w-3xl font-sans text-sm leading-relaxed'>
                {translate('promo.bodyLead').to(locale)}
                <Link to='/machines' className={LINK_CLASS}>
                  {translate('promo.gallery').to(locale)}
                </Link>
                {translate('promo.bodyMiddle').to(locale)}
                <Link to='/quiz' className={LINK_CLASS}>
                  {translate('promo.quiz').to(locale)}
                </Link>
                {translate('promo.bodyTail').to(locale)}
              </p>
            </section>
          </div>
        </div>
      )}
    </LocaleC>
  );
};

export const Route = createFileRoute('/q-a/')({
  head: () => ({
    meta: [
      { title: 'Q&A — @bemedev/app* documentation' },
      {
        name: 'description',
        content:
          'Questions and answers about the @bemedev/app* family, rendered from the markdown documentation set.',
      },
    ],
  }),

  component: QaIndex,
});
