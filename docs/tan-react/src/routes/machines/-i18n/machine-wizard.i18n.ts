import { create } from '@bemedev/i18n';

/**
 * Copy of the wizard example page — English, French and Spanish.
 *
 * State names, event names, guard identifiers, the submitted timestamp and the
 * machine message stay out of the machine. Only the visible chrome, step
 * labels and role choices are translated here.
 */
export const machine = create(
  'machine-wizard',

  _dt => ({
    common: { allMachines: 'All machines' },

    hero: {
      kicker: '// profile onboarding',
      titleLead: 'A form that',
      titleEmphasis: 'cannot skip',
      titleTail: ' ahead.',
      description:
        'Each step is a state, each validator is a guard. The machine refuses NEXT until the active step is valid — the disabled button is only a hint.',
      badge: 'step is a state · NEXT is guarded',
    },

    progress: { title: 'progress', current: 'current' },

    steps: {
      identity: 'Identity',
      contact: 'Contact',
      role: 'Role',
      review: 'Review',
    },

    guards: { title: 'guards', pass: 'pass', block: 'block' },

    form: {
      title: 'Tell us about you',
      submittedTitle: 'Profile submitted',
      submittedBody:
        'The machine reached its terminal state. A reset returns to step one and clears every context field through assign.',
      startOver: 'START OVER',
      reset: 'reset form',
    },

    fields: {
      name: 'your name',
      email: 'email',
      role: 'role',
      nameHint: 'at least two characters',
      emailHint: 'a valid email address',
    },

    review: { name: 'name', email: 'email', role: 'role' },

    roles: { architect: 'Architect', developer: 'Developer', curious: 'Curious' },
  }),

  'en',
)
  .provideTranslation('fr-FR', _dt => ({
    common: { allMachines: 'Toutes les machines' },

    hero: {
      kicker: '// configuration du profil',
      titleLead: 'Un formulaire qui',
      titleEmphasis: 'ne peut pas avancer',
      titleTail: ' en sautant des étapes.',
      description:
        'Chaque étape est un état, chaque validateur une garde. La machine refuse NEXT tant que l’étape active n’est pas valide — le bouton désactivé n’est qu’un indice.',
      badge: 'une étape est un état · NEXT est validé par une garde',
    },

    progress: { title: 'progression', current: 'actuel' },

    steps: {
      identity: 'Identité',
      contact: 'Contact',
      role: 'Rôle',
      review: 'Vérification',
    },

    guards: { title: 'gardes', pass: 'passe', block: 'bloque' },

    form: {
      title: 'Parlez-nous de vous',
      submittedTitle: 'Profil envoyé',
      submittedBody:
        'La machine a atteint son état terminal. Une réinitialisation revient à l’étape un et vide chaque champ du contexte via assign.',
      startOver: 'RECOMMENCER',
      reset: 'réinitialiser le formulaire',
    },

    fields: {
      name: 'votre nom',
      email: 'e-mail',
      role: 'rôle',
      nameHint: 'au moins deux caractères',
      emailHint: 'une adresse e-mail valide',
    },

    review: { name: 'nom', email: 'e-mail', role: 'rôle' },

    roles: { architect: 'Architecte', developer: 'Développeur', curious: 'Curieux' },
  }))
  .provideTranslation('es-ES', _dt => ({
    common: { allMachines: 'Todas las máquinas' },

    hero: {
      kicker: '// configuración del perfil',
      titleLead: 'Un formulario que',
      titleEmphasis: 'no puede saltarse',
      titleTail: ' pasos.',
      description:
        'Cada paso es un estado, cada validador una guarda. La máquina rechaza NEXT hasta que el paso activo es válido — el botón desactivado solo es una pista.',
      badge: 'un paso es un estado · NEXT pasa por una guarda',
    },

    progress: { title: 'progreso', current: 'actual' },

    steps: {
      identity: 'Identidad',
      contact: 'Contacto',
      role: 'Rol',
      review: 'Revisión',
    },

    guards: { title: 'guardas', pass: 'pasa', block: 'bloquea' },

    form: {
      title: 'Háblanos de ti',
      submittedTitle: 'Perfil enviado',
      submittedBody:
        'La máquina ha alcanzado su estado terminal. Un reinicio vuelve al paso uno y vacía todos los campos del contexto mediante assign.',
      startOver: 'EMPEZAR DE NUEVO',
      reset: 'reiniciar el formulario',
    },

    fields: {
      name: 'tu nombre',
      email: 'correo electrónico',
      role: 'rol',
      nameHint: 'al menos dos caracteres',
      emailHint: 'una dirección de correo válida',
    },

    review: { name: 'nombre', email: 'correo', role: 'rol' },

    roles: {
      architect: 'Arquitecto',
      developer: 'Desarrollador',
      curious: 'Curioso',
    },
  }));

export const { translate } = machine;
