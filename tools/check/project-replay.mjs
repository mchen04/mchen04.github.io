import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const base = process.argv[2] || 'http://127.0.0.1:4173';
const ab = (...args) => JSON.parse(execFileSync('agent-browser', ['--json', ...args])).data;

// A short project can show both illustrations together. Replay one while the
// other stays settled, then replay the other: the idle interval must not count.
async function reading() {
  const next = () => new Promise(requestAnimationFrame);
  const start = performance.now();
  const label = section => document.querySelector(`${section} .story button`)?.title;
  const replay = section => document.querySelector(`${section} .story button`).click();
  async function untilSettled() {
    while (label('main') !== 'Replay header animation' || label('footer') !== 'Replay footer animation') {
      if (performance.now() - start > 35000) throw Error('Both illustrations must settle in the same viewport');
      await next();
    }
  }
  await untilSettled();
  replay('main');
  await untilSettled();
  const actor = document.querySelector('footer canvas:nth-child(2)');
  const finish = actor.toDataURL();
  replay('footer');
  await next();
  await next();
  return { action: label('footer'), restarted: actor.toDataURL() !== finish };
}

ab('set', 'viewport', '390', '844');
ab('set', 'media', 'light');
ab('open', `${base}/projects/25-words-or-less/?time=day`);
assert.deepEqual(ab('eval', `(${reading})()`).result, { action: 'Pause footer animation', restarted: true });
console.log('The footer restarted after the header replayed.');
