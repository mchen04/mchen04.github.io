# /// script
# requires-python = ">=3.10"
# dependencies = ["rcssmin==1.2.2", "rjsmin==1.2.5"]
# ///
"""Publish immutable styles, scripts and illustrations for the static site."""
import argparse
import hashlib
from pathlib import Path
import re

from rcssmin import cssmin
from rjsmin import jsmin

ROOT = Path(__file__).resolve().parents[2]


def release():
    files = {}

    def publish(name, data):
        version = hashlib.sha256(data).hexdigest()[:12]
        path = Path('assets', version, name)
        files[path] = data
        return '/' + path.as_posix()

    # Relative imports, including the banner chosen at runtime, must resolve inside
    # the same release even when a reader first scrolls to the footer after a deploy.
    modules = {p.name: jsmin(p.read_text()).encode() for p in sorted((ROOT / 'world').glob('*.js'))}
    digest = hashlib.sha256()
    for name, data in modules.items():
        digest.update(name.encode() + b'\0' + hashlib.sha256(data).digest())
    world = Path('assets', digest.hexdigest()[:12], 'world')
    for name, data in modules.items():
        files[world / name] = data
    script = (ROOT / 'portfolio.js').read_text()
    if script.count('/world/play.js') != 1 or 'play.js' not in modules:
        raise ValueError('Expected one scene player import in portfolio.js')
    script = script.replace('/world/play.js', f'/{world.as_posix()}/play.js')
    js = publish('portfolio.js', jsmin(script).encode())

    def plate(match):
        name = match[0][1:]
        return publish(name, (ROOT / name).read_bytes())

    style = re.sub(r'/world/[a-z-]+\.svg', plate, (ROOT / 'portfolio.css').read_text())
    css = publish('portfolio.css', cssmin(style).encode())
    for page in ROOT.rglob('*.html'):
        path = page.relative_to(ROOT)
        if path.parts[0].startswith(('.', '_')) or path.parts[0] in ('tools', 'node_modules'):
            continue
        head, end, body = page.read_text().partition('</head>')
        for attr, url in [('href', css), ('src', js)]:
            name = re.escape(Path(url).name)
            head, count = re.subn(fr'{attr}="/(?:assets/[a-f0-9]+/)?{name}"', f'{attr}="{url}"', head)
            if count != 1:
                raise ValueError(f'{path}: expected one reference to {Path(url).name}')
        files[path] = (head + end + body).encode()
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    files = release()
    stale = [p for p, data in files.items() if not (ROOT / p).is_file() or (ROOT / p).read_bytes() != data]
    if args.check and stale:
        raise SystemExit(f'{stale[0]} is missing or stale. Run uv run tools/site/assets.py')
    for path in stale:
        (ROOT / path).parent.mkdir(parents=True, exist_ok=True)
        (ROOT / path).write_bytes(files[path])
    print(f'{len(files)} files checked, {len(stale)} updated')


if __name__ == '__main__':
    main()
