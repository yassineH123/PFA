# 🔄 Alternative : Utiliser sql.js au lieu de better-sqlite3

Si vous ne pouvez pas installer Visual Studio, voici comment utiliser `sql.js` qui est une version JavaScript pure de SQLite (pas besoin de compilation).

## Étapes de migration

### 1. Modifier package.json

Remplacez `better-sqlite3` par `sql.js` :

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "sql.js": "^1.10.3",
    "fs": "^0.0.1-security"
  }
}
```

### 2. Modifier config/db.js

Le code sera légèrement différent car sql.js fonctionne en mémoire avec un buffer. Contactez-moi si vous voulez que je fasse cette modification.

## Avantages de sql.js

✅ Pas besoin de compilation native
✅ Fonctionne sur tous les systèmes
✅ Pas besoin de Visual Studio

## Inconvénients

⚠️ Légèrement plus lent que better-sqlite3
⚠️ Nécessite de charger la base en mémoire

## Recommandation

Pour un projet de cette taille, sql.js est parfaitement adapté et évitera tous les problèmes de compilation !


