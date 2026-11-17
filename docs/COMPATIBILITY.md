# Compatibilité LaTeX → Équations natives Google Docs

Ce document recense ce qui peut être **traduit nativement**, **remplacé/adapté** ou ce qui est **impossible** dans le moteur d'équations natif de Google Docs (basé sur les raccourcis documentés dans `Notuom/google-docs-equation-shortcuts`).

---

## 1. Traductible directement (natif dans Google Docs)

### A. Symboles identiques (1:1 suivi de `Espace`)

* **Lettres grecques minuscules** :
  `\alpha`, `\beta`, `\gamma`, `\delta`, `\epsilon`, `\varepsilon`, `\zeta`, `\eta`, `\theta`, `\vartheta`, `\iota`, `\kappa`, `\lambda`, `\mu`, `\nu`, `\xi`, `\pi`, `\varpi`, `\rho`, `\varrho`, `\sigma`, `\varsigma`, `\tau`, `\upsilon`, `\phi`, `\varphi`, `\chi`, `\psi`, `\omega`
* **Lettres grecques majuscules** :
  `\Gamma`, `\Delta`, `\Theta`, `\Lambda`, `\Xi`, `\Pi`, `\Sigma`, `\Upsilon`, `\Phi`, `\Psi`, `\Omega`
* **Opérateurs & symboles** :
  `\times`, `\div`, `\cdot`, `\pm`, `\mp`, `\ast`, `\star`, `\circ`, `\bullet`, `\oplus`, `\ominus`, `\oslash`, `\otimes`, `\odot`, `\dagger`, `\ddagger`, `\vee`, `\wedge`, `\cap`, `\cup`, `\aleph`, `\Re`, `\Im`, `\top`, `\bot`, `\infty`, `\partial`, `\forall`, `\exists`, `\neg`, `\triangle`, `\diamond`, `\angle`, `\hbar`, `\nabla`, `\parallel`, `\propto`, `\vdash`, `\cdots`, `\ldots`, `\vdots`
* **Relations & comparaisons** :
  `\leq`, `\geq`, `\prec`, `\succ`, `\preceq`, `\succeq`, `\ll`, `\gg`, `\equiv`, `\sim`, `\simeq`, `\asymp`, `\approx`, `\subset`, `\supset`, `\subseteq`, `\supseteq`, `\in`, `\ni`, `\notin`
* **Flèches** :
  `\leftarrow`, `\rightarrow`, `\leftrightarrow`, `\Leftarrow`, `\Rightarrow`, `\Leftrightarrow`, `\uparrow`, `\downarrow`, `\updownarrow`, `\Uparrow`, `\Downarrow`, `\Updownarrow`

### B. Structures à réécrire (LaTeX → commande Google Docs + navigation clavier)

Google Docs utilise des mots-clés spécifiques et la touche `Espace` / les flèches directionnelles pour naviguer entre les zones d'une structure :

| LaTeX | Commande Google Docs | Remarques |
| :--- | :--- | :--- |
| `\frac{a}{b}` | `\frac` | `Espace`, saisir `a`, flèche droite, saisir `b`, flèche droite |
| `\sqrt{x}` | `\sqrt` | `Espace`, saisir `x`, flèche droite |
| `\sqrt[n]{x}` | `\rootof` | `Espace`, saisir `n`, flèche droite, saisir `x`, flèche droite |
| `x_{i}` / `x^{2}` | `_` / `^` (ou `\subscript`, `\superscript`, `\subsuperscript`) | Flèche droite pour sortir de l'indice/exposant |
| `\sum_{a}^{b}` | `\sumab` | Idem pour `\prodab`, `\coprodab`, `\intab`, `\ointab`, `\bigcupab`, `\bigcapab`, `\lima` / `\limab`, `\liminfa` / `\liminfab`, `\limsupa` / `\limsupab`, `\maxa`, `\mina` |
| `\left( ... \right)` | `\rbracelr` | Parenthèses extensibles |
| `\left[ ... \right]` | `\sbracelr` | Crochets extensibles |
| `\left\{ ... \right\}` | `\bracelr` | Accolades extensibles |
| `\left| ... \right|` | `\abs` | Valeur absolue extensible |
| `\binom{n}{k}` | `\choose` (ou `\binom` / `\binomab`) | Coefficient binomial |
| `\overline{x}`, `\underline{x}` | `\overline`, `\underline` | Barre au-dessus / en-dessous |
| `\hat{x}`, `\widehat{x}`, `\bar{x}`, `\tilde{x}` | `\hat`, `\widehat`, `\bar`, `\tilde` | Accents natifs |
| `\vec{u}`, `\overrightarrow{AB}` | `\vec` | Flèche vecteur native (`\overrightarrow` mappé vers `\vec`) |
| `\dot{x}`, `\ddot{x}` | `\dot`, `\ddot` | Dérivées temporelles |

