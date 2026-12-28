from scipy.spatial import ConvexHull
"""Membuat tokoh game dari aset MakeHuman (CC0). Pakai: python bake_orang.py <folder mh> <folder keluaran> <nama tokoh>
Folder mh berisi: sys/ (isi makehuman_system_assets_cc0.zip) dan repo/ (github makehumancommunity/makehuman)."""
import sys,json,glob,os
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,gaussian_filter1d,maximum_filter
from scipy.spatial import cKDTree
MH,OUT,NAMA=sys.argv[1:4]
D=MH+'/repo/makehuman/data/';SY=MH+'/sys/'
KULIT,BAJU,CELANA,SEPATU,MATA,RAMBUT,KAIN,KAIN2=range(8)
CH={
 'pemain':dict(g='male',tua=.1,gemuk=.05,otot=.25,skin='young_asian_male/young_lightskinned_male_diffuse3',baju='male_casualsuit06',sepatu='shoes05',rambut='short04',alis='eyebrow001',topi='cap',celemek=1,muka={'head/head-oval':.5,'nose/nose-width2-incr':.3}),
 'bayu':dict(g='male',tua=.05,gemuk=-.25,otot=.1,skin='young_asian_male/young_lightskinned_male_diffuse3',baju='male_casualsuit04',sepatu='shoes06',rambut='short02',alis='eyebrow002',muka={'head/head-rectangular':.6,'nose/nose-scale-horiz-incr':.4,'chin/chin-width-incr':.4}),
 'darto':dict(g='male',tua=.45,gemuk=.65,otot=-.1,skin='middleage_asian_male/middleage_lightskinned_male_diffuse2',baju='male_casualsuit03',sepatu='shoes03',rambut='short04',alis='eyebrow003',muka={'head/head-round':.7,'nose/nose-volume-incr':.5,'head/head-fat-incr':.4}),
 'haji':dict(g='male',tua=.85,gemuk=.1,otot=-.2,skin='old_asian_male/old_lightskinned_male_diffuse2',baju='male_casualsuit01',sepatu='shoes03',rambut='short04',alis='eyebrow003',topi='peci',muka={'head/head-square':.4,'nose/nose-hump-incr':.4}),
 'rizal':dict(g='male',tua=.15,gemuk=.15,otot=.35,skin='middleage_asian_male/middleage_lightskinned_male_diffuse2',baju='male_casualsuit02',sepatu='shoes05',rambut='short01',alis='eyebrow002',muka={'head/head-diamond':.5,'nose/nose-width3-incr':.5}),
 'lia':dict(g='female',tua=.05,gemuk=-.2,otot=0,skin='young_asian_female/young_lightskinned_female_diffuse3',baju='female_casualsuit01',sepatu='shoes06',rambut='ponytail01',alis='eyebrow005',muka={'head/head-oval':.6}),
 'sari':dict(g='female',tua=.08,gemuk=0,otot=0,skin='young_asian_female/young_lightskinned_female_diffuse3',baju='male_casualsuit02',sepatu='shoes04',rambut=None,alis='eyebrow006',hijab=1,rok=1,muka={'head/head-round':.5,'mouth/mouth-scale-horiz-incr':.3}),
 'ratna':dict(g='female',tua=.42,gemuk=.6,otot=-.1,skin='middleage_asian_female/middleage_lightskinned_female_diffuse2',baju='male_casualsuit03',sepatu='shoes03',rambut=None,alis='eyebrow007',hijab=1,rok=1,muka={'head/head-round':.8,'nose/nose-width2-incr':.4,'head/head-fat-incr':.4}),
}[NAMA]

# ---------- bentuk tubuh ----------
def obj(p):
    v,t,f,g=[],[],[],''
    for l in open(p,encoding='utf8',errors='ignore'):
        a=l.split()
        if not a:continue
        if a[0]=='v':v.append(a[1:4])
        elif a[0]=='vt':t.append(a[1:3])
        elif a[0]=='g':g=a[1]
        elif a[0]=='f':
            q=[[int(i or 0)-1 for i in (s+'/').split('/')[:2]] for s in a[1:]];f.append((g,q))
    return np.array(v,float),np.array(t,float),f
base,bt,bf=obj(D+'3dobjs/base.obj');NB=len(base)
def target(n,w):
    p=D+'targets/'+n+'.target'
    if not os.path.exists(p):print('tidak ada',n);return
    for l in open(p,encoding='utf8',errors='ignore'):
        if l[0]!='#' and l.strip():a=l.split();base[int(a[0])]+=np.array(a[1:4],float)*w
c=CH;g=c['g'];o=c['tua']
def bobot(x,n):
    r={'average'+n:1-abs(x)};r[('max' if x>0 else 'min')+n]=abs(x);return r
for umur,wu in(('young',1-o),('old',o)):
    if wu<=0:continue
    for ras,wr in(('asian',.78),('african',.22)):target(f'macrodetails/{ras}-{g}-{umur}',wu*wr)
    for m,wm in bobot(c['otot'],'muscle').items():
        for b,wb in bobot(c['gemuk'],'weight').items():
            if wm*wb>0:
                target(f'macrodetails/universal-{g}-{umur}-{m}-{b}',wu*wm*wb)
