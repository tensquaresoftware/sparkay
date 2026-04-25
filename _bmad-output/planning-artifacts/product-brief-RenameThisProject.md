---
title: "Product Brief: Sparkae"
status: "complète"
created: "2026-04-22T19:17:09Z"
updated: "2026-04-22T19:38:44Z"
inputs:
  - "docs/inputs/description-rapide.md"
  - "notes de discovery guidée"
  - "scan concurrentiel (Ableton Note, FL Studio Mobile, Splice, Tracklib, Voice Memos)"
---

# Product Brief: Application de rappel d'inspiration pour producteurs de musique (nom provisoire)

## Résumé exécutif

Les producteurs de musique ont souvent des idées pendant l'écoute, puis n'arrivent plus à les retrouver quand ils passent en session de production. Les outils actuels sont utiles, mais ils sont soit orientés esquisse audio, soit notes génériques, soit découverte de samples. Ils ne sont pas pensés pour retrouver rapidement des idées personnelles, liées à un moment précis d'un morceau.

Ce produit est une application smartphone iOS et Android. Elle permet de noter des moments d'inspiration de façon structurée (artiste, morceau, timecode, note, tags) puis de les retrouver rapidement quand l'utilisateur bloque. La V1 reste volontairement simple: capturer vite, classer clairement, retrouver efficacement.

La valeur attendue est concrète: retrouver des idées en 2-3 actions et débloquer une session créative en moins de 10 minutes. A long terme, l'app peut devenir un "second cerveau d'inspiration", mais la V1 reste centrée sur le besoin principal: la récupération d'idées au bon moment.

## Le problème

Pendant l'écoute musicale, les producteurs repèrent des sons, textures, effets ou transitions intéressantes. Sur le moment, ils retiennent mentalement, font une note rapide, ou enregistrent un mémo vocal. Plus tard, quand ils composent, ils ne retrouvent pas facilement ces références, ou bien le contexte manque.

Les alternatives actuelles ont des limites:
- Les notes génériques et mémos vocaux sont faciles à créer, mais peu adaptés à une recherche musicale précise.
- Les apps DAW/sketch servent surtout à créer du nouveau, pas à indexer des inspirations issues d'écoutes tierces.
- Les plateformes de samples aident à découvrir du contenu, mais ne conservent pas le "pourquoi ça m'inspire" propre à chaque utilisateur.

Conséquence: plus de sessions de page blanche, moins de confiance créative, et progression plus lente sur les morceaux.

## La solution

Créer une application mobile (iOS + Android) qui capture et retrouve des "moments d'inspiration":
- **Capture rapide**: artiste, morceau/mix, timecode, note en texte libre.
- **Tags musicaux**: classification par type de son, rôle, caractère d'effet, contexte de genre, etc.
- **Recherche multi-critères**: combinaison tags + texte + artiste + période pour retrouver des idées adaptées au besoin du moment.

Expérience visée: écouter n'importe où, capturer vite, puis retrouver facilement en session de production avec peu de friction.

## Ce qui différencie l'app

- **Mémoire d'inspiration horodatée**: chaque entrée est liée à un moment musical précis.
- **Recherche pensée pour la production**: les filtres sont orientés usage musical, pas organisation bureautique.
- **Flux anti-blocage**: l'app aide à passer de "je suis bloqué" à "j'ai une piste à tester" rapidement.

La V1 ne cherche pas à concurrencer frontalement les DAW ou les marketplaces de samples. Elle occupe la couche manquante entre écoute et production.

## Public visé

### Utilisateurs principaux
- Producteurs de musique solo sur iOS/Android, tous niveaux (débutant, intermédiaire, avancé, expert).
- Personnes qui écoutent activement et veulent réutiliser des détails de production plus tard.

### Utilisateurs secondaires (à valider plus tard)
- Ingénieurs du son et DJs qui se tournent vers la production.

## Critères de succès

La V1 est réussie si elle améliore la qualité de récupération d'idées et le passage à l'action:
- **Temps de récupération d'une idée pertinente** (objectif: médiane < 60 secondes en pilote).
- **Taux d'usage en session** (notes retrouvées réellement utilisées en production, cible de départ: 30%+).
- **Taux de réutilisation des idées capturées** (cible de départ: 40%+ dans les 30 jours).

Des indicateurs secondaires (activité de capture hebdomadaire, rétention) peuvent être suivis, mais la priorité V1 reste la qualité de récupération.

## Périmètre

### Inclus dans la V1
- Application smartphone uniquement: iOS et Android.
- Saisie structurée des notes avec timecode + texte libre.
- Système de tags musicaux (taxonomie initiale simple).
- Recherche et filtrage sur les métadonnées clés et les tags.

### Explicitement hors V1
- Génération d'idées par IA.
- Fonctionnalités sociales/communautaires.
- Collaboration multi-utilisateurs.
- Clients desktop/tablette.
- Lecture automatique d'extraits en deep-link ou extraction de boucle depuis des services de streaming tiers.

## Hypothèses critiques et plan de validation

- **Hypothèse 1:** les producteurs capturent régulièrement sur mobile si la saisie prend moins de 10 secondes.
  - **Validation:** mesurer temps de complétion et abandons à l'onboarding puis sur les 20 premières captures.
- **Hypothèse 2:** une taxonomie de tags légère améliore la récupération par rapport au texte libre seul.
  - **Validation:** comparer vitesse et succès de récupération entre notes taguées et non taguées.
- **Hypothèse 3:** une meilleure récupération aide réellement à débloquer la création.
  - **Validation:** mesurer la part de sessions où une note retrouvée sert à démarrer ou débloquer en moins de 10 minutes.

## Hypothèses go-to-market (après build pilote)

- Démarrer dans des communautés où l'écoute analytique est déjà une habitude (Discord, créateurs musique, groupes de formation).
- Définir l'activation initiale ainsi: au moins 10 captures et 3 récupérations utiles dans les 7 premiers jours.
- Positionnement de lancement: "Ton moteur de rappel d'inspiration entre écoute et production."

## Direction de monétisation

- **Phase 1 (entrée):** freemium centré sur l'utilité de base (capture, tags, récupération rapide).
- **Piste premium:** écoute d'extrait et lecture en boucle propre (raccord musical propre), pensée comme une valeur forte pour les producteurs actifs.
- **Logique stratégique:** le cœur capture/récupération sert l'adoption, puis l'écoute/looping avancé devient un axe de monétisation, une fois la faisabilité technique et légale validée.

## Risques clés et mitigations

- **Risque de fatigue de tagging:** les utilisateurs peuvent éviter la structure.
  - **Mitigation:** taxonomie de départ courte, presets de tags, raccourcis sur tags récents.
- **Risque de divergence UX iOS/Android:** expérience incohérente entre plateformes.
  - **Mitigation:** modèle d'interaction commun et checkpoints de parité à chaque release.
- **Risque de confusion avec une app de notes classique:** valeur mal perçue.
  - **Mitigation:** onboarding et messages centrés sur la récupération d'idées utiles, pas sur la simple prise de notes.

## Vision (2-3 ans)

Si la V1 valide la valeur de récupération, l'app peut évoluer vers une couche d'intelligence créative multi-device:
- taxonomie enrichie et assistance au tagging,
- flux d'export plus profonds vers les workflows de production,
- recommandations optionnelles basées sur l'historique personnel,
- collaboration ciblée.

Ambition long terme: devenir un standard personnel pour retrouver rapidement l'inspiration musicale, sans perdre la simplicité du cœur produit.
