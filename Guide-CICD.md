# Guide de travail CI/CD — CampusOps

Ce guide organise le travail de quatre membres pour passer de l'environnement Docker local à une chaîne CI/CD avec Jenkins, Docker Hub, Kubernetes, puis éventuellement le déploiement vers le coud et le monitoring.


## 1. Objectif et état initial

Parcours cible :

```text
Pull Request GitHub
        |
        v
Jenkins : tests + qualité + builds
        |
        v
Images Docker taguées et publiées sur Docker Hub
        |
        v
Déploiement et validation sur Minikube
        |
        +--> Prometheus + Grafana
        |
        +--> Déploiement 
```

Éléments déjà présents :

- [compose.yaml](./compose.yaml) lance PostgreSQL, le backend et le frontend.
- Les [Dockerfiles](./campusops-backend/Dockerfile) existent pour le backend et le [frontend](./campusops-frontend/Dockerfile).
- Les tests Maven, le build frontend et l'audit npm ont été exécutés avec succès.
- Le frontend dispose d'un script `lint`, mais son exécution a échoué avec **110 erreurs et 12 avertissements**. Ce résultat doit être traité comme un contrôle en échec, pas comme un succès de pipeline.
- Aucun `Jenkinsfile`, workflow GitHub, manifest Kubernetes, configuration Prometheus ou Grafana n'est présent dans le dépôt au moment de cet audit.

Le frontend utilise une URL d'API par défaut en `localhost`. Cette configuration convient au navigateur local, mais doit être réglée avant le déploiement distant : le navigateur d'un utilisateur AWS ne peut pas joindre le `localhost` du serveur. Le mode de routage API (par exemple un proxy Nginx vers le service backend) doit être décidé en équipe avant de figer l'image frontend.

## 2. Rôles et livrables des quatre membres

Les rôles attribuent un propriétaire principal aux livrables; chaque membre doit aussi comprendre le parcours complet et relire une PR d'un autre membre.

### Membre 1 — Qualité, tests et Jenkins

**Mission**

1. Reproduire ESLint du frontend.
2. Corriger les problèmes pertinents sans désactiver globalement les règles. Si une partie est reportée, la garder visible comme contrôle non bloquant temporaire, avec une échéance.
3. Créer le `Jenkinsfile` (à créer) : checkout, tests Maven, audit npm, lint et build frontend.
4. Ajouter la construction des images après accord avec le membre 2.
5. Tester Jenkins sur une instance locale et documenter son déclenchement depuis GitHub.

**Fichiers principaux :** nouveau `Jenkinsfile`; [eslint.config.js](./campusops-frontend/eslint.config.js) et sources frontend si les corrections sont nécessaires; section CI de ce guide.

**Outils :** Jenkins, Java 21/Maven Wrapper, Node.js/npm, Docker, Git.

**Terminé lorsque :** les étapes CI ont des résultats explicites; les tests et builds réussissent; le lint n'est déclaré vert que lorsque la commande passe; aucun identifiant n'est stocké dans le dépôt.

**Peut commencer immédiatement :** diagnostic ESLint, tests Maven/npm, installation ou prise en main de Jenkins local.

**Attend :** noms et tags d'image du membre 2 avant d'ajouter le push Docker Hub.

### Membre 2 — Docker, Compose, API et Docker Hub

**Mission**

1. Définir les noms d'images et les tags versionnés avec le membre 1.
2. Décider et implémenter avec l'équipe une configuration d'API adaptée au local et au déploiement distant.
3. Valider les Dockerfiles et Compose après les changements retenus.
4. Créer les dépôts Docker Hub et configurer les identifiants comme credentials Jenkins.
5. Fournir au membre 3 le nom des images et l'interface réseau des services.

**Fichiers principaux :** [compose.yaml](./compose.yaml), [Dockerfile backend](./campusops-backend/Dockerfile), [Dockerfile frontend](./campusops-frontend/Dockerfile), [Nginx](./campusops-frontend/nginx.conf), [client API](./campusops-frontend/src/api/axiosClient.js), [.env.example](./.env.example).

**Outils :** Docker Desktop/Engine, Docker Compose, Docker Hub, Nginx, Vite.

**Terminé lorsque :** les images sont reproductibles, taguées avec un identifiant de commit ou de version, publiées sans fuite de credentials; le même frontend fonctionne avec le routage retenu pour Compose et Kubernetes.

**Peut commencer immédiatement :** proposer les tags, analyser la configuration API et vérifier le build Compose.

**Attend :** validation d'équipe du contrat API avant une modification qui change le routage.

### Membre 3 — Kubernetes et Minikube

**Mission**

