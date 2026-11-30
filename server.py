"""Custom HTTP server for AfterBoot (The Tara & Dhruv Project).

Serves existing static project files with proper MIME types and returns an
actual HTTP 404 status with the custom 404.html page for all nonexistent
shallow and nested routes (never returning HTTP 200 for missing paths).
"""

import http.server
import mimetypes
import os
import posixpath
import socketserver
import sys
import urllib.parse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
HOST = os.environ.get("HOST", "127.0.0.1")
PORT = int(os.environ.get("PORT", "4173"))

mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("text/html", ".html")
mimetypes.add_type("audio/mpeg", ".mp3")
mimetypes.add_type("audio/ogg", ".ogg")
mimetypes.add_type("audio/mp4", ".m4a")


class AfterBootHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def _send_custom_404(self):
        not_found_path = os.path.join(ROOT_DIR, "404.html")
        try:
            with open(not_found_path, "rb") as f:
                body = f.read()
        except OSError:
            body = b"<h1>404 Not Found</h1>"

        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _resolve_safe_file(self, raw_path):
        parsed = urllib.parse.urlsplit(raw_path).path
        clean = posixpath.normpath(urllib.parse.unquote(parsed))
        if clean in ("/", "."):
            target = os.path.join(ROOT_DIR, "index.html")
            return target if os.path.isfile(target) else None

        rel = clean.lstrip("/")
        if rel.startswith("..") or os.path.isabs(rel):
            return None

        candidate = os.path.realpath(os.path.join(ROOT_DIR, rel))
        root_real = os.path.realpath(ROOT_DIR)
        if not candidate.startswith(root_real + os.sep) and candidate != root_real:
            return None

        # Only serve actual files (never directory listings or nonexistent paths)
        if os.path.isfile(candidate):
            return candidate
        return None

    def do_GET(self):
        target = self._resolve_safe_file(self.path)
        if not target:
            self._send_custom_404()
            return
        super().do_GET()

    def do_HEAD(self):
        target = self._resolve_safe_file(self.path)
        if not target:
            self._send_custom_404()
            return
        super().do_HEAD()

    def log_message(self, format_str, *args):
        sys.stderr.write(f"[AfterBootServer] {self.address_string()} - {format_str % args}\n")


class ReusableTCPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    with ReusableTCPServer((HOST, port), AfterBootHandler) as httpd:
        print(f"AfterBootOS server running at http://{HOST}:{port}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
