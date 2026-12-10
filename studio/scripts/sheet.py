import sys
from PIL import Image
out=sys.argv[1]; fs=sys.argv[2:]
cols=min(4,len(fs)); rows=(len(fs)+cols-1)//cols
w,h=360,640
W=Image.new('RGB',(w*cols,h*rows))
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGB').resize((w,h)); W.paste(im,((i%cols)*w,(i//cols)*h))
W.save(out)
