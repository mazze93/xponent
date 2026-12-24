const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');
const win = process.platform === 'win32';
const root = path.resolve(__dirname, '..');
const files = ['Xponent01.js','Xponent01.midi.xml'];
function setup() {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'Xponent test '));
    const base = path.join(home, win ? 'Mixxx' : 'Library/Containers/org.mixxx.mixxx/Data/Library/Application Support/Mixxx');
    const target = path.join(base,'controllers');
    const src = path.join(home,'Source files');
    fs.mkdirSync(src);
    const script = win ? 'Windows.cmd' : 'Mac.command';
    fs.copyFileSync(path.join(root,script),path.join(src,script));
    fs.cpSync(path.join(root,'Mapping'), path.join(src,'Mapping'),{recursive:true});
    const env = {...process.env,HOME:home, LOCALAPPDATA:home, ProgramFiles:home};
    if (!win) {
        fs.writeFileSync(path.join(home,'open'), '#!/bin/sh\ntest "$*" = "-a Mixxx"\n',{mode:0o755});
        env.PATH = home + ':' + env.PATH;
    }
    function run(expected) {
        const result = spawnSync(win?'cmd.exe':'zsh',win?['/d','/c',script]:[script],
            {cwd:src,env,encoding:'utf8',input:'\n',timeout:12000});
        assert.ifError(result.error);
        assert.equal(result.status,expected,result.stdout+result.stderr);
    }
    return {base,target,run,src};
}
test('missing Mixxx profile never creates a shadow configuration',()=>{
    const {base,run}=setup();
    run(1);
    assert(!fs.existsSync(base));
});
test('native install and reinstall preserve both mapping files byte for byte',()=>{
    const {base,target,run}=setup();
    fs.mkdirSync(base,{recursive:true});
    run(0); run(0);
    for(const f of files) assert.deepEqual(fs.readFileSync(path.join(target,f)),fs.readFileSync(path.join(root,'Mapping',f)));
});
test('conflict in second file prevents either write',()=>{
    const {target,run}=setup();
    fs.mkdirSync(target,{recursive:true});
    fs.writeFileSync(path.join(target,files[1]),'custom');
    run(1);
    assert.equal(fs.readFileSync(path.join(target,files[1]),'utf8'),'custom');
    assert(!fs.existsSync(path.join(target,files[0])));
});
test('incomplete package fails before copy',()=>{
    const {base,src,target,run}=setup();
    fs.mkdirSync(base,{recursive:true});
    fs.renameSync(path.join(src,'Mapping',files[1]),path.join(src,'missing.xml'));
    run(1);
    assert(!fs.existsSync(path.join(target,files[0])));
});
test('empty XML fails before copying a script',()=>{
    const {base,src,target,run}=setup();
    fs.mkdirSync(base,{recursive:true});
    fs.writeFileSync(path.join(src,'Mapping',files[1]),'');
    run(1);
    assert(!fs.existsSync(path.join(target,files[0])));
});
