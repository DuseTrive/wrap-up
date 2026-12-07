const fs = require('fs');
const path = require('path');
const os = require('os');

function install(claudeDir) {
  const here = __dirname;
  const settingsPath = path.join(claudeDir, 'settings.json');
  const mdPath = path.join(claudeDir, 'CLAUDE.md');

  // Validate everything before the first write.
  const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  const hadSettings = fs.existsSync(settingsPath);
  let settings = {};
  if (hadSettings) {
    try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8')); }
    catch (e) { throw new Error(`Refusing to install: ${settingsPath} is not valid JSON (${e.message})`); }
    const bad = (m) => { throw new Error(`Refusing to install: ${settingsPath} ${m}`); };
    if (!isObj(settings)) bad('is not a JSON object');
    if (settings.hooks !== undefined && !isObj(settings.hooks)) bad('"hooks" is not an object');
    const ss = settings.hooks && settings.hooks.SessionStart;
    if (ss !== undefined) {
      if (!Array.isArray(ss)) bad('"hooks.SessionStart" is not an array');
      for (const e of ss) if (!isObj(e) || (e.hooks !== undefined && !Array.isArray(e.hooks))) bad('has a malformed SessionStart entry');
    }
  }

  const block = fs.readFileSync(path.join(here, 'global/wrapup-rule.md'), 'utf8').trim();
  const S = '<!-- wrapup:start -->', E = '<!-- wrapup:end -->';
  let md = fs.existsSync(mdPath) ? fs.readFileSync(mdPath, 'utf8') : '';
  const a = md.indexOf(S), b = md.indexOf(E);
  const count = (t) => md.split(t).length - 1;
  if (count(S) > 1 || count(E) > 1 || (a === -1) !== (b === -1) || (a !== -1 && b < a))
    throw new Error(`Refusing to install: ${mdPath} has orphan, duplicate or misordered wrapup markers; fix by hand`);

  const skillDst = path.join(claudeDir, 'skills', 'wrap-up', 'SKILL.md');
  const hookDst = path.join(claudeDir, 'hooks', 'wrapup-session-start.js');
  fs.mkdirSync(path.dirname(skillDst), { recursive: true });
  fs.mkdirSync(path.dirname(hookDst), { recursive: true });
  fs.copyFileSync(path.join(here, 'skills/wrap-up/SKILL.md'), skillDst);
  fs.copyFileSync(path.join(here, 'hooks/wrapup-session-start.js'), hookDst);

  if (a !== -1) md = md.slice(0, a) + block + md.slice(b + E.length);
  else md = md ? md.replace(/\s*$/, '') + '\n\n' + block + '\n' : block + '\n';
  fs.writeFileSync(mdPath, md);

  // settings hook (existing wrapup entry is left as-is).
  if (hadSettings && !fs.existsSync(settingsPath + '.bak')) fs.copyFileSync(settingsPath, settingsPath + '.bak');
  settings.hooks = settings.hooks || {};
  const list = settings.hooks.SessionStart = settings.hooks.SessionStart || [];
  const has = list.some(e => (e.hooks || []).some(h => h && String(h.command).includes('wrapup-session-start')));
  if (!has) {
    const cmd = `node "${hookDst.split(path.sep).join("/")}"`;
    list.push({ hooks: [{ type: 'command', command: cmd }] });
  }
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
}

module.exports = { install };

if (require.main === module) {
  install(process.argv[2] || path.join(os.homedir(), '.claude'));
  console.log('installed');
}
