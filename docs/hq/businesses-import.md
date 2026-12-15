# Importer des boîtes dans HQ

Pour charger en une fois des boîtes déjà repérées, par exemple celles des veilles d'avant HQ. Au quotidien, c'est la tâche du lundi qui écrit dans HQ, ou le formulaire « Ajouter une boîte ».

**Le fichier de données reste hors du dépôt.** Le dépôt est public : aucun nom de boîte ni de contact n'y entre.

## Le fichier

Une liste JSON. Seuls `domain` et `name` sont obligatoires. Ce qui n'est pas connu reste absent : rien n'est deviné.

```json
[
  {
    "domain": "example.com",
    "name": "Example",
    "city": "Paris",
    "headcount": 50,
    "remote_friendly": true,
    "note": "Offre React Native vue en novembre.",
    "postings": [
      {
        "source": "wttj",
        "title": "Développeur React Native",
        "url": "https://www.welcometothejungle.com/fr/companies/example/jobs/exemple"
      }
    ]
  },
  {
    "domain": "example.org",
    "name": "Other",
    "disqualified_reason": "Redressement judiciaire"
  }
]
```

| Champ                                                                     | Rôle                                                                                                  |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `domain`                                                                  | Le site de la boîte. Une boîte = un domaine.                                                          |
| `name`                                                                    | Son nom.                                                                                              |
| `city`, `headcount`, `remote_friendly`                                    | Ce qui est connu, sinon rien.                                                                         |
| `note`                                                                    | Ce qu'on sait déjà. Affichée sur la fiche. Écrite seulement si la fiche n'a pas de note.              |
| `postings`                                                                | Les offres dont l'URL exacte a été vue. `source` : `wttj`, `reactnative-jobs`, `linkedin` ou `other`. |
| `rn_confirmed` + `rn_evidence_url`                                        | React Native en production, avec la page qui le prouve.                                               |
| `last_funding_amount_eur`, `last_funding_date`, `last_funding_source_url` | Une levée de fonds, avec sa source.                                                                   |
| `disqualified_reason`                                                     | Écarte la boîte, avec cette raison.                                                                   |

Il n'y a pas de champ pour un contact ni pour un email : un contact demande la page publique où il a été trouvé, et se saisit sur la fiche ou par la tâche du lundi. Un champ inconnu ou mal orthographié fait échouer tout l'import, pour ne rien perdre en silence.

## L'import

```sh
cd apps/web
bun scripts/import-businesses.ts ~/chemin/businesses.json          # vérifie, n'écrit rien
bun scripts/import-businesses.ts ~/chemin/businesses.json --write  # importe
```

Le script lit `HQ_SUPABASE_URL` et `HQ_SUPABASE_SECRET_KEY` (bun charge le `.env.local` du dossier courant). Il affiche la base visée avant d'écrire.

- Sans `--write`, il vérifie le fichier et dit quelles boîtes HQ connaît déjà.
- Il n'appelle jamais Hunter.
- Le relancer ne change rien : une boîte est retrouvée par son domaine, une offre par son URL. Une boîte déjà contactée ou déjà écartée garde son statut.

Après l'import, les boîtes sont « en préparation » : il leur manque un contact, une raison et un brouillon. La tâche du lundi les complète en premier, et le contrôle quotidien dit si leurs offres sont encore en ligne.
