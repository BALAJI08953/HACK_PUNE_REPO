import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const viteEntry = resolve(projectRoot, 'node_modules', 'vite', 'bin', 'vite.js');
const frontendUrl = 'http://localhost:5173';
const apiUrl = 'http://127.0.0.1:8000/api/v1/health';
const children = [];

function run(name, args) {
  const child = spawn(process.execPath, args, {
    cwd: projectRoot,
    stdio: 'inherit',
    shell: false,
    windowsHide: false,
  });
  children.push(child);
  child.on('error', (error) => console.error(`[${name}] failed to start: ${error.message}`));
  child.on('exit', (code) => {
    if (code && code !== 0) console.error(`[${name}] exited with code ${code}`);
  });
  return child;
}

async function isUp(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(900) });
    return response.ok;
  } catch {
    return false;
  }
}

if (await isUp(apiUrl)) {
  console.log(`[api] already running at ${apiUrl}`);
} else {
  run('api', ['scripts/api.mjs']);
}

if (await isUp(frontendUrl)) {
  console.log(`[vite] already running at ${frontendUrl}`);
} else {
  run('vite', [viteEntry, ...process.argv.slice(2)]);
}

function shutdown() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

await new Promise((resolve) => {
  const finish = () => {
    shutdown();
    resolve();
  };
  process.once('SIGINT', finish);
  process.once('SIGTERM', finish);
});
