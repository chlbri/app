import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router';
import { useEffect } from 'react';

import {
  createDocsService,
  createLocaleService,
  createRoadmapService,
  type RootRouterContext,
} from '#/docs.services';
import { LOCALE_CHANGE } from '#/machines/locale';
import { useStartMachine } from '#/ui/helpers';
import { readStoredLocale } from '#locale';

import Footer from '../ui/components/Footer';
import Header from '../ui/components/Header';

import appCss from '../styles.css?url';

export const Route = createRootRouteWithContext<RootRouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#272822' },
      { title: '@bemedev/app* — Official documentation' },
      {
        name: 'description',
        content:
          'Type-safe finite state machines, from contract to app. The official documentation of the @bemedev/app* family.',
      },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Manrope:wght@400;500;600;700;800&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
    ],
  }),

  context: () => ({
    docsService: createDocsService(),
    roadmapService: createRoadmapService(),
    localeService: createLocaleService(),
  }),

  shellComponent: ({ children }) => {
    const service = Route.useRouteContext({ select: s => s.localeService });
    useStartMachine(service);

    useEffect(() => {
      const payload = readStoredLocale();

      if (payload !== service.context) {
        service.send({ type: LOCALE_CHANGE, payload });
      }
    }, [service]);

    return (
      <html suppressHydrationWarning>
        <head>
          <HeadContent />
        </head>
        <body className='bg-mono-bg text-mono-fg selection:bg-mono-orange-light/30 selection:text-mono-fg flex min-h-screen flex-col font-sans antialiased'>
          <a href='#main-content' className='skip-link'>
            Skip to content
          </a>
          <Header />
          <main id='main-content' tabIndex={-1} className='flex flex-1 flex-col'>
            {children}
          </main>
          <Footer />
          <Scripts />
        </body>
      </html>
    );
  },
});

declare module '@tanstack/router-core' {
  interface StaticDataRouteOption {
    /** Display name of a machine detail route. */
    title?: string;
  }
}