1. Installer/valider Minikube et `kubectl`.
2. Créer les manifests Kubernetes (aucun n'existe encore), par exemple dans `deploy/kubernetes/`.
3. Définir Deployments, Services, ConfigMaps, Secrets non versionnés, probes et persistance PostgreSQL.
4. Déployer d'abord avec des images locales; ensuite vérifier le pull des images Docker Hub.
5. Tester accessibilité, connexion backend/base, redémarrage et persistance des données.

**Fichiers principaux :** manifests Kubernetes à créer et section Minikube du guide.

**Outils :** Docker, Minikube, `kubectl`, YAML; Helm si retenu avec le membre 4.

**Terminé lorsque :** un autre membre peut reproduire le déploiement Minikube depuis les instructions; les pods sont prêts, les services accessibles, et le test de persistance est documenté.

**Peut commencer immédiatement :** installer Minikube et préparer les manifests à partir des services Compose.

**Attend :** le contrat API pour la recette frontend complète et les tags Docker Hub pour tester le pull depuis le registre.

### Membre 4 — Monitoring et cloud

**Mission**

1. Ajouter l'instrumentation de santé et de métriques backend nécessaire à Prometheus, avec tests.
2. Vérifier que les endpoints de métriques ne sont pas exposés publiquement sans contrôle.
3. Installer Prometheus et Grafana sur Minikube, puis produire un dashboard utile.
4. Comparer les options AWS/Azure et estimer les coûts, sans créer de ressources avant accord de l'équipe.
5. Après validation Minikube et autorisation budgétaire, déployer et tester dans le cloud; documenter la suppression des ressources.

**Fichiers principaux :** [pom.xml](./campusops-backend/pom.xml), [configuration Spring](./campusops-backend/src/main/resources/application.properties), tests backend; configurations de monitoring/cloud à créer.

**Outils :** Java/Maven, Prometheus, Grafana, Helm, `kubectl`; CLI cloud seulement si un compte et un budget sont autorisés.

**Terminé lorsque :** Prometheus collecte effectivement les métriques du backend, Grafana les affiche, et le statut du déploiement cloud est démontré ou reporté avec une raison vérifiable.

**Peut commencer immédiatement :** concevoir le dashboard et comparer les coûts.

**Attend :** accord sur l'ajout des dépendances backend; endpoints Minikube du membre 3 pour finaliser le scrape; autorisation de budget avant tout provisionnement.

## 3. Ordre du travail et dépendances

| Étape | Responsable | Peut commencer quand ? | Dépend de | Preuve attendue |
|---|---|---|---|---|
| Contrat d'API, noms de services, images et tags | Tous, piloté par M2 | Réunion de lancement | Aucun | Décision écrite dans une PR ou issue |
| Diagnostic ESLint et tests initiaux | M1 | Immédiatement | Aucun | Sorties des commandes et plan de correction |
| CI tests/build sans publication | M1 | Immédiatement | Outils Jenkins disponibles | Exécution Jenkins avec résultats visibles |
| Images et routage API | M2 | Après contrat API | Décision d'équipe | Build et test local |
| Publication Docker Hub | M1 + M2 | Après CI verte et images validées | Credentials Jenkins, dépôt Docker Hub | Image taguée visible dans le registre |
| Manifests et tests Minikube | M3 | Peut démarrer avec images locales | Contrat de services | Pods prêts et application accessible |
| Instrumentation backend | M4 | Après accord sur les dépendances | Tests backend | Endpoint health/métriques vérifiés |
| Prometheus/Grafana | M4 | Préparation parallèle; intégration après Minikube | Métriques M4 et endpoints M3 | Scrape réussi et dashboard alimenté |
| Déploiement AWS/Azure | M3 + M4 | Après recette Minikube et budget approuvé | Images, manifests, credentials cloud | URL distante et smoke tests, ou report documenté |

Graphe simplifié :

```text
Contrat d'intégration
  ├── M1 : diagnostic qualité ──> pipeline Jenkins
  ├── M2 : image + routage API ──> publication Docker Hub
  ├── M3 : manifests ────────────> recette Minikube
  └── M4 : métriques ────────────> Prometheus/Grafana sur Minikube
                                              |
                                 CI + images + Minikube
                                              |
                                      Déploiement cloud
```

**Synchronisations obligatoires :**

1. Début : accord sur l'API, les noms des services, le registre et les tags.
2. Avant publication : vérifier que la CI teste les changements avant tout push d'image.
3. Avant AWS : recette Minikube réussie.
4. Fin : recette collective et vérification des ressources cloud encore actives.

## 4. Pipeline cible

### Pull Request vers `main`

1. Checkout du commit de la PR.
2. Backend : `./mvnw -B test` sous Linux (Windows : `.\mvnw.cmd -B test`).
3. Frontend : `npm ci`, `npm audit --audit-level=low`, `npm run lint`, `npm run build`.
4. Construire les images Docker si les étapes précédentes passent.
5. Publier les résultats de tests et le statut de chaque étape.
6. **Ne pas publier d'image de livraison ni déployer depuis une PR non fusionnée.**

Tant que le lint échoue, son statut doit rester explicite. Si l'équipe choisit de le rendre temporairement non bloquant, elle doit l'indiquer dans Jenkins et fixer une date pour le rendre obligatoire; ne pas masquer l'échec.

### Fusion dans `main`

1. Rejouer les validations sur le commit fusionné.
2. Publier les images avec un tag immuable basé sur le SHA Git, et éventuellement un tag de version.
3. Déployer d'abord sur Minikube ou sur l'environnement de test retenu.
4. Exécuter les smoke tests et vérifier les logs, la santé backend et les métriques.
5. Le déploiement cloud reste une étape manuelle avec approbation tant que le budget et les accès ne sont pas confirmés.

Ne pas utiliser `latest` comme seul tag : un tag immuable permet de relier une image au commit qui l'a produite.

## 5. Commandes de validation locale

À la racine du dépôt, créer le `.env` local sans le committer :

```powershell
Copy-Item .env.example .env
docker compose config --quiet
docker compose up --build -d
docker compose ps
docker compose logs --tail=100
```

Tests du backend :

```powershell
Set-Location .\campusops-backend
.\mvnw.cmd -B test
```

Build, audit et lint du frontend :

```powershell
Set-Location .\campusops-frontend
npm ci
npm audit --audit-level=low
npm run lint
npm run build
```

Depuis la racine du dépôt, arrêter les services sans effacer le volume PostgreSQL :

```powershell
docker compose down
```

Ne pas utiliser `docker compose down -v` sauf si la suppression de la base locale est voulue.

## 6. GitHub et revue de code

- Protéger `main` si les droits du dépôt le permettent : PR obligatoire, une approbation minimum, contrôles CI requis et pas de push direct.
- Créer une branche par tâche : `fix/frontend-eslint`, `ci/jenkins-pipeline`, `feat/dockerhub-images`, `feat/minikube`, `feat/metrics`.
- Commits recommandés : `fix: corriger les diagnostics eslint`, `ci: ajouter les tests Jenkins`, `feat: ajouter le déploiement Minikube`, `docs: décrire les validations`.
- Une PR doit expliquer le changement, les commandes réellement exécutées, leurs résultats et les risques.
- Attribuer un propriétaire principal aux fichiers partagés : M1 au `Jenkinsfile`, M2 à Compose/Dockerfiles, M3 aux manifests Kubernetes, M4 au monitoring et aux dépendances de métriques.
- Ne jamais versionner `.env`, `secrets.properties`, credentials Docker Hub/AWS, tokens, dumps de base ou kubeconfig.
- Après merge, chaque membre met à jour sa branche depuis `main`; éviter les modifications simultanées des fichiers partagés.

## 7. Secrets, cloud et coûts

- Les identifiants Docker Hub sont stockés dans les credentials Jenkins; les credentials cloud restent dans le mécanisme sécurisé du fournisseur ou dans Jenkins.
- Les valeurs de démonstration ne doivent pas être réutilisées en production. Ne pas afficher les secrets dans les logs.
- Les Secrets Kubernetes ne doivent pas contenir de valeurs réelles dans des manifests versionnés.
- Faire la recette complète sur Minikube avant d'utiliser AWS ou Azure.
- « Free tier » ne veut pas dire « sans coûts » : machines, stockage, IP publiques, load balancers, réseau et cluster managé peuvent être facturés.
- Avant le cloud : vérifier l'offre du compte, estimer les coûts, configurer les alertes et obtenir l'accord de l'équipe.
- Après la démonstration : supprimer le cluster **et** vérifier les disques, IP, load balancers, volumes et autres ressources encore facturables.

## 8. Definition of Done de l'équipe

- [ ] Les commandes backend Maven sont exécutées et leur résultat est archivé dans Jenkins.
- [ ] Build et audit frontend réussissent; le statut ESLint est honnête et son éventuel report possède un responsable et une échéance.
- [ ] Les images publiées sont liées à un SHA Git et aucun secret n'est présent dans le dépôt.
- [ ] Le déploiement Minikube est reproductible par un autre membre.
- [ ] Le frontend atteint le backend depuis le navigateur dans l'environnement déployé.
- [ ] Prometheus collecte les métriques et Grafana présente des données réelles.
- [ ] Le statut AWS/Azure est vérifié : déployé avec accord et coût contrôlé, ou reporté sans prétendre que le cloud a été validé.
- [ ] Le README principal et ce guide décrivent des commandes réellement testées.

## 9. Planning indicatif

| Semaine | Priorité | Résultat |
|---|---|---|
| 1 | Diagnostic lint, contrats d'intégration, Jenkins de validation | Résultats de référence et pipeline de tests |
| 2 | Images, tags, credentials, routage API | Images prêtes et publiables |
| 3 | Manifests et tests Minikube | Application accessible avec stockage persistant |
| 4 | Métriques, Prometheus/Grafana, durcissement | Dashboard alimenté par des métriques réelles |
| 5 | Cloud conditionnel, recette, documentation | Démonstration finale ou report cloud justifié |

Le calendrier est indicatif. Si le compte cloud, le budget ou les accès manquent, terminer Minikube et le monitoring local avant de décaler le déploiement cloud.
