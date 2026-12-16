# Projet TypeScript

Prérequis de ce projet : Node.js 24 ou supérieur et npm.

Depuis le dossier du projet :

```bash
npm install
npm run dev
```

Modifie `src/index.ts` pour commencer. Le script de développement relance
le programme à chaque modification. Utilise `npm run typecheck` pour
vérifier les types.

Pour compiler le projet dans `dist/` et lancer le JavaScript généré :

```bash
npm run build
npm start
```

Pour importer un autre fichier local, indique son extension `.ts` dans
le code source. Le compilateur la remplace par `.js` dans la sortie.
