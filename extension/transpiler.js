import {
  NATIVE_COMMANDS,
  ALIAS_COMMANDS,
  UNICODE_SYMBOLS,
  MATHBB_MAP,
  PLAIN_TEXT_FUNCTIONS,
  LARGE_OP_WITH_BOUNDS,
  DECORATION_COMMANDS,
  UNSUPPORTED_PASSTHROUGH_COMMANDS
} from './latex_map.js';

/**
 * Supprime les délimiteurs LaTeX externes ($...$, $$...$$, \(...\), \[...\]).
 */
export function stripOuterDelimiters(raw) {
  let s = raw.trim();
  if (s.startsWith('$$') && s.endsWith('$$') && s.length >= 4) {
    return s.slice(2, -2).trim();
  }
  if (s.startsWith('$') && s.endsWith('$') && s.length >= 2) {
    return s.slice(1, -1).trim();
  }
  if (s.startsWith('\\[') && s.endsWith('\\]') && s.length >= 4) {
    return s.slice(2, -2).trim();
  }
  if (s.startsWith('\\(') && s.endsWith('\\)') && s.length >= 4) {
    return s.slice(2, -2).trim();
  }
  return s;
}

class LatexTranspiler {
  constructor(input) {
    this.src = stripOuterDelimiters(input);
    this.pos = 0;
    this.actions = [];
    this.warnings = [];
    this.replacements = [];
  }

  emitText(value, coalesce = true) {
    if (!value) return;
    const last = this.actions[this.actions.length - 1];
    if (coalesce && last && last.type === 'text' && last.coalesce !== false) {
      last.value += value;
    } else {
      this.actions.push({ type: 'text', value, coalesce });
    }
  }

  emitSpace() {
    this.actions.push({
      type: 'key',
      key: ' ',
      code: 'Space',
      windowsVirtualKeyCode: 32,
      text: ' '
    });
  }

  emitArrowRight() {
    this.actions.push({
      type: 'key',
      key: 'ArrowRight',
      code: 'ArrowRight',
      windowsVirtualKeyCode: 39
    });
  }

  emitCommand(cmdName) {
    this.emitText('\\' + cmdName, false);
    this.emitSpace();
  }

  addWarning(msg) {
    if (!this.warnings.includes(msg)) {
      this.warnings.push(msg);
    }
  }

  addReplacement(msg) {
    if (!this.replacements.includes(msg)) {
      this.replacements.push(msg);
    }
  }

  eof() {
    return this.pos >= this.src.length;
  }

  peek(offset = 0) {
    return this.src[this.pos + offset];
  }

  skipWhitespace() {
    while (!this.eof() && /\s/.test(this.peek())) {
      this.pos++;
    }
  }

  /**
   * Lit un nom de commande après '\' (lettres ou 1 caractère spécial).
   */
  readCommandName() {
    this.pos++; // skip '\'
    if (this.eof()) return '';
    const ch = this.peek();
    if (/[a-zA-Z]/.test(ch)) {
      let name = '';
      while (!this.eof() && /[a-zA-Z]/.test(this.peek())) {
        name += this.peek();
        this.pos++;
      }
      return name;
    }
    this.pos++;
    return ch;
  }

  /**
   * Lit un argument entre accolades { ... } ou un seul token (caractère ou commande).
   * Retourne la sous-chaîne brute (sans les accolades externes).
   */
  readArgRaw() {
    this.skipWhitespace();
    if (this.eof()) return '';

    if (this.peek() === '{') {
      this.pos++; // skip '{'
      let depth = 1;
      const start = this.pos;
      while (!this.eof() && depth > 0) {
        const ch = this.peek();
        if (ch === '\\') {
          this.pos += 2; // skip escaped char
          continue;
        }
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        if (depth > 0) this.pos++;
      }
      const content = this.src.slice(start, this.pos);
      if (this.peek() === '}') this.pos++;
      return content;
    }

    if (this.peek() === '\\') {
      const start = this.pos;
      this.readCommandName();
      return this.src.slice(start, this.pos);
    }

    const ch = this.peek();
    this.pos++;
    return ch;
  }

  /**
   * Lit un argument optionnel [...] s'il est présent.
   */
  readOptionalBracketRaw() {
    this.skipWhitespace();
    if (this.peek() !== '[') return null;
    this.pos++; // skip '['
    let depth = 1;
    const start = this.pos;
    while (!this.eof() && depth > 0) {
      const ch = this.peek();
      if (ch === '\\') {
        this.pos += 2;
        continue;
      }
      if (ch === '[') depth++;
      else if (ch === ']') depth--;
      if (depth > 0) this.pos++;
    }
    const content = this.src.slice(start, this.pos);
    if (this.peek() === ']') this.pos++;
    return content;
  }

