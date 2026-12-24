# Brancher la tâche du lundi sur HQ

HQ expose un serveur MCP à l'adresse `https://weshipit.today/api/mcp`. La tâche planifiée du lundi s'y connecte pour lire les boîtes déjà suivies et écrire ce qu'elle trouve. Le code est dans `apps/web/utils/hq/businesses/mcp-server.ts`, la route dans `apps/web/pages/api/mcp.ts`.

> Branché sur claude.ai le 2026-12-24 : le connecteur est « Connected » et `list_businesses` / `get_hunter_budget` répondent depuis Claude. Une écriture faite par la tâche planifiée reste à constater au premier lundi.

## 1. Créer le jeton

```sh
openssl rand -base64 32
```

Mettre la valeur dans la variable `HQ_MCP_TOKEN` du projet Vercel (Production), puis redéployer. Tant que la variable est vide, HQ refuse toutes les requêtes.

Le jeton donne le droit d'écrire dans le CRM et de dépenser des crédits Hunter. Ne pas le coller dans un fichier du dépôt ni dans une conversation.

## 2. Ajouter le connecteur sur claude.ai

1. Ouvrir `claude.ai/customize/connectors`.
2. **Add**, puis **Add custom connector**.
3. URL : `https://weshipit.today/api/mcp`. Nom : `weshipit HQ`.
4. Choisir **API key** comme **Sign-in method** (ou la section **Request headers**, selon la forme de la fenêtre). Sans ce choix, le connecteur s'enregistre en « Sign-in required » et **Connect** échoue avec « Couldn't reach weshipit HQ » : HQ n'a pas d'OAuth.

   Avec **API key** :
   - nom de l'en-tête : `authorization` ;
   - valeur : `Bearer ` suivi du jeton, avec l'espace. Si la fenêtre propose **Send as → Authorization: Bearer**, saisir le jeton seul.

5. **Add**.

Les réglages d'authentification d'un connecteur ne se modifient pas après coup. Pour changer de jeton : supprimer le connecteur, puis le recréer.

Si la fenêtre ne propose ni **API key** ni **Request headers**, le compte n'a pas encore cette option. HQ n'a pas de connexion OAuth : dans ce cas, le dire à Claude Code, qui l'ajoutera.

