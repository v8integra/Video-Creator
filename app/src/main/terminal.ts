// The Claude Code terminal: one `claude` process in a pseudo-terminal, in the Video-Creator folder.
// The UI shows it with xterm.js; the app also types messages into it (Approve, Reject, new videos).
import { execFileSync } from 'node:child_process';
import * as pty from 'node-pty';
import type { TerminalInfo, TerminalStatus } from '../shared/types';
import { loadSettings } from './settings';
import { repoRoot } from './store';

const MAX_BUFFER = 400_000;

type Listener = { data: (d: string) => void; status: (s: Omit<TerminalInfo, 'buffer'>) => void };

let proc: pty.IPty | null = null;
let status: TerminalStatus = 'exited';
let detail: string | undefined;
let buffer = '';
let cols = 120;
let rows = 32;
let env: Record<string, string> = {};
let startedAt = 0;
/** Claude Code needs a moment to draw its prompt; messages sent sooner wait until then. */
const STARTUP_MS = Number(process.env.VIDEO_CREATOR_CLAUDE_STARTUP_MS ?? 10_000);
const listeners = new Set<Listener>();

function setStatus(s: TerminalStatus, d?: string) {
  status = s;
  detail = d;
  for (const l of listeners) l.status({ status, detail });
}

function resolveCommand(cmd: string): string {
  if (/[\\/]/.test(cmd)) return cmd;
  try {
    return execFileSync('where.exe', [cmd], { encoding: 'utf8' }).split(/\r?\n/)[0].trim() || cmd;
  } catch {
    return cmd;
  }
}

/** Extra environment for the claude process (the MCP server's address and token). */
export function setTerminalEnv(extra: Record<string, string>) {
  env = extra;
}

export function startTerminal() {
  if (proc) return;
  const settings = loadSettings();
  const command = resolveCommand(settings.claudeCommand);
  buffer = '';
  try {
    setStatus('starting');
    proc = pty.spawn(command, settings.claudeArgs, {
      name: 'xterm-256color',
      cols,
      rows,
      cwd: repoRoot,
      env: { ...(process.env as Record<string, string>), ...env },
    });
  } catch (e) {
    proc = null;
    setStatus('failed', `Couldn't start ${command}: ${(e as Error).message}`);
    return;
  }
  setStatus('running');
  startedAt = Date.now();
  proc.onData((d) => {
    buffer = (buffer + d).slice(-MAX_BUFFER);
    for (const l of listeners) l.data(d);
  });
  proc.onExit(({ exitCode }) => {
    proc = null;
    setStatus('exited', `claude exited (code ${exitCode}).`);
  });
}

export function stopTerminal() {
  proc?.kill();
  proc = null;
}

export function restartTerminal() {
  stopTerminal();
  startTerminal();
}

export const terminalInfo = (): TerminalInfo => ({ status, detail, buffer });
export const writeTerminal = (data: string) => proc?.write(data);

export function resizeTerminal(c: number, r: number) {
  if (c < 10 || r < 4) return;
  cols = c;
  rows = r;
  proc?.resize(c, r);
}

export function onTerminal(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/**
 * Types one message into Claude's prompt and submits it. The Enter goes separately after a pause,
 * so Claude Code doesn't treat it as part of a paste. If Claude is busy, Claude Code queues it.
 */
let sending: Promise<unknown> = Promise.resolve();

/** Messages go one at a time, so two can't interleave their text and Enter. */
export function sendToClaude(message: string): Promise<boolean> {
  const next = sending.then(() => typeMessage(message));
  sending = next.catch(() => undefined);
  return next;
}

async function typeMessage(message: string): Promise<boolean> {
  const wait = startedAt + STARTUP_MS - Date.now();
  if (proc && wait > 0) await new Promise((r) => setTimeout(r, wait));
  if (!proc) return false;
  proc.write(message.replace(/\r?\n/g, ' '));
  await new Promise((r) => setTimeout(r, 250));
  proc?.write('\r');
  return true;
}
