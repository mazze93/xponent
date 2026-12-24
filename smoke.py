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
