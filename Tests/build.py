from pathlib import Path
import xml.etree.ElementTree as ET
root=ET.Element('MixxxControllerPreset',schemaVersion='1',mixxxVersion='2.6')
def add(p,name,value):
    ET.SubElement(p,name).text=value
info=ET.SubElement(root,'info')
add(info,'name','Xponent | Two Decks 0.1')
add(info,'author','Xponent project')
add(info,'description','M-Audio Xponent bank A with LED feedback')
c=ET.SubElement(root,'controller',id='Xponent')
ET.SubElement(ET.SubElement(c,'scriptfiles'),'file',filename='Xponent01.js',functionprefix='XP')
controls=ET.SubElement(c,'controls')
def bind(s,t,n=None):
    item=ET.SubElement(controls,'control')
    add(item,'group',f'[Channel{s+1}]' if s<2 else '[Master]')
    add(item,'key','XP.input')
    add(item,'status',f'0x{t+s:02X}')
    if n is not None:add(item,'midino',f'0x{n:02X}')
    ET.SubElement(ET.SubElement(item,'options'),'script-binding')
for s in (0,1):
    for n in [2,8,9,10,16,17,19,*range(20,31),*range(32,45)]:
        for t in (128,144):bind(s,t,n)
    for n in [7,8,9,10,11,22]:bind(s,176,n)
    bind(s,224)
for n in [7,13]:bind(2,176,n)
ET.SubElement(c,'outputs')
ET.indent(root)
ET.ElementTree(root).write(Path(__file__).resolve().parents[1]/'Mapping/Xponent01.midi.xml',encoding='utf-8',xml_declaration=True)
print(len(controls))
