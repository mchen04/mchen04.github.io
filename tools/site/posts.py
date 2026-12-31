"""Publish a post from one draft, or bring every list of posts back in step with the posts' own pages.

  python3 tools/site/posts.py new draft.md   writes the page and its share picture, and lists it everywhere
  python3 tools/site/posts.py sync           run after editing a post's page or using the publishing helper
  python3 tools/site/posts.py check          changes nothing; fails if anything is out of step

A post's page owns its title, description, date, topic and text. Its archive entry owns the teaser.
"""
import datetime
import html
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import social

ROOT = social.ROOT
SITE = social.SITE
INDEX, HOME, FEED, MAP, LLMS = 'writing/index.html', 'index.html', 'feed.xml', 'sitemap.xml', 'llms.txt'
LD = re.compile(r'(<script type="application/ld\+json">\s*)(.*?)(\s*</script>)', re.S)
ARCHIVE = re.compile(r'<!-- pwe:archive -->.*?<!-- /pwe:archive -->', re.S)
RECENT = re.compile(r'<!-- pwe:recent-writing -->.*?<!-- /pwe:recent-writing -->', re.S)
ENTRY = re.compile(r'^ *<li data-slug="([^"]+)".*?</li>\n', re.M)
BOLD_FACE = ("<style>@font-face{font-family:NewsreaderVar;src:url('/fonts/newsreader.woff2') format('woff2');"
             "font-weight:300 600;font-display:swap}body{--serif:NewsreaderVar,Georgia,serif}</style>")


def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as handle:
        return handle.read()


def write(rel, text):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as handle:
        handle.write(text)


def find(pattern, src, what):
    match = re.search(pattern, src, re.S)
    if not match:
        raise SystemExit(f'posts: no {what}')
    return match


def swap(src, pattern, value, what=None):
    """Replace group 1 only when it reads differently, so untouched pages stay byte-identical. No `what`: optional."""
    match = find(pattern, src, what) if what else re.search(pattern, src, re.S)
    if not match or html.unescape(match[1]) == value:
        return src
    return src[:match.start(1)] + html.escape(value) + src[match.end(1):]


def swap_ld(src, change):
    match = find(LD.pattern, src, 'JSON-LD')
    data = json.loads(match[2])
    change({node['@type']: node for node in data['@graph']})
    return src[:match.start(2)] + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + src[match.end(2):]


def meta(key):
    return rf'<meta\b(?=[^>]*\b(?:name|property)="{re.escape(key)}")[^>]*\bcontent="([^"]*)"[^>]*>'


def page(rel, src):
    ld = {node['@type']: node for node in json.loads(find(LD.pattern, src, f'JSON-LD in {rel}')[2])['@graph']}
    return {
        'slug': rel.split('/')[1], 'rel': rel, 'src': src, 'title': social.page_title(src),
        'description': html.unescape(find(meta('description'), src, f'description in {rel}')[1]),
        'topic': html.unescape(find(r'<p class="tag"><b>(.*?)</b>', src, f'topic in {rel}')[1]),
        'date': find(r'<p class="meta">.*?<time datetime="([\d-]+)"', src, f'date in {rel}')[1],
        'article': find(r'<article.*?</article>', src, f'article in {rel}')[0],
        'modified': ld['BlogPosting']['dateModified'], 'was': ld['BlogPosting']['description'],
    }


