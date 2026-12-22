import { strict as assert } from 'node:assert';
import test from 'node:test';
import { orderPicks } from '../src/components/identity/namePicks.js';

test('the editorial collection never claims live copies from missing or invalid ranks',()=>{
  for (const data of [undefined, null, 'not a list', [], [-1, 9, '3', 2.5]]) {
    const { items,live } = orderPicks(data);
    assert.equal(live,false);
    assert.equal(items[0].name,'VoidX');
    assert.equal(items.length,8);
  }
});
test('server order uses only unique catalogue IDs and keeps the rest accessible',()=>{
  const {items,live}=orderPicks([4,4,3,100,'bad']);
  assert.ok(live);
  assert.deepEqual(items.map(item=>item.id),[4,3,0,1,2,5,6,7]);
  assert.equal(items[1].name,'Lethal★');
});
