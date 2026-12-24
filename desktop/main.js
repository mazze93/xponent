const {app,BrowserWindow,session}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const url=pathToFileURL(path.join(__dirname,'Xponent.html')).href;
const test=process.argv.includes('--xponent-smoke');
let win;
app.enableSandbox();
app.whenReady().then(async()=>{
 const ses=session.defaultSession;
 const permit=(wc,p)=>wc===win?.webContents&&wc.getURL()===url&&p==='midi';
 ses.setPermissionRequestHandler((wc,p,cb)=>cb(permit(wc,p)));
 ses.setPermissionCheckHandler(permit);
 ses.webRequest.onBeforeRequest((req,cb)=>cb({cancel:req.url!==url&&!req.url.startsWith('blob:file:')&&!req.url.startsWith('blob:null/')}));
 win=new BrowserWindow({width:1320,height:890,minWidth:780,minHeight:600,backgroundColor:'#101316',autoHideMenuBar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,webviewTag:false,devTools:false}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',e=>e.preventDefault());
 if(test)setTimeout(()=>app.exit(2),20000);
 await win.loadURL(url);
 if(test){
 const ok=await win.webContents.executeJavaScript(`(async()=>{
  if(document.querySelectorAll('section .play').length!==2 || typeof navigator.requestMIDIAccess!=='function' || typeof require!=='undefined' || document.getElementById('master').value!=='0')return false;
  if(document.querySelectorAll('.fx').length!==6)return false;
  for(const d of decks){
   d.buf=ac.createBuffer(2,ac.sampleRate*3,ac.sampleRate);
   d.q('play').click();
   if(!d.src)return false;
   for(const f of d.fx)f.toggle.click();
   if(d.el.querySelectorAll('.fx .on').length!==3)return false;
   d.el.querySelector('.bypass').click();
   if(document.querySelector('.fx .on'))return false;
  }
  await new Promise(resolve=>setTimeout(resolve,300));
  const moving=decks.every(d=>d.now()>0);
  decks.forEach(d=>d.stop());
  return moving && decks.every(d=>!d.src) && main.gain.value===0 && phones.gain.value===0
 })()`,true);
 app.exit(ok?0:1)
 }
}).catch(e=>{console.error(e);app.exit(3)});
app.on('window-all-closed',()=>app.quit());