for n,w in {**c['muka'],'mouth/mouth-angles-up':.55,'mouth/mouth-laugh-lines-in':.2}.items():target(n,w)

# ---------- tulang ringkas ----------
rig=json.load(open(D+'rigs/default.mhskel'));B=rig['bones'];W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
BN=['pinggul','perut','dada','leher','kepala','rahang','kelopak']+[n+s for s in'ab' for n in('bahu','la','sa','tangan','j1','j2','pa','ba','kaki','jari')]
IND={'perut':'pinggul','dada':'perut','leher':'dada','kepala':'leher','rahang':'kepala','kelopak':'kepala'}
for s in'ab':IND.update({'bahu'+s:'dada','la'+s:'bahu'+s,'sa'+s:'la'+s,'tangan'+s:'sa'+s,'j1'+s:'tangan'+s,'j2'+s:'j1'+s,'pa'+s:'pinggul','ba'+s:'pa'+s,'kaki'+s:'ba'+s,'jari'+s:'kaki'+s})
def peta(b):
    n=b
    while n:
        s='a' if n.endswith('.L') else 'b';k=n.split('.')[0]
        if k=='root':return'pinggul'
        if k in('spine05','spine04','spine03'):return'perut'
        if k in('spine02','spine01'):return'dada'
        if k.startswith('neck'):return'leher'
        if k=='jaw':return'rahang'
        if k=='orbicularis03':return'kelopak'
        if k=='head':return'kepala'
        if k.startswith('pelvis'):return'pinggul'
        for a,z in(('clavicle','bahu'),('shoulder','bahu'),('upperarm','la'),('lowerarm','sa'),('wrist','tangan'),('metacarpal','tangan'),('finger1','tangan'),('upperleg','pa'),('lowerleg','ba'),('foot','kaki'),('toe','jari')):
            if k.startswith(a):return z+s
        if k.startswith('finger'):return('j1' if k.endswith('-1') else 'j2')+s
        n=B[n]['parent']
    return'pinggul'
wb=np.zeros((NB,len(BN)))
for b,l in W.items():
    if l:a=np.array(l);np.add.at(wb,(a[:,0].astype(int),BN.index(peta(b))),a[:,1])
s=wb.sum(1);wb[s==0,0]=1;wb/=wb.sum(1,keepdims=True)
J=lambda b,e='head':base[rig['joints'][B[b][e]]].mean(0)
body=set(i for gg,q in bf if gg=='body' for i,_ in q);bi=np.array(sorted(body))
lantai=base[bi,1].min();tinggi=(base[bi,1].max()-lantai)
SK=(1.70 if g=='male' else 1.60)/tinggi
geser=np.array([0,-lantai,0])
M=lambda p:(np.asarray(p)+geser)*SK
joint={'pinggul':M((J('upperleg01.L')+J('upperleg01.R'))/2),'perut':M(J('spine04')),'dada':M(J('spine02')),'leher':M(J('neck01')),'kepala':M(J('head')),'rahang':M(J('jaw')),'kelopak':M((J('eye.L')+J('eye.R'))/2)}
for s,q in(('a','.L'),('b','.R')):
    joint.update({'bahu'+s:M(J('clavicle'+q)),'la'+s:M(J('upperarm01'+q)),'sa'+s:M(J('lowerarm01'+q)),'tangan'+s:M(J('wrist'+q)),'j1'+s:M((J('finger2-1'+q)+J('finger3-1'+q)+J('finger4-1'+q)+J('finger5-1'+q))/4),'j2'+s:M((J('finger2-2'+q)+J('finger3-2'+q)+J('finger4-2'+q)+J('finger5-2'+q))/4),'pa'+s:M(J('upperleg01'+q)),'ba'+s:M(J('lowerleg01'+q)),'kaki'+s:M(J('foot'+q)),'jari'+s:M(J('toe2-1'+q))})
sumbu={s:(M(J('finger2-1'+q))-M(J('finger5-1'+q))).tolist() for s,q in(('a','.L'),('b','.R'))}

# ---------- atlas 2048 ----------
AT=2048;warna=np.zeros((AT,AT,4),np.float32);warna[...,3]=255;norm=np.zeros((AT,AT,3),np.float32);norm[...]=(128,128,255)
buka=lambda p,m='RGBA',s=None:np.asarray((lambda im:im.resize(s,Image.LANCZOS) if s else im)(Image.open(p).convert(m)),np.float32)
def tempel(a,x,y,im):h,w=im.shape[:2];a[y:y+h,x:x+w,:im.shape[2]]=im
def tinggi2normal(h,k):
    gx=np.gradient(h,axis=1)*k;gy=np.gradient(h,axis=0)*k;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);return n*127.5+127.5