Sources : [Add a custom connector](https://claude.com/docs/connectors/custom/add-unlisted) et [Authentication](https://claude.com/docs/connectors/building/authentication), lues le 2026-12-14.

## 3. Vérifier

Dans une conversation claude.ai, avec le connecteur activé :

> Appelle `get_hunter_budget` puis `list_businesses` sur weshipit HQ et donne-moi le résultat.

La réponse attendue : le budget du mois, puis la liste des boîtes. Dans HQ, le rappel Slack du lundi cesse de signaler « veille silencieuse » dès ce premier appel.

Le même contrôle en ligne de commande, sans claude.ai :

```sh
curl -s https://weshipit.today/api/mcp \
  -H "Authorization: Bearer $HQ_MCP_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Sans jeton, la réponse est `401`.

## 4. Remplacer le prompt de la tâche

Coller le contenu de [`docs/veille-prompt.md`](../veille-prompt.md) dans la tâche planifiée du lundi, et activer le connecteur `weshipit HQ` pour cette tâche.

## 5. Brancher le bouton « Lancer la veille »

Le bouton en haut de `/hq/businesses` démarre la tâche du lundi tout de suite. HQ appelle le déclencheur API de la tâche ; la recherche tourne chez Claude, avec le prompt enregistré et le connecteur, comme un lundi.

> Testé avec la vraie tâche le 2026-12-24 : le bouton lance l'exécution et affiche « Suivre sur claude.ai ».

1. Pousser les deux migrations `20261217120000_hq_monday_task_launch` et `20261217130000_hq_monday_task_launch_link` (`bun nx db-push web` passe les deux). Elles ajoutent la date du dernier lancement et le lien vers son exécution. Sans elles, le bouton le dit et ne lance rien ; le reste de HQ marche.
2. Sur `claude.ai/code/routines`, ouvrir la tâche planifiée du lundi, puis **⋯** à côté de son nom et **Edit**. La tâche doit avoir un dépôt (`flexbox/weshipit.today`) : une tâche sans dépôt est une tâche de chat claude.ai, qui n'a pas de déclencheur API. Vérifié le 2026-12-24 : la première tâche, créée sans dépôt, n'avait pas l'option et a été recréée.
3. Sur la ligne **Trigger**, **+** puis **API**, puis **Generate token**. Le jeton n'est affiché qu'une fois. Le connecteur `weshipit HQ` s'ajoute dans **Advanced settings → Connectors**.
4. Sur Vercel, projet `weshipit-today`, environnement Production :
   - `HQ_MONDAY_TASK_ID` : l'identifiant de la tâche, qui commence par `trig_`. Il est dans la **Fire URL** affichée avec le jeton (`…/routines/trig_…/fire`).
   - `HQ_MONDAY_TASK_TOKEN` : le jeton.
5. Redéployer. Attention : un **Redeploy** de Vercel est annulé quand le code n'a pas changé depuis le dernier build (`tools/vercel/ignore-build.sh`). Pour ne prendre que de nouvelles variables, déployer depuis le CLI une copie des fichiers de `main` sans `.git` (`git archive origin/main`), que le script d'ignore laisse construire.

Le jeton ne sert qu'à lancer cette tâche. Il lance tout de même une exécution sur le compte Claude, qui écrit dans le CRM et peut dépenser des crédits Hunter : ne pas le coller dans un fichier du dépôt ni dans une conversation. Pour le changer, **Regenerate** dans la tâche (l'ancien cesse de marcher aussitôt), puis mettre le nouveau sur Vercel.

Ce que fait le bouton :

- Il répond dès que l'exécution est créée, sans attendre sa fin. Pendant 15 minutes, l'écran dit à quelle heure la veille a été lancée et propose « Suivre sur claude.ai ». Si Claude n'a pas donné de lien, il dit de vérifier sur claude.ai et à quelle heure un nouveau lancement sera possible. Recharger HQ quelques minutes plus tard pour voir les boîtes.
- Le lien vers l'exécution est gardé en base, jamais dans l'adresse de la page HQ, que les outils de mesure d'audience enregistrent.
- Un lancement bloque le suivant pendant 15 minutes, même depuis un autre onglet : une seconde exécution referait les mêmes recherches.
- Si Claude refuse (jeton, tâche en pause, limite horaire), le bouton le dit et peut être recliqué aussitôt. Si Claude ne répond pas, l'exécution existe peut-être : vérifier la tâche sur claude.ai avant de relancer.
- Claude limite les lancements à 30 par heure et par tâche. Une tâche en pause n'est pas lancée.
- Sans les deux variables, il dit qu'il n'est pas branché, et le reste de HQ marche comme avant.

Sources : [Routines](https://code.claude.com/docs/en/routines) et [Fire a routine](https://platform.claude.com/docs/en/api/claude-code/routines-fire), lues le 2026-12-17. La fonction est en aperçu : l'adresse et les limites peuvent changer.

## Ce que la tâche peut faire

| Outil                     | Rôle                                                                                    |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `list_businesses`         | Lister les boîtes, leur groupe et ce qui leur manque.                                   |
| `get_business`            | Tout lire sur une boîte : offres, contacts, brouillon, historique récent.               |
| `upsert_business`         | Créer une boîte ou la compléter. Une boîte = un domaine.                                |
| `upsert_job_posting`      | Enregistrer une offre vue en ligne, ou signaler qu'elle a disparu. Une offre = une URL. |
| `upsert_business_contact` | Enregistrer un décideur. La page publique où il a été trouvé est obligatoire.           |
| `get_hunter_budget`       | Lire les crédits Hunter restants ce mois-ci.                                            |
| `find_decision_makers`    | Demander à HQ de trouver avec Hunter deux décideurs au plus, avec leur email.           |
| `find_contact_email`      | Demander à HQ de chercher l'email du contact principal avec Hunter.                     |
| `set_business_action`     | Écrire la raison de contacter et le brouillon du message.                               |
| `log_business_activity`   | Laisser une note dans l'historique d'une boîte.                                         |

## Ce que la tâche ne peut pas faire

- Envoyer un message. David relit et envoie lui-même.
- Supprimer une boîte, une offre ou un contact.
- Changer un statut, ni rouvrir une boîte écartée.
- Modifier un contact qui a refusé d'être contacté.
- Lire la clé Hunter. La tâche demande une recherche, HQ appelle Hunter et applique le budget.
- Dépasser le budget Hunter du mois : HQ refuse, et le message partira par LinkedIn.
- Relancer une recherche de décideurs sur une boîte déjà cherchée il y a moins de 90 jours.

Rappeler un outil avec les mêmes valeurs ne crée pas de doublon. Une règle refusée revient à la tâche sous forme de texte, qu'elle peut lire et corriger.
