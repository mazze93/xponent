"""Package the two files exported by BuildKit, and verify the exported bytes."""
import json, re, zipfile
from pathlib import Path
v = json.loads(Path('desktop/package.json').read_text())['version']
number = r'(?:0|[1-9][0-9]*)'
if not re.fullmatch(rf'{number}\.{number}\.{number}(?:-(?:alpha|beta|rc)\.{number})?',v):
    raise SystemExit('Expected MAJOR.MINOR.PATCH with optional alpha.N, beta.N or rc.N')
name = f'Xponent-{v}-USB.zip'
with zipfile.ZipFile(name,'w',zipfile.ZIP_DEFLATED) as z:
    for notice in ('LICENSE','NOTICE.md'):
        z.write(notice, 'Xponent/'+notice)
    for item in ('START.md','Xponent.html'):
        src = Path('usb') / item
        if src.read_bytes() != (Path('portable') / item).read_bytes():
            raise SystemExit(f'Unexpected USB file {item}')
        z.write(src, 'Xponent/'+item)
with zipfile.ZipFile(name) as z:
    if z.testzip() is not None:
        raise SystemExit('USB integrity check failed')
print(name)
