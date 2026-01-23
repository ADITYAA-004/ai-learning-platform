const { spawn } = require('child_process');
const path = require('path');

const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const backendCwd = path.join(__dirname, '..', 'backend');

console.log('[backend] Starting on http://localhost:5000');

const backend = spawn(npmCmd, ['run', 'dev'], {
  cwd: backendCwd,
  env: { ...process.env, PORT: '5000' },
  stdio: 'inherit'
});

backend.on('exit', (code, signal) => {
  if (signal) {
    process.exit(0);
  } else {
    process.exit(code ?? 0);
  }
});

process.on('SIGINT', () => backend.kill('SIGINT'));
process.on('SIGTERM', () => backend.kill('SIGTERM'));