  /**
   * Transpile une sous-chaîne LaTeX et fusionne ses actions/avertissements.
   */
  emitSubLatex(subLatex) {
    if (!subLatex) return;
    const sub = new LatexTranspiler(subLatex);
    sub.parse();
    for (const action of sub.actions) {
      if (action.type === 'text') {
        this.emitText(action.value, action.coalesce !== false);
      } else {
        this.actions.push(action);
      }
    }
    for (const w of sub.warnings) this.addWarning(w);
    for (const r of sub.replacements) this.addReplacement(r);
  }

  /**
   * Lit un délimiteur après \left ou \right.
   */
  readDelimiter() {
    this.skipWhitespace();
    if (this.eof()) return '';
    if (this.peek() === '\\') {
      const cmd = this.readCommandName();
      return '\\' + cmd;
    }
    const ch = this.peek();
    this.pos++;
    return ch;
  }

  parse() {
    while (!this.eof()) {
      const ch = this.peek();

      // Espaces : on évite les espaces superflus autour des commandes,
      // mais on préserve un espace simple entre tokens normaux si utile.
      if (/\s/.test(ch)) {
        this.skipWhitespace();
        continue;
      }

      if (ch === '{') {
        const inner = this.readArgRaw();
        this.emitSubLatex(inner);
        continue;
      }

      if (ch === '}') {
        this.pos++;
        continue;
      }

      if (ch === '^' || ch === '_') {
        this.pos++;
        const arg = this.readArgRaw();
        this.emitText(ch, false);
        this.emitSubLatex(arg);
        this.emitArrowRight();
        continue;
      }

      if (ch === '\\') {
        const cmd = this.readCommandName();
        this.handleCommand(cmd);
        continue;
      }

      // Caractère normal
      this.emitText(ch);
      this.pos++;
    }
  }

  handleCommand(cmd) {
    if (!cmd) return;

    // Accolades échappées
    if (cmd === '{' || cmd === '}') {
      this.emitText(cmd);
      return;
    }

    // Retour à la ligne LaTeX
    if (cmd === '\\') {
      this.addWarning('Saut de ligne (\\\\) non supporté dans une équation unique Google Docs.');
      this.emitText(' ');
      return;
    }

    // Fractions
    if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac' || cmd === 'cfrac') {
      const num = this.readArgRaw();
      const den = this.readArgRaw();
      this.emitCommand('frac');
      this.emitSubLatex(num);
      this.emitArrowRight();
      this.emitSubLatex(den);
      this.emitArrowRight();
      return;
    }

    // Coefficient binomial
    if (cmd === 'binom') {
      const n = this.readArgRaw();
      const k = this.readArgRaw();
      this.emitCommand('choose');
      this.emitSubLatex(n);
      this.emitArrowRight();
      this.emitSubLatex(k);
      this.emitArrowRight();
      return;
    }

    // Racines
    if (cmd === 'sqrt') {
      const nth = this.readOptionalBracketRaw();
      const radicand = this.readArgRaw();
      if (nth !== null) {
        this.emitCommand('rootof');
        this.emitSubLatex(nth);
        this.emitArrowRight();
        this.emitSubLatex(radicand);
        this.emitArrowRight();
      } else {
        this.emitCommand('sqrt');
        this.emitSubLatex(radicand);
        this.emitArrowRight();
      }
      return;
    }

    // Décorations (overline, bar, widehat, hat)
    if (DECORATION_COMMANDS[cmd]) {
      const inner = this.readArgRaw();
      this.emitCommand(DECORATION_COMMANDS[cmd]);
      this.emitSubLatex(inner);
      this.emitArrowRight();
      return;
    }

    // Grands opérateurs avec bornes éventuelles (\sum, \int, \lim, etc.)
    if (LARGE_OP_WITH_BOUNDS[cmd]) {
      this.handleLargeOperator(cmd);
      return;
    }

    // Délimiteurs extensibles \left ... \right
    if (cmd === 'left') {
      this.handleLeftRight();
      return;
    }

    if (cmd === 'right') {
      // Un \right isolé : on consomme son délimiteur
      this.readDelimiter();
      return;
    }

    // Ensembles \mathbb{R}
    if (cmd === 'mathbb') {
      const inner = this.readArgRaw().trim();
      if (MATHBB_MAP[inner]) {
        this.addReplacement(`\\mathbb{${inner}} → ${MATHBB_MAP[inner]}`);
        this.emitText(MATHBB_MAP[inner]);
      } else {
        this.addWarning(`\\mathbb{${inner}} non mappé en Unicode.`);
        this.emitText(inner);
      }
      return;
    }

