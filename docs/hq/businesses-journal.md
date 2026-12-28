# HQ Businesses : journal de décisions

Journal de la session de définition produit (méthode Phosphorons), commencée le 2026-12-14. La spec sera écrite dans `docs/hq/businesses-spec-fonctionnelle.html` une fois la définition validée. Le plan d'implémentation proposé avant la session est en pause.

## Niveau 0 : existant (tranché)

- Slug : `hq-businesses`. Langue : français, tutoiement.
- Emplacement : spec et journal dans `docs/hq/`.
- HQ est un outil mono-utilisateur, aujourd'hui centré sur les lead magnets et les inscrits newsletter. Rien n'y concerne des boîtes prospects.
- Le brief de David décrit une solution détaillée (6 tables, 9 outils MCP, cron de fraîcheur, Hunter, scoring), mais peu l'usage.
- `docs/marketing/plan.md` décrit une acquisition 100 % organique. Cette feature serait le premier canal sortant.
- Vocabulaire imposé : jamais « lead » pour cette feature, on dit **Business**.

## Niveau 1 : cadre (tranché)

- **Produit** : un CRM de prospection dans HQ, alimenté par la veille du lundi, qui suit chaque boîte ayant une app React Native en production, de son repérage jusqu'à cliente ou écartée, et dit à David quoi faire pour chacune. David a écarté la lecture « file d'actions hebdomadaire » : le cœur est le pipeline, la liste du lundi n'est qu'une entrée.
- **Périmètre** : seules les boîtes venues de la veille y entrent (plus un ajout à la main si besoin). Les appels entrants, invités du podcast et recommandations restent hors du pipeline.
- **Destination** : outil personnel, David seul.
- **Raison d'être** : rendre la veille du lundi exploitable. Elle arrive aujourd'hui en texte dans un chat, avec des doublons, des offres expirées et sans décisionnaire.
- **Façon de faire actuelle** : David contacte quelques boîtes de la liste chaque semaine, en faisant le tri et la recherche à la main.

## Niveau 2 : pour qui (en cours)

