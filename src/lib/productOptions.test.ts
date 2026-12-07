import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartLineId, needsChoice, optionsExtra, optionsLabel, parseOptions } from './productOptions';

const flavours = parseOptions([
  {
    name: 'النكهة',
    required: true,
    values: [
      { name: 'فانيلا', price: 0, available: true },
      { name: 'شوكولاتة', price: 15, available: true },
      { name: 'موز', price: 0, available: false },
    ],
  },
]);

test('parseOptions drops malformed entries and accepts JSON text', () => {
  assert.deepEqual(parseOptions('not json'), []);
  assert.deepEqual(parseOptions([{ name: '', values: [{ name: 'x' }] }, { name: 'بلا قيم', values: [] }]), []);
  const [o] = parseOptions(JSON.stringify([{ name: ' الحجم ', values: [{ name: 'L', price: -5 }, { name: '' }] }]));
  assert.equal(o.name, 'الحجم');
  assert.equal(o.required, true);
  assert.deepEqual(o.values, [{ name: 'L', price: 0, image: null, available: true }]);
});

test('required option must be chosen', () => {
  assert.equal(optionsExtra(flavours, []), null);
  assert.equal(needsChoice(flavours), true);
});

test('chosen value adds its extra price', () => {
  assert.equal(optionsExtra(flavours, [{ name: 'النكهة', value: 'فانيلا' }]), 0);
  assert.equal(optionsExtra(flavours, [{ name: 'النكهة', value: 'شوكولاتة' }]), 15);
});

test('unavailable or unknown values are refused', () => {
  assert.equal(optionsExtra(flavours, [{ name: 'النكهة', value: 'موز' }]), null);
  assert.equal(optionsExtra(flavours, [{ name: 'النكهة', value: 'فراولة' }]), null);
  assert.equal(optionsExtra(flavours, [{ name: 'اللون', value: 'أحمر' }]), null);
});

test('products without options need nothing', () => {
  assert.equal(optionsExtra([], []), 0);
  assert.equal(needsChoice([]), false);
});

test('each choice is its own cart line', () => {
  assert.equal(cartLineId('p1'), 'p1');
  assert.notEqual(cartLineId('p1', [{ name: 'النكهة', value: 'فانيلا' }]), cartLineId('p1', [{ name: 'النكهة', value: 'موز' }]));
  assert.equal(optionsLabel([{ name: 'النكهة', value: 'فانيلا' }, { name: 'الحجم', value: 'L' }]), 'النكهة: فانيلا، الحجم: L');
});
