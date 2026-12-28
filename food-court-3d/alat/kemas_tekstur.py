# python kemas_tekstur.py <folder ph> <folder keluar>: jpg Poly Haven -> webp. Normal dikemas R=x, G=kasar, B=y
import sys,os,json,glob;from PIL import Image;from concurrent.futures import ThreadPoolExecutor as T
I,O=sys.argv[1:3];os.makedirs(O,exist_ok=True)
def kecil(p,u,m='RGB'):return Image.open(p).convert(m).resize((u,u),Image.LANCZOS)
def nr(n,r,kr,u,o,q=82):
    n=kecil(n,u).split();r=(r.convert('RGB').split()[kr]).resize((u,u),Image.LANCZOS) if r else Image.new('L',(u,u),170);Image.merge('RGB',(n[0],r,n[1])).save(o,quality=q,method=6)
def t(f):
    n=os.path.basename(f)[:-6];kecil(f,1024).save(f'{O}/t_{n}_d.webp',quality=74,method=6);nr(f'{I}/t/{n}_n.jpg',Image.open(f'{I}/t/{n}_r.jpg'),0,1024 if n in('asphalt_02','concrete_pavers_02','interior_tiles') else 512,f'{O}/t_{n}_n.webp')
def m(d):
    n=os.path.basename(d.rstrip('/\\'))
    for f in glob.glob(d+'/textures/*_diff_1k.jpg'):
        b=os.path.basename(f)[:-12]
        if 'rust' in b:continue
        u=512 if n!='covered_car' else 1024;kecil(f,u).save(f'{O}/m_{b}_d.webp',quality=80,method=6)
        g=f.replace('_diff_','_arm_');h=f.replace('_diff_','_rough_');r=Image.open(g) if os.path.exists(g) else Image.open(h);nr(f.replace('_diff_','_nor_gl_'),r,1 if os.path.exists(g) else 0,u,f'{O}/m_{b}_n.webp')
with T(4) as p:list(p.map(t,glob.glob(I+'/t/*_d.jpg')));list(p.map(m,glob.glob(I+'/m/*/')))
