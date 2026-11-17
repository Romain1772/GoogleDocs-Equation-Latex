import { transpileLatex } from './transpiler.js';

const inputEl = document.getElementById('latex-input');
const createNewChk = document.getElementById('chk-create-new');
const docsLangSelect = document.getElementById('select-docs-lang');
const insertBtn = document.getElementById('btn-insert');
const selectionBtn = document.getElementById('btn-selection');
const clearBtn = document.getElementById('btn-clear');
const statusBox = document.getElementById('status-box');
const replacementsBox = document.getElementById('replacements-box');
const warningsBox = document.getElementById('warnings-box');

const savedCreateNew = localStorage.getItem('gdocs_latex_create_new');
if (savedCreateNew !== null) {
  createNewChk.checked = savedCreateNew === 'true';
}
createNewChk.addEventListener('change', () => {
  localStorage.setItem('gdocs_latex_create_new', String(createNewChk.checked));
});

const savedDocsLang = localStorage.getItem('gdocs_latex_docs_lang');
if (savedDocsLang === 'fr' || savedDocsLang === 'en') {
  docsLangSelect.value = savedDocsLang;
}
docsLangSelect.addEventListener('change', () => {
  localStorage.setItem('gdocs_latex_docs_lang', docsLangSelect.value);
});

function renderListBox(el, title, items) {
  if (!items || items.length === 0) {
    el.classList.remove('visible');
    el.innerHTML = '';
    return;
  }
  el.classList.add('visible');
  el.innerHTML = `<strong>${title}</strong><ul>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function setStatus(msg, kind = '') {
  statusBox.textContent = msg;
  statusBox.className = 'box status visible' + (kind ? ` ${kind}` : '');
}

function updatePreviewInfo() {
  const latex = inputEl.value;
  if (!latex.trim()) {
    renderListBox(replacementsBox, '', []);
    renderListBox(warningsBox, '', []);
    return;
  }
  const { warnings, replacements } = transpileLatex(latex);
  renderListBox(replacementsBox, 'Remplacements automatiques :', replacements);
  renderListBox(warningsBox, 'Éléments non supportés / attention :', warnings);
}

async function getActiveDocsTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.startsWith('https://docs.google.com/document/')) {
    throw new Error('Ouvre un onglet Google Docs avant d\'insérer.');
  }
  return tab;
}

async function handleInsert() {
  const latex = inputEl.value;
  if (!latex.trim()) {
    setStatus('Saisis d\'abord une formule LaTeX.', 'err');
    return;
  }

  insertBtn.disabled = true;
  setStatus('Insertion en cours dans Google Docs...');

  try {
    const tab = await getActiveDocsTab();
    const res = await chrome.runtime.sendMessage({
      type: 'INSERT_LATEX',
      tabId: tab.id,
      latex,
      createNew: createNewChk.checked,
      docsLang: docsLangSelect.value
    });

    if (res?.ok) {
      setStatus(res.message, 'ok');
    } else {
      setStatus(res?.message || 'Échec de l\'insertion.', 'err');
    }
    renderListBox(replacementsBox, 'Remplacements automatiques :', res?.replacements);
    renderListBox(warningsBox, 'Éléments non supportés / attention :', res?.warnings);
  } catch (err) {
    setStatus('Erreur : ' + err.message, 'err');
  } finally {
    insertBtn.disabled = false;
  }
}

inputEl.addEventListener('input', updatePreviewInfo);

inputEl.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    handleInsert();
  }
});

insertBtn.addEventListener('click', handleInsert);

selectionBtn.addEventListener('click', async () => {
  selectionBtn.disabled = true;
  insertBtn.disabled = true;
  setStatus('Copie de la sélection en cours...');

  try {
    const tab = await getActiveDocsTab();
    // Vider le presse-papier avant Ctrl+C pour détecter si rien n'est sélectionné
    await navigator.clipboard.writeText('');

    const copyRes = await chrome.runtime.sendMessage({
      type: 'COPY_SELECTION',
      tabId: tab.id
    });
    if (!copyRes?.ok) {
      throw new Error(copyRes?.message || 'Impossible de copier la sélection.');
    }

    const selectedText = await navigator.clipboard.readText();
    if (!selectedText || !selectedText.trim()) {
      throw new Error('Aucun texte sélectionné dans Google Docs.');
    }

    setStatus('Traduction et remplacement de la sélection...');
    const res = await chrome.runtime.sendMessage({
      type: 'REPLACE_SELECTION_WITH_LATEX',
      tabId: tab.id,
      selectedText,
      docsLang: docsLangSelect.value
    });

    if (res?.ok) {
      setStatus(res.message, 'ok');
    } else {
      setStatus(res?.message || 'Échec de la traduction.', 'err');
    }
    renderListBox(replacementsBox, 'Remplacements automatiques :', res?.replacements);
    renderListBox(warningsBox, 'Éléments non supportés / attention :', res?.warnings);
  } catch (err) {
    setStatus('Erreur : ' + err.message, 'err');
  } finally {
    selectionBtn.disabled = false;
    insertBtn.disabled = false;
  }
});

clearBtn.addEventListener('click', () => {
  inputEl.value = '';
  statusBox.classList.remove('visible');
  updatePreviewInfo();
  inputEl.focus();
});

document.querySelectorAll('.chip').forEach((btn) => {
  btn.addEventListener('click', () => {
    inputEl.value = btn.dataset.latex || '';
    updatePreviewInfo();
    inputEl.focus();
  });
});
