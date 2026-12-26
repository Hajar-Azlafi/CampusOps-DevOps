# CampusOps-DevOps

CampusOps est une application universitaire de gestion et de reservation des espaces pedagogiques.

## Objectifs DevOps

- automatiser les builds frontend et backend ;
- fournir un environnement reproductible avec Docker Compose ;
- preparer une pipeline Jenkins (build, tests, images Docker) ;
- publier les images sur Docker Hub ;
- deployer l'application.

## Architecture

```text
Navigateur
   |
   | http://localhost:5173
   v
Frontend React/Vite + Nginx
   |
   | http://localhost:8080/api
   v
Backend Java 21 / Spring Boot + Maven
   |
   v
PostgreSQL 16
```

Les trois services sont relies par le reseau Docker `campusops-network`.

## Technologies

- React 19, Vite 8 et Nginx
- Java 21, Spring Boot 4.1 et Maven
- PostgreSQL 16
- Docker et Docker Compose
- GitHub et Jenkins (prochaine etape)

## Structure du depot

```text
.
|-- compose.yaml                  # Environnement Docker Compose
|-- .env.example                  # Modele des variables Docker
|-- campusops-backend/
|   |-- Dockerfile
|   |-- pom.xml
|   |-- mvnw / mvnw.cmd
|   `-- src/
`-- campusops-frontend/
    |-- Dockerfile
    |-- package.json
    |-- nginx.conf
    `-- src/
```

## Prerequis

- Git
- Docker avec Docker Compose
- Pour un lancement sans Docker : JDK 21, Maven 3.9+ ou le wrapper Maven
- Pour un lancement sans Docker : Node.js 22+ et npm

## Cloner le depot

```bash
git clone https://github.com/Hajar-Azlafi/CampusOps-DevOps.git
cd CampusOps-DevOps
```

## Configuration de l'environnement

Creer le fichier local `.env` a partir du modele :

```bash
Copy-Item .env.example .env
```

Sur Linux/macOS :

```bash
cp .env.example .env
```

Puis remplacer les placeholders. Ne jamais committer `.env` ou `secrets.properties`.

### Variables principales

| Variable | Obligatoire | Usage |
|---|---|---|
| `POSTGRES_DB` | Oui | Nom de la base PostgreSQL |
| `POSTGRES_USER` | Oui | Utilisateur PostgreSQL |
| `POSTGRES_PASSWORD` | Oui | Mot de passe PostgreSQL |
| `JWT_SECRET` | Oui | Cle de signature des jetons JWT |
| `ADMIN_DEFAULT_PASSWORD` | Oui | Mot de passe initial du compte administrateur |
| `RESPONSABLES_PASSWORD` | Oui | Mot de passe initial des comptes responsables |
| `CORS_ALLOWED_ORIGINS` | Oui | Origines frontend autorisees |
| `MAIL_HOST` | Non | Serveur SMTP |
| `MAIL_PORT` | Non | Port SMTP |
| `MAIL_USERNAME` | Non | Compte SMTP |
| `MAIL_PASSWORD` | Non | Mot de passe ou mot de passe d'application SMTP |
| `MAIL_FROM` | Non | Adresse expediteur |
| `MAIL_SMTP_AUTH` | Non | Authentification SMTP |
| `MAIL_SMTP_STARTTLS` | Non | Activation de STARTTLS |
| `MAIL_ENABLED` | Non | Activation de l'envoi reel |
| `MAIL_RESET_TOKEN_MINUTES` | Non | Duree des liens de reinitialisation |
| `APP_LOGIN_URL` | Non | URL publique de connexion |
| `APP_RESET_URL` | Non | URL publique de reinitialisation |

Compose construit egalement `DB_URL`, `DB_USERNAME` et `DB_PASSWORD` a partir des variables PostgreSQL.

Le frontend peut utiliser `VITE_API_URL` dans `campusops-frontend/.env.example`. Avec Docker Compose, sa valeur par defaut est `http://localhost:8080/api`.

## Lancer avec Docker Compose

A la racine du depot :

```bash
docker compose up --build -d
```

Acces :

- Frontend : http://localhost:5173
- Backend : http://localhost:8080
- API backend : http://localhost:8080/api
- PostgreSQL : `localhost:5434`

## Commandes utiles

Consulter les logs :

```bash
docker compose logs -f
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f db
```

Verifier l'etat :

```bash
docker compose ps
docker compose config
docker compose top
```

Redemarrer les services :

```bash
docker compose restart
docker compose up -d
```

Arreter sans supprimer les donnees :

```bash
docker compose down
```

Recreer les conteneurs et les images :

```bash
docker compose down
docker compose up --build -d
```

## PostgreSQL

- Image Docker : `postgres:16`
- Port hote : `5434`
- Port conteneur : `5432`
- Volume persistant : `campusops_pgdata`
- Nom du service Docker : `db`
- URL JDBC utilisee par le backend : `jdbc:postgresql://db:5432/<POSTGRES_DB>`

La suppression avec `docker compose down -v` supprime aussi les donnees locales. Ne pas utiliser cette commande sur des donnees a conserver.

## Developpement local

Backend Maven :

```bash
cd campusops-backend
./mvnw test
```

Sur Windows :

```powershell
cd campusops-backend
.\mvnw.cmd test
```

Frontend npm :

```bash
cd campusops-frontend
npm ci
npm run dev
npm run build
```

## Contribution Git

1. Partir de `main` :

   ```bash
   git switch main
   git pull --ff-only
   git switch -c feature/nom-de-la-fonctionnalite
   ```

2. Faire des modifications petites et testees.
3. Commits clairs :

   ```bash
   git add chemins-modifies
   git commit -m "feat: ajouter la fonctionnalite"
   git push -u origin feature/nom-de-la-fonctionnalite
   ```

4. Ouvrir une Pull Request vers `main`.
5. Demander une revue d'au moins un membre de l'equipe.
6. Verifier que les builds, tests et Docker Compose passent avant la fusion.

## Prochaines etapes DevOps

- Creer un Jenkinsfile et un pipeline multibranche.
- Executer les tests Maven et le build npm dans Jenkins.
- Construire les Dockerfiles frontend/backend.
- Publier les images versionnees sur Docker Hub.
- Deployer l'application.

Le guide de travail à quatre membres est disponible dans [README-CICD.md](./README-CICD.md).


## Démarrage rapide pour les membres de l'équipe

Pour récupérer et lancer le projet sur votre ordinateur :

1. Démarrer Docker Desktop.
2. Cloner le dépôt GitHub :

   ```bash
   git clone https://github.com/Hajar-Azlafi/CampusOps-DevOps.git
   cd CampusOps-DevOps
   ```

4. Créer votre fichier de configuration :

   ```powershell
   Copy-Item .env.example .env
   ```

5. Ouvrir `.env` et renseigner les variables obligatoires.

Chaque membre de l'équipe dispose de sa propre base de données PostgreSQL locale.

La base de données est créée automatiquement par Docker Compose lors du premier démarrage, grâce aux variables définies dans le fichier .env :

POSTGRES_DB=campusops_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=votre_mot_de_passe

6. Construire et démarrer les services :

   ```bash
   docker compose up --build -d
   ```
   Adapter les valeurs à votre environnement local.

7. Accéder à l'application :

   - Frontend : http://localhost:5173
   - Backend : http://localhost:8080

Pour vérifier que tous les services fonctionnent :

```bash
docker compose ps
```

Pour consulter les erreurs éventuelles :

```bash
docker compose logs -f
```