def committed(rel):
    shown = subprocess.run(['git', 'show', f'HEAD:{rel}'], cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    return page(rel, shown.stdout) if shown.returncode == 0 else None


def fix_page(post, today):
    old = committed(post['rel'])
    if old and old['modified'] == post['modified'] and any(old[k] != post[k] for k in ('title', 'description', 'article')):
        post['modified'] = today
    src = post['src']
    for pattern, value in ((r'<h1 id="article-title">(.*?)</h1>', post['title']),
                           (r'<span aria-current="page">(.*?)</span></li></ol>', post['title']),
                           (meta('og:title'), post['title']), (meta('twitter:title'), post['title']),
                           (meta('og:description'), post['description']), (meta('twitter:description'), post['description'])):
        src = swap(src, pattern, value, f'{pattern} in {post["rel"]}')
    # A new draft inherits its template's head, including any modification date.
    fields = {'author': SITE + '/about/', 'published_time': post['date'], 'section': post['topic']}
    if post['modified'] > post['date']:
        fields['modified_time'] = post['modified']
    for key in ('author', 'published_time', 'section', 'modified_time'):
        src = re.sub(meta('article:' + key) + r'\n?', '', src)
    tags = ''.join(f'\n<meta property="article:{key}" content="{html.escape(value)}">' for key, value in fields.items())
    at = find(meta('og:type'), src, 'og:type').end()
    src = src[:at] + tags + src[at:]

    def change(ld):
        blog = ld['BlogPosting']
        ld['WebPage'].update(name=post['title'], description=post['description'])
        blog['keywords'] = [post['topic'] if word == blog['articleSection'] else word for word in blog['keywords']]
        blog.update(headline=post['title'], description=post['description'], datePublished=post['date'],
                    dateModified=post['modified'], articleSection=post['topic'],
                    wordCount=len(html.unescape(re.sub(r'<[^>]+>', ' ', post['article'])).split()),
                    image=find(meta('og:image'), src, 'og:image')[1])
        ld['BreadcrumbList']['itemListElement'][-1]['name'] = post['title']
    src = swap_ld(src, change)
    # The regular reading font has one weight, so bold text needs the variable file; other posts skip its download.
    bold = re.search(r'<(b|strong)\b', post['article'])
    if bold and BOLD_FACE not in src:
        src = src.replace('</head>', BOLD_FACE + '\n</head>', 1)
    elif not bold:
        src = re.sub(re.escape(BOLD_FACE) + r'\n?', '', src)
    return src


def stale_picture(post):
    image = find(meta('og:image'), post['src'], f'share picture in {post["rel"]}')[1].split('?')[0]
    if not os.path.exists(image.replace(SITE, ROOT)):
        return True
    alt = html.unescape(find(meta('og:image:alt'), post['src'], f'share picture in {post["rel"]}')[1])
    return alt.split(', titled ', 1)[-1].rstrip('.') != post['title'].rstrip('.')


def in_order(old, new, dates):
    """Keep the listed order and put each new slug above the first post that is not newer than it."""
    order = [slug for slug in old if slug in dates]
    for slug in sorted(new, key=dates.get):
        at = next((i for i, other in enumerate(order) if dates[other] <= dates[slug]), len(order))
        order.insert(at, slug)
    return order


def read_on(src, posts, sequence, index):
    links = []
    for at, label, direction in ((index + 1, 'Earlier', 'prev'), (index - 1, 'Newer', 'next')):
        if 0 <= at < len(sequence):
            slug = sequence[at]
            title = html.escape(posts[slug]['title'])
            links.append(f'<a class="{direction}" href="/writing/{slug}/"><small>{label}</small><b>{title}</b></a>')
    nav = '\n    <nav class="read-on" aria-label="More writing">' + ''.join(links) + '</nav>' if links else ''
    # Keep the links out of article word counts, reading times and modification dates.
    return re.sub(r'</article>(?:\s*<nav class="read-on".*?</nav>)*', lambda _: '</article>' + nav, src, count=1, flags=re.S)


def plan(today, teasers=None):
    """Return {file: text} for every file that is out of step, plus notes about hand-written lines that were kept."""
    teasers, notes, files = teasers or {}, [], {}
    slugs = sorted(d for d in os.listdir(os.path.join(ROOT, 'writing')) if os.path.isfile(os.path.join(ROOT, 'writing', d, 'index.html')))
    posts = {slug: page(f'writing/{slug}/index.html', read(f'writing/{slug}/index.html')) for slug in slugs}
    index = read(INDEX)
    block = find(ARCHIVE.pattern, index, 'pwe:archive block')[0]
    lines = {m[1]: m[0] for m in ENTRY.finditer(block)}
    lost = [slug for slug in lines if slug not in posts]
    if lost:
        raise SystemExit(f'posts: listed without a page: {", ".join(lost)}')
    top = max(int(n) for n in re.findall(r'data-publication-order="(\d+)"', block))
    fresh = sorted((slug for slug in posts if slug not in lines), key=lambda slug: posts[slug]['date'])
    for step, slug in enumerate(fresh, 1):
        lines[slug] = (f'        <li data-slug="{slug}" data-date="" data-publication-order="{top + step}"><h3><a href="/writing/{slug}/"></a></h3>'
                       f'<p class="tag"><b></b> · <time datetime=""></time></p><p></p></li>\n')
    for slug, post in posts.items():
        line = lines[slug]
        teaser = html.unescape(find(r'</p><p>(.*?)</p></li>', line, f'teaser for {slug}')[1])
        if slug in fresh or teaser == post['was']:
            teaser = teasers.get(slug, post['description'])
        elif post['was'] != post['description']:
            notes.append(f'{slug}: kept its hand-written teaser in {INDEX}')
        post['teaser'] = teaser
        for pattern, value in ((r'data-date="(.*?)"', post['date']), (r'<h3><a [^>]*>(.*?)</a>', post['title']),
                               (r'<b>(.*?)</b>', post['topic']), (r'<time datetime="(.*?)"', post['date']),
                               (r'<time [^>]*>(.*?)</time>', post['date']), (r'</p><p>(.*?)</p></li>', teaser)):
            line = swap(line, pattern, value, f'{pattern} for {slug}')
        lines[slug] = line
    dates = {slug: post['date'] for slug, post in posts.items()}
    order = in_order([slug for slug in lines if slug not in fresh], fresh, dates)

    # The archive can be curated. Preserve its order only for equal publication numbers.
    def rank(slug):
        return int(find(r'data-publication-order="(\d+)"', lines[slug], f'publication order for {slug}')[1])
    sequence = sorted(order, key=rank, reverse=True)
    for i, slug in enumerate(sequence):
        post = posts[slug]
        files[post['rel']] = read_on(fix_page(post, today), posts, sequence, i)

    def relist(text, chosen):
        spans = list(ENTRY.finditer(text))
        return text[:spans[0].start()] + ''.join(lines[slug] for slug in chosen) + text[spans[-1].end():]
    index = ARCHIVE.sub(lambda m: relist(m[0], order), index, count=1)
    files[INDEX] = swap_ld(index, lambda ld: ld['ItemList'].update(numberOfItems=len(order), itemListElement=[
        {'@type': 'ListItem', 'name': posts[slug]['title'], 'url': f'{SITE}/writing/{slug}/', 'position': at}
        for at, slug in enumerate(order, 1)]))
    home = read(HOME)
    find(RECENT.pattern, home, 'pwe:recent-writing block')
    files[HOME] = RECENT.sub(lambda m: relist(m[0], order[:3]), home, count=1)

    feed = read(FEED)
    items = {re.search(r'/writing/([^/]+)/</link>', m[0])[1]: m[0] for m in re.finditer(r'<item>.*?</item>\n', feed, re.S)}
    for slug, post in posts.items():
        url = f'{SITE}/writing/{slug}/'
        item = items.get(slug, f'<item><title></title><link>{url}</link><guid>{url}</guid><pubDate></pubDate><description></description></item>\n')
        when = datetime.date.fromisoformat(post['date']).strftime('%a, %d %b %Y 00:00:00 +0000')
        for tag, value in (('title', post['title']), ('pubDate', when), ('description', post['teaser'])):
            item = swap(item, f'<{tag}>(.*?)</{tag}>', value, f'{tag} for {slug}')
        items[slug] = item
    files[FEED] = feed[:feed.index('<item>')] + ''.join(items[slug] for slug in order) + feed[feed.rindex('</item>\n') + 8:]

    llms = read(LLMS)
    known = {m[1]: m for m in re.finditer(r'^- \[[^\n]*?\]\(' + re.escape(SITE) + r'/writing/([^/)]+)/\) \([\d-]+\): ([^\n]*)\n', llms, re.M)}
    told = {}
    for slug, post in posts.items():
        about = known[slug][2] if slug in known else post['was']
        if about == post['was']:
            about = post['description']
        elif post['was'] != post['description']:
            notes.append(f'{slug}: kept its hand-written line in {LLMS}')
        told[slug] = f'- [{post["title"]}]({SITE}/writing/{slug}/) ({post["date"]}): {about}\n'
    start, end = min(m.start() for m in known.values()), max(m.end() for m in known.values())
    llms = llms[:start] + ''.join(told[slug] for slug in order) + llms[end:]
    files[LLMS] = re.sub(r'All \d+ essays and posts', f'All {len(order)} essays and posts', llms)

    sitemap = read(MAP)
    stamps = {f'writing/{slug}/': post['modified'] for slug, post in posts.items()}
    stamps.update({url: today for url, rel in (('', HOME), ('writing/', INDEX)) if files[rel] != read(rel)})
    for url, stamp in stamps.items():
        loc = f'<loc>{SITE}/{url}</loc>'
        entry = f'  <url>{loc}<lastmod>{stamp}</lastmod></url>\n'
        if loc in sitemap:
            sitemap = re.sub(r' *<url>\s*' + re.escape(loc) + r'.*?</url>\n', entry, sitemap, count=1, flags=re.S)
        else:
            sitemap = sitemap.replace('</urlset>', entry + '</urlset>')
    files[MAP] = sitemap
    return {rel: text for rel, text in files.items() if text != read(rel)}, notes, [post for post in posts.values() if stale_picture(post)]


def can_draw():
    """Stop before anything is written when this computer cannot draw a share picture."""
    try:
        import PIL.Image
        social.shell()
    except (ImportError, SystemExit) as error:
        raise SystemExit(f'posts: nothing was written, because a share picture could not be drawn: {error}\n'
                         'install it with: pip install pillow; npx playwright install chromium-headless-shell')


def sync(teasers=None):
    today = datetime.date.today().isoformat()
    files, notes, pictures = plan(today, teasers)
    if pictures:
        can_draw()
    for rel, text in files.items():
        write(rel, text)
    for post in pictures:
        social.render_page(os.path.join(ROOT, post['rel']))
    if pictures:  # a new picture has a new address, which the page's JSON-LD repeats
        again = plan(today)[0]
        for rel, text in again.items():
            write(rel, text)
        files.update(again)
    for rel in sorted(files):
        print('updated', rel)
    for note in notes:
        print('note:', note)
    print(f'files updated: {len(files)}, share pictures drawn: {len(pictures)}')


def check():
    files, _, pictures = plan(datetime.date.today().isoformat())
    problems = [f'{rel} is out of step' for rel in sorted(files)]
    problems += [f'{post["rel"]}: the share picture is missing or shows an old title' for post in pictures]
    if problems:
        raise SystemExit('\n'.join(problems) + '\nrun python3 tools/site/posts.py sync')
    print('posts ok')


def inline(text):
    codes = []

    def keep(match):
        codes.append(f'<code>{html.escape(match[1], quote=False)}</code>')
        return f'\0{len(codes) - 1}\0'
    text = re.sub(r'`([^`]+)`', keep, text)
    text = re.sub(r'&(?!#?\w+;)', '&amp;', text)
    text = re.sub(r'\[([^\]]+)\]\((\S+?)\)', lambda m: f'<a href="{m[2]}"' + (' rel="noopener"' if '//' in m[2] else '') + f'>{m[1]}</a>', text)
    text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', text)
    text = re.sub(r'(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])', r'<i>\1</i>', text)
    return re.sub(r'\0(\d+)\0', lambda m: codes[int(m[1])], text)


def body(markdown):
    """Paragraphs, ## and ### headings, - and 1. lists, > quotes and raw HTML blocks; ## Sources ends the post."""
    out, pad, sources = [], ' ' * 6, False
    for block in re.split(r'\n\s*\n', markdown.strip()):
        block, rows = block.strip(), block.strip().split('\n')
        if block == '## Sources':
            out.append(f'\n{pad}<section class="sources" aria-label="Sources">\n{pad}  <h2 id="sources">Sources</h2>')
            pad, sources = pad + '  ', True
        elif block.startswith('<'):
            out.append(pad + block)
        elif re.match(r'#{2,3} ', block) and len(rows) == 1:
            level = block.index(' ')
            out.append(f'\n{pad}<h{level}>{inline(block[level:].strip())}</h{level}>')
        elif all(re.match(r'- |\d+\. ', row) for row in rows):
            tag = 'ul' if rows[0].startswith('- ') else 'ol'
            points = ''.join(f'{pad}  <li>{inline(re.sub(r"^(- |[0-9]+[.] )", "", row))}</li>\n' for row in rows)
            out.append(f'{pad}<{tag}>\n{points}{pad}</{tag}>')
        elif block.startswith('> '):
            out.append(f'{pad}<blockquote><p>{inline(" ".join(row.lstrip("> ") for row in rows))}</p></blockquote>')
        else:
            out.append(f'{pad}<p>{inline(" ".join(row.strip() for row in rows))}</p>')
    return '\n'.join(out) + ('\n      </section>' if sources else '') + '\n'


def new(path):
    with open(path, encoding='utf-8') as handle:
        match = re.fullmatch(r'---\n(.*?)\n---\n(.*)', handle.read(), re.S)
    if not match:
        raise SystemExit('posts: start the draft with --- lines around title, topic and description')
    head = {k.strip(): v.strip() for k, v in (line.split(':', 1) for line in match[1].split('\n') if ':' in line)}
    index = read(INDEX)
    settings = find(r'<script type="application/json" id="writing-topics">(.*?)</script>', index, 'writing-topics')
    topics = json.loads(settings[1])
    title, topic, description = (head.get(key, '') for key in ('title', 'topic', 'description'))
    date = head.get('date') or datetime.date.today().isoformat()
    slug = head.get('slug') or re.sub(r'[^a-z0-9]+', '-', re.sub(r'[\'’]', '', title.lower())).strip('-')
    also = [name.strip() for name in head.get('also', '').split(',') if name.strip()]
    try:
        valid_date = datetime.date.fromisoformat(date).isoformat() == date
    except ValueError:
        valid_date = False
    # Projects, posts and sections share one directory of pictures, named by slug alone.
    taken = slug in social.SECTIONS or os.path.isfile(os.path.join(ROOT, 'projects', slug, 'index.html'))
    problems = [text for bad, text in (
        (not 0 < len(title) <= 65, f'title needs 1 to 65 characters, has {len(title)}'),
        (not 50 <= len(description) <= 170, f'description needs 50 to 170 characters, has {len(description)}'),
        (not set([topic] + also) <= set(topics['topics']), f'topic must be one of: {", ".join(topics["topics"])}'),
        (not valid_date, 'use a real date in YYYY-MM-DD format'),
        (taken, f'{slug} already has a share picture; choose another slug in the draft'),
        (not re.fullmatch(r'[a-z0-9-]+', slug), 'slug takes only a-z, 0-9 and hyphens'),
        (not match[2].strip(), 'the draft has no text'),
        (os.path.exists(os.path.join(ROOT, 'writing', slug)), f'writing/{slug}/ exists; edit that page and run sync'),
    ) if bad]
    if problems:
        raise SystemExit('posts: ' + '\nposts: '.join(problems))
    can_draw()

    model = ENTRY.search(find(ARCHIVE.pattern, index, 'pwe:archive block')[0])[1]
    src = read(f'writing/{model}/index.html').replace(f'/{model}', f'/{slug}')
    src = swap(src, r'<title>(.*?) · Michael Chen</title>', title, 'title')
    src = swap(src, meta('description'), description, 'description')
    src = swap(src, r'<p class="tag"><b>(.*?)</b>', topic, 'topic')
    text = (f'\\1\n      <p class="meta"><span>By <a href="/about/">Michael Chen</a></span><span>Published '
            f'<time datetime="{date}">{date}</time></span></p>\n')
    src = re.sub(r'(<article [^>]*>).*?(?=    </article>)', lambda m: m.expand(text) + body(match[2]), src, count=1, flags=re.S)
    words = [topic] + [word.strip() for word in head.get('keywords', '').split(',') if word.strip()]
    src = swap_ld(src, lambda ld: ld['BlogPosting'].update(articleSection=topic, keywords=words, dateModified=date))
    write(f'writing/{slug}/index.html', src)
    if also:
        topics['also'][slug] = also
        data = json.dumps(topics, ensure_ascii=False, separators=(',', ':'))
        write(INDEX, index[:settings.start(1)] + data + index[settings.end(1):])
    sync({slug: head['teaser']} if head.get('teaser') else None)
    print(f'read it at /writing/{slug}/ before you commit')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'new':
        new(sys.argv[2])
    elif sys.argv[1:] == ['sync']:
        sync()
    elif sys.argv[1:] == ['check']:
        check()
    else:
        raise SystemExit(__doc__)
