import test from 'node:test';
import assert from 'node:assert/strict';
import { transpileLatex, stripOuterDelimiters, splitLatexSegments } from '../extension/transpiler.js';

function summarize(actions) {
  return actions
    .map((a) => {
      if (a.type === 'text') return `T(${a.value})`;
      if (a.key === ' ') return 'SPACE';
      if (a.key === 'ArrowRight') return 'RIGHT';
      return a.key;
    })
    .join(' ');
}

test('stripOuterDelimiters removes $, $$, \\(\\), \\[\\]', () => {
  assert.equal(stripOuterDelimiters('  $x^2$  '), 'x^2');
  assert.equal(stripOuterDelimiters('$$\\frac{a}{b}$$'), '\\frac{a}{b}');
  assert.equal(stripOuterDelimiters('\\(a+b\\)'), 'a+b');
  assert.equal(stripOuterDelimiters('\\[a+b\\]'), 'a+b');
});

test('transpiles fraction and greek letter', () => {
  const res = transpileLatex('\\frac{a}{b} + \\alpha');
  assert.equal(
    summarize(res.actions),
    'T(\\frac) SPACE T(a) RIGHT T(b) RIGHT T(+) T(\\alpha) SPACE'
  );
  assert.equal(res.warnings.length, 0);
});

test('transpiles nested fractions and superscripts', () => {
  const res = transpileLatex('\\frac{x^2 + 1}{\\sqrt{y}}');
  assert.equal(
    summarize(res.actions),
    'T(\\frac) SPACE T(x) T(^) T(2) RIGHT T(+1) RIGHT T(\\sqrt) SPACE T(y) RIGHT RIGHT'
  );
});

test('transpiles nth root \\sqrt[n]{x}', () => {
  const res = transpileLatex('\\sqrt[3]{x+1}');
  assert.equal(
    summarize(res.actions),
    'T(\\rootof) SPACE T(3) RIGHT T(x+1) RIGHT'
  );
});

test('transpiles sum with bounds using \\sumab', () => {
  const res = transpileLatex('\\sum_{i=1}^{n} i^2');
  assert.equal(
    summarize(res.actions),
    'T(\\sumab) SPACE T(i=1) RIGHT T(n) RIGHT T(i) T(^) T(2) RIGHT'
  );
});

test('transpiles \\lim_{x \\to 0} using \\lima', () => {
  const res = transpileLatex('\\lim_{x \\to 0} \\frac{\\sin x}{x}');
  assert.equal(
    summarize(res.actions),
    'T(\\lima) SPACE T(x) T(\\rightarrow) SPACE T(0) RIGHT T(\\frac) SPACE T(sinx) RIGHT T(x) RIGHT'
  );
});

test('transpiles extensible brackets \\left( ... \\right)', () => {
  const res = transpileLatex('\\left( \\frac{a}{b} \\right)');
  assert.equal(
    summarize(res.actions),
    'T(\\rbracelr) SPACE T(\\frac) SPACE T(a) RIGHT T(b) RIGHT RIGHT'
  );
});

test('replaces \\mathbb{R} and \\neq', () => {
  const res = transpileLatex('x \\in \\mathbb{R}, x \\neq 0');
  assert.equal(
    summarize(res.actions),
    'T(x) T(\\in) SPACE T(ℝ,x) T(\\ne) SPACE T(0)'
  );
  assert.ok(res.replacements.some((r) => r.includes('ℝ')));
});

test('transpiles \\vec and \\overrightarrow natively using \\vec', () => {
  const res = transpileLatex('\\overrightarrow{\\text{rot}}(\\vec{A}) \\cdot \\vec{e}_x = \\frac{\\partial A_z}{\\partial y} - \\frac{\\partial A_y}{\\partial z}');
  assert.equal(res.warnings.length, 0);
  assert.equal(
    summarize(res.actions),
    'T(\\vec) SPACE T(rot) RIGHT T(() T(\\vec) SPACE T(A) RIGHT T()) T(\\cdot) SPACE T(\\vec) SPACE T(e) RIGHT T(_) T(x) RIGHT T(=) T(\\frac) SPACE T(\\partial) SPACE T(A) T(_) T(z) RIGHT RIGHT T(\\partial) SPACE T(y) RIGHT T(-) T(\\frac) SPACE T(\\partial) SPACE T(A) T(_) T(y) RIGHT RIGHT T(\\partial) SPACE T(z) RIGHT'
  );
});

test('warns on unsupported commands like \\mathbf and \\begin{pmatrix}', () => {
  const res = transpileLatex('\\mathbf{u} + \\begin{pmatrix} 1 \\end{pmatrix}');
  assert.ok(res.warnings.length >= 2);
  assert.ok(res.warnings.some((w) => w.includes('\\mathbf')));
  assert.ok(res.warnings.some((w) => w.includes('pmatrix')));
});

test('splitLatexSegments splits mixed text and multiple equations', () => {
  const segs = splitLatexSegments('Soit $x \\in \\mathbb{R}$, on a $$\\frac{x}{2} = 1$$ et fini.');
  assert.deepEqual(segs, [
    { type: 'text', value: 'Soit ' },
    { type: 'equation', value: 'x \\in \\mathbb{R}', display: false },
    { type: 'text', value: ', on a ' },
    { type: 'equation', value: '\\frac{x}{2} = 1', display: true },
    { type: 'text', value: ' et fini.' }
  ]);
});

test('splitLatexSegments treats raw selection without delimiters as single equation', () => {
  const segs = splitLatexSegments('  \\frac{a}{b} + \\vec{u}  ');
  assert.deepEqual(segs, [
    { type: 'equation', value: '\\frac{a}{b} + \\vec{u}', display: false }
  ]);
});

test('transpiles \\sum without bounds by exiting both bound slots', () => {
  const res = transpileLatex('\\sum I_{\\text{enlac\\acute{e}s}} = 0');
  assert.equal(
    summarize(res.actions),
    'T(\\sum) SPACE RIGHT RIGHT T(I) T(_) T(enlacés) RIGHT T(=0)'
  );
});

test('maps \\Longleftrightarrow and long arrow variants to native arrows', () => {
  const res = transpileLatex('A \\Longleftrightarrow B \\Longrightarrow C \\longrightarrow D');
  assert.equal(res.warnings.length, 0);
  assert.equal(
    summarize(res.actions),
    'T(A) T(\\Leftrightarrow) SPACE T(B) T(\\Rightarrow) SPACE T(C) T(\\rightarrow) SPACE T(D)'
  );
});
