import test from 'node:test';
import assert from 'node:assert/strict';
import { answerExtractively } from '../../worker.js';

test('keeps worker fallback answers to three relevant sentences instead of whole chunks', () => {
  const result = answerExtractively('What shaped human behavior?', [{
    text: [
      'Human behavior is shaped by emotions and culture.',
      'Human behavior is also influenced by social surroundings.',
      'Human behavior can be learned by observing patterns.',
      'The book was published in 1920 and has a blue cover.',
      'This unrelated passage should not appear in the answer.',
    ].join(' '),
  }]);

  assert.equal(
    result,
    'Human behavior is shaped by emotions and culture. Human behavior is also influenced by social surroundings. Human behavior can be learned by observing patterns.'
  );
});

test('worker fallback admits when retrieved chunks do not answer the question', () => {
  const result = answerExtractively('What is the capital of France?', [{
    text: 'The book discusses human behavior and social surroundings.',
  }]);

  assert.match(result, /could not find an answer/i);
});

test('worker fallback keeps explicit summaries to five relevant bullets', () => {
  const result = answerExtractively('Summarize the key points.', [{
    text: [
      'Point one is useful.',
      'Point two is important.',
      'Point three is clear.',
      'Point four is concise.',
      'Point five is final.',
      'Point six is extra.',
    ].join(' '),
  }]);

  const lines = result.split('\n');
  assert.equal(lines.length, 5);
  assert.ok(lines.every((line) => line.startsWith('- ')));
});
