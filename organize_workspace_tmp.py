from pathlib import Path
import base64, hashlib, re, shutil

root = Path.cwd().resolve()
assert (root / 'Project_VALKYRIE_Lessons.html').is_file()
site = root / 'website'
docs = root / 'docs'
archive = root / 'archive'
for directory in (site / 'assets', docs, archive):
    directory.mkdir(parents=True, exist_ok=True)

html = (root / 'Project_VALKYRIE_Lessons.html').read_text(encoding='utf-8')
seen = {}
pattern = re.compile(r'data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)')
def extract(match):
    blob = base64.b64decode(match.group(2), validate=True)
    digest = hashlib.sha256(blob).hexdigest()
    if digest not in seen:
        ext = 'jpg' if match.group(1) in ('jpeg', 'jpg') else match.group(1)
        name = f'{digest[:20]}.{ext}'
        (site / 'assets' / name).write_bytes(blob)
        seen[digest] = name
    return 'assets/' + seen[digest]

new_html, count = pattern.subn(extract, html)
assert count == 69 and len(seen) == 69
assert 'data:image/' not in new_html
(site / 'index.html').write_text(new_html, encoding='utf-8')

def move(name, dest):
    src = (root / name).resolve()
    target = (dest / src.name).resolve()
    assert src.is_relative_to(root) and target.is_relative_to(root)
    assert src.exists() and not target.exists(), (src, target)
    shutil.move(str(src), str(target))

for name in ('VALKYRIE_Explore_Seed_Placement_Project_Brief (1).md',
             'VALKYRIE_Lesson_5_Story_and_LEGO.md',
             'VALKYRIE_Story_and_Decoration_Lesson_Plan.md'):
    move(name, docs)
for name in ('assets', 'outputs', 'netlify-deploy', 'scripts', '.vscode', 'New folder',
             'FLL_Explore_Lesson_1.html', 'FLL_Explore_Lesson_1_Exodus_Style.html',
             'FLL_Explore_Lesson_1_Original.html', 'FLL_Explore_Lesson_1_Painted.html',
             'FLL_Explore_Lesson_2_Original.html', 'update_lesson_5.py',
             'update_lesson_6.py', 'update_valkyrie_direction.py'):
    move(name, archive)
for p in list(root.iterdir()):
    if p.is_file() and (p.suffix == '.pdf' or p.name.endswith('.extracted.txt')):
        move(p.name, archive)
move('Project_VALKYRIE_Lessons.html', archive)
print(f'Website ready: {count} images extracted; prior files preserved in archive/.')
