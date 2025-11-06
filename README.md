# Week-end Réseau V2

Application web de gestion des inscriptions pour le week-end réseau SGDF du 7-8 février 2026.

## 🎯 Objectif

Application locale-first permettant de gérer les inscriptions à l'événement avec :
- Authentification par lien magique (email OTP)
- Inscription des participants (présence, hébergement, garderie, régime alimentaire, souhaits)
- Tableau de bord administrateur avec statistiques
- Import/Export CSV
- Fermeture des inscriptions le 7 janvier 2026 à 23:59:59 (Europe/Paris)

## 🏗️ Architecture

### Stack Technique

- **Frontend**: Angular 20 (standalone components) + Angular Material
- **Backend**: Supabase (Auth, Postgres, RLS, Storage)
- **Base de données**: PostgreSQL avec Row Level Security
- **Authentification**: Magic Links (Email OTP)
- **Local-first**: Développement 100% local avec Supabase CLI

### Structure du Projet

```
/app
  /frontend       # Application Angular 20
    /src/app
      /core       # Services, guards, interceptors, models
      /features   # Composants métier (onboarding, registration, admin)
      /shared     # Composants partagés
  /supabase       # Backend Supabase
    /migrations   # Migrations SQL (001-064)
    /seed         # Données de test
/scripts          # Scripts de développement
```

## 🚀 Démarrage Rapide

### Prérequis

