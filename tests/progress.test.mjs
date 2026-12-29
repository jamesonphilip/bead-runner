import test from 'node:test';
import assert from 'node:assert/strict';
import { recordScore, isLevelUnlocked } from '../systems/progress.ts';
import { LEVELS } from '../data/levels.ts';

const [first, second] = LEVELS;

test('records the first score for a level', () => {
  assert.deepEqual(recordScore({}, first.id, 62), { [first.id]: 62 });
});

test('a first score of 0 still counts as played', () => {
  assert.deepEqual(recordScore({}, first.id, 0), { [first.id]: 0 });
});

test('a better run replaces the best score', () => {
  assert.equal(recordScore({ [first.id]: 72 }, first.id, 91)[first.id], 91);
});

test('a worse run keeps the best score', () => {
  assert.equal(recordScore({ [first.id]: 91 }, first.id, 40)[first.id], 91);
});

test('does not change other levels or the object passed in', () => {
  const before = { [first.id]: 80, [second.id]: 50 };
  const after = recordScore(before, second.id, 75);
  assert.deepEqual(after, { [first.id]: 80, [second.id]: 75 });
  assert.deepEqual(before, { [first.id]: 80, [second.id]: 50 });
});

test('only the first level is open at the start', () => {
  assert.deepEqual(
    LEVELS.map((_, i) => isLevelUnlocked(LEVELS, {}, i)),
    [true, false, false, false, false],
  );
});

test('every level opens the next one at exactly its passing score', () => {
  for (let i = 1; i < LEVELS.length; i++) {
    const prev = LEVELS[i - 1];
    assert.equal(isLevelUnlocked(LEVELS, { [prev.id]: prev.passingScore - 1 }, i), false);
    assert.equal(isLevelUnlocked(LEVELS, { [prev.id]: prev.passingScore }, i), true);
  }
});

test('failing a replay of a passed level leaves the next level open', () => {
  let scores = recordScore({}, first.id, first.passingScore + 10);
  scores = recordScore(scores, first.id, first.passingScore - 30);
  assert.equal(isLevelUnlocked(LEVELS, scores, 1), true);
});
