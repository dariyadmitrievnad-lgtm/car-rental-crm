const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const rootDir = __dirname;
const backendDir = path.join(rootDir, 'backend');
const seedDbPath = path.join(backendDir, 'data', 'db.json');
const defaultStaticDir = path.join(rootDir, 'Angular', 'dist', 'car-rental-crm', 'browser');

function resolveDbPath() {
  const dataDir = process.env.DATA_DIR;
  if (!dataDir) {
    return seedDbPath;
  }
  fs.mkdirSync(dataDir, { recursive: true });
  const targetPath = path.join(dataDir, 'db.json');
  if (!fs.existsSync(targetPath)) {
    fs.copyFileSync(seedDbPath, targetPath);
  }
  return targetPath;
}

async function waitForUrl(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {
      // json-server is still starting
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Timeout waiting for ${url}`);
}

async function main() {
  const dbPath = resolveDbPath();
  const jsonPort = process.env.JSON_PORT ?? '3001';
  const jsonServerUrl = process.env.JSON_SERVER_URL ?? `http://127.0.0.1:${jsonPort}`;
  const jsonServerCli = path.join(
    backendDir,
    'node_modules',
    'json-server',
    'lib',
    'cli',
    'bin.js',
  );
  const backendEntry = path.join(backendDir, 'dist', 'main.js');

  const jsonProc = spawn(
    process.execPath,
    [jsonServerCli, '--host', '127.0.0.1', '--port', jsonPort, '--watch', dbPath],
    {
      cwd: backendDir,
      stdio: 'inherit',
    },
  );

  let backProc = null;
  let shuttingDown = false;

  function shutdown(exitCode = 0) {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    if (backProc && !backProc.killed) {
      backProc.kill('SIGTERM');
    }
    if (!jsonProc.killed) {
      jsonProc.kill('SIGTERM');
    }
    setTimeout(() => process.exit(exitCode), 300).unref();
  }

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  jsonProc.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`json-server exited unexpectedly with code ${code}`);
      shutdown(code ?? 1);
    }
  });

  await waitForUrl(`${jsonServerUrl}/cars`);

  backProc = spawn(process.execPath, [backendEntry], {
    cwd: backendDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      JSON_SERVER_URL: jsonServerUrl,
      STATIC_DIR: process.env.STATIC_DIR ?? defaultStaticDir,
    },
  });

  backProc.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`NestJS backend exited unexpectedly with code ${code}`);
      shutdown(code ?? 1);
    }
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
