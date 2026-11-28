import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router';
import Footer from '../ui/components/Footer';
import Header from '../ui/components/Header';

import {
  createDocsService,
  createRoadmapService,
  type RootRouterContext,
} from '#/services';
import appCss from '../styles.css?url';

export const Route = createRootRouteWithContext<RootRouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: '@bemedev/app* — Official documentation' },
      {
        name: 'description',
        content:
          'Type-safe finite state machines, from contract to app. The official documentation of the @bemedev/app* family.',
      },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
    ],
  }),

  context: () => ({
    docsService: createDocsService(),
    roadmapService: createRoadmapService(),
  }),

  shellComponent: ({ children }) => {
    return (
      <html lang='en' suppressHydrationWarning>
        <head>
          <HeadContent />
        </head>
        <body className='bg-mono-bg text-mono-fg selection:bg-mono-orange-light/30 selection:text-mono-fg flex min-h-screen flex-col font-sans antialiased'>
          <Header />
          <div className='flex-1'>{children}</div>
          <Footer />
          <Scripts />
        </body>
      </html>
    );
  },
});
