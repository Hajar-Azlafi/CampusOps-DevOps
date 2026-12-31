# CampusOps – Déploiement Kubernetes

## 1. Présentation

Cette partie décrit le déploiement de l'application CampusOps sur Kubernetes à l'aide de Minikube.

L'architecture comprend :
- **Frontend** : interface web.
- **Backend** : API Spring Boot.
- **PostgreSQL** : base de données avec stockage persistant.
- **Ingress NGINX** : accès à l'application via `campusops.local`.

## 2. Prérequis

- Docker Desktop
- Minikube
- kubectl
- Images Docker du Frontend et du Backend disponibles localement ou dans le registre configuré.

## 3. Démarrage du cluster

```bash
minikube start --driver=docker
minikube addons enable ingress
kubectl get nodes
```

## 4. Configuration des Secrets

Les fichiers suivants doivent être créés localement à partir des modèles :

- `backend-secret.yaml.example`
- `postgres-secret.yaml.example`

Remplacer les valeurs `A_REMPLACER` par les vraies valeurs.

**Important :** ne jamais versionner les fichiers contenant les vraies informations secrètes.

## 5. Déploiement

Depuis la racine du projet :

```bash
kubectl apply -f deploy/kubernetes/
```

Vérifier les ressources :

```bash
kubectl get pods -n campusops
kubectl get deployments -n campusops
kubectl get services -n campusops
kubectl get pvc -n campusops
kubectl get ingress -n campusops
```

## 6. Accès à l'application

L'application est accessible via :

```text
http://campusops.local
```

Le fichier hosts de Windows doit associer `campusops.local` à l'adresse IP de Minikube.

Pour consulter cette adresse :

```bash
minikube ip
```

L'accès au Frontend est également configuré via le NodePort `30080`.

## 7. Persistance PostgreSQL

PostgreSQL utilise un PersistentVolumeClaim nommé `postgres-pvc`, avec une capacité demandée de 2 GiB.

Vérifier son état :

```bash
kubectl get pvc -n campusops
```

Le statut attendu est `Bound`.

## 8. Vérification du déploiement

```bash
kubectl rollout status deployment/backend -n campusops
kubectl rollout status deployment/frontend -n campusops
kubectl rollout status deployment/postgres -n campusops
```

Consulter les logs :

```bash
kubectl logs deployment/backend -n campusops
kubectl logs deployment/frontend -n campusops
kubectl logs deployment/postgres -n campusops
```

## 9. Sauvegarde PostgreSQL

Exemple de sauvegarde :

```bash
kubectl exec -n campusops deployment/postgres -- sh -c "pg_dump -U postgres -d campusops_db" > backup-campusops.sql
```

Le fichier de sauvegarde doit rester local et ne doit pas être publié sur GitHub.

## 10. Nettoyage

Pour supprimer les ressources Kubernetes du projet :

```bash
kubectl delete -f deploy/kubernetes/
```

Attention : vérifier les ressources avant toute suppression, notamment le PersistentVolumeClaim et les données PostgreSQL.