    // Texte brut (\text, \mathrm, \operatorname)
    if (cmd === 'text' || cmd === 'mathrm' || cmd === 'operatorname' || cmd === 'textrm') {
      const inner = this.readArgRaw()
        .replace(/\\acute\{([aeiouAEIOU])\}/g, (_, c) => ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', A: 'Á', E: 'É', I: 'Í', O: 'Ó', U: 'Ú' }[c] || c))
        .replace(/\\grave\{([aeiouAEIOU])\}/g, (_, c) => ({ a: 'à', e: 'è', i: 'ì', o: 'ò', u: 'ù', A: 'À', E: 'È', I: 'Ì', O: 'Ò', U: 'Ù' }[c] || c));
      this.emitText(inner);
      return;
    }

    // Couleurs (\color{red}{x})
    if (cmd === 'color') {
      const colorName = this.readArgRaw();
      this.addWarning(`\\color{${colorName}} ignoré (couleurs non gérées automatiquement).`);
      return;
    }

    // Environnements (\begin{...} ... \end{...})
    if (cmd === 'begin') {
      const env = this.readArgRaw().trim();
      this.addWarning(`Environnement \\begin{${env}} non supporté en natif dans Google Docs.`);
      return;
    }
    if (cmd === 'end') {
      this.readArgRaw();
      return;
    }

    // Commandes non supportées avec fallback texte
    if (UNSUPPORTED_PASSTHROUGH_COMMANDS.has(cmd)) {
      this.addWarning(`\\${cmd} non supporté nativement par Google Docs (contenu inséré sans mise en forme).`);
      const inner = this.readArgRaw();
      this.emitSubLatex(inner);
      return;
    }

    // Fonctions mathématiques usuelles (sin, cos, ln, etc.)
    if (PLAIN_TEXT_FUNCTIONS.has(cmd)) {
      this.emitText(cmd);
      return;
    }

    // Alias LaTeX -> Google Docs
    if (ALIAS_COMMANDS[cmd]) {
      const targetCmd = ALIAS_COMMANDS[cmd];
      this.emitCommand(targetCmd);
      return;
    }

    // Symboles remplacés par Unicode
    if (Object.prototype.hasOwnProperty.call(UNICODE_SYMBOLS, cmd)) {
      const sym = UNICODE_SYMBOLS[cmd];
      if (sym) {
        this.addReplacement(`\\${cmd} → ${sym}`);
      }
      this.emitText(sym);
      return;
    }

    // Commandes natives 1:1 Google Docs
    if (NATIVE_COMMANDS.has(cmd)) {
      this.emitCommand(cmd);
      return;
    }

    // Commande inconnue : avertissement + texte brut
    this.addWarning(`Commande \\${cmd} inconnue ou non supportée.`);
    this.emitText('\\' + cmd);
  }

  handleLargeOperator(cmd) {
    let lower = null;
    let upper = null;

    // Lire _ et ^ éventuels dans n'importe quel ordre
    for (let i = 0; i < 2; i++) {
      this.skipWhitespace();
      if (this.peek() === '_' && lower === null) {
        this.pos++;
        lower = this.readArgRaw();
      } else if (this.peek() === '^' && upper === null) {
        this.pos++;
        upper = this.readArgRaw();
      }
    }

    const spec = LARGE_OP_WITH_BOUNDS[cmd];
    const isTextOp = cmd === 'lim' || cmd === 'liminf' || cmd === 'limsup' || cmd === 'max' || cmd === 'min';

    if ((lower !== null || upper !== null) && spec.ab && !(lower !== null && upper === null && spec.a)) {
      this.emitCommand(spec.ab);
      if (lower !== null) this.emitSubLatex(lower);
      this.emitArrowRight();
      if (upper !== null) this.emitSubLatex(upper);
      this.emitArrowRight();
    } else if (lower !== null && upper === null && spec.a) {
      this.emitCommand(spec.a);
      this.emitSubLatex(lower);
      this.emitArrowRight();
    } else if (lower !== null || upper !== null) {
      if (isTextOp) {
        this.emitText(cmd);
      } else {
        this.emitCommand(cmd);
      }
      if (lower !== null) {
        this.emitText('_', false);
        this.emitSubLatex(lower);
        this.emitArrowRight();
      }
      if (upper !== null) {
        this.emitText('^', false);
        this.emitSubLatex(upper);
        this.emitArrowRight();
      }
    } else {
      if (isTextOp) {
        this.emitText(cmd);
      } else {
        this.emitCommand(cmd);
        // Dans Google Docs, \sum sans bornes ouvre quand même les deux zones (bas puis haut)
        if (cmd === 'sum') {
          this.emitArrowRight();
          this.emitArrowRight();
        }
      }
    }
  }

