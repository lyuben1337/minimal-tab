#!/usr/bin/env python3
"""
dev.py — file watcher + reload server for minimal-tab extension.

Run from the minimal-tab/ directory:
    python3 dev.py

Then load the extension with manifest.dev.json in Chrome.
Edit any file — the extension auto-reloads within 0.5s.
"""

import http.server
import os
import threading
import time

PORT        = 9999
WATCH_FILES = ['newtab.html', 'manifest.json']
WATCH_DIRS  = ['src', 'styles']

_version = [0]
_lock    = threading.Lock()

# ── ANSI colours ──────────────────────────────────────────────
GRN = '\033[32m'
CYN = '\033[36m'
GRY = '\033[90m'
RST = '\033[0m'


def _collect_files():
    """Return all files to watch: explicit files + all files in watched dirs."""
    files = list(WATCH_FILES)
    for d in WATCH_DIRS:
        if not os.path.isdir(d):
            continue
        for root, _, names in os.walk(d):
            for name in names:
                files.append(os.path.join(root, name))
    return files


def watcher():
    mtimes = {}
    for f in _collect_files():
        try:
            mtimes[f] = os.path.getmtime(f)
        except FileNotFoundError:
            pass

    while True:
        time.sleep(0.4)
        for f in _collect_files():
            try:
                m = os.path.getmtime(f)
                if mtimes.get(f) != m:
                    with _lock:
                        _version[0] += 1
                        v = _version[0]
                    mtimes[f] = m
                    print(f'{GRN}↺{RST}  {f}  {GRY}→ v{v}{RST}', flush=True)
            except FileNotFoundError:
                pass


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/version':
            with _lock:
                body = str(_version[0]).encode()
            self.send_response(200)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Content-Type', 'text/plain')
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_response(404)
            self.end_headers()

    def log_message(self, *_):
        pass  # silence request logs


if __name__ == '__main__':
    threading.Thread(target=watcher, daemon=True).start()
    print(f'\n{CYN}minimal-tab dev-server{RST}  →  http://localhost:{PORT}/version')
    watched = ', '.join(WATCH_FILES + [d + '/' for d in WATCH_DIRS])
    print(f'watching: {GRY}{watched}{RST}')
    print(f'load extension with {CYN}manifest.dev.json{RST} in chrome://extensions\n')
    try:
        http.server.HTTPServer(('localhost', PORT), Handler).serve_forever()
    except KeyboardInterrupt:
        print('\nbye.')
