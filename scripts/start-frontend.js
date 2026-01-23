const net = require('net');
const { spawn } = require('child_process');
const path = require('path');

const FRONTEND_DIR = path.join(__dirname, '..', 'v0-ai-learning-platform');
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function checkPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();

    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close(() => resolve(true));
    });

    server.listen(port, '127.0.0.1');
  });
}

async function choosePort() {
  const preferred = 3000;
  const fallback = 3001;

  if (await checkPortAvailable(preferred)) {
    return preferred;
  }

  if (await checkPortAvailable(fallback)) {
    return fallback;
  }

  throw new Error('Ports 3000 and 3001 are already in use. Please free one of them.');
}

async function start() {
  try {
    const port = await choosePort();
    const url = `http://localhost:${port}`;

    console.log(`[frontend] Starting Next.js dev server at ${url}`);
    if (port !== 3000) {
      console.log(`[frontend] Port 3000 is busy. Switched to ${port}.`);
    }

    const child = spawn(npmCmd, ['run', 'dev', '--', '--hostname', 'localhost', '--port', String(port)], {
      cwd: FRONTEND_DIR,
      env: { ...process.env, PORT: String(port) },
      stdio: 'inherit'
    });

    child.on('exit', (code, signal) => {
      if (signal) {
        process.exit(0);
      } else {
        process.exit(code ?? 0);
      }
    });

    process.on('SIGINT', () => child.kill('SIGINT'));
    process.on('SIGTERM', () => child.kill('SIGTERM'));
  } catch (err) {
    console.error(`[frontend] ${err.message}`);
    process.exit(1);
  }
}

start();
