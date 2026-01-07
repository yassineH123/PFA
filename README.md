# 🚗 Covoiturage Maroc - Plateforme de Covoiturage

Application full-stack de covoiturage inspirée de BlaBlaCar, développée pour le marché marocain.

## 📋 Table des matières

- [Technologies utilisées](#technologies-utilisées)
- [Structure du projet](#structure-du-projet)
- [Installation](#installation)
- [Configuration](#configuration)
- [Utilisation](#utilisation)
- [API Endpoints](#api-endpoints)
- [Changements majeurs](#changements-majeurs)

## 🛠 Technologies utilisées

### Backend
- **Node.js** avec **Express.js**
- **SQLite** avec **sql.js** (base de données embarquée)
- **JWT** pour l'authentification
- **bcryptjs** pour le hachage des mots de passe
- **Twilio** pour l'envoi de SMS (OTP)
- **SendGrid** pour l'envoi d'emails (OTP)
- **Stripe** pour les paiements sécurisés
- **PDFKit** pour la génération de tickets PDF

### Frontend
- **HTML5** / **CSS3** / **JavaScript** (vanilla)
- **Font Awesome** pour les icônes
- **Google Fonts** (Inter)
- **Leaflet** pour les cartes interactives

## 📁 Structure du projet

```
pfa/
├── backend/
│   ├── config/
│   │   ├── db.js          # Configuration SQLite
│   │   └── jwt.js          # Configuration JWT
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── ride.controller.js
│   │   ├── booking.controller.js
│   │   ├── rating.controller.js
│   │   └── message.controller.js
│   ├── middlewares/
│   │   └── auth.middleware.js
│   ├── models/
│   │   ├── User.model.js
│   │   ├── OTP.model.js
│   │   ├── Ride.model.js
│   │   ├── Booking.model.js
│   │   ├── Rating.model.js
│   │   └── Message.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── ride.routes.js
│   │   ├── booking.routes.js
│   │   ├── rating.routes.js
│   │   └── message.routes.js
│   ├── utils/
│   │   └── otp.js
│   ├── app.js              # Configuration Express
│   ├── server.js            # Point d'entrée
│   ├── package.json
│   └── .env                 # Variables d'environnement
│
└── frontend/
    ├── pages/               # Pages HTML
    ├── css/                 # Fichiers CSS
    ├── js/                  # Scripts JavaScript
    └── IMAGES/              # Images
```

## 🚀 Installation

### Prérequis
- Node.js (v14 ou supérieur)
- npm ou yarn

### Étapes d'installation

1. **Cloner ou télécharger le projet**

2. **Installer les dépendances du backend**
```bash
cd backend
npm install
```

3. **Installer les dépendances du frontend** (si nécessaire)
```bash
cd ../frontend
# Aucune dépendance npm requise pour le frontend
```

## ⚙️ Configuration

### Backend

1. **Créer le fichier `.env` dans le dossier `backend/`** (voir `ENV_EXAMPLE.txt`)
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=votre-secret-jwt-super-securise-changez-moi-en-production
JWT_EXPIRES_IN=7d
DB_PATH=./database.sqlite

# OTP Services (optionnel en développement)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@covoituragemaroc.ma

# Paiement Stripe (optionnel en développement)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

2. **La base de données SQLite sera créée automatiquement** au premier lancement dans `backend/database.sqlite`

### Frontend

Aucune configuration requise. Assurez-vous que l'URL de l'API dans `frontend/js/api.js` correspond à votre backend (par défaut: `http://localhost:5000/api`).

## 🎯 Utilisation

### Démarrer le backend

```bash
cd backend
npm start          # Mode production
# ou
npm run dev        # Mode développement (avec nodemon)
```

Le serveur sera accessible sur `http://localhost:5000`

### Démarrer le frontend

Vous pouvez utiliser n'importe quel serveur HTTP statique :

**Option 1: Utiliser http-server (recommandé)**
```bash
cd frontend
npx http-server -p 3000 -o
```

**Option 2: Utiliser Python**
```bash
cd frontend
python -m http.server 3000
```

**Option 3: Utiliser le script batch fourni**
```bash
# Depuis la racine du projet
lancer-tout.bat
```

Le frontend sera accessible sur `http://localhost:3000`

## 📡 API Endpoints

### Authentification
- `POST /api/auth/signup` - Inscription
- `POST /api/auth/verify-otp` - Vérification OTP
- `POST /api/auth/login` - Connexion
- `POST /api/auth/resend-otp` - Renvoyer OTP
- `GET /api/auth/profile` - Profil utilisateur (protégé)
- `PUT /api/auth/profile` - Mettre à jour le profil (protégé)

### Trajets
- `GET /api/rides/search` - Rechercher des trajets
- `GET /api/rides/:id` - Obtenir un trajet
- `POST /api/rides/publish` - Publier un trajet (protégé)
- `GET /api/rides/my-rides` - Mes trajets (protégé)
- `PUT /api/rides/:id` - Modifier un trajet (protégé)
- `DELETE /api/rides/:id` - Annuler un trajet (protégé)

### Réservations
- `POST /api/bookings/book` - Créer une réservation (protégé)
- `GET /api/bookings/my-bookings` - Mes réservations (protégé)
- `GET /api/bookings/ride/:rideId` - Réservations d'un trajet (protégé)
- `PUT /api/bookings/:id/confirm` - Confirmer une réservation (protégé)
- `PUT /api/bookings/:id/cancel` - Annuler une réservation (protégé)

### Notes et avis
- `POST /api/ratings` - Créer une note (protégé)
- `GET /api/ratings/user/:userId` - Notes d'un utilisateur
- `GET /api/ratings/booking/:bookingId` - Notes d'une réservation (protégé)

### Messagerie
- `POST /api/messages` - Envoyer un message (protégé)
- `GET /api/messages/conversations` - Liste des conversations (protégé)
- `GET /api/messages/conversation/:userId` - Obtenir une conversation (protégé)
- `GET /api/messages/unread-count` - Nombre de messages non lus (protégé)
- `PUT /api/messages/mark-read` - Marquer comme lu (protégé)

## ✨ Nouvelles fonctionnalités

### 1. Authentification améliorée
- ✅ Pages de connexion et inscription redesignées (design moderne et professionnel)
- ✅ Validation complète du mot de passe (majuscule, chiffre, caractère spécial, min 6 caractères)
- ✅ Système OTP réel avec Twilio (SMS) et SendGrid (Email)
- ✅ Interface utilisateur intuitive avec feedback visuel

### 2. Carte interactive
- ✅ Carte Leaflet intégrée sur la page d'accueil
- ✅ Marqueurs pour les principales villes marocaines
- ✅ Navigation directe vers les trajets par ville

### 3. Informations de contact
- ✅ Email support : yassinehyn52202@gmail.com
- ✅ WhatsApp : +212 669 695 431
- ✅ Page contact redesignée avec formulaire fonctionnel

### 4. Logo et navigation
- ✅ Logo corrigé et visible dans le header
- ✅ Navigation améliorée et cohérente

### 5. Paiement sécurisé
- ✅ Intégration Stripe prête (à configurer avec vos clés API)
- ✅ Support pour les paiements en ligne sécurisés

### 6. Transport multimodal
- ✅ Support pour covoiturage, bus et train
- ✅ Génération de tickets PDF pour les trains

## 🔄 Changements majeurs apportés

### 1. Remplacement de MongoDB par SQLite

**Avant:** MongoDB avec Mongoose
**Après:** SQLite avec better-sqlite3

**Raisons:**
- Plus simple à déployer (fichier unique)
- Pas besoin de serveur de base de données séparé
- Parfait pour les projets de taille moyenne
- Performances excellentes pour les opérations synchrones

**Modifications:**
- Tous les modèles réécrits pour utiliser SQLite
- Schémas de base de données créés automatiquement
- Requêtes SQL optimisées avec des index

### 2. Implémentation complète du backend

**Fichiers créés:**
- Tous les modèles (User, OTP, Ride, Booking, Rating, Message)
- Tous les contrôleurs avec logique métier complète
- Toutes les routes API
- Middleware d'authentification JWT
- Configuration de base de données
- Utilitaires OTP

### 3. Corrections CSS et design

- Uniformisation des variables CSS
- Correction des alignements et espacements
- Amélioration de la responsivité
- Correction des problèmes d'affichage

### 4. Structure et organisation

- Code nettoyé et organisé
- Commentaires ajoutés
- Gestion d'erreurs améliorée
- Validation des données

## 🧪 Test de l'application

### Test d'inscription
1. Accéder à `http://localhost:3000/pages/signup.html`
2. Remplir le formulaire
3. Vérifier le code OTP dans la console du backend (en développement)
4. Entrer le code OTP pour valider

### Test de connexion
1. Accéder à `http://localhost:3000/pages/login.html`
2. Se connecter avec les identifiants créés

### Test de publication de trajet
1. Se connecter
2. Accéder à la page de publication
3. Publier un trajet

## 📝 Notes importantes

- En mode développement, les codes OTP sont affichés dans la console du backend
- La base de données SQLite est créée automatiquement au premier lancement
- Les mots de passe sont hashés avec bcryptjs
- Les tokens JWT expirent après 7 jours par défaut

## 🐛 Dépannage

### Le backend ne démarre pas
- Vérifier que le port 5000 n'est pas utilisé
- Vérifier que toutes les dépendances sont installées (`npm install`)
- Vérifier le fichier `.env`

### Erreur de connexion à la base de données
- Vérifier que le dossier `backend/` a les permissions d'écriture
- Supprimer `database.sqlite` et relancer pour recréer la base

### CORS errors
- Vérifier que le backend est bien lancé
- Vérifier l'URL dans `frontend/js/api.js`

## 📄 Licence

Ce projet est développé dans le cadre d'un Projet de Fin d'Année (PFA).

## 👨‍💻 Auteur

Développé pour le marché marocain du covoiturage.


