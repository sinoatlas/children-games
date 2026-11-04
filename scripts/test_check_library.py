"""Behavioral regression tests for paper and web library deliveries."""
from contextlib import redirect_stdout
from importlib.util import module_from_spec, spec_from_file_location
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile
import base64
import json
import subprocess
import sys
import unittest

from reportlab.pdfgen import canvas


SCRIPT = Path(__file__).with_name('check_library.py')
SPEC = spec_from_file_location('check_library_under_test', SCRIPT)
LIBRARY = module_from_spec(SPEC)
SPEC.loader.exec_module(LIBRARY)
PNG = base64.b64decode(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
)


class LibraryChecks(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.game = self.root / 'games/004-tiny-wardrobe'
        self.game.mkdir(parents=True)
        self.gid = self.game.name
        self.archive = self.root / 'downloads' / self.gid / 'wardrobe.zip'
        self.meta = {
            'id': self.gid, 'title': 'Tiny wardrobe', 'version': '1.0.0', 'type': 'web',
            'files': {
                'web_entry': 'src/index.html', 'wardrobe': 'src/catalog.mjs',
                'rulebook': 'printable/guide.pdf', 'rules_source': 'editable/guide.md',
                'asset_layout': 'references/asset-layout.json',
            },
            'pdf_pages': {'rulebook': 1}, 'first_session_material_pages': [],
            'assets': ['assets/mother.png', 'assets/sprites.png'],
            'web': {
                'category_count': 2, 'item_count': 2, 'character_item_count': 1,
                'background_count': 1, 'category_counts': {'hair': 1, 'background': 1},
            },
        }
        self.categories = [{'id': 'hair', 'name': 'Hair'}, {'id': 'background', 'name': 'Background'}]
        self.items = [
            {'id': 'hair-01', 'category': 'hair', 'name': 'Braid', 'parts': [{'asset': 'sprites.png'}]},
            {'id': 'background-01', 'category': 'background', 'name': 'Garden', 'parts': [{'asset': 'sprites.png'}]},
        ]
        self.layout = {
            'schema_version': 1, 'canvas': {'width': 1024, 'height': 1536},
            'assets': [{'file': 'assets/mother.png'}, {'file': 'assets/sprites.png'}],
            'categories': [{'id': 'hair', 'count': 1}, {'id': 'background', 'count': 1}],
            'item_count': 2,
        }
        self.write('README.md', '# Tiny wardrobe\n')
        self.write('src/index.html', '<!doctype html><html><body>Wardrobe</body></html>')
        self.write('editable/guide.md', 'Optional guide\n')
        self.write('assets/mother.png', PNG)
        self.write('assets/sprites.png', PNG)
        guide = self.game / 'printable/guide.pdf'
        guide.parent.mkdir()
        pdf = canvas.Canvas(str(guide))
        pdf.drawString(40, 760, 'Optional parent guide')
        pdf.save()
        self.save()

    def tearDown(self):
        self.temp.cleanup()

    def write(self, relative, data):
        target = self.game / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if isinstance(data, bytes):
            target.write_bytes(data)
        else:
            target.write_text(data, encoding='utf-8')

    def save(self):
        self.write('game.json', json.dumps(self.meta))
        self.write('references/asset-layout.json', json.dumps(self.layout))
        self.write('src/catalog.mjs', 'export const categories = ' + json.dumps(self.categories)
                   + ';\nexport const items = ' + json.dumps(self.items) + ';\n')
        (self.root / 'catalog.json').write_text(json.dumps({'games': [{
            'id': self.gid, 'version': self.meta['version'],
            'path': 'games/' + self.gid,
            'download': self.archive.relative_to(self.root).as_posix(),
        }]}), encoding='utf-8')
        self.pack()

    def pack(self, omit=(), override=None, extra=None):
        self.archive.parent.mkdir(parents=True, exist_ok=True)
        override = override or {}
        with ZipFile(self.archive, 'w', ZIP_DEFLATED) as archive:
            for file in sorted(self.game.rglob('*')):
                if file.is_file():
                    relative = file.relative_to(self.game).as_posix()
                    if relative not in omit and not any(p in {'tmp', 'cache', '__pycache__'} for p in file.parts):
                        archive.writestr(self.gid + '/' + relative, override.get(relative, file.read_bytes()))
            for relative, data in (extra or {}).items():
                archive.writestr(self.gid + '/' + relative, data)

    def run_check(self):
        previous = LIBRARY.ROOT
        LIBRARY.ROOT = self.root
        output = StringIO()
        try:
            with redirect_stdout(output):
                try:
                    LIBRARY.check()
                except SystemExit as error:
                    return 1, str(error)
                except Exception as error:
                    return 1, type(error).__name__ + ': ' + str(error)
            return 0, output.getvalue()
        finally:
            LIBRARY.ROOT = previous

    def assert_rejected(self, message):
        code, output = self.run_check()
        self.assertEqual(code, 1, output)
        self.assertIn(message, output)

    def test_web_delivery_without_cards_or_materials_is_valid(self):
        code, output = self.run_check()
        self.assertEqual(code, 0, output)
        self.assertIn('1 web game', output)

    def test_web_entry_is_required(self):
        (self.game / 'src/index.html').unlink()
        self.assert_rejected('Missing web_entry')

    def test_web_entry_cannot_be_omitted_from_metadata(self):
        del self.meta['files']['web_entry']
        self.save()
        self.assert_rejected('Missing web metadata field: web_entry')

    def test_missing_source_image_is_rejected(self):
        (self.game / 'assets/sprites.png').unlink()
        self.assert_rejected('Missing asset: assets/sprites.png')

    def test_declared_quantity_must_match_executable_wardrobe(self):
        self.meta['web']['item_count'] = 80
        self.save()
        self.assert_rejected('Web item count mismatch')

    def test_duplicate_wardrobe_id_is_rejected(self):
        self.items[1]['id'] = 'hair-01'
        self.save()
        self.assert_rejected('Duplicate web item IDs')

    def test_item_category_must_exist(self):
        self.items[0]['category'] = 'unknown'
        self.save()
        self.assert_rejected('Unknown web item category')

    def test_item_part_must_use_declared_asset(self):
        self.items[0]['parts'][0]['asset'] = 'unlisted.png'
        self.write('assets/unlisted.png', PNG)
        self.save()
        self.assert_rejected('Undeclared web asset')

    def test_layout_quantities_must_match_wardrobe(self):
        self.layout['categories'][0]['count'] = 8
        self.save()
        self.assert_rejected('Asset layout category counts mismatch')

    def test_zip_must_contain_every_deliverable(self):
        self.pack(omit=('src/catalog.mjs',))
        self.assert_rejected('ZIP file list mismatch')

    def test_zip_must_match_web_file_bytes(self):
        self.pack(override={'src/index.html': b'<html>old version</html>'})
        self.assert_rejected('Stale ZIP content')

    def test_zip_cannot_add_unreviewed_files(self):
        self.pack(extra={'src/unreviewed.mjs': b'old code'})
        self.assert_rejected('ZIP file list mismatch')

    def test_temporary_files_are_not_required_in_zip(self):
        self.write('tmp/site/index.html', 'build preview')
        self.write('cache/decoded.png', PNG)
        code, output = self.run_check()
        self.assertEqual(code, 0, output)

    def test_unregistered_directory_remains_an_error(self):
        (self.root / 'games/003-existing-work').mkdir()
        self.assert_rejected('Unregistered game directory')

    def make_paper_game(self):
        self.meta.pop('type')
        self.meta.pop('web')
        self.meta['files'] = {
            'rulebook': 'printable/guide.pdf', 'materials': 'printable/guide.pdf',
            'cards_data': 'editable/cards.json',
        }
        self.meta['pdf_pages'] = {'rulebook': 1, 'materials': 1}
        self.meta['first_session_material_pages'] = [1]
        self.write('editable/cards.json', '[{"id":"card-01"}]')
        self.meta['builder'] = {
            'working_directory_name': 'Paper kit',
            'outputs': {'guide.pdf': 'printable/guide.pdf', 'cards.json': 'editable/cards.json'},
        }
        self.save()
        with ZipFile(self.archive, 'w', ZIP_DEFLATED) as archive:
            archive.write(self.game / 'printable/guide.pdf', 'Paper kit/guide.pdf')
            archive.write(self.game / 'editable/cards.json', 'Paper kit/cards.json')

    def test_legacy_paper_delivery_still_validates(self):
        self.make_paper_game()
        code, output = self.run_check()
        self.assertEqual(code, 0, output)
        self.assertIn('1 unique cards', output)

    def test_paper_material_page_count_is_still_checked(self):
        self.make_paper_game()
        self.meta['pdf_pages']['materials'] = 2
        self.write('game.json', json.dumps(self.meta))
        self.assert_rejected('PDF page mismatch')

    def test_paper_card_ids_are_still_checked(self):
        self.make_paper_game()
        self.write('editable/cards.json', '[{"id":"card-01"},{"id":"card-01"}]')
        self.assert_rejected('Duplicate card IDs')

    def test_cli_can_validate_a_clean_snapshot(self):
        result = subprocess.run([sys.executable, str(SCRIPT), '--root', str(self.root)],
                                capture_output=True, text=True, encoding='utf-8')
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('1 web game', result.stdout)


if __name__ == '__main__':
    unittest.main()
