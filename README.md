# GoogleDocs-Equation-Latex

*[English version](README.en.md)*

Extension Chrome (gratuite, 100 % locale) qui convertit du code **LaTeX** en **vraies équations natives Google Docs** (éditables directement dans Google Docs, et non sous forme d'images).

---

## Guide d'installation

1. **Télécharger le projet** :
   * En haut de cette page GitHub, cliquez sur le bouton vert **`<> Code`**, puis sur **`Download ZIP`**.
   * Ouvrez le fichier `.zip` téléchargé et **extrayez tout le dossier** sur votre ordinateur (par exemple dans `Documents` ou sur le `Bureau`). *Important : ne supprimez pas ce dossier ensuite, Chrome en a besoin pour exécuter l'extension.*
2. **Ouvrir la page des extensions Chrome** :
   * Ouvrez Google Chrome (fonctionne également sur Microsoft Edge ou Brave).
   * Tapez `chrome://extensions/` dans la barre d'adresse et appuyez sur `Entrée`.
3. **Activer le Mode développeur** :
   * En haut à droite de la page, activez l'interrupteur **Mode développeur** (*Developer mode*).
4. **Charger l'extension** :
   * Cliquez sur le bouton **Charger l'extension non empaquetée** (*Load unpacked*) qui vient d'apparaître en haut à gauche.
   * Sélectionnez le dossier **`extension`** situé à l'intérieur du dossier extrait à l'étape 1.
5. **Épingler l'extension (recommandé)** :
   * Cliquez sur l'icône en forme de puzzle (🧩) en haut à droite de Chrome, puis sur l'icône d'épingle 📌 à côté de **Google Docs LaTeX → Équation Native**.

---

## Comment l'utiliser

Ouvrez un document Google Docs. Selon la langue de votre interface Google Docs, sélectionnez **`Docs : FR`** ou **`Docs : EN`** dans le menu déroulant de l'extension.

### Mode 1 : Insérer une équation depuis l'extension
1. Placez votre curseur à l'endroit souhaité dans Google Docs.
2. Cliquez sur l'icône de l'extension, puis collez ou saisissez votre code LaTeX (ex. : `\frac{x^2 + 1}{\sqrt{y}}`).
3. Laissez cochée la case **Nouvelle équation (`Alt+/`)** (ou décochez-la si votre curseur est déjà à l'intérieur d'une équation vide).
4. Cliquez sur **Insérer** (ou utilisez le raccourci `Ctrl + Entrée`).

### Mode 2 : Traduire un texte déjà collé dans Google Docs (`$...$` et `$$...$$`)
Idéal pour convertir un cours ou un texte contenant plusieurs formules LaTeX mélangées à du texte normal :
1. Dans Google Docs, **sélectionnez à la souris** le paragraphe ou la formule à convertir.
   * *Astuce : évitez d'inclure des tableaux, des images ou des équations déjà converties dans votre sélection, car la sélection est réécrite en texte + nouvelles équations.*
2. Ouvrez l'extension et cliquez sur **Traduire la sélection dans Docs**.
   * Les formules entre `$...$` ou `\(...\)` sont insérées **dans la ligne**.
   * Les formules entre `$$...$$` ou `\[...\]` sont automatiquement **centrées sur leur propre ligne** (`Ctrl + Maj + E`, puis retour à gauche avec `Ctrl + Maj + L`).

> **Bon à savoir pendant l'insertion :**
> * Chrome affiche brièvement un bandeau en haut de la fenêtre (*"a commencé à déboguer ce navigateur"*) pendant quelques secondes : c'est tout à fait normal. L'extension simule de véritables frappes clavier pour piloter l'éditeur d'équations de Google Docs, puis se déconnecte immédiatement à la fin.
> * **Ne touchez ni au clavier ni à la souris** pendant les quelques secondes où l'équation s'écrit.

---

## Ce qui est supporté (et limites)

Google Docs ne prend pas en charge toutes les fonctionnalités de LaTeX (par exemple, les matrices `\begin{pmatrix}` n'existent pas en natif dans Google Docs). L'extension traduit un maximum de commandes natives (basées sur [Notuom/google-docs-equation-shortcuts](https://github.com/Notuom/google-docs-equation-shortcuts)), remplace certains symboles par de l'Unicode (ex. : `\mathbb{R}` → `ℝ`), et vous avertit en cas d'élément non supporté.

👉 Consultez la liste complète dans [`docs/COMPATIBILITY.md`](docs/COMPATIBILITY.md).

---

## Pour les développeurs

* [`extension/`](extension/) : Code source de l'extension Chrome (Manifest V3, zéro dépendance externe).
* [`docs/COMPATIBILITY.md`](docs/COMPATIBILITY.md) : Matrice de compatibilité LaTeX → Google Docs et notes techniques (CDP).
* [`tests/transpiler.test.mjs`](tests/transpiler.test.mjs) : Tests unitaires du transpileur.

Lancer les tests unitaires (Node.js) :
```bash
node --test tests/transpiler.test.mjs
```