- Un seul persona : David.
- **Moment d'usage** : une session le lundi matin après la veille, puis de brefs retours dans la semaine pour les relances.
- **Canal actuel** : email quand il trouve l'adresse, LinkedIn sinon.
- **Faits à ce jour** : moins de 10 boîtes contactées depuis que la veille tourne, aucune réponse, jamais ou presque de relance.
- **Gain attendu** : d'abord la régularité (ne plus oublier une relance, ne pas recontacter une boîte écartée).
- **Frein principal** : la recherche par boîte (vérifier l'offre, trouver la bonne personne et son contact) prend trop de temps.
- **Portrait validé** : « Quand la veille arrive le lundi, je retiens quelques boîtes et je cherche moi-même la bonne personne et son contact avant d'écrire, par email ou LinkedIn. Je voudrais que cette recherche soit déjà faite et savoir où en est chaque boîte, pour relancer à temps et tenir la prospection chaque semaine. Ce qui me retient : la recherche prend trop de temps par boîte. »

Niveau 2 tranché le 2026-12-14.

## Niveau 3 : le pari (en cours)

- **Pari** (choisi par David parmi deux lectures, « les deux, dans cet ordre ») : d'abord la régularité, « si la recherche est déjà faite et que je vois où en est chaque boîte, je contacterai et relancerai chaque semaine, au lieu de quelques messages sans suite » ; les réponses en sont la conséquence espérée, grâce au volume, aux relances et au bon moment (bonne personne, boîte qui recrute en React Native, raison précise de la contacter).
- **Ce qui l'invaliderait** (mots de David) : « 3 mois d'utilisation sans client » ; « 50 boîtes » contactées et relancées sans réponse.
- Point non tranché : aucun signal ne porte sur le rythme lui-même. Si David cesse d'ouvrir l'outil, « 3 mois d'utilisation » ne se déclenche jamais. À inscrire en question ouverte s'il ne le précise pas.
- **État cible** (validé) : « chaque lundi, j'ouvre HQ, la recherche est déjà faite, je contacte environ 4 nouvelles boîtes et j'envoie les relances dues en une seule session, et je sais où en est chaque boîte ». Conséquence de taille : une vingtaine de boîtes actives à la fois, pas des centaines.
- Pourquoi maintenant : sans objet (outil personnel).

Mise à l'épreuve du pari :

- **Nécessaire** : une base Notion ou Airtable alimentée par la tâche du lundi ferait une bonne part du travail. David garde HQ, mais avec une **v1 réduite à ce qui teste le pari en 3 mois**. Le brief complet n'est pas la v1.
- **Rentable** : entretien proche de zéro. Quand une brique externe tombe (site d'emploi, Hunter, connecteur), l'outil se dégrade mais la session du lundi reste possible.
- **Durable** : deux choses doivent le faire revenir le lundi même chargé et sans réponse : une session très courte (20 à 30 minutes) et un rappel le lundi (Slack ou email) qui annonce les actions en attente.

Niveau 3 tranché le 2026-12-14.

## Niveau 4 : principes (tranché)

1. **Rien d'inachevé dans ma liste.** Une boîte n'apparaît dans la session du lundi que si la recherche est finie : offre vérifiée, personne nommée, raison de la contacter. Le reste est du travail pour Claude. Enfreint par : afficher une boîte sans contact avec l'action « LinkedIn ».
2. **Le lundi tient en 30 minutes.** 4 nouvelles boîtes et les relances dues se traitent en une session. Enfreint par : tout écran qui demande de trier, régler ou chercher pendant la session.
3. **Aucune panne ne bloque le lundi.** Si Hunter, le contrôle des offres ou le connecteur tombe, la session reste possible avec ce qui est en base. Enfreint par : une action « envoyer » qui exige un appel Hunter réussi.

Écarté comme principe, gardé comme contrainte du brief : « c'est moi qui envoie » (aucun envoi automatique).

## Niveau 5 : carte des fonctionnalités (tranché)

| #   | Fonctionnalité                           | Intention (lien au pari)                        | Critères de succès                                                                                                              | Exclu de la v1                            | Priorité                                  |
| --- | ---------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------- |
| F1  | Traiter ma session du lundi              | C'est le rythme lui-même                        | 4 nouvelles boîtes et les relances dues traitées en 30 minutes ; chaque ligne a une personne nommée, une raison et un brouillon | Envoi automatique, tri manuel             | v1                                        |
| F2  | Relancer à temps                         | Aujourd'hui David ne relance jamais             | Une boîte contactée sans réponse revient seule à J+7 ; aucune boîte contactée sans prochaine étape ni clôture                   | Séquences à plusieurs emails              | v1                                        |
| F3  | Savoir où en est chaque boîte            | Cœur du « CRM de suivi »                        | Statut et dernière action trouvés en moins de 10 secondes ; une boîte écartée ne revient jamais                                 | Appels entrants, podcast, recommandations | v1                                        |
| F4  | Recevoir la recherche déjà faite         | Lève le frein principal                         | Liste prête le lundi matin sans recherche ; zéro doublon ; chaque contact indique sa source                                     | Recherche lancée depuis l'UI              | v1                                        |
| F5  | Ne voir que des offres vivantes          | Fiabilité de la liste                           | Aucune boîte « recrute » avec une offre morte ; un site qui bloque donne « non vérifiable »                                     | Contrôle par IA                           | v1, tel que le brief                      |
| F6  | Obtenir l'email du décisionnaire         | Une partie de la recherche par boîte            | Email du contact principal sans quitter HQ ; budget mensuel jamais dépassé ; sans email, action LinkedIn                        | Seuils par score, contacts secondaires    | v1 minimale                               |
| F7  | Être rappelé le lundi                    | Durabilité                                      | Un message chaque lundi avec le nombre de boîtes prêtes et de relances dues                                                     | Rappels en semaine                        | v1 (nouveau)                              |
| F8  | Voir si le pari tient                    | Rendre visibles les deux signaux d'invalidation | Boîtes contactées sur 50, réponses, lundis tenus, clients, date des 3 mois                                                      | Tableaux de bord                          | v1 (nouveau, proposé par Claude, accepté) |
| F9  | Prioriser par score de 0 à 100           | Utile à grand volume                            |                                                                                                                                 |                                           | plus tard                                 |
| F10 | Filtrer par statut, score, action, ville |                                                 |                                                                                                                                 |                                           | plus tard                                 |

- Tri de la liste en v1 : relances dues d'abord, puis signal le plus récent.
- Hunter v1 minimale : un appel par boîte pour le contact principal, refus propre à budget zéro, repli sur LinkedIn.
- Le serveur MCP, les tables et le seed ne sont pas des fonctionnalités : ce sont des moyens.
- Conséquence du principe 1 : une boîte sans contact identifié n'apparaît pas dans la session. « Surveiller » et « archiver » ne sont pas des lignes à traiter le lundi.

## Niveau 6 : détail (en cours)

Premier jet de Claude pour F1, F2 et F3. Les hypothèses sont marquées (H).

**Objets métier**

- **Boîte** : nom, domaine (son identité, unique), preuve que l'app React Native est en production, taille, ville et télétravail, dernière levée. Statut : repérée, contactée, en discussion, cliente, sans réponse, écartée (raison obligatoire). Une boîte repérée est **prête** quand la recherche est finie, **en préparation** sinon.
- **Offre** : lien, intitulé, source, date de première vue, état (vivante, expirée, non vérifiable), ancienneté.
- **Contact** : prénom, nom, titre, principal ou non, email et sa fiabilité (vérifié, non vérifié, introuvable), profil LinkedIn, page où le nom a été trouvé, opposition au contact.
- **Prochaine étape** : type (premier message par email, premier message LinkedIn, relance, rappel), raison en une phrase (pourquoi maintenant), brouillon (objet et texte), échéance, report.
- **Historique** : lignes datées (offre détectée, offre expirée, email trouvé, message envoyé, réponse, changement de statut).
- Relations : une boîte a plusieurs offres, au plus 3 contacts dont un seul principal, au plus une prochaine étape ouverte, et son historique.

**F1, parcours nominal**

1. Système : envoie le rappel du lundi (F7).
2. David : ouvre « Cette semaine ».
3. Système : affiche les relances dues, puis les boîtes prêtes, signal le plus récent d'abord.
4. David : ouvre une ligne (raison, offre et ancienneté, contact, brouillon).
5. David : corrige le brouillon si besoin (H : modifiable et enregistré), puis le copie, l'ouvre dans sa messagerie ou ouvre le profil LinkedIn.
6. David : envoie depuis sa messagerie ou LinkedIn, hors de HQ.
7. David : clique « Fait ».
8. Système : inscrit l'envoi à l'historique, passe la boîte en « contactée », programme la relance à J+7.

Autres issues à l'étape 4 : « Reporter » (1, 2 ou 4 semaines), « Écarter » (raison obligatoire). Liste vide : « Rien de prêt cette semaine, N boîtes en préparation ». Email non vérifié : badge sur la ligne.

**F2, parcours**

1. Système : 7 jours après « Fait », sans « A répondu », rouvre une prochaine étape « relance ».
2. Système : le brouillon de relance est écrit par la tâche du lundi (H), avec un modèle de secours si elle n'a pas tourné (principe 3). Si l'offre a expiré entre-temps, l'angle devient « recrutement abouti ? ».
3. David : envoie puis clique « Fait », ou clique « A répondu » (la boîte passe « en discussion »).

**F3**

- Écran « Toutes les boîtes » groupé par statut (H), et fiche d'une boîte : offres vivantes et expirées, contacts, historique.
- « Écarter » demande une raison. Une boîte écartée ne revient jamais seule, David peut la rouvrir à la main (H).
- Un refus (« non merci ») : écartée avec la raison « a décliné ». Une demande de ne plus être contacté : opposition, qui bloque toute prochaine étape et tout appel Hunter (H).

**Règles de gestion**

- R1 Une boîte, un domaine : jamais deux fois la même.
- R2 Une boîte écartée, ou dont le contact s'est opposé, ne reçoit plus aucune prochaine étape ; la veille ne la recrée pas.
- R3 Une seule prochaine étape ouverte par boîte.
- R4 Une boîte n'est prête que si elle a : un contact principal nommé avec sa source et un moyen de le joindre (email ou profil LinkedIn), une raison, un brouillon, une offre vivante.
- R5 HQ n'envoie jamais de message aux boîtes.
- R6 Chaque brouillon d'email porte une ligne de désinscription.
- R7 « Fait » sur un premier message programme toujours une relance à J+7, quel que soit le canal (H).

Hypothèses de volume (H) : la liste montre toutes les boîtes prêtes, sans plafond ; ce que David ne traite pas reste pour la semaine suivante si l'offre vit encore.

**Tranché par David sur F1 à F3 (2026-12-14)**

- **Deux relances** : J+7 puis J+21 après le premier message. Trois messages au plus par boîte. Sans réponse 14 jours après la seconde relance (H), la boîte passe « sans réponse » et sort de la liste ; elle n'y revient que sur un nouveau signal. C'est cette boîte qui compte dans le seuil des 50.
- **Offre non vérifiable** : la boîte reste dans la liste avec un badge « offre non vérifiée » si la tâche du lundi a vu l'offre vivante dans les 7 derniers jours ; sinon elle retourne en préparation.
- **En discussion** : note libre et date de rappel facultative, qui fait revenir la boîte dans « Cette semaine » ce jour-là.
- Les hypothèses (H) de F1 à F3 affichées à David n'ont pas été contestées.

**F4 Recevoir la recherche déjà faite** (couloirs : tâche du lundi, HQ, David)

1. Déclencheur : tâche planifiée, lundi 8 h.
2. Tâche : lit dans HQ les boîtes connues et le budget Hunter.
3. Tâche : complète d'abord les boîtes en préparation, puis cherche les nouvelles offres React Native et les levées de la semaine.
4. Tâche : pour chaque candidate, confirme l'app React Native en production (avec la preuve). Déjà connue : mise à jour. Écartée ou contact opposé : ignorée.
5. Tâche : identifie le décisionnaire selon la taille de la boîte (règles du brief), avec la page où son nom figure.
6. Tâche vers HQ : demande l'email du contact principal (F6).
7. Tâche : écrit la raison et le brouillon (email si un email existe, message LinkedIn sinon), ainsi que les brouillons des relances dues dans la semaine.
8. HQ : la boîte devient prête si la règle R4 est satisfaite.
9. Tâche : termine par un résumé (nouvelles boîtes, offres expirées, crédits restants).

Erreurs : HQ injoignable, la tâche le dit dans son résumé et la session reste possible avec ce qui est en base. Décisionnaire introuvable, la boîte reste en préparation avec ce qui manque. Tâche non exécutée, le rappel du lundi le signale.

Règles : R8 la tâche ne peut ni envoyer un message ni supprimer quoi que ce soit. R9 un contact sans page source est refusé. R10 aucune collecte sur LinkedIn, seulement des adresses de profil trouvées par recherche publique ou saisies à la main. R11 (H) la tâche vise 6 boîtes prêtes par semaine, soit environ 26 crédits Hunter par mois.

**F5 Ne voir que des offres vivantes**

- Déclencheur : contrôle automatique quotidien, sans IA.
- Expirée si : page introuvable (404, 410), date de validité dépassée, mention « offre pourvue » ou équivalent, redirection vers une page liste ou l'accueil.
- Erreur réseau ou serveur : deux échecs de suite classent l'offre expirée (raison : injoignable).
- Non vérifiable : site qui bloque le contrôle. (H) LinkedIn n'est jamais interrogé, par cohérence avec R10.
- (H) Offre expirée et boîte jamais contactée : la boîte n'est plus prête, reste repérée sans prochaine étape, et revient sur une nouvelle offre. Offre expirée et boîte contactée : la relance change d'angle. Offre vivante depuis 60 jours ou plus : angle « poste non pourvu ». Une offre expirée que la tâche du lundi revoit vivante redevient vivante.

**F6 Obtenir l'email du décisionnaire**

- (H) Demandé par la tâche du lundi, une fois par boîte, pour le contact principal. Pas de bouton dans la session ; un bouton « Trouver l'email » sur la fiche pour un essai à la main.
- Résultats : vérifié ; non vérifié (badge) ; introuvable, l'action devient LinkedIn et aucun nouvel essai avant 90 jours.
- Budget mensuel (50 crédits par défaut) : à zéro, refus propre et action LinkedIn. Compteur visible « Hunter : X/50 ».
- Panne Hunter : l'action devient LinkedIn, nouvel essai la semaine suivante. Opposition du contact : aucun appel. La clé Hunter ne quitte jamais HQ.

**F7 Être rappelé le lundi**

- (H) Lundi 9 h, une heure après la veille : nombre de boîtes prêtes, de relances dues et de rappels, lien vers « Cette semaine », et une alerte si la veille n'a rien écrit depuis 7 jours. Envoyé même à zéro.
- Canal : à trancher.

**F8 Voir si le pari tient**

- Bandeau en haut de « Cette semaine » : boîtes contactées sur 50, réponses, boîtes closes sans réponse, lundis tenus sur semaines écoulées, clientes, date des 3 mois.
- (H) Le compteur part de zéro au premier « Fait » dans HQ ; les contacts d'avant ne comptent pas. Un lundi est « tenu » si au moins un « Fait » est cliqué dans la semaine.
- (H) Seuil atteint : le bandeau le dit, sans rien bloquer. La décision reste à David.

**Tranché par David sur F4 à F8 (2026-12-14)**

- **Tâche du lundi** : elle tourne sur claude.ai, comme tâche planifiée. HQ y sera branché comme connecteur personnalisé.
- **Boîtes de départ** : les 19 boîtes déjà repérées entrent « en préparation ». Claude cherche chaque domaine sur le web, David relit la liste avant import, la tâche du lundi complète offres et contacts ensuite. Celle en procédure collective entre écartée.
- **Rappel du lundi** : sur Slack, par le webhook que HQ utilise déjà.
- Les hypothèses (H) de F4 à F8 affichées à David n'ont pas été contestées.

Niveau 6 tranché le 2026-12-14.

## Niveau 7 : cohérence (en cours)

- Avec deux relances, une boîte met 5 semaines à se clore. À 4 par semaine, 50 boîtes sont contactées vers la semaine 13 et closes vers la semaine 18 : le seuil « 3 mois sans client » tombe avant que le seuil « 50 boîtes » soit mesurable.
- En régime établi, un lundi compte 4 premiers messages et jusqu'à 8 relances : 12 actions en 30 minutes.
- Aucun seuil ne porte sur le rythme (« lundis tenus »).
- Le glossaire du repo déconseille « contact » et « prospect » comme synonymes de Lead ; la spec emploie « Contact » pour une personne d'une boîte. À préciser dans le glossaire lors de l'implémentation.

**Tranché par David (2026-12-14)**

- **Seuils d'invalidation révisés** (proposition de Claude acceptée, remplace « 3 mois d'utilisation sans client ») : 3 mois sans aucun appel décroché ; 6 mois sans client ; 50 boîtes contactées et relancées, closes sans réponse.
- **Seuil de rythme** (mots de David) : 3 lundis sautés de suite.
- **Le principe des 30 minutes est maintenu** avec deux relances : 4 premiers messages et jusqu'à 8 relances par lundi.
- Conséquence (H) : HQ doit savoir qu'un appel a été obtenu. Un bouton « Appel obtenu » sur une boîte en discussion l'inscrit à l'historique et alimente le compteur.

**Fait vérifié (CNIL, page consultée le 2026-12-14)** : la prospection par email entre professionnels ne demande pas de consentement préalable si le message concerne l'activité professionnelle du destinataire, s'il est informé de l'origine de ses données et de l'objet du message, et s'il peut s'opposer simplement dans chaque message. Conséquence proposée : chaque premier email dit où le contact a été trouvé, en plus de la ligne de désinscription. Source : https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique-sms-mms-et-automate-dappel

**Validation finale (2026-12-14)**

- David confirme la définition et demande la rédaction de la spec.
- **Le dépôt est public** : aucun nom de boîte ni de contact dans les fichiers versionnés (spec, journal, données de départ, tests). La stratégie de prospection peut y figurer. Les données de départ vivent hors de git.
- Livraison : fichier dans le dépôt, sans Artifact.
- Ajouts confirmés : bouton « Appel obtenu » ; mention de l'origine du contact dans chaque premier email.

**Spec livrée (2026-12-14)** : `docs/hq/businesses-spec-fonctionnelle.html`, vérifiée dans Chrome (8 diagrammes rendus, aucune erreur, pas de débordement sur mobile). Prochaine étape : David relit la spec, puis le plan d'implémentation est repris à partir de la v1.

## Après la spec (2026-12-14)

- **LinkedIn** (mots de David : « c'est du B2B ») : la prospection entre professionnels suit le même régime sur LinkedIn que par email. L'opposition d'un contact y vaut aussi.
- **Messagerie** (mots de David) : « ouvre un nouveau message dans Shipmail envoyé depuis david@weshipit.today ». HQ dépose un brouillon dans cette boîte par l'API Shipmail, qui ne l'envoie jamais, puis ouvre son lien de relecture.
- David lance l'implémentation (« Let's go »). Les recommandations techniques du plan initial s'appliquent : statut `customer` dans le code, cron protégé par `CRON_SECRET`, migration poussée en production par David.

## Implémentation de la v1 (2026-12-14)

Branche `feat/hq-businesses`. Ce qui suit sont les choix faits en codant, avec leur raison.

**Choix techniques (Claude)**

- **La prochaine action est calculée, jamais saisie.** Une fonction pure (`planSync`) lit une boîte, ses offres, ses contacts et ses actions, et dit quelle action doit être ouverte. Elle tourne après chaque changement et une fois par jour pour toutes les boîtes. Raison : une relance oubliée est le problème de départ ; une action calculée ne peut pas être oubliée.
- **Un seul point d'entrée pour les boutons** (`/api/hq/businesses/act`). Chaque bouton est un formulaire qui fonctionne sans JavaScript. Seul le brouillon est un composant client, pour « Copier ».
- **Le canal n'est pas un choix.** Email si un email est connu, LinkedIn sinon. La tâche et David écrivent le message, HQ décide par où il part.
- **Contrôle quotidien des offres.** Une page absente (404, 410), une date de fin dépassée, un texte « offre pourvue » ou une redirection vers la liste des offres : expirée. Un site qui refuse les visites automatiques (401, 403, 429) : « non vérifiable », l'offre compte comme en ligne tant que la tâche du lundi la confirme. Deux échecs de suite (erreur serveur, délai dépassé) : expirée. LinkedIn n'est jamais ouvert.
- **Budget Hunter.** Le reste du mois est le plus petit de deux nombres : le budget de HQ moins ce que HQ a dépensé, et ce que Hunter dit qu'il reste. Une recherche coûte 1 crédit, une vérification 0,5. La clé part dans un en-tête, jamais dans l'URL.
- **Serveur MCP sans session.** Une requête, une réponse JSON. Le jeton est comparé en temps constant. Neuf outils, aucun n'envoie ni ne supprime.
- **Tâches planifiées.** Deux entrées `schedules` dans `apps/web/vercel.json`, sur des routes protégées par `CRON_SECRET`, comme demandé. Vercel recommande aujourd'hui des fonctions privées sans URL publique ni secret : à envisager plus tard, le nom des tâches ne changerait pas.
- **Import de départ.** Un script générique (`docs/hq/businesses-import.md`) ; le fichier de données reste hors du dépôt. Pas de champ contact : rien n'est inventé.
- **Reportés, comme prévu par la spec** : le score (F9) et les filtres (F10). Le prompt de la veille n'en parle donc pas.

**Vérifié**

- Les règles, par des tests unitaires (`apps/web/utils/hq/businesses/*.spec.ts`).
- Le parcours complet sur une base PostgreSQL locale, jamais sur la base de production : écriture par les outils MCP, session du lundi, relances à J+7 et J+21, clôture sans réponse, opposition d'un contact, budget épuisé, contrôle des offres sur un faux site, import relancé deux fois.
- Les trois écrans dans Chrome, en largeur d'ordinateur et de téléphone, sans erreur dans la console.

**Pas encore vérifié**

- Une vraie recherche d'email chez Hunter. Seul l'appel gratuit « compte » a été fait avec la vraie clé (2026-12-14) : la clé est acceptée et le nombre de crédits restants est bien lu. Le format des autres réponses vient de la doc de Hunter.
- Le dépôt d'un brouillon dans Shipmail (pas de clé avec le droit `drafts:compose` en local).
- Le connecteur sur claude.ai et son usage par la tâche planifiée.
- Les deux tâches planifiées sur Vercel.

**Limites connues**

- Un site qui répond 200 avec une page vide remplie par JavaScript reste « en ligne » : HQ ne lit que le HTML reçu.
- Si un site affiche « offre pourvue » à tort, l'offre expire ; la tâche du lundi peut la rétablir en la revoyant en ligne.
- Le contrôle quotidien dispose de 60 secondes, le maximum de l'offre Vercel du projet (300 secondes demandées au départ : le déploiement était refusé). Il n'ouvre plus de page après 35 secondes et remet le reste au lendemain, en commençant par les offres vues il y a le plus longtemps. Avec 1,5 seconde entre deux pages d'un même site, cela fait une quinzaine d'offres par site et par jour : au-delà, une offre de ce site est revue tous les deux ou trois jours.

## Un seul écran, et la veille à la demande (2026-12-17)

Deux décisions de David, qui changent la spec sur ces points.

- **« Cette semaine » et « Toutes les boîtes » ne font plus qu'un écran**, `/hq/businesses`. En haut, la session du lundi, inchangée : relances dues, rappels, boîtes prêtes, sous forme de cartes. En dessous, « Les autres boîtes », une ligne par boîte : celles reportées à plus tard, puis en discussion, en préparation (avec ce qui manque), en attente de réponse, clientes, sans réponse, écartées. Chaque boîte n'apparaît qu'une fois. L'ancienne adresse `/hq/businesses/all` y renvoie. Là où la spec dit « Cette semaine » ou « Toutes les boîtes », lire : la moitié haute ou basse de cet écran. Le principe 1 tient : une boîte inachevée n'a pas de carte dans la session.
- **Un bouton « Lancer la veille »** démarre la tâche du lundi sans attendre lundi. La carte des fonctionnalités excluait « recherche lancée depuis l'UI » (F4) : cette exclusion est levée. HQ ne cherche toujours rien lui-même. Le bouton appelle le déclencheur API de la tâche planifiée (`apps/web/utils/hq/businesses/monday-task.ts`), qui tourne chez Claude avec son prompt et le connecteur HQ, comme un lundi. Branchement : `docs/hq/mcp.md`, section 5.

**Choix techniques (Claude)**

- **Un lancement réserve les 15 minutes suivantes.** HQ note l'heure du lancement en base avant d'appeler Claude, par une seule mise à jour qui ne passe que si le lancement précédent a plus de 15 minutes : deux clics au même instant n'en obtiennent qu'un. Une seconde exécution referait les mêmes recherches. Si Claude refuse nettement (jeton, tâche inconnue ou en pause, limite horaire), la réservation est rendue. Sans réponse de Claude, elle est gardée : l'exécution existe peut-être, et HQ dit de vérifier sur claude.ai avant de relancer.
- Ce garde-fou ne regarde pas le dernier appel du connecteur : un appel depuis une simple conversation (le test du branchement, par exemple) aurait bloqué le bouton à tort. Première version écartée après la revue de la PR.
- Une exécution qui dure plus de 15 minutes peut donc être doublée par un second clic. Le lien « Suivre sur claude.ai » montre si elle tourne encore.
- Le bouton ne retient ni le jeton ni l'adresse de la tâche dans le dépôt : deux variables d'environnement. Sans elles, il dit qu'il n'est pas branché.
- Tant que la réservation tient (15 minutes), l'écran le dit, à chaque chargement et dans chaque onglet : « Veille lancée à 14:32 », avec « Suivre sur claude.ai ». Seule une adresse `https://claude.ai/…` est affichée. Sans lien (Claude n'a pas répondu, n'en a pas donné, ou il n'a pas pu être enregistré), l'écran dit qu'un lancement a été demandé, à quelle heure, de vérifier sur claude.ai, et à quelle heure le suivant sera possible. Une première version n'affichait rien sans lien : un autre onglet ne savait pas qu'une exécution existait peut-être. Corrigée après la revue de la PR.
- Le bandeau donne des heures, pas « il y a 3 min » : dans un onglet resté ouvert, une heure reste vraie. Pas de minuteur côté navigateur pour autant.
- **L'adresse de l'exécution est gardée en base, pas dans l'adresse de la page HQ.** La première version la passait dans l'adresse (`?link=`). Or PostHog enregistre l'adresse complète de chaque page vue, HQ compris : le lien privé de l'exécution serait parti chez un tiers. Écartée après la revue de la PR. D'où deux migrations, `20261217120000` (date du lancement) et `20261217130000` (lien), plutôt qu'une seule modifiée après coup : `db-push` ne rejoue pas une migration déjà passée.
- Deux requêtes à quelques millisecondes d'écart ne lisent pas l'horloge dans l'ordre où la base les sert. Celle qui perd peut donc trouver une date de lancement légèrement en avance sur la sienne : elle compte comme « à l'instant », avec 15 minutes à attendre.

