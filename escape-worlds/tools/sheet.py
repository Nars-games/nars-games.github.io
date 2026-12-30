import sys;from PIL import Image
o=sys.argv[1];n=int(sys.argv[2]);fs=sys.argv[3:];im=[Image.open(f) for f in fs];w=max(i.width for i in im);h=max(i.height for i in im);r=-(-len(im)//n);s=Image.new('RGB',(w*n,h*r))
for k,i in enumerate(im):s.paste(i,(k%n*w,k//n*h))
s.save(o,quality=88)
