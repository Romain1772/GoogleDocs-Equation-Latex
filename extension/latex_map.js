// Tables de correspondance LaTeX -> Google Docs Equation Editor
// Basé sur la liste complète des 171 raccourcis de Notuom/google-docs-equation-shortcuts

export const NATIVE_COMMANDS = new Set([
  // Lettres grecques minuscules
  'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon', 'zeta', 'eta',
  'theta', 'vartheta', 'iota', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'pi',
  'varpi', 'rho', 'varrho', 'sigma', 'varsigma', 'tau', 'upsilon', 'phi',
  'varphi', 'chi', 'psi', 'omega',
  // Lettres grecques majuscules (natives dans Docs)
  'Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Upsilon',
  'Phi', 'Psi', 'Omega',
  // Opérateurs & symboles
  'times', 'div', 'cdot', 'pm', 'mp', 'ast', 'star', 'circ', 'bullet',
  'oplus', 'ominus', 'oslash', 'otimes', 'odot', 'dagger', 'ddagger',
  'vee', 'wedge', 'cap', 'cup', 'aleph', 'Re', 'Im', 'top', 'bot',
  'infty', 'partial', 'forall', 'exists', 'neg', 'triangle', 'diamond',
  'angle', 'hbar', 'nabla', 'parallel', 'propto', 'vdash',
  'cdots', 'ldots', 'vdots',
  // Relations & comparaisons
  'leq', 'geq', 'prec', 'succ', 'preceq', 'succeq', 'll', 'gg',
  'equiv', 'sim', 'simeq', 'asymp', 'approx', 'ne',
  'subset', 'supset', 'subseteq', 'supseteq', 'in', 'ni', 'notin',
  // Flèches
  'leftarrow', 'rightarrow', 'leftrightarrow',
  'Leftarrow', 'Rightarrow', 'Leftrightarrow',
  'uparrow', 'downarrow', 'updownarrow',
  'Uparrow', 'Downarrow', 'Updownarrow',
  // Grands opérateurs (sans bornes)
  'sum', 'prod', 'coprod', 'int', 'oint', 'bigcup', 'bigcap'
]);

export const ALIAS_COMMANDS = {
  neq: 'ne',
  le: 'leq',
  ge: 'geq',
  to: 'rightarrow',
  gets: 'leftarrow',
  implies: 'Rightarrow',
  impliedby: 'Leftarrow',
  iff: 'Leftrightarrow',
  Longleftrightarrow: 'Leftrightarrow',
  Longrightarrow: 'Rightarrow',
  Longleftarrow: 'Leftarrow',
  longleftrightarrow: 'leftrightarrow',
  longrightarrow: 'rightarrow',
  longleftarrow: 'leftarrow',
  land: 'wedge',
  lor: 'vee',
  lnot: 'neg',
  dots: 'ldots'
};

export const UNICODE_SYMBOLS = {
  emptyset: '∅',
  varnothing: '∅',
  ddots: '⋱',
  therefore: '∴',
  because: '∵',
  degree: '°',
  mapsto: '↦',
  langle: '⟨',
  rangle: '⟩',
  lfloor: '⌊',
  rfloor: '⌋',
  lceil: '⌈',
  rceil: '⌉',
  ell: 'ℓ',
  setminus: '∖',
  cong: '≅',
  nless: '≮',
  ngtr: '≯',
  nleq: '≰',
  ngeq: '≱',
  nsubseteq: '⊈',
  nsupseteq: '⊉',
  mid: '|',
  quad: '  ',
  qquad: '    ',
  ',': ' ',
  ';': ' ',
  ':': ' ',
  ' ': ' ',
  '!': ''
};

export const MATHBB_MAP = {
  R: 'ℝ',
  N: 'ℕ',
  Z: 'ℤ',
  Q: 'ℚ',
  C: 'ℂ',
  P: 'ℙ',
  F: '𝔽',
  H: 'ℍ',
  E: '𝔼'
};

// Fonctions mathématiques usuelles (texte droit dans Google Docs)
export const PLAIN_TEXT_FUNCTIONS = new Set([
  'sin', 'cos', 'tan', 'cot', 'sec', 'csc',
  'arcsin', 'arccos', 'arctan',
  'sinh', 'cosh', 'tanh', 'coth',
  'ln', 'log', 'lg', 'exp', 'sup', 'inf',
  'det', 'ker', 'dim', 'gcd', 'lcm', 'deg', 'arg', 'Pr', 'hom', 'mod', 'bmod'
]);

// Grands opérateurs supportant les bornes (*a / *ab) dans Google Docs
export const LARGE_OP_WITH_BOUNDS = {
  sum: { ab: 'sumab' },
  prod: { ab: 'prodab' },
  coprod: { ab: 'coprodab' },
  int: { ab: 'intab' },
  oint: { ab: 'ointab' },
  bigcup: { ab: 'bigcupab' },
  bigcap: { ab: 'bigcapab' },
  lim: { a: 'lima', ab: 'limab' },
  liminf: { a: 'liminfa', ab: 'liminfab' },
  limsup: { a: 'limsupa', ab: 'limsupab' },
  max: { a: 'maxa' },
  min: { a: 'mina' }
};

// Commandes de décoration à 1 argument supportées nativement par Google Docs
export const DECORATION_COMMANDS = {
  overline: 'overline',
  underline: 'underline',
  bar: 'bar',
  widehat: 'widehat',
  hat: 'hat',
  vec: 'vec',
  overrightarrow: 'vec',
  dot: 'dot',
  ddot: 'ddot',
  tilde: 'tilde'
};

// Commandes non supportées nativement (avec fallback texte sans mise en forme)
export const UNSUPPORTED_PASSTHROUGH_COMMANDS = new Set([
  'widetilde',
  'mathcal', 'mathfrak', 'mathbf', 'boldsymbol', 'mathit',
  'boxed', 'cancel'
]);
