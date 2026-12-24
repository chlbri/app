---
title: 'Parcours de machines'
summary:
  "Une explication approfondie par machine d'exemple, regroupée par famille et reliée
  à la page interactive et au fichier source."
group: machines
order: 0
tags:
  - exemples
  - galerie
---

## Ce que sont ces parcours

La [galerie interactive](/machines) contient vingt machines, chacune exécutée sur sa
propre page avec son propre interpréteur. Ces parcours expliquent le **pourquoi** de
chacune :

- la phrase métier que la machine encode ;
- le rôle de chaque état ;
- le payload et l'intention de chaque événement ;
- les flux qui comptent, étape par étape ;
- les mécanismes de statechart que la machine démontre ;
- ce qu'il faut essayer sur la page interactive.

Ce ne sont pas des pages de référence d'API. Ce sont des guides de lecture des
configurations dans `packages/machines/src/machines/<slug>/<slug>.fsm.ts`.

## Comment lire un parcours

Chaque page suit la même structure :

1. **L'idée** — l'invariant en un paragraphe.
2. **Les états** — un tableau de ce que signifie chaque état et de ce qui peut se
   produire ensuite.
3. **Les événements** — les entrées typées que la page peut envoyer.
4. **Les flux** — les séquences importantes, y compris les chemins d'échec et
   d'annulation.
5. **Les mécanismes de statechart** — pourquoi cette machine figure dans la galerie.
6. **Essayez** — les interactions qui rendent le comportement visible.
7. **Lisez le code** — des liens vers la page interactive et le fichier source.

Si vous apprenez la bibliothèque, lisez une machine par concept : le feu de
circulation pour `after`, le distributeur automatique pour les gardes de payload, la
machine à café pour la hiérarchie, le pomodoro pour les états jumeaux.

## Mouvement et infrastructure

Les choses qui bougent. Leur philosophie est celle du timing, de la direction et des
préconditions physiques.

| Machine                                            | Enseigne                                                   | Page interactive                  |
| -------------------------------------------------- | ---------------------------------------------------------- | --------------------------------- |
| [Feu de circulation](/docs/machines/traffic-light) | Cycle temporisé, étiquettes, branche d'urgence             | [Ouvrir](/machines/traffic-light) |
| [Ascenseur](/docs/machines/elevator)               | La direction comme état, le reciblage, l'arrivée retardée  | [Ouvrir](/machines/elevator)      |
| [Porte de garage](/docs/machines/garage-door)      | L'inversion en cours de course, les commandes idempotentes | [Ouvrir](/machines/garage-door)   |
| [Lancement de fusée](/docs/machines/rocket)        | Activités, compte à rebours, préparation gardée            | [Ouvrir](/machines/rocket)        |

## Commerce

Les choses qui font du commerce. Chaque étape a un prix, une garde et un reçu.

| Machine                                            | Enseigne                                                     | Page interactive             |
| -------------------------------------------------- | ------------------------------------------------------------ | ---------------------------- |
| [Distributeur automatique](/docs/machines/vending) | Contexte de crédit, gardes de payload, distribution retardée | [Ouvrir](/machines/vending)  |
| [Distributeur de billets](/docs/machines/atm)      | Candidats PIN ordonnés, garde de solde, distribution         | [Ouvrir](/machines/atm)      |
| [Tunnel de commande](/docs/machines/checkout)      | Tunnel, étapes gardées, course au traitement                 | [Ouvrir](/machines/checkout) |
| [Traitement des commandes](/docs/machines/order)   | Pipeline, progression automatique, retours en arrière        | [Ouvrir](/machines/order)    |

## Maison et matériel

Appareils et pièces. La partie intéressante est la séquence sûre qui se cache
dessous.

| Machine                                      | Enseigne                                                | Page interactive               |
| -------------------------------------------- | ------------------------------------------------------- | ------------------------------ |
| [Machine à café](/docs/machines/coffee)      | Parcours d'infusion composé, annulation par le parent   | [Ouvrir](/machines/coffee)     |
| [Thermostat](/docs/machines/thermostat)      | Deux températures, chauffage/refroidissement explicites | [Ouvrir](/machines/thermostat) |
| [Serrure de porte](/docs/machines/door-lock) | Tampon du clavier, gardes de payload, verrouillage      | [Ouvrir](/machines/door-lock)  |
| [Lave-linge](/docs/machines/washing)         | Programme linéaire, garde de porte                      | [Ouvrir](/machines/washing)    |
| [Lampe de bureau](/docs/machines/desk-lamp)  | Un cycle de cinq états                                  | [Ouvrir](/machines/desk-lamp)  |

## Logiciel

Sessions, sockets, lecteurs et formulaires. La machine est le protocole.

| Machine                                           | Enseigne                                                                  | Page interactive                 |
| ------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------- |
| [Authentification](/docs/machines/auth)           | Le réseau comme source d'événements, budget de nouvelles tentatives gardé | [Ouvrir](/machines/auth)         |
| [Lecteur multimédia](/docs/machines/media-player) | États de transport, délais dynamiques, état jumeau                        | [Ouvrir](/machines/media-player) |
| [Handshake réseau](/docs/machines/network)        | Course au timeout, annulation, nouvelles tentatives                       | [Ouvrir](/machines/network)      |
| [Assistant de formulaire](/docs/machines/wizard)  | Les étapes comme états, la validation comme gardes                        | [Ouvrir](/machines/wizard)       |
| [Ticket Kanban](/docs/machines/kanban)            | Carte de workflow, porte de revue, branche bloquante                      | [Ouvrir](/machines/kanban)       |

## Temps et jeu

Minuteurs et personnages. Le comportement a un rythme, une endurance et des
conséquences.

| Machine                                       | Enseigne                                                  | Page interactive              |
| --------------------------------------------- | --------------------------------------------------------- | ----------------------------- |
| [Pomodoro](/docs/machines/pomodoro)           | Compte à rebours à états jumeaux, `always`, état de pause | [Ouvrir](/machines/pomodoro)  |
| [Personnage de jeu](/docs/machines/character) | Hiérarchie, `HIT` hérité, actions d'entrée                | [Ouvrir](/machines/character) |

## Mécanismes transverses

| Mécanisme                    | Parcours                                                                       | Chapitre conceptuel                            |
| ---------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------- |
| Transitions retardées        | Feu de circulation, ascenseur, tunnel de commande, réseau                      | [`after`](/docs/time)                          |
| Stabilisation sans événement | Pomodoro, lecteur multimédia                                                   | [`always`](/docs/time)                         |
| Candidats gardés             | Distributeur de billets, serrure de porte, tunnel de commande                  | [Gardes](/docs/guards)                         |
| États composés               | Machine à café, personnage de jeu                                              | [Hiérarchie](/docs/hierarchy)                  |
| Événements à payload         | Distributeur automatique, distributeur de billets, serrure de porte, assistant | [Contexte et assign](/docs/context)            |
| Transitions à la racine      | Tunnel de commande, commande, assistant, kanban, lecteur multimédia            | [Événements et transitions](/docs/transitions) |
| Activités                    | Fusée                                                                          | [Temps : `after` et `always`](/docs/time)      |

## Au-delà de la galerie

La [section roadmap](/#roadmap) de la page d'accueil représente le pipeline
d'écriture lui-même sous forme de machine animée. C'est un bon complément à ces
parcours : les machines présentées ici modélisent des domaines, tandis que la roadmap
modélise le propre flux de build de la bibliothèque.
