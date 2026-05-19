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
| D-001 | Fenêtre de renommage final avant publication store | Priorité actuelle : avancer sur architecture + implémentation V1. Le naming final peut encore évoluer. | Branding, fiches store, communication, assets visuels, éventuels identifiants techniques | Démarrage de la préparation Store (ASO, screenshots, description, icône finale) | Avant soumission TestFlight/Play Console publique | Guillaume | Ouvert |
| D-002 | Validation juridique/disponibilité marque du nom final | Vérification non bloquante à ce stade de planning | Risque de conflit marque ou indisponibilité tardive | Choix final du nom “go-to-store” | Avant création des comptes/fiches store définitives | Guillaume | Ouvert |
| D-003 | Choix définitif “nom app vs nom éditeur” (ex: Sparkay vs TSS + produit) | Positionnement marque éditeur à clarifier, non nécessaire pour démarrer le dev | Cohérence produit, communication, architecture de la gamme future | Création de la charte de marque ou landing page | Avant bêta externe | Guillaume | Ouvert |

---

## Journal de décisions liées

- **2026-04-24** : Nom de travail validé = `Sparkay` ; backup = `Sparkee`.
- **2026-04-25** : Décision de ne pas bloquer l'avancement produit sur le naming final ; ouverture d'une fenêtre de renommage avant publication store.

---

## Checklist de revue rapide (à chaque jalon)

- [ ] Les éléments reportés sont-ils toujours valides ?
- [ ] Un sujet reporté doit-il passer en `Planifié` maintenant ?
- [ ] Un risque est-il en train de devenir bloquant ?
- [ ] Faut-il créer une story dédiée dans `epics.md` pour traitement ?