---

## 2. Remplaçable / Adaptable (avec alias ou Unicode)

### A. Alias LaTeX courants → équivalents Google Docs
* `\neq` → `\ne` (Google Docs utilise `\ne`)
* `\le` / `\ge` → `\leq` / `\geq`
* `\to` → `\rightarrow`
* `\implies` → `\Rightarrow`
* `\iff` → `\Leftrightarrow`
* `\land` / `\lor` → `\wedge` / `\vee`
* `\bar{x}` → `\overline`
* `\dfrac{a}{b}` / `\tfrac{a}{b}` → `\frac`
* Fonctions usuelles (`\ln`, `\log`, `\sin`, `\cos`, `\tan`, `\exp`, `\max`, `\min`, `\det`, `\ker`) → texte brut (`ln`, `sin`, etc.)

### B. Symboles absents remplaçables par Unicode
Google Docs accepte les caractères Unicode directement dans les équations :
* **Ensembles** : `\mathbb{R}` → `ℝ`, `\mathbb{N}` → `ℕ`, `\mathbb{Z}` → `ℤ`, `\mathbb{Q}` → `ℚ`, `\mathbb{C}` → `ℂ`
* **Autres symboles** : `\emptyset` / `\varnothing` → `∅`, `\dots` / `\ldots` → `…`, `\cdots` → `⋯`, `\therefore` → `∴`, `\because` → `∵`, `\propto` → `∝`, `\degree` / `^\circ` → `°`, `\mapsto` → `↦`, `\langle` / `\rangle` → `⟨` / `⟩`

### C. Nettoyage / Mise en forme ignorable
* `\text{...}` / `\mathrm{...}` → insérer le contenu brut.
* Espacements fins (`\,`, `\;`, `\quad`, `\ `) → convertir en espace simple ou ignorer.
* Délimiteurs externes (`$...$`, `$$...$$`, `\(...\)`, `\[...\]`) → supprimer automatiquement lors du collage.

---

## 3. Impossible en natif dans Google Docs

Ces éléments ne disposent d'aucun équivalent natif dans l'éditeur d'équations de Google Docs :

* **Matrices et déterminants** : `\begin{matrix}`, `\begin{pmatrix}`, `\begin{bmatrix}`, `\begin{vmatrix}`.
* **Systèmes et alignements multi-lignes** : `\begin{cases}`, `\begin{aligned}`, `\begin{align}`.
* **Empilements arbitraires** : `\stackrel`, `\underset`, `\overset` (hors accents natifs listés en section 1.B).
* **Styles de polices avancés** : `\mathcal{L}`, `\mathfrak{g}`, `\mathbf{x}`, `\boldsymbol{x}` (fallback texte sans style).
* **Couleurs et encadrements** : `\color{...}{...}`, `\boxed{...}`, `\cancel{...}`.
* **Délimiteurs asymétriques extensibles** : `\left. ... \right|` (barre d'évaluation d'intégrale), `\left( ... \right]` (remplaçables uniquement par des caractères fixes non extensibles).

---

## 4. Architecture technique retenue

Google Docs rend le document dans un `<canvas>` et ignore les événements clavier JavaScript non fiables (`isTrusted: false`). L'extension utilise donc :
1. **`chrome.debugger` (Chrome DevTools Protocol)** : `Input.insertText` et `Input.dispatchKeyEvent` (`type: 'keyDown'` avec `text` pour `Espace` et `Entrée`) génèrent de vrais événements navigateur.
2. **Ouverture automatique d'équation** : `Alt + /` → saisie de `"Nouvelle equation"` → `Entrée`.
3. **Alignement des équations centrées (`$$...$$` / `\[...\]`)** : saut de ligne + `Ctrl + Maj + E` (centrer) avant l'équation, puis saut de ligne + `Ctrl + Maj + L` (aligner à gauche) après.
