"""Restore development public assets from the offline production distribution."""
import gzip
import hashlib
import json
from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[1]
public=ROOT/'public'
for folder in ('photo','basis'):
    src=ROOT/'dist'/folder
    dest=public/folder
    dest.mkdir(parents=True,exist_ok=True)
    for item in src.iterdir():
        if item.is_file() and item.name!='asset-index.json' and '.part' not in item.name and not item.name.endswith('.gz'):
            shutil.copy2(item,dest/item.name)
if (ROOT/'dist/validation').is_dir():
    shutil.copytree(ROOT/'dist/validation',public/'validation',dirs_exist_ok=True)
index=json.loads((ROOT/'dist/photo/asset-index.json').read_text())
for target,entry in index.items():
    src=ROOT/'dist/photo'
    data=gzip.decompress((src/entry['gzip']).read_bytes()) if 'gzip' in entry else b''.join((src/n).read_bytes() for n in entry['parts'])
    if len(data)!=entry['size'] or hashlib.sha256(data).hexdigest()!=entry['sha256']: raise ValueError(target)
    (public/'photo'/target).write_bytes(data)
(public/'photo/asset-index.json').write_text('{}')
print('Development assets restored.')
