const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { render } = require('../hooks/wrapup-session-start.js');

const mk = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wrap up '));
const wu = (d) => { fs.mkdirSync(path.join(d, '.wrapup')); return path.join(d, '.wrapup'); };

// no .wrapup
assert.strictEqual(render(mk()), '');

// state + issues
let d = mk(), w = wu(d);
fs.writeFileSync(path.join(w, 'STATE.md'), 'goal: X');
fs.writeFileSync(path.join(w, 'ISSUES.md'), '## [open] A\nbody a\n## [fixed] B\nbody b\n');
let out = render(d);
assert(out.includes('goal: X') && out.includes('[open] A') && out.includes('body a'));
assert(!out.includes('[fixed] B') && !out.includes('body b'));

// only ISSUES.md
d = mk(); w = wu(d);
fs.writeFileSync(path.join(w, 'ISSUES.md'), '## [open] A\nbody a\n');
assert(render(d).includes('[open] A'));

// 500 lines
d = mk(); w = wu(d);
fs.writeFileSync(path.join(w, 'STATE.md'), Array.from({ length: 500 }, (_, i) => 'L' + String(i + 1).padStart(4, '0')).join('\n'));
out = render(d);
assert(out.includes('L0200') && !out.includes('L0201'));

// directory named STATE.md
d = mk(); w = wu(d);
fs.mkdirSync(path.join(w, 'STATE.md'));
fs.writeFileSync(path.join(w, 'ISSUES.md'), '## [open] A\nbody a\n');
assert(render(d).includes('[open] A'));

// >64KB STATE.md bounded
d = mk(); w = wu(d);
fs.writeFileSync(path.join(w, 'STATE.md'), 'x\n'.repeat(100000));
assert(render(d).length < 70000);

// symlink (skipped if not permitted)
d = mk(); w = wu(d);
const secret = path.join(d, 'secret.txt');
fs.writeFileSync(secret, 'TOPSECRET');
try {
  fs.symlinkSync(secret, path.join(w, 'STATE.md'));
  assert(!render(d).includes('TOPSECRET'));
} catch (e) { if (e.name === 'AssertionError') throw e; console.log('skipped: symlink not permitted'); }

// byte cap: one huge line in an open issue
d = mk(); w = wu(d);
fs.writeFileSync(path.join(w, 'ISSUES.md'), '## [open] big\n' + 'a'.repeat(65536) + 'TAILMARK\n');
out = render(d);
assert(out.length < 70000 && !out.includes('TAILMARK'));

// .wrapup itself a symlink/junction
d = mk();
const tgt = mk();
fs.mkdirSync(path.join(tgt, 'real'));
fs.writeFileSync(path.join(tgt, 'real', 'STATE.md'), 'SECRET-MARK');
try {
  fs.symlinkSync(path.join(tgt, 'real'), path.join(d, '.wrapup'), 'junction');
  out = render(d);
  assert(out === '' && !out.includes('SECRET-MARK'));
} catch (e) { if (e.name === 'AssertionError') throw e; console.log('skipped: symlink not permitted'); }

// total cap
d = mk(); w = wu(d);
fs.writeFileSync(path.join(w, 'STATE.md'), ('line of text '.repeat(10) + '\n').repeat(200));
fs.writeFileSync(path.join(w, 'ISSUES.md'), '## [open] big\n' + 'b'.repeat(20000) + '\n');
out = render(d);
assert(out.length <= 12100 && out.includes('truncated; read .wrapup/'));
assert(out.endsWith('(End of wrap-up notes.)\n'));

// spawn
{
  const cp = require('node:child_process');
  const hook = path.join(__dirname, '..', 'hooks', 'wrapup-session-start.js');
  const run = (cwd) => cp.spawnSync(process.execPath, [hook], { cwd, env: { ...process.env, CLAUDE_PROJECT_DIR: '' }, encoding: 'utf8' });
  d = mk(); w = wu(d);
  fs.writeFileSync(path.join(w, 'STATE.md'), 'goal: X\n');
  let r = run(d);
  assert(r.status === 0 && r.stdout.includes('goal: X'));
  r = run(mk());
  assert(r.status === 0 && r.stdout === '');
}

console.log('ok');
