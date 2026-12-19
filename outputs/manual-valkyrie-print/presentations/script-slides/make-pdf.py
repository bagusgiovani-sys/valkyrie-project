from pathlib import Path
from PIL import Image
import zipfile

base = Path(__file__).resolve().parent
output = base / 'output'
output.mkdir(exist_ok=True)
pages = sorted((base / 'preview').glob('slide-[0-9][0-9].png'))
if len(pages) != 13:
    raise SystemExit(f'Expected 13 rendered slides, found {len(pages)}')
images = [Image.open(page).convert('RGB') for page in pages]
images[0].save(output / 'VALKYRIE-Script-Semua-Slide.pdf', save_all=True, append_images=images[1:], resolution=120.0)
with zipfile.ZipFile(output / 'VALKYRIE-Script-Slide-Terpisah.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
    for index, image in enumerate(images, 1):
        name = f'VALKYRIE-Script-{index:02}.pdf'
        file = output / name
        image.save(file, 'PDF', resolution=120.0)
        archive.write(file, name)
print('Created 13 individual PDFs, a complete PDF and a ZIP.')
