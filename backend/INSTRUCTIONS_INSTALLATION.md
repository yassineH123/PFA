# 🚀 Instructions d'installation - sql.js

## ✅ Changements effectués

1. **better-sqlite3** a été remplacé par **sql.js** dans `package.json`
2. `config/db.js` a été adapté pour sql.js avec des helpers
3. `models/User.model.js` et `models/OTP.model.js` ont été migrés

## ⚠️ Modèles restants à adapter

Les modèles suivants doivent encore être adaptés pour utiliser sql.js :
- `models/Ride.model.js`
- `models/Booking.model.js`  
- `models/Rating.model.js`
- `models/Message.model.js`

**Ces modèles utilisent encore la syntaxe better-sqlite3 et ne fonctionneront pas avec sql.js.**

## 📦 Installation

```bash
cd backend
npm install
```

Cette fois, **pas besoin de Visual Studio** ! sql.js est en JavaScript pur.

## 🔧 Prochaines étapes

Une fois `npm install` terminé, je peux adapter les modèles restants pour vous.

Ou vous pouvez tester l'installation maintenant :

```bash
npm install
npm start
```

Si vous voyez des erreurs concernant les modèles Ride/Booking/Rating/Message, c'est normal - ils doivent être adaptés.

## 💡 Solution rapide

Pour tester rapidement, vous pouvez utiliser uniquement les fonctionnalités d'authentification qui sont déjà migrées (signup, login, OTP).

