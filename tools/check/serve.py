import http.server
import io
from pathlib import Path
import sys


class NoCache(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        # Match GitHub Pages: the archive stays out of the site and missing URLs keep their path.
        path = Path(self.translate_path(self.path))
        if path.exists() and '_archive' not in path.relative_to(self.directory).parts:
            return super().send_head()
        body = Path(self.directory, '404.html').read_bytes()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        return io.BytesIO(body)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 4173), NoCache).serve_forever()
