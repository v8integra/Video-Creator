// npm run dev: Vite serves the UI with hot reload; main and preload are compiled once, then Electron opens.
// Restart this command after changing anything in src/main or src/preload.
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'vite';
import electron from 'electron';

const tsc = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.electron.json'], { stdio: 'inherit' });
if (tsc.status !== 0) process.exit(tsc.status ?? 1);

const server = await createServer({ configFile: 'vite.config.mts' });
await server.listen();
const url = server.resolvedUrls.local[0];
const app = spawn(electron, ['.'], { stdio: 'inherit', env: { ...process.env, VITE_DEV_SERVER_URL: url } });
app.on('exit', async (code) => {
  await server.close();
  process.exit(code ?? 0);
});
