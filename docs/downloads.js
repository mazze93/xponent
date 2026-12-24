// Display only complete releases. Never execute release text or follow arbitrary asset URLs.
(async()=>{
 const tag='v0.2.0-alpha.1', repo='mazze93/xponent';
 const response=await fetch('https://api.github.com/repos/'+repo+'/releases/tags/'+tag,{credentials:'omit',referrerPolicy:'no-referrer'});
 if(!response.ok)return;
 const data=await response.json();
 if(data.draft||data.tag_name!==tag)return;
 const root='https://github.com/'+repo+'/releases/download/'+tag+'/';
 const assets=new Set(data.assets.map(a=>a.browser_download_url));
 const grid=document.createElement('div');grid.className='grid';
 for(const [key,title,detail] of [['win32-x64','Windows','64-bit Intel / AMD'],['darwin-arm64','Mac','Apple silicon'],['darwin-x64','Mac','Intel']]){
  const href=root+'Xponent-'+tag.slice(1)+'-'+key+'.zip';
  if(!assets.has(href))return;
  const a=document.createElement('a'),span=document.createElement('span');
  a.href=href;a.textContent=title+' ↓';span.textContent=detail;a.append(span);grid.append(a);
 }
 if(!assets.has(root+'SHA256SUMS.txt'))return;
 const note=document.createElement('p'),checks=document.createElement('a');
 note.textContent='Desktop ZIPs include Electron. Windows builds are unsigned. Mac builds are ad hoc signed without notarization. If blocked, leave system protections enabled and use the USB edition. ';
 checks.href=root+'SHA256SUMS.txt';checks.textContent='Release checksums';note.append(checks);
 document.getElementById('packages').replaceChildren(grid,note);
})().catch(()=>{}); // The static releases link remains available when the API is offline.
