"""Pati köpeklerinde kulak, kuyruk ve gövde çizgisini aynı köpeğin baş çizgisinin kalınlığına getirir.
Yeni çizim yapmaz: var olan siyah çizgi, silüetin içine doğru kalınlaşır; boy ve dış hat değişmez.
Köpek başına ayrı dosya yazar (bulut-dik-cizgi.png gibi); pati-yeni/parcalar.js önce onu arar.
Kalınlık ekrandaki gerçek ölçüyle bulunur: kutular pati-yeni/kopek-tipleri.css içinden okunur.
Kullanım: python -I scripts/pati-kopek-konturu.py
"""
import os,re
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as N
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIZ=os.path.join(KOK,'assets','pati-yeni','kopek','cizim');ADIM=os.path.join(KOK,'assets','pati-yeni','adim')
Z=3                                                   # çalışma büyüklüğü: 1000 birimlik gövdenin üç katı
BAS=dict(findik=13,bulut=12.7,tarcin=12.1,zeytin=12.4,pamuk=12.2,golge=11.9)   # başların ölçülen dış çizgisi
KOYU,SIYAH=(32,19,16),(11,11,11);KENDI=('zeytin','pamuk','golge')
css=open(os.path.join(KOK,'pati-yeni','kopek-tipleri.css'),encoding='utf-8').read()
def kutular(t):
    d={'beden-w':48,'beden-h':43,'kuyruk-w':25,'kuyruk-h':29,'sarkik-w':21,'sarkik-h':33,'dik-w':22,'dik-h':24}
    for b in re.findall(r'\.kopek\.kopek-'+t+r'\{([^}]*)\}',css):
        for k,v in re.findall(r'--([a-z-]+):([\d.]+)%',b):d[k]=float(v)
    return d
def oku(yol):return np.asarray(Image.open(yol).convert('RGBA')).astype(np.float32)
def uzak(m):return cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5)
def kalin(S,I,hedef,ic=.5):
    """S silüet, I çizgi. Dış çizgi yalnız zaten çizgi olan kenarda, içeri doğru; iç çizgi iki yana eşit kalınlaşır."""
    ic_uzak=uzak(~S);kenar=S&(ic_uzak<=1.5);cizgili=kenar&(uzak(I)<=1.5)
    var=float(np.median(uzak(S&~I)[cizgili&I]))/Z;d=max(0,hedef-var)*Z
    if d<Z*.4:return var,None
    m=I|(S&(uzak(cizgili)<=hedef*Z-1))|(S&(uzak(I)<=d*ic))
    return var,((cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6)>.5)&S).astype(np.float32)
def buyut(a,sz):return cv2.resize(a.astype(np.float32),sz,interpolation=cv2.INTER_CUBIC)
def kucult(a,wh):return cv2.resize(cv2.GaussianBlur(a,(0,0),.8),wh,interpolation=cv2.INTER_AREA)
def parca(ad,cik,w,h,hedef,renk):
    a=oku(os.path.join(CIZ,ad+'-cizgi.png'));H,W=a.shape[:2];sz=(round(w*10*Z),round(h*10*Z));al=a[...,3]/255
    tam=1-(1-al)*np.prod([1-oku(os.path.join(CIZ,ad+'-'+k+'.png'))[...,3]/255 for k in ('tuy','acik')],0)
    S=np.pad(N.binary_fill_holes(buyut(tam,sz)>.5),4)[4:-4,4:-4];S[[0,-1]]=False;S[:,[0,-1]]=False
    I=(buyut(al*np.clip((95-a[...,:3]@np.array([.299,.587,.114],np.float32))/45,0,1),sz)>.5)&S
    var,m=kalin(S,I,hedef)
    if m is None:u=np.zeros((H,W),np.float32)
    else:u=np.minimum(kucult(m,(W,H)),tam)
    A=u+al*(1-u);C=(np.array(renk,np.float32)*u[...,None]+a[...,:3]*(al*(1-u))[...,None])/np.maximum(A,1e-4)[...,None]
    r=np.zeros((H,W,4),np.uint8);r[...,:3]=np.where(A[...,None]>.003,C,renk).round().clip(0,255);r[...,3]=(A*255).round().clip(0,255)
    Image.fromarray(r).save(os.path.join(CIZ,cik+'-cizgi.png'),optimize=True);print(f'{cik:15} {var:.1f} -> {hedef:.1f}')
for t,hd in BAS.items():
    d=kutular(t);oz=t in KENDI;renk=SIYAH if oz else KOYU
    parca((t+'-' if oz else '')+'govde',t+'-govde',d['beden-w'],d['beden-h'],hd*.95,renk)
    for n in ('sarkik','dik'):parca(n,t+'-'+n,d[n+'-w'],d[n+'-h'],hd,renk)
    parca('uzun',t+'-uzun',d['kuyruk-w'],d['kuyruk-h'],hd*.95,renk)
    parca('kivrik',t+'-kivrik',d['kuyruk-w'],d['kuyruk-w']*1.02,hd*.95,renk)
# yürüyen gövde: tek renk maske
for i in (0,1):
    yol=os.path.join(ADIM,f'kopek-{i}-cizgi.png');c=oku(yol);H,W=c.shape[:2];al=c[...,3]/255;sz=(480*Z,430*Z)
    tam=1-(1-al)*np.prod([1-oku(os.path.join(ADIM,f'kopek-{i}-{k}.png'))[...,3]/255 for k in ('tuy','kulak','acik')],0)
    S=N.binary_fill_holes(buyut(tam,sz)>.5);S[[0,-1]]=False;S[:,[0,-1]]=False;I=(buyut(al,sz)>.5)&S
    var,m=kalin(S,I,11.2,.45)
    if m is not None:
        c[...,3]=np.maximum(np.minimum(kucult(m,(W,H)),tam),al)*255;Image.fromarray(c.round().clip(0,255).astype(np.uint8)).save(yol,optimize=True)
    print(f'adim {i} {var:.1f}')
