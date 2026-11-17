import { transpileLatex, splitLatexSegments } from './transpiler.js';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sendCommand(target, method, params = {}) {
  return new Promise((resolve, reject) => {
    chrome.debugger.sendCommand(target, method, params, (result) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(result);
      }
    });
  });
}

function attachDebugger(target) {
  return new Promise((resolve, reject) => {
    chrome.debugger.attach(target, '1.3', () => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve();
      }
    });
  });
}

function detachDebugger(target) {
  return new Promise((resolve) => {
    chrome.debugger.detach(target, () => resolve());
  });
}

async function pressKey(target, action) {
  const downParams = {
    type: action.text ? 'keyDown' : 'rawKeyDown',
    key: action.key,
    code: action.code,
    windowsVirtualKeyCode: action.windowsVirtualKeyCode,
    modifiers: action.modifiers || 0
  };
  if (action.text) {
    downParams.text = action.text;
    downParams.unmodifiedText = action.text;
  }

  await sendCommand(target, 'Input.dispatchKeyEvent', downParams);
  await sendCommand(target, 'Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: action.key,
    code: action.code,
    windowsVirtualKeyCode: action.windowsVirtualKeyCode,
    modifiers: action.modifiers || 0
  });
}

async function openNewEquation(target, docsLang = 'fr') {
  // Alt + / ouvre la recherche de menus Google Docs
  await pressKey(target, {
    key: '/',
    code: 'Slash',
    windowsVirtualKeyCode: 191,
    modifiers: 1 // Alt
  });
  await sleep(220);

  // Cibler précisément la commande native selon la langue de Google Docs (évite les add-ons)
  const searchLabel = docsLang === 'en' ? 'New equation' : 'Nouvelle equation';
  await sendCommand(target, 'Input.insertText', { text: searchLabel });
  await sleep(300);

  await pressKey(target, {
    key: 'Enter',
    code: 'Enter',
    windowsVirtualKeyCode: 13,
    text: '\r'
  });
  await sleep(250);
}

async function executeActions(target, actions) {
  for (const action of actions) {
    if (action.type === 'text') {
      await sendCommand(target, 'Input.insertText', { text: action.value });
      await sleep(35);
    } else if (action.type === 'key') {
      await pressKey(target, action);
      await sleep(65);
    }
  }
}

async function insertPlainText(target, text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i]) {
      await sendCommand(target, 'Input.insertText', { text: lines[i] });
      await sleep(35);
    }
    if (i < lines.length - 1) {
      // Éviter que ":" suivi directement de Entrée n'ouvre le menu emoji dans Google Docs
      if (lines[i].endsWith(':')) {
        await sendCommand(target, 'Input.insertText', { text: ' ' });
        await sleep(35);
      }
      await pressKey(target, {
        key: 'Enter',
        code: 'Enter',
        windowsVirtualKeyCode: 13,
        text: '\r'
      });
      await sleep(60);
    }
  }
}

async function insertLatexEquation(tabId, latex, createNew = false, docsLang = 'fr') {
  const { actions, warnings, replacements } = transpileLatex(latex);
  if (actions.length === 0) {
    return {
      ok: false,
      message: 'Rien à insérer (code LaTeX vide).',
      warnings,
      replacements
    };
  }

  const target = { tabId };
  await attachDebugger(target);

  try {
    if (createNew) {
      await openNewEquation(target, docsLang);
    }

    await executeActions(target, actions);

    return {
      ok: true,
      message: `Équation insérée (${actions.length} actions).`,
      warnings,
      replacements
    };
  } finally {
    await detachDebugger(target);
  }
}

async function copySelection(tabId) {
  const target = { tabId };
  await attachDebugger(target);
  try {
    await pressKey(target, {
      key: 'c',
      code: 'KeyC',
      windowsVirtualKeyCode: 67,
      modifiers: 2 // Ctrl
    });
    await sleep(180);
    return { ok: true };
  } finally {
    await detachDebugger(target);
  }
}

