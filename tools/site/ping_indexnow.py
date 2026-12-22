#!/usr/bin/env python3
"""Submit updated michaelluochen.com URLs to IndexNow after deployment."""

import argparse
import http.server
import json
import os
import re
import sys
import threading
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HOST = 'michaelluochen.com'
SITE = f'https://{HOST}'
KEY_FILE = 'c5344623ca63620e0d7e61a7f5e1fe8d.txt'
ENDPOINT = 'https://api.indexnow.org/indexnow'
SITEMAP_NS = {'sm': 'http://www.sitemaps.org/schemas/sitemap/0.9'}


def read_key(root=ROOT):
    path = os.path.join(root, KEY_FILE)
    if not os.path.isfile(path):
        raise SystemExit(f'missing IndexNow key file: {KEY_FILE}')
    key = open(path, encoding='utf-8').read().strip()
    expected = os.path.splitext(KEY_FILE)[0]
    if not re.fullmatch(r'[a-f0-9]{32}', key) or key != expected:
        raise SystemExit(f'invalid IndexNow key in {KEY_FILE}')
    return key


def sitemap_urls(root=ROOT, since=None):
    tree = ET.parse(os.path.join(root, 'sitemap.xml'))
    urls = []
    for entry in tree.getroot().findall('sm:url', SITEMAP_NS):
        loc = (entry.findtext('sm:loc', '', SITEMAP_NS) or '').strip()
        lastmod = (entry.findtext('sm:lastmod', '', SITEMAP_NS) or '').strip()
        if not loc.startswith(SITE + '/'):
            raise SystemExit(f'unexpected sitemap URL: {loc}')
        if since and lastmod < since:
            continue
        urls.append(loc)
    return urls


def build_payload(urls, key):
    deduped = list(dict.fromkeys(urls))
    for url in deduped:
        if not url.startswith(SITE + '/'):
            raise SystemExit(f'URL outside {SITE}: {url}')
    return {
        'host': HOST,
        'key': key,
        'keyLocation': f'{SITE}/{KEY_FILE}',
        'urlList': deduped,
    }


def submit(payload, endpoint=ENDPOINT, timeout=15):
    body = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(
        endpoint,
        data=body,
        headers={'Content-Type': 'application/json; charset=utf-8'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as err:
        return err.code, err.read().decode('utf-8', 'replace')


def self_check():
    key = read_key()
    urls = sitemap_urls()
    if not urls:
        raise SystemExit('ping_indexnow: sitemap has no URLs')
    payload = build_payload(urls, key)
    received = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_POST(self):
            length = int(self.headers.get('Content-Length', '0'))
            received['path'] = self.path
            received['body'] = json.loads(self.rfile.read(length).decode('utf-8'))
            self.send_response(202)
            self.end_headers()

        def log_message(self, format, *args):
            pass

    server = http.server.HTTPServer(('127.0.0.1', 0), Handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.handle_request, daemon=True)
    thread.start()
    status, _ = submit(payload, endpoint=f'http://127.0.0.1:{port}/indexnow')
    thread.join(timeout=5)
    server.server_close()

    if status not in (200, 202):
        raise SystemExit(f'ping_indexnow: unexpected status {status}')
    if received.get('body') != payload:
        raise SystemExit('ping_indexnow: payload mismatch')
    print(f'ping_indexnow ok ({len(urls)} urls, key {KEY_FILE})')


def main(argv=None):
    parser = argparse.ArgumentParser(description='Notify IndexNow of updated URLs.')
    parser.add_argument('urls', nargs='*', help='Specific URLs to submit (defaults to sitemap.xml)')
    parser.add_argument('--since', help='Only submit sitemap URLs with lastmod >= YYYY-MM-DD')
    parser.add_argument('--dry-run', action='store_true', help='Print payload without sending')
    parser.add_argument('--endpoint', default=ENDPOINT, help='IndexNow API endpoint')
    parser.add_argument('--check', action='store_true', help='Validate key, sitemap, and local POST')
    args = parser.parse_args(argv)

    if args.check:
        self_check()
        return

    key = read_key()
    urls = args.urls or sitemap_urls(since=args.since)
    if not urls:
        print('No URLs to submit.')
        return
    payload = build_payload(urls, key)
    if args.dry_run:
        print(json.dumps(payload, indent=2))
        return

    status, body = submit(payload, endpoint=args.endpoint)
    print(f'IndexNow HTTP {status} ({len(payload["urlList"])} URLs)')
    if body.strip():
        print(body.strip())
    if status not in (200, 202):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
