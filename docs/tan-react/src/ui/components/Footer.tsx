import { useLocale } from '#locale';

import { translate } from '../shared.i18n';

export default function Footer() {
  const year = new Date().getFullYear();
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <footer className='border-mono-line bg-mono-panel text-mono-comment border-t px-4 py-2 backdrop-blur-xl'>
          <div className='mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center font-sans sm:flex-row sm:text-left'>
            <p className='m-0 text-sm'>
              &copy; {year} {translate('footer.copyrightLead').to(locale)}
              <span className='text-mono-orange-light'>bemedev/app*</span>
              {translate('footer.copyrightTail').to(locale)}
            </p>

            <div className='flex items-center gap-4 text-sm'>
              <a
                href='https://bemedev-app-reactjs.vercel.app'
                target='_blank'
                rel='noreferrer'
                className='text-mono-comment hover:text-mono-orange-light inline-flex min-h-6 items-center transition-colors'
              >
                {translate('footer.reactDemo').to(locale)}
              </a>
              <a
                href='https://app-solidjs.vercel.app'
                target='_blank'
                rel='noreferrer'
                className='text-mono-comment hover:text-mono-orange-light inline-flex min-h-6 items-center transition-colors'
              >
                {translate('footer.solidDemo').to(locale)}
              </a>
              <a
                href='https://github.com/chlbri/app'
                target='_blank'
                rel='noreferrer'
                className='text-mono-comment hover:bg-mono-raise hover:text-mono-fg inline-flex min-h-12 items-center gap-2 rounded-xl px-4 text-sm font-medium transition'
              >
                <svg
                  viewBox='0 0 16 16'
                  aria-hidden='true'
                  className='h-5 w-5 fill-current'
                >
                  <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z' />
                </svg>
                {translate('footer.repository').to(locale)}
              </a>
            </div>

            <p className='text-mono-orange-light m-0 font-mono text-xs font-bold tracking-wider uppercase'>
              {translate('footer.builtWith').to(locale)}
            </p>
          </div>
        </footer>
      )}
    </LocaleC>
  );
}
