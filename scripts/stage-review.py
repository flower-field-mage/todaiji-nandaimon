"""Publish compact reading copies of the authored comparisons. Measurements use the full-resolution originals."""
from pathlib import Path
import re
import shutil
import sys
from PIL import Image
root=Path(__file__).resolve().parents[2]
src=(root/'validation').resolve()
dst=(Path(sys.argv[1]) if len(sys.argv)>1 else root/'web/public/validation').resolve()
queue=[src/'comparisons/index.html',src/'inspection/model_views.jpg',src/'inspection/side_elevation.jpg',src/'comparisons/measurements.json']
seen=set()
while queue:
    current=queue.pop()
    if current in seen or not current.is_file() or not current.is_relative_to(src):continue
    seen.add(current); target=dst/current.relative_to(src);target.parent.mkdir(exist_ok=True,parents=True)
    if current.suffix=='.jpg':
        image=Image.open(current)
        image.thumbnail((1600,1250),Image.Resampling.LANCZOS)
        image.save(target,quality=86,optimize=True)
    else:
        shutil.copy2(current,target)
        if current.suffix=='.html':
            for link in re.findall(r'(?:src|href)=["\']([^"\']+)["\']',current.read_text()):
                if ':' not in link and not link.startswith(('/','#')):
                    queue.append((current.parent/link).resolve())
