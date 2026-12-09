import { create } from '@bemedev/i18n';

/**
 * Copy of the shared UI chrome — English, French and Spanish.
 *
 * The header, the footer, the install-tab accessible name and the language
 * switcher label live here because they are rendered on every route. Product
 * names, route paths, code samples and package-manager tabs stay untranslated.
 */
export const machine = create(
  'shared',

  {
    header: {
      navAria: 'Primary',
      tagline: 'official documentation',

      nav: {
        home: 'Home',
        machines: 'Machines',
        docs: 'Docs',
        quiz: 'Quiz',
        qa: 'Q&A',
      },

      repository: 'Repository',
    },

    footer: {
      copyrightLead: 'chlbri — the ',
      copyrightTail: ' family. License MIT.',
      reactDemo: 'React demo',
      solidDemo: 'Solid demo',
      repository: 'Repository',
      builtWith: 'Built with TanStack Start + @bemedev/app',
    },

    install: { packageManager: 'Package manager' },
    language: { label: 'Language' },
  },

  'en',
)
  .provideTranslation('fr-FR', {
    header: {
      navAria: 'Navigation principale',
      tagline: 'documentation officielle',

      nav: {
        home: 'Accueil',
        machines: 'Machines',
        docs: 'Docs',
        quiz: 'Quiz',
        qa: 'FAQ',
      },

      repository: 'Dépôt',
    },

    footer: {
      copyrightLead: 'chlbri — la famille ',
      copyrightTail: '. Licence MIT.',
      reactDemo: 'Démo React',
      solidDemo: 'Démo Solid',
      repository: 'Dépôt',
      builtWith: 'Construit avec TanStack Start + @bemedev/app',
    },

    install: { packageManager: 'Gestionnaire de paquets' },
    language: { label: 'Langue' },
  })
  .provideTranslation('es-ES', {
    header: {
      navAria: 'Navegación principal',
      tagline: 'documentación oficial',

      nav: {
        home: 'Inicio',
        machines: 'Máquinas',
        docs: 'Docs',
        quiz: 'Quiz',
        qa: 'FAQ',
      },

      repository: 'Repositorio',
    },

    footer: {
      copyrightLead: 'chlbri — la familia ',
      copyrightTail: '. Licencia MIT.',
      reactDemo: 'Demo React',
      solidDemo: 'Demo Solid',
      repository: 'Repositorio',
      builtWith: 'Creado con TanStack Start + @bemedev/app',
    },

    install: { packageManager: 'Gestor de paquetes' },
    language: { label: 'Idioma' },
  });

export const { translate } = machine;