async function replaceSelectionWithLatex(tabId, selectedText, docsLang = 'fr') {
  const segments = splitLatexSegments(selectedText);
  if (segments.length === 0) {
    return { ok: false, message: 'Sélection vide.', warnings: [], replacements: [] };
  }

  const allWarnings = [];
  const allReplacements = [];
  const prepared = segments.map((seg) => {
    if (seg.type === 'text') return { ...seg };
    const res = transpileLatex(seg.value);
    for (const w of res.warnings) if (!allWarnings.includes(w)) allWarnings.push(w);
    for (const r of res.replacements) if (!allReplacements.includes(r)) allReplacements.push(r);
    return { type: 'equation', display: Boolean(seg.display), actions: res.actions };
  });

  const target = { tabId };
  await attachDebugger(target);

  try {
    // Supprimer le texte sélectionné avant de réécrire
    await pressKey(target, {
      key: 'Backspace',
      code: 'Backspace',
      windowsVirtualKeyCode: 8
    });
    await sleep(120);

    let eqCount = 0;
    for (let i = 0; i < prepared.length; i++) {
      const seg = prepared[i];
      if (seg.type === 'text') {
        await insertPlainText(target, seg.value);
      } else if (seg.actions.length > 0) {
        eqCount++;

        if (seg.display) {
          const prev = i > 0 ? prepared[i - 1] : null;
          if (prev && prev.type === 'text' && !prev.value.endsWith('\n')) {
            await pressKey(target, {
              key: 'Enter',
              code: 'Enter',
              windowsVirtualKeyCode: 13,
              text: '\r'
            });
            await sleep(60);
          }
          // Centrer l'équation display (Ctrl + Maj + E)
          await pressKey(target, {
            key: 'E',
            code: 'KeyE',
            windowsVirtualKeyCode: 69,
            modifiers: 10 // Ctrl + Shift
          });
          await sleep(80);
        }

        await openNewEquation(target, docsLang);
        await executeActions(target, seg.actions);

        // Sortir de la boîte d'équation si du texte ou une autre équation suit
        if (i < prepared.length - 1) {
          await pressKey(target, {
            key: 'ArrowRight',
            code: 'ArrowRight',
            windowsVirtualKeyCode: 39
          });
          await sleep(80);

          if (seg.display) {
            await pressKey(target, {
              key: 'Enter',
              code: 'Enter',
              windowsVirtualKeyCode: 13,
              text: '\r'
            });
            await sleep(60);
            // Revenir à l'alignement à gauche (Ctrl + Maj + L)
            await pressKey(target, {
              key: 'L',
              code: 'KeyL',
              windowsVirtualKeyCode: 76,
              modifiers: 10 // Ctrl + Shift
            });
            await sleep(80);

            // Éviter un double saut de ligne si le texte suivant commence déjà par \n
            const next = prepared[i + 1];
            if (next && next.type === 'text') {
              next.value = next.value.replace(/^\r?\n/, '');
            }
          }
        }
      }
    }

    return {
      ok: true,
      message: `${eqCount} équation(s) traduite(s) depuis la sélection.`,
      warnings: allWarnings,
      replacements: allReplacements
    };
  } finally {
    await detachDebugger(target);
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === 'INSERT_LATEX' && msg.tabId) {
    insertLatexEquation(msg.tabId, msg.latex || '', Boolean(msg.createNew), msg.docsLang || 'fr')
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, message: 'Erreur CDP : ' + err.message }));
    return true;
  }
  if (msg?.type === 'COPY_SELECTION' && msg.tabId) {
    copySelection(msg.tabId)
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, message: 'Erreur copie : ' + err.message }));
    return true;
  }
  if (msg?.type === 'REPLACE_SELECTION_WITH_LATEX' && msg.tabId) {
    replaceSelectionWithLatex(msg.tabId, msg.selectedText || '', msg.docsLang || 'fr')
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, message: 'Erreur remplacement : ' + err.message }));
    return true;
  }
});