**Vérifié** (2026-12-17, base locale et faux service à la place de Claude) : l'écran unique à 320, 390 et 1440 px et en mode sombre ; le renvoi de l'ancienne adresse ; le bouton (attente, un seul appel, message, lien) ; la réservation contre une base PostgreSQL (douze lancements au même instant, un seul passe ; refus net de Claude ; réponse perdue ; migrations absentes, ou la première seule) ; le bandeau lu en base (présent après rechargement, parti après 15 minutes, affiché aussi sans lien après une réponse perdue, jamais de lien vers une autre adresse que claude.ai, aucune adresse de page HQ ne contient celle de l'exécution).

**Pas encore vérifié** : le message d'une réservation qui n'a pas pu être rendue (pas de panne de base à la demande). Et un vrai lancement. Il faut le jeton, que seul David peut générer, et un lancement écrit dans la base de production et peut dépenser des crédits Hunter. La doc ne dit pas si une tâche créée sur claude.ai sans dépôt de code accepte un déclencheur API.

## Hunter trouve le décideur (2026-12-24)

Décision de David : quand la veille ne trouve pas le décideur sur le web, Hunter le cherche. Les 17 boîtes « en préparation » attendaient toutes un contact. La v1 excluait la Domain Search de Hunter pour garder les crédits ; cette exclusion est levée.

- **Deux déclencheurs** : l'outil MCP `find_decision_makers`, que la veille appelle avant de chercher sur le web, et le bouton « Trouver les décideurs » sur la fiche d'une boîte.
- **Deux personnes au plus par recherche.** À partir du 2027-01-12, une Domain Search filtrée par poste coûte 1 crédit par email renvoyé (1 pour 10 avant). HQ compte toujours 1 crédit par email quand Hunter ne dit pas ce qu'il a facturé : le budget n'est jamais sous-estimé.

**Choix techniques (Claude)**

- Les postes demandés suivent l'effectif, comme le ciblage de la veille : moins de 50 personnes, CTO, cofondateur, CEO ; de 50 à 300, CTO, VP Engineering, Head of Mobile, Engineering Manager ; plus de 300, Head of Mobile, Engineering Manager ; effectif inconnu, les six. HQ classe ensuite les réponses par poste, puis par fiabilité de l'email ; le meilleur devient contact principal s'il n'y en a pas.
- **Une recherche par boîte tous les 90 jours, quel que soit le résultat.** Chaque recherche laisse une ligne dans `hunter_usage`, même à 0 crédit, et une dans l'historique (`contacts_found` ou `contacts_not_found`). D'où la migration `20261224120000`, qui élargit les deux contraintes.
- La source d'un contact Hunter est la première page publique où Hunter a vu l'email (encore en ligne de préférence), sinon la page Hunter du domaine. `source` vaut `hunter`. Le profil LinkedIn donné par Hunter est gardé s'il pointe vers linkedin.com et n'est pas déjà sur un autre contact.
- Une personne déjà enregistrée (même prénom et nom, opposée ou non) n'est ni recréée ni modifiée. Hunter ne renvoie que des adresses nominatives (`type=personal`) ; une adresse sans nom est écartée, mais elle est facturée.

**Vérifié** (2026-12-24) : tests unitaires du client (requête, lecture des sources, crédits) et des règles (postes, classement, limite, refus). Contre une base PostgreSQL locale avec toutes les migrations et un faux Hunter : deux décideurs enregistrés, le CTO principal devant le CEO, statut d'email, source, profil LinkedIn, crédits déduits du budget, ligne d'historique ; seconde recherche refusée (90 jours) sans appel à Hunter ; recherche vide notée à 0 crédit et bloquant la suivante. La migration et son annulation passent, dans les deux sens.

**Pas encore vérifié** : une vraie Domain Search avec la clé de production, et donc le format exact de la réponse de Hunter (il vient de sa doc, lue le 2026-12-24).

## Un tableau sous la session (2026-12-25)

Décision de David : la moitié basse de l'écran devient un tableau, une colonne par étape, avec l'état des offres sur chaque carte. But : voir d'un coup d'œil où en est chaque boîte (F3). La liste par groupes ne le permettait plus : 18 boîtes, dont 17 en préparation avec la même phrase.

- **Cinq colonnes** : En préparation, Prêtes, Contactées (relance prévue, ou deux relances envoyées), En discussion (avec ou sans rappel), Clientes. Une colonne se calcule comme les groupes d'avant, elle ne se saisit pas. « Sans réponse » et « Écartées » sont des impasses : sous le tableau, deux lignes repliées avec leur nombre, même à zéro.
- **Une carte par boîte, en lecture seule** : nom, contact ou domaine, état des offres, et la phrase de l'ancienne ligne (« Il manque : … », « Relance 1 le … »). Pas de glisser-déposer : chaque changement de statut a ses conditions (« Fait » veut un brouillon, « Écarter » une raison), et la carte ouvre la fiche où sont les boutons.
- **État des offres** : il se lit dans le statut déjà enregistré de chaque offre, sans nouveau statut. Un seul badge par carte, vert quand une offre compte comme en ligne, gris sinon : « Offre en ligne · 12 j », « Offre vue en ligne · 12 j » (HQ ne peut pas lire la page, la veille l'a vue il y a moins de 7 jours), « Offre non vérifiable », « Offre expirée », « Aucune offre ». L'âge est celui de la plus récente ; le nombre est donné quand plusieurs offres sont dans cet état (« 2 offres en ligne »).
- **Toutes les boîtes sont dans le tableau**, celles de la session aussi, avec un badge « Cette semaine ». Ceci remplace « Chaque boîte n'apparaît qu'une fois » (2026-12-17) : un pipeline avec des trous là où il y a du travail ne se lit pas. La session du haut ne change pas. Le titre devient « Toutes les entreprises ».
- **Ce qui est dû ne porte pas de date.** Une carte « Cette semaine » dit « Premier message à envoyer », « Relance 1 à faire », « Rappel à traiter ». La date (« le 21 déc. 2026 ») n'est donnée que pour ce qui est prévu plus tard : sur une carte due, elle se lisait comme le jour de l'envoi.
- **Une offre que HQ ne peut pas lire, vue par la veille depuis moins de 7 jours, s'appelle « Offre vue en ligne » partout** : sur le tableau et sur la carte de la session, en vert. La fiche explique la règle en toutes lettres sous ses offres.
- **Limite acceptée par David** : aujourd'hui 17 boîtes sur 18 sont dans la première colonne. Le tableau montre le pipeline, il ne le remplit pas : c'est la veille qui doit finir les préparations.

Écarté pendant la session : une carte par offre (une boîte à trois offres apparaîtrait trois fois), un statut d'offre saisi à la main (tri manuel, exclu par le principe 2), le suivi d'une proposition commerciale (hors périmètre), un bouton pour passer de la liste au tableau (deux vues à tenir).

**Choix techniques (Claude)**

- Ordre dans une colonne, la carte la plus proche de sa prochaine étape en haut. En préparation : les boîtes qui ont une offre en ligne d'abord (sans elle, une boîte ne peut pas devenir prête), puis le signal le plus récent. Prêtes : signal le plus récent. Contactées : prochaine relance, puis celles qui n'attendent plus qu'une réponse. En discussion : date de rappel, puis dernière modification. Clientes : dernière modification.
- Huit cartes par colonne, le reste derrière « N autres entreprises » (le `Disclosure` de HQ, un `<details>` sans JavaScript). Pas de défilement dans une colonne. Seule la note d'une boîte en discussion, un texte libre, est coupée à trois lignes (entière au survol et sur la fiche) ; ce que HQ écrit lui-même, comme « Il manque : … », est toujours affiché en entier.
- **Le badge suit la règle « prête ».** Il est calculé par `postingSummary`, à côté de `livePostings` dans `readiness.ts` : une carte ne dit jamais « en ligne » d'une boîte à qui il manque « une offre en ligne ». Une première version lisait le statut brut : deux cartes au même badge « non vérifiable » se retrouvaient en haut et en bas de la colonne. Corrigée après la revue.
- Cinq colonnes côte à côte quand le tableau lui-même fait 1024 px de large, soit une fenêtre d'environ 1370 px avec la barre latérale de HQ. En dessous, les colonnes s'empilent (cartes par deux quand il y a la place) : jamais de tableau à faire défiler de côté. Une colonne vide reste affichée. La première version passait en colonnes dès une fenêtre de 1024 px, sans compter la barre latérale : une carte faisait 121 px, chaque badge tenait sur deux lignes et « Il manque » était coupé. Corrigée après la revue d'interface.
- Aucune bibliothèque ajoutée. Le calcul est dans `apps/web/utils/hq/businesses/board.ts` (`boardView`), l'affichage dans `components/hq/businesses/business-board.tsx`. Les boîtes sont lues une fois (`viewsOf`), puis la session et le tableau en partent. `weekView` ne garde que la session et les boîtes en préparation, que le rappel du lundi compte. Dans le code le mot est « board », jamais « kanban ».

**Vérifié** (2026-12-25) : tests unitaires des colonnes, des ordres et de l'état des offres, dont « chaque boîte est dans le tableau une seule fois » et « le badge et ce qui manque disent la même chose ». Le tableau dans Chrome avec des boîtes inventées, à 390, 820 et 1440 px et en mode sombre : pas de défilement horizontal, pas d'erreur dans la console, « 1 autre entreprise » à la neuvième carte, les deux listes repliées s'ouvrent, une note longue est coupée à trois lignes, « Il manque » jamais. Après la revue d'interface : de 320 à 1440 px, aucun badge sur deux lignes ; contrastes mesurés dans les deux thèmes (le plus faible, 4,72:1) ; parcours au clavier dans l'ordre des colonnes, anneau de focus visible à chaque arrêt.

**Pas encore vérifié** : l'écran complet avec les vraies boîtes. La page charge les mêmes données qu'avant, mais le tableau n'a été vu qu'avec des boîtes inventées.

## HQ cherche les offres (2026-12-26)

Demande de David : un bouton qui lit le web, trouve les offres et les enregistre, « comme Hunter ». Sur la fiche d'une boîte, sous les offres : « Trouver les offres ». Même forme que « Trouver les décideurs » : un clic, HQ cherche, enregistre, laisse une ligne dans l'historique et dit ce qu'il a trouvé.

- **Ce que HQ lit** : la page d'accueil du domaine, ses liens « carrières » (au plus trois, sinon `/careers` et `/jobs`), le flux public de l'outil de recrutement que ces pages désignent (Teamtailor, Lever, Ashby, Greenhouse, Workable, SmartRecruiters), les offres décrites en JSON-LD sur ces pages, et Welcome to the Jungle.
- **Ce que HQ garde** : une offre dont le titre dit React Native ; sinon mobile, iOS ou Android avec un mot de métier (développeur, ingénieur, lead…) et sans mot de vente, de produit ou de design ; sinon un titre de développeur dont la description parle de React Native. Cinq nouvelles offres au plus par recherche, React Native d'abord, puis les plus récentes.
- **Ni IA, ni clé, ni crédit, ni migration.** La recherche est une suite de lectures de pages publiques. Une offre trouvée s'enregistre comme une offre ajoutée à la main (`upsertJobPosting`, ligne « Offre repérée »). Une recherche qui ne change rien laisse une note dans l'historique, avec la phrase affichée.
- **Pas d'outil MCP pour la veille** : la demande portait sur le bouton. À ajouter si la veille doit s'en servir.

**Choix techniques (Claude)**

- Deux fichiers, comme la vérification des offres : `posting-search.ts` (lecture des pages et des flux, règle de pertinence, phrase du résultat ; sans réseau) et `posting-search-runner.ts` (requêtes et enregistrement). `findJobPostings` est dans le second et pas dans `repository.ts`, qui sinon importerait un fichier qui l'importe.
- Les mêmes garde-fous que la vérification : adresse publique contrôlée à chaque redirection, LinkedIn jamais ouvert, 10 secondes par requête, 35 secondes en tout (la route en a 60).
- **Welcome to the Jungle** n'a pas d'API publique et ses pages d'entreprise sont vides sans JavaScript. HQ lit les plans du site que son `robots.txt` annonce (neuf fichiers, toutes les offres en ligne), gardés une heure en mémoire. Le nom de l'entreprise chez Welcome to the Jungle vient d'un lien sur le site de la boîte. Sinon il est deviné à partir du nom ou du domaine, et une offre n'est alors gardée que si sa page nomme le site de la boîte : deux entreprises peuvent porter le même nom.
- Quand Welcome to the Jungle refuse la page d'une offre (son pare-feu demande parfois une vérification de navigateur), HQ ne contourne rien et ne redemande pas. Pour un nom venu du site de la boîte, l'offre est gardée avec le titre lu dans son adresse. Pour un nom deviné, rien n'est gardé, et le résultat dit « Illisible : Welcome to the Jungle ».
- Une offre déjà enregistrée est seulement revue (date « vue en ligne », statut « en ligne ») : son titre ne change pas. Une offre au même titre qu'une offre encore ouverte n'est pas ajoutée une seconde fois sous une autre adresse. Une boîte écartée n'est pas cherchée.
- HQ se présente sous son nom (`weshipit-hq/1.0`, avec l'adresse du site). La vérification quotidienne des offres garde son en-tête actuel.

**Vérifié** (2026-12-26) : 103 tests unitaires (pertinence, liens carrières, chaque flux, Welcome to the Jungle, garde-fous, enregistrement). Recherche à blanc, sans rien écrire, sur les 15 boîtes non écartées : 2 à 4 secondes et une quinzaine de requêtes chacune, une offre trouvée pour 5 d'entre elles. Le bouton dans Chrome contre une base PostgreSQL locale : attente (« Recherche… », bouton en attente), offre enregistrée avec sa ligne d'historique, second clic qui ne crée pas de doublon, phrase et note quand rien n'est trouvé, aucune erreur dans la console.

**Pas encore vérifié** : le bouton en production. Les sites et Welcome to the Jungle peuvent répondre autrement aux adresses de Vercel qu'à un poste local (un site a répondu 403 à une lecture et 200 à l'autre le même jour). L'adresse du flux Greenhouse hébergé en Europe est déduite, pas observée.

**Limites connues**

- Une boîte sans page carrières lisible, ou dont l'outil de recrutement n'est pas dans la liste, ne donne rien : l'offre s'ajoute à la main. Les offres publiées seulement sur LinkedIn ou Indeed ne sont pas cherchées.
- Un titre lu dans une adresse Welcome to the Jungle est en minuscules et sans accents (« developpeur react native »). Il se corrige en ajoutant l'offre à la main avec la même adresse.
- La vérification quotidienne ne peut pas lire Welcome to the Jungle : une offre trouvée là devient « vue en ligne » pendant 7 jours, puis « non vérifiable ». Un nouveau clic sur le bouton la revoit.
- La date enregistrée est celle où HQ a vu l'offre, pas sa date de publication, même quand le flux la donne.

## « Générer une idée » pour le premier message (2026-12-27)

Demande de David : quand une boîte a un contact et une offre, un bouton à côté de « Enregistrer le brouillon » qui remplit l'objet et le message avec un exemple d'email.

- **Où** : sur la fiche d'une boîte repérée, dans « Préparer le premier message ». Le bouton n'apparaît que si la boîte a un contact joignable et une offre qui compte comme en ligne.
- **Ce qu'il fait** : il remplit l'objet et le message, et « Pourquoi maintenant » seulement s'il est vide. Chaque clic montre l'idée suivante, puis revient à la première ; une ligne sous les boutons dit laquelle (« Idée 2 sur 4 : … »). Rien n'est enregistré avant « Enregistrer le brouillon ».
- **Quatre idées, quatre façons de demander**, pour pouvoir comparer les réponses : le problème et une question simple ; un avis sur l'app envoyé sans appel ; une preuve et un appel de 15 minutes ; deux lignes et une réponse par un chiffre (1, 2 ou 3).
- **Les mêmes règles que la veille** : « Bonjour prénom », un fait précis (l'intitulé de l'offre et son ancienneté), une seule demande à la fin. Moins de 60 jours : un renfort le temps du recrutement. 60 jours ou plus : une mission. Par LinkedIn : pas d'objet et un texte plus court. Ni désinscription ni origine du contact, que HQ ajoute.
- **Aucune signature** (David, à la relecture de la PR : « they are boring, less is more »). La règle vaut pour tout brouillon de prospection : les idées, les relances de secours de HQ, et la veille (`MCP_INSTRUCTIONS`, `docs/veille-prompt.md`, spec). Une relance de secours déjà enregistrée avec l'ancienne signature est encore reconnue comme un texte de HQ : la synchronisation suivante la réécrit sans signature. Un brouillon écrit par la veille ou retouché à la main ne change pas.
- **Ni IA, ni clé, ni migration.** Les textes sont écrits une fois dans le code, comme les relances de secours. Ce sont des points de départ : David réécrit ce qu'il garde.

**Choix techniques (Claude)**

- Les textes et leurs règles sont dans `apps/web/utils/hq/businesses/draft-ideas.ts` (`draftIdeas`, `ideaPosting`, `ideaSignal`), le formulaire dans `components/hq/businesses/first-message-form.tsx`. La page calcule les idées et les passe au formulaire.
- **L'offre citée** : celle ouverte depuis 60 jours ou plus s'il y en a une (la plus ancienne), sinon la plus proche de React Native (`relevanceOf`), puis la plus ancienne.
- **L'ancienneté est arrondie vers le bas** (« depuis 3 semaines », « depuis 2 mois ») et n'est pas écrite sous une semaine : HQ connaît le jour où il a vu l'offre, pas celui de sa publication.
- Les deux preuves citées sont celles du site : React Native depuis 2016, première pull request sous 48 heures pour la plupart des équipes. Aucun nom de client.
- Un texte tapé à la main, ou une idée retouchée, n'est pas remplacé sans confirmation.
- Pas de créneaux proposés dans l'idée « appel » : HQ ne connaît pas l'agenda de David.

**Vérifié** (2026-12-27) : tests unitaires des textes (quatre idées différentes, une seule demande, objet court, longueurs acceptées par le formulaire avec les valeurs les plus longues, offre citée, raison) et du formulaire (remplissage, idée suivante, confirmation, envoi). Le bouton dans Chrome avec une boîte inventée, à 1280 px en clair et 390 px en sombre : les quatre idées défilent, aucune erreur dans la console, pas de défilement horizontal.

**Pas encore vérifié** : la fiche d'une vraie boîte, et ce que ces emails donnent une fois envoyés. L'idée « avis sur l'app » suppose que l'app est publique et que David envoie cet avis.

## Les boîtes à contacter en premier dans Slack (2026-12-28)

**Demande** : le message Slack de 9 h ne donnait que des nombres ; le classement « les 5 actions à faire en premier » restait dans le résumé de la veille, sur claude.ai.

**Choix (David)** : le message de 9 h nomme lui-même les boîtes prêtes, avec la raison que la veille a écrite (`signal`). La veille ne change pas et ne poste rien dans Slack.

**Choix techniques (Claude)**

- Ordre : email vérifié d'abord, puis l'offre en ligne la plus ancienne (`rankPicks` dans `apps/web/utils/hq/businesses/reminder.ts`). À égalité, l'ordre de la session (signal le plus frais).
- Cinq boîtes au plus (`PICKS_MAX`), puis « Et N autres dans la session. ». Noms et raisons échappés pour Slack.
- Le classement de la veille n'est pas repris : HQ ne le connaît pas. Les actions qui ne visent pas une boîte (réglages réseau, par exemple) restent dans le résumé de la veille.

**Vérifié** (2026-12-28) : tests unitaires du classement et du message (cinq noms, le reste compté, raison vide, échappement). **Pas encore vérifié** : le message d'un vrai lundi.

## Questions ouvertes

- Le connecteur personnalisé de claude.ai : branché le 2026-12-24 avec une clé API (« Connected »), et ajouté à la tâche planifiée Claude Code. Reste à voir la tâche écrire en base un lundi.
