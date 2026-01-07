# 🚀 Guide pour lancer le projet

## 📋 Prérequis

- Node.js installé (v14 ou supérieur)
- npm installé

## 🔧 Étape 1 : Installer les dépendances du backend

```bash
cd backend
npm install
```

**Note :** Avec sql.js, pas besoin de Visual Studio ! L'installation devrait fonctionner directement.

## ⚙️ Étape 2 : Vérifier le fichier .env

Le fichier `.env` devrait déjà exister dans `backend/.env`. Sinon, créez-le avec :

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=votre-secret-jwt-super-securise-changez-moi-en-production
JWT_EXPIRES_IN=7d
DB_PATH=./database.sqlite
```

## 🎯 Étape 3 : Lancer le backend

```bash
# Depuis le dossier backend
npm start
```

Ou en mode développement (avec rechargement automatique) :
```bash
npm run dev
```

Vous devriez voir :
```
✅ SQLite connected (sql.js)
✅ Database tables initialized
✅ Server running on port 5000
📍 API disponible sur http://localhost:5000
```

## 🌐 Étape 4 : Lancer le frontend

**Ouvrez un NOUVEAU terminal** et :

### Option 1 : Utiliser http-server (recommandé)
```bash
cd frontend
npx http-server -p 3000 -o
```

### Option 2 : Utiliser Python
```bash
cd frontend
python -m http.server 3000
```

### Option 3 : Utiliser le script batch
Depuis la racine du projet :
```bash
lancer-tout.bat
```

## ✅ Vérification

1. **Backend** : Ouvrez http://localhost:5000 dans votre navigateur
   - Vous devriez voir : `{"success":true,"message":"API Covoiturage Maroc - Backend fonctionnel"}`

2. **Frontend** : Ouvrez http://localhost:3000/pages/index.html
   - Vous devriez voir la page d'accueil

## 🧪 Tester l'application

1. Aller sur http://localhost:3000/pages/signup.html
2. Créer un compte
3. Vérifier le code OTP dans la console du backend (en développement)
4. Se connecter

## ⚠️ Problèmes possibles

### Erreur "Database not connected"
- Vérifiez que `connectDB()` est appelé avant de charger les routes
- Le fichier `server.js` devrait déjà être adapté

### Erreur avec les modèles Ride/Booking/Rating/Message
- Ces modèles doivent encore être adaptés pour sql.js
- Pour l'instant, seules les fonctionnalités d'authentification fonctionnent

### Port déjà utilisé
- Changez le PORT dans `.env` ou arrêtez le processus qui utilise le port 5000

## 📝 Commandes utiles

```bash
# Arrêter le serveur
Ctrl + C

# Voir les logs
# Les logs s'affichent directement dans le terminal

# Réinitialiser la base de données
# Supprimez backend/database.sqlite et relancez le serveur
```

## 🎉 C'est parti !

Votre projet devrait maintenant être lancé et fonctionnel !

