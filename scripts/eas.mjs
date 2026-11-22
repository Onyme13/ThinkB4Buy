// Lance EAS CLI (npx eas-cli@latest <args>) en forçant l'utilisation de Git pour Windows.
//
// Pourquoi : si un autre git passe avant dans le PATH (ex. celui de devkitPro / MSYS2),
// `git rev-parse --show-toplevel` renvoie un chemin Unix (/home/...) inutilisable par Node
// sous Windows, et l'envoi du projet échoue avec « spawn git ENOENT ».
// Le PATH n'est modifié que pour cette commande, pas pour le reste du système.
//
// Usage : node scripts/eas.mjs <commande eas>   (ex. `npm run eas -- whoami`)
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const env = { ...process.env };

if (process.platform === 'win32') {
  const candidates = [
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Git', 'cmd'),
    process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Git', 'cmd'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Programs', 'Git', 'cmd'),
  ].filter(Boolean);
  const gitDir = candidates.find((dir) => existsSync(path.join(dir, 'git.exe')));

  if (gitDir) {
    // Sous Windows la variable s'appelle souvent "Path" : on garde la casse existante.
    const key = Object.keys(env).find((k) => k.toLowerCase() === 'path') ?? 'Path';
    env[key] = gitDir + path.delimiter + (env[key] ?? '');
  } else {
    console.warn('⚠ Git pour Windows introuvable : installe-le avec `winget install Git.Git`.');
  }
}

const result = spawnSync('npx', ['--yes', 'eas-cli@latest', ...process.argv.slice(2)], {
  stdio: 'inherit',
  env,
  shell: true, // nécessaire pour lancer npx.cmd sous Windows
});
process.exit(result.status ?? 1);
