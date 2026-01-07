# 📋 Instructions d'Installation et Déploiement

## ✅ Améliorations Réalisées

### 1. Logo ✅
- Logo corrigé et visible dans le header
- Positionnement amélioré avec z-index et flex-shrink

### 2. Pages d'Authentification ✅
- Pages de connexion et inscription complètement redesignées
- Design moderne et professionnel
- Interface utilisateur intuitive avec animations

### 3. OTP Réel (SMS + Email) ✅
- Intégration Twilio pour SMS
- Intégration SendGrid pour Email
- Service OTP créé dans `backend/utils/otp-service.js`
- Fonctionne en mode développement (console) si les clés ne sont pas configurées

### 4. Validation du Mot de Passe ✅
- Validation côté client avec feedback visuel
- Validation côté serveur
- Exigences : min 6 caractères, 1 majuscule, 1 chiffre, 1 caractère spécial
- Messages d'erreur clairs

### 5. Recherche de Trajets ⚠️
- À améliorer avec liste de villes stylée et calendrier moderne
- Voir section "Améliorations Restantes"

### 6. Pages Manquantes ⚠️
- Page Contact créée et redesignée ✅
- Pages Qui sommes-nous, Services à vérifier/créer

### 7. Cohérence du Thème ⚠️
- Thème uniformisé sur les pages principales
- À vérifier sur toutes les pages

### 8. Authentification Professionnelle ✅
- Système d'authentification sécurisé
- Validation complète des données
- Gestion des erreurs améliorée

### 9. Système de Paiement ✅
- Intégration Stripe prête
- Contrôleur de paiement créé
- Routes de paiement configurées
- Fonctionne en mode développement (simulation) si Stripe non configuré

### 10. Base de Données ✅
- SQLite avec sql.js (pas MongoDB)
- Base de données vérifiée et fonctionnelle

### 11. Fonctionnalités Transport ⚠️
- Support pour bus et train à implémenter
- Génération PDF pour tickets train à ajouter

### 12. Modernisation Générale ✅
- Design moderne et professionnel
- Animations et transitions
- Responsive design

### 13. Informations de Contact ✅
- Email : yassinehyn52202@gmail.com
- WhatsApp : +212 669 695 431
- Page contact mise à jour

### 14. Map sur index.html ✅
- Carte Leaflet intégrée
- Marqueurs pour les principales villes marocaines

## 🚀 Installation

### 1. Prérequis
- Node.js (v14 ou supérieur)
- npm ou yarn

### 2. Installation des Dépendances

```bash
cd backend
npm install
```

### 3. Configuration

Créer un fichier `.env` dans le dossier `backend/` :

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=votre-secret-jwt-super-securise
JWT_EXPIRES_IN=7d
DB_PATH=./database.sqlite

# OTP (optionnel en développement)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@covoituragemaroc.ma

# Paiement (optionnel en développement)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

### 4. Démarrer le Backend

```bash
cd backend
npm start
# ou
npm run dev  # avec nodemon
```

### 5. Démarrer le Frontend

```bash
cd frontend
# Option 1: http-server
npx http-server -p 3000 -o

# Option 2: Python
python -m http.server 3000

# Option 3: Script batch
# Depuis la racine : lancer-tout.bat
```

## 🔧 Configuration des Services Externes

### Twilio (SMS)
1. Créer un compte sur https://www.twilio.com/
2. Obtenir Account SID et Auth Token
3. Obtenir un numéro de téléphone Twilio
4. Ajouter les clés dans `.env`

### SendGrid (Email)
1. Créer un compte sur https://sendgrid.com/
2. Générer une clé API
3. Vérifier l'email expéditeur
4. Ajouter la clé dans `.env`

### Stripe (Paiement)
1. Créer un compte sur https://stripe.com/
2. Obtenir les clés API (test ou production)
3. Ajouter les clés dans `.env`

## 📝 Notes Importantes

- En mode développement, les codes OTP sont affichés dans la console du serveur
- Les paiements sont simulés si Stripe n'est pas configuré
- La base de données SQLite est créée automatiquement au premier lancement

## ⚠️ Améliorations Restantes

### Recherche de Trajets
- Ajouter une liste déroulante stylée avec toutes les villes marocaines
- Intégrer un calendrier moderne (date-picker)
- Améliorer l'interface de recherche

### Fonctionnalités Transport
- Implémenter la recherche de trajets en bus
- Implémenter la réservation de trains
- Générer des tickets PDF pour les trains

### Pages Manquantes
- Vérifier/créer la page "Qui sommes-nous"
- Vérifier/créer la page "Services"
- Uniformiser le design de toutes les pages

## 🐛 Dépannage

### Backend ne démarre pas
- Vérifier que le port 5000 est libre
- Vérifier que toutes les dépendances sont installées
- Vérifier le fichier `.env`

### OTP ne s'envoie pas
- En développement, vérifier la console du serveur
- En production, vérifier les clés Twilio/SendGrid
- Les codes sont toujours affichés dans la console en développement

### Paiement ne fonctionne pas
- Vérifier les clés Stripe dans `.env`
- En développement, le paiement est simulé si Stripe n'est pas configuré

## 📞 Support

- Email : yassinehyn52202@gmail.com
- WhatsApp : +212 669 695 431