SEL={'baju':(0,0,1024,1024),'badan':(0,1024,1024,1024),'muka':(1024,0,758,1454),'rambut':(1024,1454,594,594),'sepatu':(1618,1454,430,430),'mata':(1784,0,256,256),'alis':(1784,260,256,128),'bulu':(1784,392,256,128),'kain':(1784,524,256,256)}
MX0,MY0=1290,330  # sudut potongan wajah pada tekstur kulit 2048
kl=buka(SY+'skins/'+c['skin']+'.png','RGB')
# samakan rona kulit semua tokoh dengan acuan, lalu diwarnai di game
acu=np.array([203,152,122.]);wj=kl[760:1080,1690:1960].reshape(-1,3).mean(0);kl=np.clip(kl*(acu/wj),0,255)
def pori(im,k):l=im.mean(2);return tinggi2normal(l-gaussian_filter(l,5),k)
mk=kl[MY0:MY0+1454,MX0:MX0+758];tempel(warna,1024,0,mk);tempel(norm,1024,0,pori(mk,.035))
kc=np.asarray(Image.fromarray(kl.astype(np.uint8)).resize((1024,1024),Image.LANCZOS),np.float32);tempel(warna,0,1024,kc);tempel(norm,0,1024,pori(kc,.04))
P_=SY+'clothes/'+c['baju']+'/'+c['baju'];bj=buka(P_+'_diffuse.png','RGB',(1024,1024));bn=buka(P_+'_normal.png','RGB',(1024,1024))
if os.path.exists(P_+'_ao.png'):ao=buka(P_+'_ao.png','L',(1024,1024))/255;bj*=(.35+.65*ao)[...,None]
yy,xx=np.mgrid[0:1024,0:1024]/1024
kaus={'male_casualsuit04':yy<.395,'male_casualsuit02':(yy<.41)|(xx>.775),'female_casualsuit01':(yy<.425)|((xx>.725)&(yy>.55)),'male_casualsuit06':yy<.435}.get(c['baju'])
if kaus is not None:
    if c['baju']=='male_casualsuit06':buruk=((xx>.42)&(xx<.66)&(yy>.09)&(yy<.23))|((xx>.17)&(xx<.33)&(yy>.09)&(yy<.19))|((xx>.71)&(xx<.76)&(yy>.14)&(yy<.19))
    else:buruk=~((bj[...,2]-bj[...,0]>bj[...,2]*.42)&(bj[...,2]>50));buruk=gaussian_filter(buruk.astype(float),2.5)>.12
    l=bj.mean(2);ok=(~buruk&kaus).astype(float)
    isi=np.zeros_like(l);sisa=np.ones_like(l,bool)
    for sg in(6,18,50,150):
        w=gaussian_filter(ok,sg);v=gaussian_filter(l*ok,sg)/np.maximum(w,1e-6);m=sisa&(w>.05);isi[m]=v[m];sisa&=~m
    rng=np.random.default_rng(3);l=np.where(buruk,isi+rng.normal(0,l[kaus].std()*.12,l.shape),l)
    l=l/np.median(l[ok>0])*205;l=np.clip(205+(l-205)*(1 if c['baju']=='male_casualsuit06' else .75),20,250)
    bj=np.where(kaus[...,None],np.repeat(l[...,None],3,2),bj);bn=np.where((buruk&kaus)[...,None],np.array([128,128,255.]),bn)
tempel(warna,0,0,bj);tempel(norm,0,0,bn)
sp=SY+'clothes/'+c['sepatu']+'/'+c['sepatu'];tempel(warna,1618,1454,buka(sp+'_diffuse.png','RGB',(430,430)))
if os.path.exists(sp+'_normal.png'):tempel(norm,1618,1454,buka(sp+'_normal.png','RGB',(430,430)))
def alfa(p,s):
    im=buka(p,'RGBA',s);a=im[...,3:]/255;w=gaussian_filter(im[...,:3]*a,(9,9,0));q=gaussian_filter(a,(9,9,0));im[...,:3]=np.where(a>.5,im[...,:3],w/np.maximum(q,1e-3)*(q>1e-3)+30*(q<=1e-3));return im
if c['rambut']:
    h=alfa(SY+f"hair/{c['rambut']}/{c['rambut']}_diffuse.png",(594,594));l=h[...,:3].mean(2);md=np.median(l[h[...,3]>200]);h[...,:3]=np.clip(l/md*120,10,250)[...,None];tempel(warna,1024,1454,h);tempel(norm,1024,1454,tinggi2normal(gaussian_filter(l,.7),.02))
