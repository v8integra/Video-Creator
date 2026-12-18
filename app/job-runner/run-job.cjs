// Runs one job, detached from the app, so it keeps going if the app closes.
// Usage: node run-job.cjs <spec.json>
// The spec gives cmd, args, cwd, env, and the log, pid and exit files. This writes the pid file at
// start, appends all output to the log, and writes the exit file with the real exit code at the end.
// The app reads those files, so on reopen it can show the job's real result, or that it stopped
// (no exit file and no process).
const { spawn } = require('node:child_process');
const fs = require('node:fs');

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const log = fs.openSync(spec.log, 'a');
const writeExit = (data) => fs.writeFileSync(spec.exitFile, JSON.stringify({ ...data, ended: new Date().toISOString() }));

const child = spawn(spec.cmd, spec.args, {
  cwd: spec.cwd,
  env: { ...process.env, ...spec.env, FORCE_COLOR: '0', NO_COLOR: '1' },
  stdio: ['ignore', log, log],
  windowsHide: true,
});
fs.writeFileSync(spec.pidFile, JSON.stringify({ wrapper: process.pid, child: child.pid, started: new Date().toISOString() }));
child.on('error', (e) => {
  fs.appendFileSync(spec.log, `\n[job] couldn't start: ${e.message}\n`);
  writeExit({ code: -1, error: e.message });
  process.exit(1);
});
child.on('exit', (code, signal) => {
  writeExit({ code, signal });
  process.exit(0);
});
