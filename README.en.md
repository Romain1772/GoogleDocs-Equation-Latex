# GoogleDocs-Equation-Latex

*[Version française](README.md)*

A free, 100% local Chrome extension that converts **LaTeX** into **real native Google Docs equations** (editable directly inside Google Docs, not inserted as images).

---

## Installation Guide

1. **Download the project**:
   * At the top of this GitHub page, click the green **`<> Code`** button, then click **`Download ZIP`**.
   * Open the downloaded `.zip` file and **extract the entire folder** somewhere on your computer (for example in `Documents` or on your `Desktop`). *Important: do not delete this folder afterward, as Chrome needs it to run the extension.*
2. **Open Chrome's Extensions page**:
   * Open Google Chrome (also works on Microsoft Edge or Brave).
   * Type `chrome://extensions/` in the address bar and press `Enter`.
3. **Enable Developer Mode**:
   * In the top-right corner of the page, turn on the **Developer mode** toggle.
4. **Load the extension**:
   * Click the **Load unpacked** button that appeared in the top-left corner.
   * Select the **`extension`** folder located inside the folder you extracted in step 1.
5. **Pin the extension (recommended)**:
   * Click the puzzle piece icon (🧩) in the top-right corner of Chrome and click the pin icon 📌 next to **Google Docs LaTeX → Équation Native**.

---

## How to Use

Open a Google Docs document. Depending on your Google Docs interface language, select **`Docs : EN`** or **`Docs : FR`** in the extension's dropdown menu.

### Mode 1: Insert an equation from the extension
1. Place your cursor where you want the equation in Google Docs.
2. Click the extension icon, then paste or type your LaTeX (e.g., `\frac{x^2 + 1}{\sqrt{y}}`).
3. Keep the **New equation (`Alt+/`)** checkbox checked (or uncheck it if your cursor is already inside an empty equation box).
4. Click **Insert** (or press `Ctrl + Enter`).

### Mode 2: Translate text already pasted in Google Docs (`$...$` and `$$...$$`)
Ideal when you paste notes or AI-generated text containing multiple LaTeX formulas mixed with regular text:
1. In Google Docs, **select with your mouse** the paragraph or formula you want to convert.
   * *Tip: avoid including tables, images, or already-converted equations in your selection, as the selection is rewritten as plain text + new equations.*
2. Open the extension and click **Traduire la sélection dans Docs**.
   * Formulas between `$...$` or `\(...\)` are inserted **inline**.
   * Formulas between `$$...$$` or `\[...\]` are automatically **centered on their own line** (`Ctrl + Shift + E`, then back to left alignment with `Ctrl + Shift + L`).

> **Good to know while inserting:**
> * Chrome will briefly show a banner at the top (*"started debugging this browser"*) for a few seconds: this is normal. The extension sends real browser keystrokes to drive the Google Docs equation editor and immediately detaches when finished.
> * **Do not touch your keyboard or mouse** during the few seconds the equation is being typed.

---

## Supported Features (and Limitations)

Google Docs does not support every LaTeX feature natively (for example, matrices like `\begin{pmatrix}` do not exist in Google Docs equations). The extension translates as many native commands as possible (based on [Notuom/google-docs-equation-shortcuts](https://github.com/Notuom/google-docs-equation-shortcuts)), falls back to Unicode for certain symbols (e.g., `\mathbb{R}` → `ℝ`), and warns you if anything is unsupported.

👉 See the full compatibility list in [`docs/COMPATIBILITY.md`](docs/COMPATIBILITY.md).

---

## For Developers

* [`extension/`](extension/) : Chrome extension source code (Manifest V3, zero external dependencies).
* [`docs/COMPATIBILITY.md`](docs/COMPATIBILITY.md) : LaTeX → Google Docs compatibility matrix and technical notes (CDP).
* [`tests/transpiler.test.mjs`](tests/transpiler.test.mjs) : Unit tests for the transpiler.

Run unit tests (Node.js):
```bash
node --test tests/transpiler.test.mjs
```