else:warna[1454:,1024:1618,3]=0
e=buka(SY+'eyes/materials/brown_eye.png','RGB',(256,256));e[...,:3]=np.clip(e*np.array([.92,.9,.9]),0,255)
ir=(e[...,0]-e[...,2]>45)[...,None];e=np.where(ir,e*np.array([.62,.75,.8]),e);tempel(warna,1784,0,e)
warna[260:520,1784:2040,3]=0
al=alfa(SY+f"eyebrows/{c['alis']}/{c['alis']}.png",(256,256));tempel(warna,1784,260,np.asarray(Image.fromarray(al.astype(np.uint8)).resize((256,128),Image.LANCZOS)))
bl=alfa(SY+'eyelashes/eyelashes0'+('2' if g=='female' else '1')+'/eyelashes0'+('2' if g=='female' else '1')+'.png',(256,128));tempel(warna,1784,392,bl)
kx,ky=np.meshgrid(np.arange(256),np.arange(256));an=np.sin(kx*np.pi/2)*np.sin(ky*np.pi/2);rng=np.random.default_rng(1);kn=228+an*9+gaussian_filter(rng.normal(0,1,(256,256)),(.6,6))*18
tempel(warna,1784,524,np.repeat(kn[...,None],3,2));tempel(norm,1784,524,tinggi2normal(an+gaussian_filter(rng.normal(0,1,(256,256)),1)*.8,.35))
def uvsel(uv,n):
    x,y,w,h=SEL[n];u=np.clip(uv,0.002,.998);return np.column_stack([(x+u[:,0]*w)/AT,1-(y+(1-u[:,1])*h)/AT])

# ---------- kumpulan mesh ----------
VP,VU,VW,VR,FO,FA=[],[],[],[],[],[];nv=0
hapus=np.zeros(NB,bool)
def tambah(pos,uv,w,reg,tri,alpha=False):
    global nv
    VP.append(pos);VU.append(uv);VW.append(w);VR.append(np.full(len(pos),reg) if np.isscalar(reg) else reg);(FA if alpha else FO).append(np.asarray(tri)+nv);nv+=len(pos)
def sudut(faces):  # pecah per pasangan (titik, uv)
    ids={};tri=[]
    for q in faces:
        k=[ids.setdefault(tuple(a),len(ids)) for a in q]
        for i in range(1,len(k)-1):tri.append((k[0],k[i],k[i+1]))
    return np.array(list(ids.keys())),np.array(tri)
def pakaian(p,clo=None):
    clo=clo or p+'.mhclo';L=open(clo,encoding='utf8',errors='ignore').read().split('\n');sc=np.ones(3);mode='';V=[]
    for l in L:
        a=l.split()
        if not a or a[0][0]=='#':continue
        if a[0] in('x_scale','y_scale','z_scale'):sc['xyz'.index(a[0][0])]=abs(base[int(a[1])]['xyz'.index(a[0][0])]-base[int(a[2])]['xyz'.index(a[0][0])])/float(a[3]);continue
        if a[0]=='verts':mode='v';continue
        if a[0]=='delete_verts':mode='d';continue
        if mode=='v' and a[0].lstrip('-').isdigit():V.append(a);continue
        if mode=='d':
            t=[x for x in a];i=0
            while i<len(t):
                if i+2<len(t) and t[i+1]=='-':hapus[int(t[i]):int(t[i+2])+1]=True;i+=3
                else:hapus[int(t[i])]=True;i+=1
    P0,W0=[],[]
    for a in V:
        if len(a)==1:i=int(a[0]);P0.append(base[i]);W0.append(wb[i])
        else:
            i=[int(x) for x in a[:3]];w=np.array(a[3:6],float);d=np.array(a[6:9],float) if len(a)>=9 else 0;P0.append(w@base[i]+d*sc);ww=np.clip(w,0,None)@wb[i];W0.append(ww/ww.sum())
    ob=[l.split()[1] for l in L if l.startswith('obj_file')][0];v,t,f=obj(os.path.dirname(clo)+'/'+ob);return M(np.array(P0)),np.array(W0),t,[q for _,q in f]
def pasang(p,sel,reg,alpha=False,saring=None,clo=None,fuv=None,ubah=None):
    pp,ww,t,f=pakaian(p,clo)
    if ubah is not None:pp=ubah(pp)
    if saring is not None:f=[q for q in f if saring(pp[[i for i,_ in q]])]
    if fuv is not None:f=[q for q in f if fuv(t[[j for _,j in q]])]
    k,tri=sudut(f);uv=t[k[:,1]];r=reg(uv) if callable(reg) else reg;tambah(pp[k[:,0]],uvsel(uv,sel),ww[k[:,0]],r,tri,alpha);return pp,tri
def rbaju(uv):
    x,y=uv[:,0],1-uv[:,1]
    if kaus is not None:return np.where(kaus[np.clip((y*1024).astype(int),0,1023),np.clip((x*1024).astype(int),0,1023)],BAJU,CELANA)
    if c['baju']=='male_casualsuit03':return np.where((y<.6)&(x>.05)&(x<.83)&~((x<.12)&(y>.25))&~((x>.42)&(x<.46)&(y>.25)),CELANA,BAJU)
    return np.where((x>.36)&(x<.71),CELANA,BAJU)
mkepala=base[bi,1].max();eye=joint['kelopak'];ytop=M([0,mkepala,0])[1];tk=ytop-eye[1]
yring=eye[1]+tk*(.46 if c.get('topi')=='cap' else .50)
pasang(P_,'baju',rbaju);pasang(sp,'sepatu',SEPATU,saring=lambda p:p[:,1].min()<.10)
if c['rambut']:pasang(SY+f"hair/{c['rambut']}/{c['rambut']}",'rambut',RAMBUT,True,(lambda p:p[:,1].max()<yring+.004) if c.get('topi') else None)
def alis_ramah(p):
    x=abs(p[:,0]);p=p.copy();p[:,1]+=.0034*np.clip(1-(x-.008)/.03,0,1)-.0012;return p
