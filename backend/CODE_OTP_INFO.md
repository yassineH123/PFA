# 📧 Information sur les codes OTP

## ⚠️ Important : Envoi SMS/Email non implémenté

**Actuellement, les codes OTP ne sont PAS envoyés par SMS ou Email.**

## 🔍 Où trouver le code OTP ?

### 1. Dans l'interface web (recommandé)
Le code OTP est maintenant **affiché directement sur la page** après l'inscription ou le renvoi du code.

Vous verrez un message vert avec :
```
✅ Code OTP envoyé avec succès !

🔐 Votre code OTP : 123456
(En développement, le code est affiché ici et dans la console du serveur)
```

### 2. Dans la console du serveur backend
Le code est aussi affiché dans le terminal où vous avez lancé `npm start` :

```
============================================================
📧 CODE OTP POUR VOTRE@EMAIL.COM
🔐 CODE: 123456
⏰ Expire dans 10 minutes
============================================================
```

## 🚀 Pour implémenter l'envoi réel

Pour envoyer les codes par SMS/Email en production, vous devez :

### Option 1 : Email (plus simple)
Utiliser un service comme :
- **Nodemailer** avec Gmail/SMTP
- **SendGrid**
- **Mailgun**

### Option 2 : SMS
Utiliser un service comme :
- **Twilio**
- **Vonage (Nexmo)**
- **MessageBird**

## 📝 Exemple d'implémentation Email (Nodemailer)

```javascript
// Dans auth.controller.js, remplacer le console.log par :

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

await transporter.sendMail({
  from: process.env.EMAIL_USER,
  to: identifier, // email de l'utilisateur
  subject: 'Code de vérification - Covoiturage Maroc',
  html: `<h2>Votre code de vérification</h2><p>Votre code OTP est : <strong>${otpRecord.code}</strong></p><p>Ce code expire dans 10 minutes.</p>`
});
```

## 🔐 Sécurité

En production, **NE JAMAIS** renvoyer le code OTP dans la réponse JSON. Il doit être envoyé uniquement par SMS/Email.

