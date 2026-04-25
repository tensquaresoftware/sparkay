---
title: "Product Brief Distillate: Sparkae"
type: llm-distillate
source: "product-brief-Sparkae.md"
created: "2026-04-22T19:38:44Z"
purpose: "Contexte compact et structuré pour la création du PRD"
---

# Product Brief Distillate: Sparkae

## Intention produit

- Application smartphone pour producteurs de musique qui veulent capturer des idées pendant l'écoute et les retrouver ensuite en session de production.
- Douleur principale: les inspirations existent mais sont mal retrouvées au moment où elles sont utiles.
- Proposition de valeur principale: transformer l'écoute passive en base d'idées claire, recherchable et réutilisable.
- Identité V1: moteur de récupération d'inspiration (pas DAW, pas marketplace de samples, pas réseau social).

## Signaux problème / besoins utilisateurs

- Les idées sont capturées de façon fragmentée (mémoire, notes génériques, mémos vocaux).
- Les solutions actuelles gèrent des besoins proches mais pas la récupération d'inspiration personnelle liée à un moment précis.
- Les pages blanches persistent car la récupération d'idées utiles est trop lente ou imprécise.
- Le porteur de projet signale une douleur forte et durable, ce qui renforce l'alignement problème-produit.

## Cible utilisateur

- Cible de lancement: producteurs solo iOS/Android, tous niveaux (débutant à expert).
- Trait commun plus important que le niveau: écoute analytique + volonté de réutiliser des détails de production.
- Cible secondaire, plus tard: ingénieurs son et DJs qui passent à la production.

## Décisions de périmètre

- **Inclus V1:** iOS + Android, capture structurée, tags musicaux, recherche multi-critères.
- **Exclus V1:** IA de suggestions, social, collaboration multi-utilisateur, desktop/tablette.
- **Exclus V1:** deep-link lecture auto et extraction de boucle depuis services tiers.
- **Post-V1 possible:** écoute d'extraits et boucle propre, sous réserve de faisabilité technique/légale.

## Indices d'exigences fonctionnelles (pour PRD)

- Champs de capture: artiste, morceau/mix, timecode, note libre.
- Tags: dimensions musicales utiles (rôle/type de son, effet, genre, etc.).
- Recherche: filtres combinés (tags, texte, artiste, période) orientés vitesse.
- Résultat attendu: retrouver une petite liste pertinente (ex: 5-15 idées) rapidement.
- Cas d'usage clé: mode "je suis bloqué" pour passer vite à une piste d'action.

## Contraintes non fonctionnelles / expérience

- V1 smartphone only, cohérente entre iOS et Android.
- Vitesse de capture critique (objectif pratique: saisie très rapide).
- Réactivité de la recherche critique pour la valeur perçue.
- Tolérance offline importante selon le récit utilisateur (logique local-first puis sync).
- UX à simplifier pour éviter la fatigue liée aux tags.

## Données et taxonomie

- Modèle de données attendu autour d'un objet "événement d'inspiration" + métadonnées + tags.
- Taxonomie de départ à garder courte et contrôlée.
- Risque d'une taxonomie trop large trop tôt: qualité des notes en baisse et recherche moins fiable.
- Point de mesure utile: comparer performance notes taguées vs non taguées.

## KPI validés (base de départ)

- Temps de récupération d'une idée pertinente: médiane < 60 s (pilote).
- Taux d'usage en session: 30%+ des notes retrouvées servent vraiment en production.
- Taux de réutilisation: 40%+ des notes capturées sont revisitées/réutilisées en 30 jours.
- Indicateurs secondaires: activité de capture hebdomadaire et rétention précoce.

## Plan de validation

- Hypothèse A: si capture rapide, adoption de la capture régulière.
- Hypothèse B: tags légers > texte libre seul pour la récupération.
- Hypothèse C: meilleure récupération = déblocage créatif plus rapide.
- Cadre de test suggéré: cohorte pilote instrumentée (onboarding, 20 premières captures, issues de récupération).

## Monétisation

- Phase 1: freemium sur cœur de valeur (capture + tags + récupération).
- Piste premium: écoute d'extrait + boucle propre type DAW.
- Logique: valeur de base pour adoption large, valeur avancée pour payer.

## Veille concurrentielle conservée

- Références citées: Ableton Note, FL Studio Mobile, Splice Mobile, Tracklib, Voice Memos.
- Thèse de différenciation: ces outils couvrent esquisse, découverte ou notes génériques, pas la récupération personnelle d'inspiration orientée production.
- Positionnement: prendre la place manquante entre écoute musicale et prise de décision en session.

## Risques et réponses prévues

- Fatigue de tagging -> taxonomie courte, presets, tags récents.
- Écart UX iOS/Android -> modèle d'interaction commun + contrôles de parité.
- Confusion avec notes génériques -> onboarding centré sur "retrouver vite et agir".
- Risque technique/légal sur lecture/looping tiers -> hors V1, validation préalable.

## Idées rejetées ou reportées

- HarmonyOS en V1 rejeté (focus iOS/Android).
- Renommage immédiat du projet rejeté (nom final plus tard, sans blocage).
- IA de suggestions reportée (priorité au cœur récupération).
- Social/collaboration reportés (éviter dilution du scope).
- Automatisation streaming/looping reportée (incertitudes API/droits).

## Scénarios utilisateur clés à garder

- L'utilisateur entend’un détail en mobilité et capture rapidement (timecode + note).
- En session studio, il filtre selon le besoin (genre, type de son, intention) et retrouve des idées en quelques actions.
- Les idées retrouvées servent à démarrer ou débloquer une section de morceau.
- Contexte d'usage varié (écouteurs, voiture, maison), donc flux de capture doit rester très simple.

## Questions ouvertes pour le PRD

- Compte obligatoire en V1 ou démarrage local sans compte?
- Quelle taxonomie minimale donne une bonne recherche sans complexité?
- Quel design de recherche équilibre vitesse et précision?
- Quel niveau offline/online est requis en V1?
- Quels événements analytics instrumenter dès le départ?
- Comment définir de façon fiable "idée utilisée en session"?
- Quelle voie technique réaliste pour l'écoute d'extrait / boucle propre sur iOS et Android?
- Quel onboarding convient à tous niveaux sans complexifier l'expérience?

## Signal de langage (préférence utilisateur)

- Préférer un vocabulaire clair, concret, peu jargonneux.
- Expliquer les termes techniques simplement quand ils sont nécessaires.
- Garder les documents orientés action et lisibles pour un profil non spécialiste.