  handleLeftRight() {
    const openDelim = this.readDelimiter();
    // Capturer le contenu brut jusqu'au \right correspondant (en gérant l'imbrication)
    let depth = 1;
    const start = this.pos;
    let closeDelim = '';

    while (!this.eof() && depth > 0) {
      if (this.peek() === '\\') {
        const savedPos = this.pos;
        const cmd = this.readCommandName();
        if (cmd === 'left') {
          depth++;
          this.readDelimiter();
        } else if (cmd === 'right') {
          depth--;
          if (depth === 0) {
            const inner = this.src.slice(start, savedPos);
            closeDelim = this.readDelimiter();
            this.emitMatchedBrackets(openDelim, closeDelim, inner);
            return;
          }
          this.readDelimiter();
        }
      } else {
        this.pos++;
      }
    }

    // Si aucun \right trouvé
    this.addWarning('\\left sans \\right correspondant.');
    this.emitText(openDelim === '.' ? '' : openDelim.replace(/^\\/, ''));
    this.emitSubLatex(this.src.slice(start));
  }

  emitMatchedBrackets(openDelim, closeDelim, inner) {
    const pair = `${openDelim}|${closeDelim}`;
    const map = {
      '(|)': 'rbracelr',
      '[|]': 'sbracelr',
      '\\{|\\}': 'bracelr',
      '|||': 'abs'
    };

    if (map[pair]) {
      this.emitCommand(map[pair]);
      this.emitSubLatex(inner);
      this.emitArrowRight();
      return;
    }

    this.addWarning(`Délimiteurs \\left${openDelim} ... \\right${closeDelim} non extensibles en natif (remplacés par des caractères simples).`);
    if (openDelim !== '.') this.emitText(openDelim.replace(/^\\/, ''));
    this.emitSubLatex(inner);
    if (closeDelim !== '.') this.emitText(closeDelim.replace(/^\\/, ''));
  }
}

export function transpileLatex(latex) {
  const transpiler = new LatexTranspiler(latex);
  transpiler.parse();
  return {
    actions: transpiler.actions,
    warnings: transpiler.warnings,
    replacements: transpiler.replacements
  };
}

/**
 * Découpe un texte mixte en segments { type: 'text' | 'equation', value }.
 * Si aucun délimiteur ($$...$$, $...$, \[...\], \(...\)) n'est trouvé,
 * considère tout le texte comme une seule équation.
 */
export function splitLatexSegments(input) {
  const segments = [];
  let i = 0;
  let textStart = 0;
  let foundDelimiter = false;

  const pushText = (end) => {
    if (end > textStart) {
      segments.push({ type: 'text', value: input.slice(textStart, end) });
    }
  };

  while (i < input.length) {
    // Ignorer \$ échappé
    if (input[i] === '\\' && input[i + 1] === '$') {
      i += 2;
      continue;
    }

    let openLen = 0;
    let closeDelim = '';
    let isDisplay = false;

    if (input.startsWith('$$', i)) {
      openLen = 2;
      closeDelim = '$$';
      isDisplay = true;
    } else if (input[i] === '$') {
      openLen = 1;
      closeDelim = '$';
    } else if (input.startsWith('\\[', i)) {
      openLen = 2;
      closeDelim = '\\]';
      isDisplay = true;
    } else if (input.startsWith('\\(', i)) {
      openLen = 2;
      closeDelim = '\\)';
    }

    if (openLen > 0) {
      let j = i + openLen;
      let closeIdx = -1;
      while (j < input.length) {
        if (input[j] === '\\' && input[j + 1] === '$') {
          j += 2;
          continue;
        }
        if (input.startsWith(closeDelim, j)) {
          closeIdx = j;
          break;
        }
        j++;
      }

      if (closeIdx !== -1) {
        foundDelimiter = true;
        pushText(i);
        const eqContent = input.slice(i + openLen, closeIdx).trim();
        if (eqContent) {
          segments.push({ type: 'equation', value: eqContent, display: isDisplay });
        }
        i = closeIdx + closeDelim.length;
        textStart = i;
        continue;
      }
    }

    i++;
  }

  if (!foundDelimiter) {
    const trimmed = input.trim();
    return trimmed ? [{ type: 'equation', value: trimmed, display: false }] : [];
  }

  pushText(input.length);
  return segments;
}
