import { create } from '@bemedev/i18n';

/**
 * Copy of the authentication machine page — English, French and Spanish.
 *
 * State names (`signedIn`, `signingIn`, `error`, `signedOut`) appear inside
 * `<code>` or come from the service, so they stay untranslated. The terminal
 * header path `auth.session` and the fake token stay literal too.
 */
export const machine = create(
  'machine-auth',

  dt => ({
    nav: { allMachines: 'All machines' },

    hero: {
      badge: 'session · route context',
      kicker: '// sign-in protocol',
      titleLead: 'Waiting is',
      titleArticle: 'a ',
      titleState: 'state',
      titleTail: '.',
      bodyLead: 'The page does not own a ',
      bodyMiddle: '. It enters ',
      bodyTail: ' and waits for the network to send exactly one outcome.',
      emailLabel: 'email',
      startLogin: 'Start login',
    },

    session: {
      tokenExpiry: 'token: 4f1c…9a2e · expires in 3600s',
      attempt: dt('attempt {count:number}/3'),
    },

    actions: {
      success: 'SUCCESS',
      failure: 'FAILURE',
      retry: 'RETRY',
      logout: 'LOGOUT',
      cancel: 'CANCEL',
    },

    note: {
      lead: 'Nobody is talking to a server here. The ',
      middle: ' and ',
      tail: ' buttons stand in for external events; the machine cannot tell the difference.',
    },
  }),

  'en',
)
  .provideTranslation('fr-FR', dt => ({
    nav: { allMachines: 'Toutes les machines' },

    hero: {
      badge: 'session · contexte de route',
      kicker: '// protocole de connexion',
      titleLead: 'Attendre est',
      titleArticle: 'un ',
      titleState: 'état',
      titleTail: '.',
      bodyLead: 'La page ne possède aucun drapeau ',
      bodyMiddle: '. Elle entre dans ',
      bodyTail: ' et attend que le réseau envoie exactement un résultat.',
      emailLabel: 'e-mail',
      startLogin: 'Lancer la connexion',
    },

    session: {
      tokenExpiry: 'token : 4f1c…9a2e · expire dans 3600 s',
      attempt: dt('tentative {count:number}/3'),
    },

    actions: {
      success: 'SUCCÈS',
      failure: 'ÉCHEC',
      retry: 'RÉESSAYER',
      logout: 'DÉCONNEXION',
      cancel: 'ANNULER',
    },

    note: {
      lead: 'Personne ne parle à un serveur ici. Les boutons ',
      middle: ' et ',
      tail: ' remplacent des événements externes ; la machine ne fait pas la différence.',
    },
  }))
  .provideTranslation('es-ES', dt => ({
    nav: { allMachines: 'Todas las máquinas' },

    hero: {
      badge: 'sesión · contexto de ruta',
      kicker: '// protocolo de inicio de sesión',
      titleLead: 'Esperar es',
      titleArticle: 'un ',
      titleState: 'estado',
      titleTail: '.',
      bodyLead: 'La página no tiene ningún indicador ',
      bodyMiddle: '. Entra en ',
      bodyTail: ' y espera que la red envíe exactamente un desenlace.',
      emailLabel: 'correo',
      startLogin: 'Iniciar sesión',
    },

    session: {
      tokenExpiry: 'token: 4f1c…9a2e · caduca en 3600 s',
      attempt: dt('intento {count:number}/3'),
    },

    actions: {
      success: 'ÉXITO',
      failure: 'FALLO',
      retry: 'REINTENTAR',
      logout: 'SALIR',
      cancel: 'CANCELAR',
    },

    note: {
      lead: 'Aquí nadie habla con un servidor. Los botones ',
      middle: ' y ',
      tail: ' sustituyen a eventos externos; la máquina no nota la diferencia.',
    },
  }));

export const { translate } = machine;
