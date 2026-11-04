import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from zipfile import ZipFile

spec = importlib.util.spec_from_file_location('package_game_under_test', Path(__file__).with_name('package_game.py'))
package_game = importlib.util.module_from_spec(spec)
spec.loader.exec_module(package_game)


class PackageGameTests(unittest.TestCase):
    def test_web_package_excludes_preview_cache_and_dependencies(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            game_id = '004-elsa-dress-up'
            game = root / 'games' / game_id
            game.mkdir(parents=True)
            files = {'game.json': '{}', 'README.md': 'Play', 'src/app.mjs': 'export {}', 'assets/art.png': 'art',
                     'tmp/site/index.html': 'preview', 'node_modules/dependency/index.js': 'dependency',
                     '__pycache__/cache.pyc': 'compiled', 'assets/Thumbs.db': 'thumbnail'}
            for name, text in files.items():
                path = game / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(text, encoding='utf-8')
            archive = f'downloads/{game_id}/game.zip'
            (root / 'catalog.json').write_text(json.dumps({'games': [{'id': game_id, 'path': f'games/{game_id}', 'download': archive}]}), encoding='utf-8')
            previous = package_game.ROOT
            try:
                package_game.ROOT = root
                package_game.package(game_id)
            finally:
                package_game.ROOT = previous
            with ZipFile(root / archive) as package:
                self.assertEqual(set(package.namelist()), {f'{game_id}/{name}' for name in ['game.json', 'README.md', 'src/app.mjs', 'assets/art.png']})


if __name__ == '__main__':
    unittest.main()