pasang(SY+f"eyebrows/{c['alis']}/{c['alis']}",'alis',RAMBUT,True,ubah=alis_ramah)
pasang(SY+'eyelashes/eyelashes0'+('2' if g=='female' else '1')+'/eyelashes0'+('2' if g=='female' else '1'),'bulu',RAMBUT,True)
ea=np.asarray(Image.open(SY+'eyes/materials/brown_eye.png').convert('RGBA'))[...,3]
pasang(SY+'eyes/high-poly/high-poly','mata',MATA,fuv=lambda t:ea[np.clip(((1-t[:,1])*1024).astype(int),0,1023),np.clip((t[:,0]*1024).astype(int),0,1023)].min()>128)
# badan: buang yang tertutup baju, wajah memakai potongan resolusi penuh
fs=[q for gg,q in bf if gg=='body' and not all(hapus[i] for i,_ in q)];k,tri=sudut(fs);uv=bt[k[:,1]];px=uv[:,0]*2048;py=(1-uv[:,1])*2048
muka=(px>=MX0)&(px<=MX0+758)&(py>=MY0)&(py<=MY0+1454);ft=muka[tri].all(1);# segitiga campuran dianggap badan
for sel,ix in(('muka',tri[ft]),('badan',tri[~ft])):
    if not len(ix):continue
    u,inv=np.unique(ix,return_inverse=True)
    q=np.column_stack([(1024+px[u]-MX0)/AT,1-(py[u]-MY0)/AT]) if sel=='muka' else uvsel(uv[u],'badan')
    tambah(M(base[k[u,0]]),q,wb[k[u,0]],KULIT,inv.reshape(-1,3))

# ---------- kain hasil hitungan: hijab, rok, celemek, topi ----------
AP=np.vstack(VP);AW=np.vstack(VW);AF=np.vstack(FO);lengan=AW[:,[BN.index(n+s) for s in'ab' for n in('la','sa','tangan','j1','j2')]].sum(1)
def sinar(org,arah,saring):
    # sinar dari sumbu tegak yang sama hanya mungkin mengenai segitiga yang memotong bidang arahnya
    T=AF[saring[AF].all(1)];R=np.zeros(len(org));hz=np.hypot(arah[:,0],arah[:,2])+1e-12;ux,uz=arah[:,0]/hz,arah[:,2]/hz
    kunci=np.round(np.column_stack([ux,uz,ux*org[:,2]-uz*org[:,0]]),6);_,grup=np.unique(kunci,axis=0,return_inverse=True);grup=grup.reshape(-1);xz=AP[T][:,:,[0,2]]
    for g_ in range(grup.max()+1):
        I=np.where(grup==g_)[0];i0=I[0];s=(xz[...,0]-org[i0,0])*uz[i0]-(xz[...,1]-org[i0,2])*ux[i0];t_=T[(s.min(1)<=1e-5)&(s.max(1)>=-1e-5)]
        if not len(t_):continue
        a=AP[t_[:,0]];e1=AP[t_[:,1]]-a;e2=AP[t_[:,2]]-a;O=org[I][:,None];d=np.broadcast_to(arah[I][:,None],(len(I),len(a),3))
        h_=np.cross(d,e2[None]);det=(h_*e1).sum(2);det=np.where(abs(det)<1e-12,1e-12,det);s_=O-a[None];u=(s_*h_).sum(2)/det;q=np.cross(s_,e1[None]);v=(d*q).sum(2)/det;t=(q*e2).sum(2)/det
        R[I]=np.where((u>=-1e-4)&(v>=-1e-4)&(u+v<=1.0001)&(t>0),t,0).max(1)
    return R
def bobot_dekat(p,saring=None):
    ix=np.arange(len(AP)) if saring is None else np.where(saring)[0];d,i=cKDTree(AP[ix]).query(p,k=6);w=1/(d+.004);w/=w.sum(1,keepdims=True);return(AW[ix[i]]*w[...,None]).sum(1)
def kisi(P2,W2,reg,tutup=True,buang=None,ulang=6):
    if tutup:
        P2=np.concatenate([P2,P2[:,:1]],1);W2=np.concatenate([W2,W2[:,:1]],1);buang=None if buang is None else np.concatenate([buang,buang[:,:1]],1);tutup=False
    n,m=P2.shape[:2];tri=[]
    for i in range(n-1):
        for j in range(m if tutup else m-1):
            a,b,c1,d=i*m+j,i*m+(j+1)%m,(i+1)*m+j,(i+1)*m+(j+1)%m
            if buang is not None and buang.reshape(-1)[[a,b,c1,d]].any():continue
            tri+=[(a,c1,b),(b,c1,d)]
    p=P2.reshape(-1,3);u=np.column_stack([np.tile(np.abs(np.linspace(-1,1,m)*ulang)%1 if False else (np.linspace(0,ulang,m)%2),n),np.repeat(np.linspace(0,ulang,n)%2,m)]);u=np.where(u>1,2-u,u);tambah(p,uvsel(u,'kain'),W2.reshape(-1,len(BN)),reg,np.array(tri))
