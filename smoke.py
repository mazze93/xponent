from playwright.sync_api import sync_playwright
from pathlib import Path
import io,wave,shutil
f=io.BytesIO()
with wave.open(f,'wb') as w:
 w.setparams((2,2,44100,0,'NONE',''));w.writeframes(bytes(44100*4*5))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),args=['--mute-audio'])
 p=b.new_page();errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 def until(expr):
  for _ in range(100):
   if p.evaluate(expr):return
   p.wait_for_timeout(50)
  raise AssertionError((expr,errors,p.inner_text("#msg")))
 p.goto(Path('usb/Xponent.html').resolve().as_uri())
 p.set_input_files('#files',dict(name='silence.wav',mimeType='audio/wav',buffer=f.getvalue()))
 for a in 'AB':
  p.get_by_text('Load '+a).click()
  until("document.querySelector('#"+a+" h2').textContent.includes('silence')")
  p.fill('#'+a+' .bpm','120')
  p.click('#'+a+' .play')
 until('decks.every(d=>d.now()>.04)')
 p.click('#A .marks button:first-child');p.click('#A .loops button')
 assert p.evaluate('decks[0].src.loop && !decks[1].src.loop')
 p.click('#A .back');p.click('#B .play')
 assert p.evaluate('decks.every(d=>!d.src)&&decks[0].pos===0')
 assert p.evaluate('''()=>{let m=v=>receive({data:[176,7,v],timeStamp:1});m(126);if(decks[0].vol.value!=70)return false;m(88);m(60);return decks[0].vol.value==47}''')
 p.click('#route');print(p.inner_text('#msg'))
 with p.expect_download() as e:p.click('#save')
 print(e.value.path().read_text())
 for width in [1280,1024,810]:
  p.set_viewport_size(dict(width=width,height=820));print(width,p.evaluate('document.body.scrollWidth'))
 p.screenshot(path='check.png',full_page=True)
 print(errors);assert not errors
 for width in [780,951,1024,1320]:
  p.set_viewport_size(dict(width=width,height=820))
  assert p.evaluate("Array.from(document.querySelectorAll('.fx')).every(r=>r.scrollWidth<=r.clientWidth+1)")
 assert p.locator('.fx').count()==6
 for side in 'AB':
  for slot in p.locator('#'+side+' .fx').all():
   for name in ['Flanger','Phaser','Reverb','Distortion','Dual-Filter','Delay']:
    slot.locator('select').select_option(label=name)
    assert slot.locator('button').inner_text()=='OFF'
    slot.locator('button').click()
    assert slot.locator('button').inner_text()=='ON'
  assert p.locator('#'+side+' .fx .on').count()==3
  p.click('#'+side+' .bypass')
  assert not p.locator('.fx .on').count()
 assert p.evaluate("""()=>{
  const send=(s,n,v)=>receive({data:[s,n,v],timeStamp:20});
  send(145,12,127);send(145,12,0);
  const a=decks[0].fx[0], b=decks[1].fx[0];
  if(a.toggle.textContent!=='OFF'||b.toggle.textContent!=='ON')return false;
  send(177,12,0);if(b.amount.value!== '50')return false;
  send(177,12,64);send(177,12,127);
  send(145,15,127);
  return b.amount.value==='100' && a.amount.value==='50' && b.toggle.textContent==='OFF' && main.gain.value===0
 }""")
 assert not errors,errors
 print('PASS: six slots, 36 effect selections, bypass, deck isolation, simulated MIDI pickup and mute')
