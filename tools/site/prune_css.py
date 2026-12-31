import glob
import re
import subprocess
import sys

html = ' '.join(open(f).read() for f in subprocess.check_output(['git', 'ls-files', '*.html']).decode().split())
code = open('portfolio.js').read() + ''.join(open(f'tools/world/{f}').read() for f in ('hero.mjs', 'kit.mjs', 'plates.mjs', 'night.mjs'))
code += ''.join(open(f).read() for f in glob.glob('world/*.js'))
helpers = ''.join(open(f).read() for f in glob.glob('tools/site/*.py'))
known = set()
for attr in re.findall(r'class=\\?"([^"\\]*)', html + code + helpers):
    known.update(re.findall(r'[A-Za-z][\w-]*', re.sub(r'\$\{[^}]*\}', '', attr)))
for literal in re.findall(r"'([^'\n]*)'|`([^`]*)`", code):
    known.update(re.findall(r'[A-Za-z][\w-]*', ''.join(literal)))
known.update({'js', 'night', 'nav-open', 'parallax', 'blueprint', 'is-blueprint', 'has-dropcap', 'dropcap', 'sep', 'pin', 'also', 'read-on', 'prev', 'next', 'time-toggle'})
known.update(f'c{i}' for i in range(1, 10))


def used(selector):
    for cls in re.findall(r'\.([a-zA-Z][\w-]*)', re.sub(r'url\([^)]*\)|:not\([^)]*\)', '', selector)):
        if cls not in known:
            return False
    return True


def prune(block):
    def rule(match):
        selectors = [s for s in match.group(1).split(',') if s.strip()]
        keep = [s for s in selectors if used(s)]
        if not keep:
            return ''
        return ','.join(keep) + '{' + match.group(2) + '}'
    return re.sub(r'([^{}@/][^{}]*?)\{([^{}]*)\}', rule, block)


# A keyframe's generated copy on home is not a reference to it.
references = re.sub(r'<!-- world:style -->.*?<!-- /world:style -->', '', html, flags=re.S) + code + helpers
styles = {path: open(path).read() for path in ('portfolio.css', 'tools/world/harbor.css')}
pruned = {path: prune(css) for path, css in styles.items()}
animations = set()
for decl in re.findall(r'animation(?:-name)?\s*:\s*([^;}]*)', '\n'.join(pruned.values())):
    animations.update(re.findall(r'[A-Za-z][\w-]*', decl))
removed = 0
for path, out in pruned.items():
    css = styles[path]
    for name in re.findall(r'@keyframes\s+([\w-]+)', out):
        if name not in animations and not re.search(r'\b' + re.escape(name) + r'\b', references):
            out = re.sub(r'@keyframes\s+' + re.escape(name) + r'\s*\{(?:[^{}]|\{[^{}]*\})*\}', '', out)
    removed += len(css) - len(out)
    if '--check' not in sys.argv and out != css:
        with open(path, 'w') as handle:
            handle.write(out)
if '--check' in sys.argv:
    print('unused CSS bytes:', removed)
    sys.exit(1 if removed else 0)
print('removed', removed, 'bytes of unused CSS')