def tirai(ys,th,cx,cz,saring,jeda,susut,lipat,kn=11,bawah0=0,halus=1.5,batas=None):
    dr=np.column_stack([np.sin(th),0*th,np.cos(th)]);R=np.array([sinar(np.tile([cx,y,cz],(len(th),1)),dr,saring) for y in ys]);R=np.where(R>0,R,np.nan)
    for i in range(len(R)):
        m=np.isnan(R[i])
        if m.all():R[i]=R[i-1] if i else .08
        elif m.any():R[i,m]=np.interp(np.where(m)[0],np.where(~m)[0],R[i,~m])
    penuh=len(th)>1 and abs((th[-1]-th[0])%(2*np.pi))>5
    if batas:R=np.minimum(R,batas/np.maximum(abs(np.sin(th)),.05))
    asli=R+jeda;R=asli.copy()
    for i in range(1,len(R)):R[i]=np.maximum(R[i],R[i-1]-susut*abs(ys[i]-ys[i-1]))
    md=('nearest','wrap' if penuh else 'nearest');R=gaussian_filter(maximum_filter(R,(3,3),mode=md),(halus,2.5),mode=md)
    f=np.clip((np.arange(len(ys))/len(ys)-bawah0)/(1-bawah0),0,1)[:,None]**1.3
    R+=f*lipat*(1+np.sin(th*kn+f*1.2)*.75+np.sin(th*(kn*1.7)+2+f*2)*.4)
    return np.stack([cx+R*np.sin(th),np.repeat(np.array(ys)[:,None],len(th),1),cz+R*np.cos(th)],2)
AN=np.zeros_like(AP);_n=np.cross(AP[AF[:,1]]-AP[AF[:,0]],AP[AF[:,2]]-AP[AF[:,0]])
for i in range(3):np.add.at(AN,AF[:,i],_n)
AN/=np.maximum(np.linalg.norm(AN,axis=1,keepdims=True),1e-9)
def lega(P2,mask,jarak,ulang=4,bungkus=True):  # dorong kain keluar dari badan, lalu haluskan
    ix=np.where(mask)[0];kd=cKDTree(AP[ix])
    for u in range(ulang):
        q=P2.reshape(-1,3);_,i=kd.query(q,k=4);s=((q[:,None]-AP[ix[i]])*AN[ix[i]]).sum(2).min(1);n=AN[ix[i]].mean(1);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);q=q+n*np.clip(jarak-s,0,.03)[:,None];P2=q.reshape(P2.shape)
        if u<ulang-1:P2=gaussian_filter(P2,(1.3,1.3,0),mode=('nearest','wrap' if bungkus else 'nearest','nearest'))
    return P2
def tegang(P2,cz):  # kain yang tergantung menjembatani lekuk badan: selubung cembung tiap baris, lalu dihaluskan
    P2=P2.copy();n,m=P2.shape[:2];R=np.zeros((n,m));t=np.arctan2(P2[...,0],P2[...,2]-cz)
    for i in range(n):
        q=P2[i][:,[0,2]]-[0,cz];h=q[ConvexHull(q).vertices];e=np.roll(h,-1,0)-h;d=np.column_stack([np.sin(t[i]),np.cos(t[i])])
        det=d[:,None,0]*e[None,:,1]-d[:,None,1]*e[None,:,0];det=np.where(abs(det)<1e-12,1e-12,det)
        r=(h[None,:,0]*e[None,:,1]-h[None,:,1]*e[None,:,0])/det;u=(h[None,:,0]*d[:,None,1]-h[None,:,1]*d[:,None,0])/det
        R[i]=np.where((u>=-1e-6)&(u<=1+1e-6)&(r>0),r,0).max(1)
    for i in range(1,n):R[i]=np.maximum(R[i],R[i-1]-.0004)
    R=gaussian_filter(R,(2.2,3.5),mode=('nearest','wrap'));P2[...,0]=R*np.sin(t);P2[...,2]=cz+R*np.cos(t);return P2
