# Registre des éléments reportés (Deferred Items Log)

**Projet :** Sparkay  
**Objectif :** consigner clairement ce qui est remis à plus tard, pourquoi, et quand le rouvrir.

---

## Mode d'emploi

- Ajouter **1 ligne par sujet reporté**.
- Garder les statuts simples : `Ouvert`, `Planifié`, `Tranché`, `Annulé`.
- Revoir ce document à chaque jalon (fin de sprint, pré-release, pré-store).

---

## Tableau de suivi

| ID | Sujet reporté | Pourquoi reporté maintenant | Impact potentiel | Déclencheur de réouverture | Échéance cible | Propriétaire | Statut |
|---|---|---|---|---|---|---|---|
| D-001 | Fenêtre de renommage final avant publication store | Traitée en v0.8.0 : Sparkay dans code, repo GitHub, dossier local, UI (Accueil, Aide, Système). | — | — | — | Guillaume | Tranché |
| D-002 | Validation juridique/disponibilité marque du nom final | Recherche App Store / Play Store (mai 2026) : aucun conflit pour Sparkay ; Sparkey déjà pris. Revue juridique formelle reste optionnelle avant store. | — | Création comptes/fiches store définitives | Avant soumission store | Guillaume | Tranché |
| D-003 | Choix définitif “nom app vs nom éditeur” (ex: Sparkay vs TSS + produit) | Positionnement marque éditeur à clarifier, non nécessaire pour démarrer le dev | Cohérence produit, communication, architecture de la gamme future | Création de la charte de marque ou landing page | Avant bêta externe | Guillaume | Ouvert |

---

## Journal de décisions liées

- **2026-04-24** : Nom de travail validé = `Sparkay` ; backup = `Sparkee`.
- **2026-04-25** : Décision de ne pas bloquer l'avancement produit sur le naming final ; ouverture d'une fenêtre de renommage avant publication store.
- **2026-05-19** : Renommage Sparkae → Sparkay livré (v0.8.0). D-001 et D-002 passés en `Tranché`. Voir `docs/inputs/final-app-naming-decision.md`.

---

## Checklist de revue rapide (à chaque jalon)

- [ ] Les éléments reportés sont-ils toujours valides ?
- [ ] Un sujet reporté doit-il passer en `Planifié` maintenant ?
- [ ] Un risque est-il en train de devenir bloquant ?
- [ ] Faut-il créer une story dédiée dans `epics.md` pour traitement ?

