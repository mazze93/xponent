const assert=require("node:assert/strict"), fs=require("fs"), vm=require("vm");
const base=__dirname+"/../Mapping/Xponent01";
const pickup=new Set();
let values={}, lights=[], modes=[], scratch=[], links=[];
const ctx={midi:{sendShortMsg:(...m)=>lights.push(m),sendSysexMsg:m=>modes.push(m[11])},
engine:{softTakeover:(g,k,on)=>{if(on)pickup.add(g+k)},getValue:(g,k)=>values[g+k]||0,setValue:(g,k,v)=>{values[g+k]=v},
setParameter:(g,k,v)=>{values[g+k]=v},makeConnection:(g,k,f)=>{
let link={trigger:()=>f(0),disconnect:()=>link.off=true};links.push(link);return link;},
scratchEnable:s=>scratch.push(s),scratchTick:(s,v)=>scratch.push(v),scratchDisable:s=>scratch.push(-s)}};
vm.runInNewContext(fs.readFileSync(base+".js","utf8"),ctx);
const xp=ctx.XP;
xp.init();
assert.equal(pickup.size,14);
assert(pickup.has("[Master]crossfader"));
assert.equal(lights.length,42);
const inputs=new Set();
for(const [_,status,n] of fs.readFileSync(base+".midi.xml","utf8").matchAll(/<status>(0x..)<\/status>\s*(?:<midino>(0x..)<\/midino>)?/g)){
 const id=Number(status)+":"+(n?Number(n):"*"); assert(!inputs.has(id));inputs.add(id);
}
assert.equal(inputs.size,140);
function send(t,n,v=127){assert(inputs.has(t+":"+(t>=224?"*":n)));xp.input(t&15,n,v,t)}
for(let i=0;i<2;i++){
const a=144+i,g="[Channel"+(i+1)+"]";
assert(pickup.has(g+"volume") && pickup.has(g+"rate"));
send(a,36);send(a,36,0);assert.equal(values[g+"play"],1);
send(a,44);send(a,19);assert.equal(values[g+"LoadSelectedTrack"],undefined);
send(a,36);send(a,19);assert.equal(values[g+"LoadSelectedTrack"],1);
send(a,37);send(a,44,0);send(a-16,37);assert.equal(values[g+"beatloop_0.125_activate"],0);
send(a,35);assert.equal(values[g+"cue_default"],1);send(a-16,35);assert.equal(values[g+"cue_default"],0);
send(a,21);send(a,22);send(176+i,22,67);send(a,22,0);
send(224+i,0,64);assert.equal(values[g+"rate"],0.5);
send(176+i,7,127);assert.equal(values[g+"volume"],1);
}
assert.deepEqual(scratch,[1,3,-1,2,3,-2]);
send(178,7,0);assert.equal(values["[Master]crossfader"],0);
xp.shutdown();assert.deepEqual(modes,[1,0]);assert(links.every(x=>x.off));
assert.equal(values["[Channel1]LoadSelectedTrack"],0);
console.log("PASS: 140 unique bindings, simulated decks, load guard, releases, jog, pitch, mixer, feedback initialization and cleanup");
