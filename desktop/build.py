"""Run on the matching hosted OS from the repository root."""
import hashlib,sys,subprocess,shutil,plistlib,urllib.request,platform
from pathlib import Path
pins={
'win32-x64':'995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3',
'darwin-arm64':'4b70082b29acbb746d1a0d4f20290ca7f988f2c07a29a2082b2b3b88bac79b1e',
'darwin-x64':'5f24b6b10fdc4c40ca1ff4927cc4f7f29a3743f63230a4970d10c282f5b8ab2f'}
mac=sys.platform=='darwin'
target=sys.platform+'-'+('arm64' if platform.machine().lower()=='arm64' else 'x64')
digest=pins[target]
src='https://github.com/electron/electron/releases/download/v45.8.2/electron-v45.8.2-'+target+'.zip'
urllib.request.urlretrieve(src,'runtime.zip')
def sha(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
if sha('runtime.zip')!=digest:raise ValueError('Runtime digest mismatch')
root=Path('Xponent')
root.mkdir()
def run(*cmd):subprocess.run(cmd,check=True,timeout=120)
if mac:
 run('ditto','-x','-k','runtime.zip',root)
 app=(root/'Electron.app').rename(root/'Xponent.app')
 res=app/'Contents/Resources'
 exe=app/'Contents/MacOS/Electron'
 info=app/'Contents/Info.plist'
 data=plistlib.loads(info.read_bytes())
 data.update(CFBundleName='Xponent Lab',CFBundleDisplayName='Xponent Lab',CFBundleIdentifier='com.mazzeleczzare.xponent.lab')
 info.write_bytes(plistlib.dumps(data))
else:
 shutil.unpack_archive('runtime.zip',root)
 exe=(root/'electron.exe').rename(root/'Xponent.exe')
 res=root/'resources'
dest=res/'app'
dest.mkdir()
for name in ['package.json','main.js']:shutil.copy('desktop/'+name,dest)
shutil.copy('portable/Xponent.html',dest)
shutil.copy('portable/START.md',root)
license_dir=root/'Xponent-source-notices'
license_dir.mkdir()
for name in ['LICENSE','NOTICE.md']:shutil.copy(name,license_dir)
if mac:run('codesign','--force','--deep','--sign','-',app)
run(exe.resolve(),'--xponent-smoke')
import json
version=json.loads(Path('desktop/package.json').read_text())['version']
out='Xponent-'+version+'-'+target
if mac:run('ditto','-c','-k','--keepParent',root,out+'.zip')
else:shutil.make_archive(out,'zip','.',root)
print(out,sha(out+'.zip'))
