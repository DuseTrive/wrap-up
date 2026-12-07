const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { install } = require('../install.js');

const mk = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wrap up '));
const rd = (d, f) => fs.readFileSync(path.join(d, f), 'utf8');

// seeded
const d = mk();
const other = { hooks: [{ type: 'command', command: 'echo other' }] };
fs.writeFileSync(path.join(d, 'settings.json'), JSON.stringify({ theme: 'dark', hooks: { SessionStart: [other] } }));
fs.writeFileSync(path.join(d, 'CLAUDE.md'), '# Mine\nunrelated text\n');
install(d); install(d);
const md = rd(d, 'CLAUDE.md');
assert.strictEqual(md.split('wrapup:start').length - 1, 1);
assert.strictEqual(md.split('wrapup:end').length - 1, 1);
assert(md.startsWith('# Mine\nunrelated text\n'));
const s = JSON.parse(rd(d, 'settings.json'));
assert.strictEqual(s.hooks.SessionStart.length, 2);
assert.deepStrictEqual(s.hooks.SessionStart[0], other);
assert(s.hooks.SessionStart[1].hooks[0].command.includes('wrapup-session-start'));
assert(!s.hooks.SessionStart[1].hooks[0].command.includes(String.fromCharCode(92)));
assert.strictEqual(s.theme, 'dark');
assert(fs.existsSync(path.join(d, 'settings.json.bak')));
assert(fs.existsSync(path.join(d, 'skills/wrap-up/SKILL.md')));
assert(fs.existsSync(path.join(d, 'hooks/wrapup-session-start.js')));

// fresh
const f = mk();
install(f);
assert(JSON.parse(rd(f, 'settings.json')).hooks.SessionStart.length === 1);
assert(rd(f, 'CLAUDE.md').includes('wrapup:start'));
assert(!fs.existsSync(path.join(f, 'settings.json.bak')));

// malformed settings aborts untouched
const m = mk();
fs.writeFileSync(path.join(m, 'settings.json'), '{ nope');
assert.throws(() => install(m));
assert.strictEqual(rd(m, 'settings.json'), '{ nope');
assert(!fs.existsSync(path.join(m, 'CLAUDE.md')));
assert(!fs.existsSync(path.join(m, 'hooks')));

console.log('ok');
