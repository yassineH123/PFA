# 🔧 Installation sur Windows - Résolution des erreurs

## Problème avec better-sqlite3

`better-sqlite3` nécessite une compilation native et les outils C++ de Visual Studio.

## Solution 1 : Installer les outils C++ dans Visual Studio (Recommandé)

1. **Ouvrir Visual Studio Installer**
   - Recherchez "Visual Studio Installer" dans le menu Démarrer
   - Ou allez dans : Paramètres Windows → Applications → Visual Studio Installer

2. **Modifier Visual Studio 2022 Professional**
   - Cliquez sur "Modifier" à côté de Visual Studio 2022 Professional

3. **Installer "Desktop development with C++"**
   - Cochez la case "Développement Desktop en C++" (Desktop development with C++)
   - Assurez-vous que les composants suivants sont sélectionnés :
     - MSVC v143 - VS 2022 C++ x64/x86 build tools
     - Windows 10/11 SDK
   - Cliquez sur "Modifier"

4. **Attendre la fin de l'installation** (peut prendre 10-30 minutes)

5. **Réessayer l'installation**
   ```bash
   cd backend
   npm install
   ```

## Solution 2 : Utiliser sql.js (Alternative sans compilation)

Si vous ne voulez pas installer Visual Studio, nous pouvons remplacer `better-sqlite3` par `sql.js` qui est une version JavaScript pure.

Voir le fichier `ALTERNATIVE_SQLJS.md` pour les instructions.

## Solution 3 : Utiliser une version précompilée

Vous pouvez essayer d'installer une version spécifique qui a des binaires précompilés :

```bash
npm install better-sqlite3@8.7.0 --build-from-source=false
```

Mais cela peut ne pas fonctionner avec Node.js v24.

## Vérification

Après l'installation, vérifiez que tout fonctionne :

```bash
cd backend
npm start
```

Si vous voyez "✅ SQLite connected", tout est bon !