kepala=joint['kepala'];cz=eye[2]-.085
if c.get('hijab'):
    th=np.linspace(np.pi,3*np.pi,96,endpoint=False);yc=eye[1]+.02;el=np.linspace(np.pi/2*.985,0,20)
    org=np.tile([0,yc,cz],(len(el)*96,1));dr=np.array([[np.cos(a)*np.sin(t),np.sin(a),np.cos(a)*np.cos(t)] for a in el for t in th]);r=sinar(org,dr,lengan<.4).reshape(len(el),96);r=np.maximum(gaussian_filter(r,(1.5,3),mode=('nearest','wrap')),r)+.009
    atas=np.array([0,yc,cz])+dr.reshape(len(el),96,3)*r[...,None]
    ys=np.linspace(yc-.012,joint['laa'][1]-.15,48);bahu=abs(AP[:,0])<joint['laa'][0]+.11;bawah=tirai(ys,th,0,cz,bahu,.010,.04,0,9,.45,2.2,joint['laa'][0]+.05)
    # hanya permukaan yang menghadap keluar: sisi dalam kerah tidak boleh ikut mendorong kain
    keluar=(AN[:,0]*AP[:,0]+AN[:,2]*(AP[:,2]-cz))/np.maximum(np.hypot(AP[:,0],AP[:,2]-cz),1e-6)+np.maximum(AN[:,1],0)>.25
    dada=bahu&keluar&(AP[:,1]<eye[1]-.095);bawah[8:]=lega(bawah[8:],dada,.011,5);bawah=tegang(bawah,cz);bawah[8:]=lega(bawah[8:],dada,.009,2)
    fl=np.clip((np.arange(48)/48-.4)/.6,0,1)[:,None]**1.3*(.010+.010*np.sin(th*9+.6)+.005*np.sin(th*15+2));bawah[...,0]+=fl*np.sin(th);bawah[...,2]+=fl*np.cos(th)
    P2=np.vstack([atas,bawah]);ch=joint['rahang'];dagu=AP[(AW[:,BN.index('rahang')]>.6)&(abs(AP[:,0])<.02)][:,1].min()
    ya,yb=eye[1]+tk*.42,dagu-.004;oy,ob=(ya+yb)/2,(ya+yb)/2-yb;oa=.066
    f=((P2[...,0]/oa)**2+((P2[...,1]-oy)/ob)**2<1)&(P2[...,2]>cz+.02)
    # tarik titik di tepi lubang ke garis oval
    d=np.sqrt((P2[...,0]/oa)**2+((P2[...,1]-oy)/ob)**2);dpn=P2[...,2]>cz+.02;tepi=dpn&(d>=1)&(d<1.22);P2[tepi,0]/=d[tepi];P2[tepi,1]=oy+(P2[tepi,1]-oy)/d[tepi];TEPI=tepi
    a=np.linspace(0,2*np.pi,72,endpoint=False);q=np.column_stack([oa*np.sin(a),oy+ob*np.cos(a)])
    kd=cKDTree(AP[lengan<.4][:,:2]);dp=AP[lengan<.4];zz=np.array([dp[kd.query_ball_point(p*[.96,1],.011),2].max(initial=cz+.03) for p in q]);zz=gaussian_filter1d(zz,2.5,mode='wrap')+.003;ring=np.column_stack([q,zz])
    ang=np.arctan2(P2[TEPI,0]/oa,(P2[TEPI,1]-oy)/ob)%(2*np.pi);P2[TEPI,2]=np.interp(ang,a,zz,period=2*np.pi)
    w=bobot_dekat(P2.reshape(-1,3),bahu).reshape(*P2.shape[:2],-1)
    for s in'ab':w[...,BN.index('bahu'+s)]+=w[...,BN.index('la'+s)]*.65;w[...,BN.index('la'+s)]*=.35
    w=gaussian_filter(w,(2,2,0),mode=('nearest','wrap','nearest'))
    for n in('rahang','kelopak'):w[...,BN.index('kepala')]+=w[...,BN.index(n)];w[...,BN.index(n)]=0
    kisi(P2,w/w.sum(2,keepdims=True),KAIN,True,f,8)
    # lipatan tepi (ciput) mengikuti wajah
    out=[]
    for t in np.linspace(0,2*np.pi,9):out.append(ring+np.column_stack([np.sin(a)*np.cos(t)*.0065,np.cos(a)*np.cos(t)*.0065,np.sin(t)*.0065*np.ones(72)]))
    wr=np.zeros((9,72,len(BN)));wr[...,BN.index('kepala')]=1;kisi(np.array(out),wr,KAIN,True,None,8)
if c.get('rok'):
    th=np.linspace(np.pi,3*np.pi,80,endpoint=False);ys=np.linspace(joint['perut'][1]-.005,.085,40);P2=tirai(ys,th,0,joint['pinggul'][2]+.01,lengan<.05,.012,.05,.013,10,.12,1.5)
    w=bobot_dekat(P2.reshape(-1,3),lengan<.05).reshape(40,80,-1);w=gaussian_filter(w,(1,5,0),mode=('nearest','wrap','nearest'));kisi(P2,w/w.sum(2,keepdims=True),KAIN2,True,None,10)
if c.get('celemek'):
    th=np.linspace(-1.75,1.75,48);ys=np.linspace(joint['perut'][1]+.02,joint['baa'][1]+.12,30);P2=tirai(ys,th,0,joint['pinggul'][2]+.01,lengan<.05,.012,.03,.005,7,.2,1.2);P2[:2]+= (P2[:2]-np.array([0,0,joint['pinggul'][2]]))*np.array([.02,0,.02])
    w=bobot_dekat(P2.reshape(-1,3),lengan<.05).reshape(30,48,-1);w=gaussian_filter(w,(1,3,0),mode='nearest');kisi(P2,w/w.sum(2,keepdims=True),KAIN2,False,None,8)
