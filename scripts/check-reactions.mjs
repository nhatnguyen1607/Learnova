import assert from 'node:assert/strict';
import { reactions } from '../lib/chemistry-reactions.ts';
import { mixReactionColor, reactionAmounts } from '../lib/reaction-amounts.ts';

const addAtoms = (all, part, factor) => {
  for (const [element, count] of part) all.set(element, (all.get(element) ?? 0) + count * factor);
};

function formulaAtoms(formula) {
  const tokens = formula.match(/[A-Z][a-z]?|\d+|[()]/g) ?? [];
  assert.equal(tokens.join(''), formula);
  const levels = [new Map()];
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const nextIsNumber = /^\d+$/.test(tokens[i + 1] ?? '');
    if (token === '(') levels.push(new Map());
    else if (token === ')') {
      assert.ok(levels.length > 1);
      addAtoms(levels.at(-2), levels.pop(), nextIsNumber ? Number(tokens[++i]) : 1);
    } else {
      assert.match(token, /^[A-Z][a-z]?$/);
      addAtoms(levels.at(-1), [[token, 1]], nextIsNumber ? Number(tokens[++i]) : 1);
    }
  }
  assert.equal(levels.length, 1);
  return levels[0];
}

function sideAtoms(side) {
  const atoms = new Map();
  for (const term of side) {
    const [, coefficient, formula] = /^(\d*)([A-Z].+|[A-Z])$/.exec(term) ?? [];
    assert.ok(formula, term);
    addAtoms(atoms, formulaAtoms(formula), Number(coefficient || 1));
  }
  return atoms;
}

assert.equal(reactions.length, 100);
assert.equal(new Set(reactions.map(row => row.equation)).size, 100);
const validEffects = new Set(['gas', 'precipitate', 'color-change', 'flame-heat']);
for (const [index, row] of reactions.entries()) {
  assert.equal(row.id, 'rx-' + String(index + 1).padStart(3, '0'));
  assert.deepEqual(sideAtoms(row.reactants), sideAtoms(row.products), row.id + ' ' + row.equation);
  assert.ok(validEffects.has(row.effect), row.id);
  assert.match(row.color, /^#[0-9a-f]{6}$/);
  assert.ok(row.condition && row.phenomenon && row.keywords, row.id);
}
console.log('100 unique chemistry reactions passed atom balance and metadata checks.');


const copper = reactions.find(row => row.id === 'rx-010');
assert.ok(copper);
const initialCopper = { CuSO4: 1, NaOH: 1 };
const halfway = reactionAmounts(copper.reactants, copper.products, initialCopper, .5);
assert.deepEqual(halfway.limiting, ['NaOH']);
assert.deepEqual(halfway.reactants.map(row => row.amount), [.75, .5]);
assert.deepEqual(halfway.products.map(row => row.amount), [.25, .25]);
const finished = reactionAmounts(copper.reactants, copper.products, initialCopper, 1);
assert.deepEqual(finished.reactants.map(row => row.amount), [.5, 0]);
assert.deepEqual(finished.products.map(row => row.amount), [.5, .5]);
const empty = reactionAmounts(copper.reactants, copper.products, { CuSO4: 1, NaOH: 0 }, 1);
assert.equal(empty.extent, 0);
assert.deepEqual(empty.products.map(row => row.amount), [0, 0]);
assert.equal(mixReactionColor('#000000','#ffffff',.5),'rgb(128, 128, 128)');
for (const row of reactions) {
  const initial = Object.fromEntries(row.reactants.map(term => {
    const match = /^([0-9]*)(.*)$/.exec(term);
    return [match[2], Number(match[1] || 1)];
  }));
  const amounts = reactionAmounts(row.reactants, row.products, initial, 1);
  assert.equal(amounts.maximum,1,row.id);
  assert.ok(amounts.reactants.every(term => term.amount === 0),row.id);
  assert.ok(amounts.products.every(term => term.amount === term.coefficient),row.id);
}
console.log('Reaction amounts passed limiting-reagent, midpoint, zero-input and stoichiometric endpoint checks.');