- **Node.js**: v22+ (voir `.nvmrc`)
- **npm**: v10+
- **Supabase CLI**: [Installation](https://supabase.com/docs/guides/cli)
- **PostgreSQL Client** (psql) pour l'import CSV

### Installation

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd week-end-reseau-v2
   ```

2. **Configuration Supabase**

   La configuration Supabase est dans `src/environments/environment.ts`.
   Pour le développement local, les valeurs par défaut fonctionnent directement.

   Pour la production, créez `src/environments/environment.prod.ts` avec vos vraies valeurs.

3. **Lancer l'environnement de développement**

   **Linux/macOS:**
   ```bash
   ./scripts/dev.sh
   ```

   **Windows (PowerShell):**
   ```powershell
   .\scripts\dev.ps1
   ```

   Ce script va :
   - Démarrer Supabase localement
   - Appliquer les migrations
   - Charger les données de seed
   - Installer les dépendances npm
   - Lancer le serveur de développement Angular

### Accès aux Services

- **Frontend**: http://localhost:4200
- **Supabase Studio**: http://localhost:54323
- **Inbucket (Emails)**: http://localhost:54324
- **API Supabase**: http://127.0.0.1:54321

## 👤 Création d'un Administrateur

1. **Se connecter avec l'email admin**
   - Aller sur http://localhost:4200/login
   - Entrer: `admin@asso.fr`
   - Récupérer le lien magique dans Inbucket (http://localhost:54324)

2. **Activer les droits admin**
   ```bash
   # Via Supabase Studio SQL Editor (http://localhost:54323)
   # ou via psql
   update public.profiles
   set is_admin = true
   where email = 'admin@asso.fr';
   ```

## 📊 Données de Test

### Utilisateurs Pré-importés

Les utilisateurs suivants sont disponibles dans `app/supabase/seed/people_sample.csv`:
- admin@asso.fr (à promouvoir en admin)
- jane.doe@asso.fr
- john.smith@asso.fr
- ... (voir le fichier CSV)

### Import CSV Personnalisé

```bash
./scripts/import_people.sh chemin/vers/votre/fichier.csv
```

Format attendu: `email,first_name,last_name,mission,profile`

## 🔐 Authentification et Sécurité

### Magic Links (Email OTP)

- Pas de mot de passe
- Lien unique envoyé par email
- Valide 1 heure
- En local: emails dans Inbucket

### Row Level Security (RLS)

- **Profiles**: lecture propre profil ou admin; modification propre profil
- **People**: admin uniquement
- **Registrations**: CRUD propre inscription ou admin
- **Registration History**: lecture propre historique ou admin

### Fermeture des Inscriptions

- Date limite: **7 janvier 2026 à 23:59:59 (Europe/Paris)**
- Après fermeture: lecture seule pour utilisateurs normaux
- Admins: édition toujours possible
- Validation côté base de données via trigger

## 📋 Fonctionnalités

### Utilisateur Standard

1. **Onboarding** (`/onboarding`)
   - Confirmation/édition prénom, nom, mission
   - Liaison automatique avec table `people` si email existe

2. **Inscription** (`/registration`)
   - Statut présence (présent/absent/indécis)
   - Hébergement (tente/chambre) si présent
   - Garderie enfants (nombre + âges 0-17 ans)
   - Régime alimentaire (aucun/végétarien/vegan)
   - Allergies
   - Souhaits/remarques

3. **Mon compte** (`/account`)
   - Visualisation profil
   - Modification via onboarding
   - Déconnexion

### Administrateur

1. **Dashboard** (`/admin/dashboard`)
   - KPIs: utilisateurs, inscriptions, présences
   - Statistiques: garderie, régimes, hébergement
   - Liste utilisateurs non-importés (présents)

2. **Import CSV** (`/admin/import`)
   - Upload fichier CSV
   - Format: email, first_name, last_name, mission, profile
   - Upsert dans table `people`

3. **Inscriptions** (`/admin/registrations`)
   - Liste complète
   - Export CSV

4. **Souhaits** (`/admin/wishes`)
   - Consultation souhaits/remarques
   - Filtrage et recherche

## 🗄️ Base de Données

### Tables Principales

- **`people`**: Liste maître pré-importée (indépendante de auth.users)
- **`profiles`**: Profils utilisateurs (1-1 avec auth.users)
- **`registrations`**: Inscriptions événement (1 par user)
- **`registration_history`**: Audit trail des modifications
- **`app_config`**: Configuration runtime (date fermeture)

### Enums

- `profile_level`: a_deja_forme | na_jamais_forme | a_deja_dirige | peut_diriger
- `presence_status`: present | absent | indecis
- `sleeping_choice`: tente | chambre
- `diet_choice`: aucun | vegetarien | vegan

### Migrations

Les migrations sont numérotées et appliquées dans l'ordre:
- `001_enums.sql`: Types énumérés
- `010_core.sql`: Tables principales
- `030_registrations.sql`: Table registrations
- `040_rls_policies.sql`: Politiques de sécurité
- `050_history_audit.sql`: Audit trail
- `060-064`: Configuration, fonctions, vues, triggers

## 🛠️ Commandes Utiles

### Supabase

```bash
# Démarrer Supabase
supabase start

# Arrêter Supabase
supabase stop

# Réinitialiser la base (migrations + seed)
supabase db reset

# Voir le statut
supabase status

# Accéder au Studio
# http://localhost:54323
```

### Frontend

```bash
cd app/frontend

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm start

# Build production
npm run build

# Lancer les tests
npm test
```

### Base de Données

```bash
# Se connecter à la base locale
psql $(supabase status | grep "DB URL" | awk '{print $3}')

# Importer des personnes
./scripts/import_people.sh app/supabase/seed/people_sample.csv
```

## 📝 Développement

### Ajouter une Nouvelle Fonctionnalité

1. **Backend** (si nécessaire)
   - Créer migration dans `app/supabase/migrations/`
   - Numérotation: `XXX_nom_migration.sql`
   - Appliquer: `supabase db reset`

2. **Frontend**
   - Créer composant standalone dans `/features`
   - 3 fichiers: `.ts`, `.html`, `.scss`
   - Ajouter route dans `app.routes.ts`
   - Ajouter guard si nécessaire (auth, admin)

### Bonnes Pratiques

- **Standalone Components**: Pas de NgModules
- **Signals**: Pour la réactivité
- **Lazy Loading**: Routes avec `loadComponent()`
- **RLS**: Toute logique de sécurité côté base
- **3-File Rule**: Séparer template, styles, component

## 🧪 Tests

### Tests Manuels Recommandés

**Avant fermeture** (simuler: date < 2026-01-07):
1. Utilisateur pré-importé: connexion, onboarding, inscription complète
2. Utilisateur non-importé: inscription, vérifier apparition dashboard admin
3. Admin: import CSV, export, consultation données

**Après fermeture** (modifier `app_config.registration_closure_at`):
1. Utilisateur normal: tentative modification (doit échouer)
2. Admin: modification (doit réussir)

### Simulation Fermeture

```sql
-- Avancer la date de fermeture pour tester
UPDATE public.app_config
SET value = jsonb_build_object('ts', '2024-01-01T22:59:59Z')
WHERE key = 'registration_closure_at';
```

## 🚨 Troubleshooting

### Supabase ne démarre pas

```bash
# Arrêter tous les conteneurs
docker stop $(docker ps -aq)

# Nettoyer
supabase stop --no-backup
supabase start
```

### Migrations échouent

```bash
# Reset complet
supabase db reset

# Si problème persiste, vérifier les migrations dans l'ordre
```

### Frontend ne compile pas

```bash
cd app/frontend
rm -rf node_modules package-lock.json
npm install
```

### Variables d'environnement non reconnues

La configuration Supabase est dans `src/environments/environment.ts`.
Vérifiez que le fichier existe et contient les bonnes valeurs:
```typescript
export const environment = {
  production: false,
  supabase: {
    url: 'http://127.0.0.1:54321',
    anonKey: '...' // Clé par défaut Supabase CLI
  }
};
```

## 📚 Ressources

- [Angular Documentation](https://angular.dev)
- [Angular Material](https://material.angular.io)
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase CLI](https://supabase.com/docs/guides/cli)

## 📄 Licence

Projet interne SGDF - Tous droits réservés

---

**🎉 Bon développement !**