if c.get('topi'):
    th=np.linspace(0,2*np.pi,64,endpoint=False);kw=np.zeros(len(BN));kw[BN.index('kepala')]=1
    dr=np.column_stack([np.sin(th),0*th,np.cos(th)]);cy=yring;miring=lambda z:(z-cz)*(.10 if c['topi']=='cap' else -.02)
    r=gaussian_filter1d(sinar(np.tile([0,cy,cz],(64,1)),dr,lengan<.4),2,mode='wrap')+.011
    if c['topi']=='cap':
        T=ytop+.022-cy;rows=[]
        for t in np.linspace(0,1,16):
            s_=np.cos(t*np.pi/2)**.62;y=cy-.012+(T+.012)*np.sin(t*np.pi/2);rows.append(np.column_stack([r*s_*dr[:,0],y+miring(cz+r*s_*dr[:,2]),cz+r*s_*dr[:,2]]))
        P2=np.array(rows)[::-1];kisi(P2,np.tile(kw,(16,64,1)),KAIN,True,None,6)
        tv=np.linspace(-1.05,1.05,28);rv=np.interp(tv,th,r,period=2*np.pi);vis=[]
        for lap,yo in((0,.0015),(1,-.0025)):
            V=[]
            for q in np.linspace(0,1,7):
                pj=rv+.074*q*np.sqrt(np.clip(np.cos(tv*1.45),0,1))+.001;x=pj*np.sin(tv);z=cz+pj*np.cos(tv);V.append(np.column_stack([x,cy-.010+miring(z)-.012*q-(x/.08)**2*.012*(.4+.6*q)+yo,z]))
            V=np.array(V);kisi(V if lap==0 else V[:,::-1],np.tile(kw,(7,28,1)),KAIN,False,None,3)
    else:
        rows=[];TT=.098
        for t,s_ in((0,1.0),(.03,1.012),(.35,1.0),(.7,.985),(.96,.965),(1,.94),(1.0,.6),(1.0,.02)):rows.append(np.column_stack([r*s_*dr[:,0],np.full(64,cy-.006+t*TT)+miring(cz+r*s_*dr[:,2]),cz+r*s_*dr[:,2]]))
        kisi(np.array(rows)[::-1],np.tile(kw,(len(rows),64,1)),KAIN,True,None,6)

if c.get('hijab'):
    V0=np.vstack(VP);hem=joint['laa'][1]-.15;dg=AP[(AW[:,BN.index('rahang')]>.6)&(abs(AP[:,0])<.02)][:,1].min();R0=np.concatenate(VR)
    tt=(R0<=CELANA)&(V0[:,1]>hem+.05)&(V0[:,1]<dg-.035)&(abs(V0[:,0])<joint['laa'][0]+.012);FO=[f[~tt[f].all(1)] for f in FO]
# ---------- tulis ----------
V=np.vstack(VP);U=np.vstack(VU);W_=np.vstack(VW);R_=np.concatenate(VR);Fo=np.vstack(FO);Fa=np.vstack(FA)
_,inv=np.unique(np.round(V,5),axis=0,return_inverse=True);inv=inv.reshape(-1);N=np.zeros((inv.max()+1,3))
for F in(Fo,Fa):
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for i in range(3):np.add.at(N,inv[F[:,i]],fn)
N=N[inv];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
ix=np.argsort(-W_,1)[:,:4];w=np.take_along_axis(W_,ix,1);w/=w.sum(1,keepdims=True);wi=np.round(w*255).astype(int);wi[:,0]+=255-wi.sum(1)
os.makedirs(OUT,exist_ok=True);pre=OUT+'/'+NAMA
np.savez(pre+'.npz',P=np.round(V*15000).clip(-32767,32767).astype('<i2'),N=np.round(N*127).astype('i1'),U=np.round(U*65535).clip(0,65535).astype('<u2'),I=ix.astype('u1'),W=wi.astype('u1'),R=R_.astype('u1'))
for n,a,t in(('P',np.round(V*15000),'<i2'),('N',np.round(N*127),'i1'),('U',(np.round(U*65535)).clip(0,65535),'<u2'),('I',ix,'u1'),('W',wi,'u1'),('R',R_,'u1'),('Fo',Fo,'<u4'),('Fa',Fa,'<u4'),('Pf',V,'<f4')):a.astype(t).tofile(pre+'.'+n)
json.dump(dict(nama=NAMA,g=g,nv=len(V),tulang=[[n,IND.get(n),[round(float(x),5) for x in joint[n]]] for n in BN],sumbu=sumbu,tinggi=float(ytop),mata=[float(x) for x in eye]),open(pre+'.json','w'))
Image.fromarray(warna.clip(0,255).astype(np.uint8),'RGBA').save(pre+'.webp',quality=82,alpha_quality=80,method=4)
Image.fromarray(norm.clip(0,255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(pre+'_n.webp',quality=84,method=4)
print(NAMA,'titik',len(V),'segitiga',len(Fo),len(Fa),'KB',os.path.getsize(pre+'.webp')//1024,os.path.getsize(pre+'_n.webp')//1024)
