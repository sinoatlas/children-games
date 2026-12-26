"""Optional rebuild of the local OFL font subset, using a MaShanZheng-Regular.ttf file."""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
font=TTFont(sys.argv[1])
text=''.join(p.read_text('utf8') for d in ['src','editable'] for p in Path(d).iterdir() if p.suffix in ['.js','.html','.json'])
chars=set(c for c in text if 0x3000<=ord(c)<=0x9fff or ord(c)>0xff00)
sub=subset.Subsetter()
sub.populate(text=''.join(sorted(chars)))
sub.subset(font)
font.flavor='woff'
font.save('assets/poem.woff')
