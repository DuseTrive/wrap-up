const fs = require('node:fs');
const path = require('node:path');

const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '');

function render(dir) {
  const w = path.join(dir, '.wrapup');
  if (!fs.existsSync(w)) return '';
  const state = read(path.join(w, 'STATE.md')).split('\n').slice(0, 200).join('\n').trim();
  const open = read(path.join(w, 'ISSUES.md'))
    .split(/^## /m)
    .filter((s) => s.startsWith('[open]'))
    .map((s) => '## ' + s.trim());
  return ['# Wrap-up notes (.wrapup/)', '## STATE', state, '## Open issues', ...open].join('\n') + '\n';
}

module.exports = { render };
if (require.main === module) process.stdout.write(render(process.cwd()));
