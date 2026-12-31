"""Regression for the writing list staying one entry short after publishing a new essay."""
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'site'))
import posts


class Publication(unittest.TestCase):
    def test_list_and_repeat_sync(self):
        # Recreate the moment after a new page is written but before sync has listed it.
        root = Path(posts.ROOT)
        with tempfile.TemporaryDirectory() as folder:
            for rel in (posts.HOME, posts.FEED, posts.LLMS, posts.MAP):
                shutil.copyfile(root / rel, Path(folder, rel))
            shutil.copytree(root / 'writing', Path(folder, 'writing'))
            self.addCleanup(setattr, posts, 'ROOT', posts.ROOT)
            posts.ROOT = folder
            index = posts.read(posts.INDEX)
            newest = posts.ENTRY.search(index)
            archive = json.loads(posts.LD.search(index)[2])
            listing = next(n for n in archive['@graph'] if n['@type'] == 'ItemList')
            entry = listing['itemListElement'].pop(0)
            listing['numberOfItems'] = len(listing['itemListElement'])
            previous = posts.LD.sub(lambda m: m[1] + json.dumps(archive) + m[3], index.replace(newest[0], ''))
            posts.write(posts.INDEX, previous)

            rel = f'writing/{newest[1]}/index.html'
            today = posts.page(rel, posts.read(rel))['date']
            updates, _, _ = posts.plan(today)
            for rel, text in updates.items():
                posts.write(rel, text)
            graph = json.loads(posts.LD.search(posts.read(posts.INDEX))[2])['@graph']
            published = next(n for n in graph if n['@type'] == 'ItemList')
            self.assertEqual(published['numberOfItems'], listing['numberOfItems'] + 1)
            self.assertEqual(published['itemListElement'][0], entry)
            self.assertEqual(posts.plan(today)[0], {})


if __name__ == '__main__':
    unittest.main()
