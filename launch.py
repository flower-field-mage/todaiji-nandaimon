"""Serve only the bundled web build on the loopback interface."""
import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

root = Path(__file__).resolve().parent / "dist"
if not (root / "index.html").is_file():
    raise SystemExit("请先在项目目录执行 npm run build。")

class LocalPage(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
    def log_message(self, *args):
        pass

handler = partial(LocalPage, directory=str(root))
try:
    server = ThreadingHTTPServer(("127.0.0.1", 8776), handler)
except OSError:
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
with server:
    url = f"http://127.0.0.1:{server.server_port}/"
    print("東大寺南大門 · 本地预览", url, flush=True)
    print("按 Control + C 结束预览。", flush=True)
    if "--no-open" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
