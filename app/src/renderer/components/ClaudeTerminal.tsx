import { FitAddon } from '@xterm/addon-fit';
import { Terminal } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';
import { useEffect, useRef, useState } from 'react';
import type { TerminalInfo } from '../../shared/types';

/** Shows the app's one Claude Code terminal. The process lives in the main process, so it keeps running when this closes. */
export function ClaudeTerminal() {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<Omit<TerminalInfo, 'buffer'>>({ status: 'starting' });

  useEffect(() => {
    const term = new Terminal({
      fontFamily: 'Cascadia Mono, Consolas, monospace',
      fontSize: 13,
      cursorBlink: true,
      scrollback: 5000,
      theme: { background: '#0b1020', foreground: '#f1f5f9', cursor: '#4f8cff', selectionBackground: '#26314f' },
    });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(host.current!);
    const doFit = () => {
      try {
        fit.fit();
        window.api.terminalResize(term.cols, term.rows);
      } catch {
        /* not visible yet */
      }
    };
    doFit();
    const ro = new ResizeObserver(doFit);
    ro.observe(host.current!);

    // Ctrl+C copies when there's a selection, Ctrl+V pastes; otherwise keys go to Claude.
    term.attachCustomKeyEventHandler((e) => {
      if (e.type !== 'keydown') return true;
      if (e.ctrlKey && e.key === 'c' && term.hasSelection()) {
        navigator.clipboard.writeText(term.getSelection());
        return false;
      }
      if (e.ctrlKey && e.key === 'v') {
        navigator.clipboard.readText().then((t) => term.paste(t));
        return false;
      }
      return true;
    });

    let alive = true;
    window.api.terminalAttach().then((info) => {
      if (!alive) return;
      term.write(info.buffer);
      setState({ status: info.status, detail: info.detail });
    });
    const offData = window.api.onTerminalData((d) => term.write(d));
    const offStatus = window.api.onTerminalStatus((s) => {
      setState(s);
      if (s.status === 'starting') term.reset();
    });
    const input = term.onData((d) => window.api.terminalWrite(d));
    return () => {
      alive = false;
      offData();
      offStatus();
      input.dispose();
      ro.disconnect();
      term.dispose();
    };
  }, []);

  return (
    <div className="claude-terminal">
      <div className="terminal-bar">
        <span>Claude</span>
        <span className={`dot dot-${state.status}`} title={state.detail ?? state.status} />
        <span className="muted small">{state.status === 'running' ? 'running in Video-Creator' : (state.detail ?? state.status)}</span>
        <button className="small-btn" onClick={() => window.api.terminalRestart()}>
          {state.status === 'running' ? 'Restart' : 'Start'}
        </button>
      </div>
      <div className="terminal-host" ref={host} />
    </div>
  );
}
