"""Yatan köpeğin öbür renkleri ve desenleri: var olan altı uyku çiziminden boyanır, yeni çizim yapmaz.
Siyah çizgi çizimden olduğu gibi ayrılır (cizgi-<kalip>-<kare>.webp); altına düz renk katı gelir
(<kalip>-<desen>-<tuy>.webp, nefes kareleri yan yana). Desen sınırları da çizimlerden alınır:
alın akı Gölge ile Fındık'ın, lekeler Bulut'un, ağız çevresi Tarçın'ın uyku çiziminden.
Renkler pati-yeni/kopekler.js içindekilerle aynı olmalı; tests/unit/pati-uyku.test.ts denetler.
Kulağı ya da kuyruğu ilk altıdan farklı sekiz biçim (YENI) S43 teslimindendir; yüzleri kaynak köpeğinkiyle aynıdır,
desenleri de ondan taşınır.
Kullanım: python -I scripts/pati-kopek-uyku-renkleri.py [tabaka-kökü] [yeni]   (yeni: yalnız sekiz yeni biçimi yazar)
"""
import os,sys
import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as N
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U=os.path.join(KOK,'assets','pati-yeni','uyku');CIK=os.path.join(U,'renk');S43=os.path.join(KOK,'ekip','uygulama','siparis-2412','S43-kopek-uyku-2');os.makedirs(CIK,exist_ok=True)
B=640;KURK,AGIZ,AK,KULAK,KUYRUK,SIRT,PATI,LEKE,SIRTLEKE,YANAK,IC,BEYAZ=range(1,13)
PALET=[('a76643','6c4638','f5d6b1'),('f5dcaf','bd9267','fff8df'),('adb3c1','626b82','f3f3f6'),('eca777','a7593e','ffead3'),
 ('858995','444852','dfdfdf'),('997363','583c37','f4daca'),('e6b259','91623d','fff1bf'),('55546a','302f42','c5becf')]
KENDI=dict(findik=('f0c78b','9d684b','fff7e6'),bulut=('faf5e9','646873','fffdf4'),tarcin=('d99554','a66d48','ffedcc'),
 zeytin=('795750','513c37','f2c9a2'),pamuk=('f6e7c8','dfc4a1','fff7e7'),golge=('8c96a8','626a80','e7e7eb'))
OZGUN=dict(findik='alacali',bulut='benekli',tarcin='duz',zeytin='duz',pamuk='duz',golge='alacali')
UCU=('findik','bulut','tarcin')   # aynı baş ve gövde; yalnız kulağı ve kuyruğu ayrı
# parça: çizimin birinci karesinde içinden bir nokta. yuz: sol göz altı, sağ göz altı, burun
KALIP=dict(
 findik=dict(dosya=['findik-3'],yuz=[(228,488),(352,425),(316,466)],
  yer={AGIZ:[(237,297)],KURK:[(340,363),(212,429),(400,405)],KULAK:[(456,381),(82,490)],SIRT:[(581,475)],YANAK:[(404,440),(205,517)],KUYRUK:[(468,559)],PATI:[(166,562),(286,568)]}),
 bulut=dict(no=1,percem=(250,160,-.31),yuz=[(150,455),(310,408),(250,446)],
  yer={KURK:[(140,385)],LEKE:[(295,343),(50,454)],KULAK:[(315,215),(74,244)],SIRTLEKE:[(438,332),(565,449)],SIRT:[(494,404)],KUYRUK:[(326,565)],YANAK:[(351,431),(126,492)],PATI:[(212,554),(91,556)]}),
 tarcin=dict(no=2,percem=(250,150,-.12),yuz=[(150,457),(310,415),(250,449)],
  yer={KURK:[(205,338)],KULAK:[(314,226),(75,240)],SIRT:[(484,391)],AGIZ:[(183,487)],YANAK:[(348,438),(123,492)],PATI:[(213,557),(92,558)]}),
 zeytin=dict(no=3,yuz=[(178,452),(322,424),(253,458)],
  yer={KURK:[(233,350)],KULAK:[(420,456),(67,493)],SIRT:[(518,402)],AGIZ:[(201,515)],YANAK:[(341,468),(158,493)],KUYRUK:[(367,564)],PATI:[(150,560),(258,561)]}),
 pamuk=dict(no=4,yuz=[(172,476),(300,468),(235,487)],
  yer={KURK:[(236,405)],KULAK:[(416,451),(68,490)],SIRT:[(532,457),(109,568)],YANAK:[(327,504),(161,519)],PATI:[(177,578),(284,578)]}),
 golge=dict(no=5,yuz=[(152,458),(300,425),(238,461)],
  yer={KULAK:[(238,226),(82,216)],IC:[(278,242),(81,283)],AGIZ:[(177,488)],KURK:[(286,364),(146,399)],SIRT:[(478,555),(431,447)],YANAK:[(344,446),(120,492)],KUYRUK:[(339,565)],PATI:[(96,551),(213,558)]}))
# dolu: siyahın içinde kalan soluk ek yerinin kutusu; soy: yüzün kaynağı; M: kaynağın yüzünden bu çizime (ölçülerek bulundu); bol: çizgisi açık kalan yerde renk sınırı
PATI_UZUN=[[(318,533),(334,551),(341,571),(342,593)]]
YENI={
 'findik-sarkik-kivrik':dict(soy='bulut',M=[[.9218,.0037,50.386],[.0056,.9302,43.617]],
  yer={KURK:[(243,355)],KULAK:[(435,378),(58,474)],SIRT:[(535,411)],YANAK:[(378,445),(169,502)],KUYRUK:[(354,570)],PATI:[(134,562),(248,560)]}),
 'zeytin-dik':dict(soy='zeytin',M=[[1.0008,.0008,-.602],[-.0006,.9999,4.867]],
  bol=[[(171,261),(150,272),(132,288),(116,308),(104,330),(97,352),(94,372)],[(259,241),(290,247),(318,259),(340,277),(358,296),(370,318)]],
  yer={KURK:[(234,355)],KULAK:[(62,250),(150,262),(338,160),(275,235)],IC:[(334,237),(99,280)],SIRT:[(468,396)],AGIZ:[(201,519)],YANAK:[(342,473),(158,498)],KUYRUK:[(378,566)],PATI:[(258,566),(150,565)]}),
 'pamuk-sarkik-uzun':dict(soy='pamuk',M=[[.9995,-.0002,.184],[-.0006,.9992,-28.905]],bol=PATI_UZUN,
  yer={KURK:[(236,376)],KULAK:[(416,422),(68,461)],SIRT:[(544,484),(110,537),(345,540)],YANAK:[(325,475),(160,490)],KUYRUK:[(428,574)],PATI:[(176,548),(284,549)]}),
 'pamuk-dik-uzun':dict(soy='pamuk',M=[[1.0001,0,-.784],[-.002,.9993,-28.634]],bol=PATI_UZUN,
  yer={KURK:[(236,375)],KULAK:[(329,226),(128,240)],IC:[(377,239),(90,268)],SIRT:[(543,484),(112,532),(345,540)],YANAK:[(325,475),(159,490)],KUYRUK:[(427,574)],PATI:[(176,549),(284,549)]}),
 'pamuk-dik-kivrik':dict(soy='pamuk',M=[[1.0024,.0008,-.964],[-.002,.9996,1.258]],bol=[[(318,562),(334,580),(341,600),(342,622)]],
  yer={KURK:[(237,405)],KULAK:[(331,254),(130,272)],IC:[(377,268),(91,298)],SIRT:[(479,418),(113,562)],YANAK:[(325,505),(160,520)],KUYRUK:[(512,584)],PATI:[(177,579),(284,578),(468,602)]}),
 'golge-dik-kivrik':dict(soy='golge',dolu=(296,466,356,532),M=[[.9931,-.0037,2.134],[.0035,.9989,.845]],
  yer={KURK:[(207,360)],KULAK:[(264,183),(82,218)],IC:[(276,244),(81,284)],SIRT:[(544,426)],AGIZ:[(176,490)],YANAK:[(342,447),(122,492)],KUYRUK:[(324,565)],PATI:[(96,551),(211,558)]}),
 'golge-sarkik-uzun':dict(soy='golge',M=[[.912,-.0059,51.683],[.0021,.9262,47.122]],
  yer={KURK:[(239,380)],KULAK:[(397,347),(62,434)],SIRT:[(550,442)],AGIZ:[(209,500)],YANAK:[(365,460),(158,503)],KUYRUK:[(442,557)],PATI:[(135,557),(242,564)]}),
 'golge-sarkik-kivrik':dict(soy='golge',dolu=(314,476,376,542),M=[[.9085,-.008,53.226],[.0032,.9273,46.441]],
  yer={KURK:[(239,380)],KULAK:[(397,347),(62,434)],SIRT:[(551,442)],AGIZ:[(209,500)],YANAK:[(365,460),(158,503)],KUYRUK:[(347,570)],PATI:[(135,557),(242,564)]})}
rgb=lambda s:np.array([int(s[i:i+2],16) for i in (0,2,4)],float)

def ayir(yol,yer,burun,onceki=None,bol=()):
    """Çizimi çizgi saydamlığı ile parça haritasına ayırır."""
    a=np.asarray(Image.open(yol).convert('RGBA').resize((B,B),Image.LANCZOS)).astype(float)
    al=a[...,3]/255;L,n=N.label(al>.5);S=L==1+np.argmax(N.sum(al>.5,L,range(1,n+1)));S=N.binary_fill_holes(S);al=al*N.binary_dilation(S,iterations=2)
    c=a[...,:3];lum=c@[.299,.587,.114];p=N.gaussian_filter(lum,1);gy,gx=np.gradient(p)
    kara=np.median(c[(lum<34)&(al>.98)],0)
    ic=N.binary_erosion((al>.98)&(lum>45),iterations=2)&(abs(gx)+abs(gy)<3)
    kes=np.zeros((B,B),np.uint8)
    for uclar in bol:cv2.polylines(kes,[np.int32(uclar)],False,1,3)
    ic&=kes==0;L,n=N.label(ic)
    et=np.zeros((B,B),np.uint8);dolgu=np.zeros((B,B,3))
    for j in range(1,n+1):
        m=L==j;k=m.sum()
        if k<20:continue
        r=np.median(c[m],0);t=0
        if onceki is None:t=next((t for t,ns in yer.items() for x,y in ns if L[y,x]==j),0)
        else:
            say=np.bincount(onceki[m],minlength=13);t=int(say.argmax())
        yy,xx=np.where(m)
        if k<400 and r.min()>200 and np.hypot(xx.mean()-burun[0],yy.mean()-burun[1])<30:t=BEYAZ
        if not t:continue
        et[m]=t;dolgu[m]=r
    X,Y=np.meshgrid(np.arange(B),np.arange(B));isik=(((X-burun[0])/22)**2+((Y-burun[1])/15)**2<1)&(lum>150)   # burnun ışığı
    et[isik]=BEYAZ;dolgu[isik]=(255,255,255)
    yakin=N.distance_transform_edt(et==0,return_distances=False,return_indices=True)
    tam=et[yakin[0],yakin[1]];d=dolgu[yakin[0],yakin[1]]
    f=d-kara;cizgi=np.clip(((d-c)*f).sum(2)/np.maximum((f*f).sum(2),1),0,1)
    cekirdek=N.binary_dilation(np.abs(c-kara).max(2)<16,iterations=4)
    cizgi=np.clip((cizgi-.06)/.88,0,1)*cekirdek
    for v in {tuple(v) for v in dolgu[et>0]}:cizgi[N.binary_opening(np.abs(c-v).max(2)<14,np.ones((3,3)))]=0
    kenar=al<.98;cizgi[kenar&(al>0)]=1        # dış kenar hep çizgidir
    tam[~S]=0
    return dict(S=S,al=al,cizgi=cizgi*al,kara=kara,et=tam)

def benzer(k,h):
    k=np.array(k,float);h=np.array(h,float);kc,hc=k.mean(0),h.mean(0);a,b=k-kc,h-hc;d=(a*a).sum()
    c=(a*b).sum()/d;q=(a[:,0]*b[:,1]-a[:,1]*b[:,0]).sum()/d;R=np.array([[c,-q],[q,c]])
    return np.float32(np.c_[R,hc-R@kc])
def en_buyuk(m):
    L,n=N.label(m);return L==1+np.argmax(N.sum(m,L,range(1,n+1))) if n else m
def agza(m,sag=False):
    """Ağız çevresinin üst sınırını alır; altı ve iki yanı başın kenarına kadar iner."""
    m=en_buyuk(m);x=np.where(m.any(0))[0];y=m.argmax(0)[x];ust=np.interp(np.arange(B),x,y)
    sol=np.arange(x[0]+4);ust[sol]=y[4]+(x[4]-sol)*max(0,(y[4]-y[16])/12)
    if sag:son=np.arange(x[-5],B);ust[son]=y[-5]+(son-x[-5])*max(0,(y[-5]-y[-17])/12)   # genişleyen başta yanağa inmeye devam eder
    return np.arange(B)[:,None]>=ust
def tasi(m,kaynak,hedef):
    """Döndürür, büyütür, taşır; eğmez."""
    M=benzer(kaynak,hedef)
    return N.gaussian_filter(cv2.warpAffine(m.astype(np.float32),M,(B,B),flags=cv2.INTER_LINEAR),3)>.5
def basa(m):
    """Baş lekelerini başın kenarına dayar; arada ince şerit kalmasın."""
    b=en_buyuk(m);sol=m&~b;r=np.zeros_like(m)
    x0,_,_,y1=kutu(b);M=np.float32([[1.3,0,-.3*x0],[0,1.06,-.06*y1]])
    r|=b|(cv2.warpAffine(b.astype(np.float32),M,(B,B),flags=cv2.INTER_LINEAR)>.5)
    for y in np.where(sol.any(1))[0]:r[y,:np.where(sol[y])[0].max()+1]=True
    return r
def kutu(m):
    y,x=np.where(m);return x.min(),y.min(),x.max(),y.max()
def kutudan(m,k,h):
    M=np.float32([[(h[2]-h[0])/(k[2]-k[0]),0,0],[0,(h[3]-h[1])/(k[3]-k[1]),0]]);M[0,2]=h[0]-k[0]*M[0,0];M[1,2]=h[1]-k[1]*M[1,1]
    return cv2.warpAffine(m.astype(np.float32),M,(B,B),flags=cv2.INTER_LINEAR)>.5

for t,k in KALIP.items():
    k['kare']=[]
    for ad in k.get('dosya') or [f"kopek-{k['no']}-{i}" for i in range(6)]:
        k['kare'].append(ayir(os.path.join(U,ad+'.webp'),k['yer'],k['yuz'][2],k['kare'][0]['et'] if k['kare'] else None))
# ortak sınırlar
T,G,F,BL=(KALIP[n] for n in ('tarcin','golge','findik','bulut'))
yuz=lambda e:np.isin(e,(KURK,AGIZ,AK,LEKE,YANAK,BEYAZ))
agiz_kaynak=np.isin(T['kare'][0]['et'],(AGIZ,YANAK,BEYAZ))
leke_kaynak=BL['kare'][0]['et']==LEKE
for n in ('golge','findik'):
    k=KALIP[n];agiz=agza(tasi(agiz_kaynak,T['yuz'],k['yuz']))
    X,Y=np.meshgrid(np.arange(B),np.arange(B));orta=((X>k['yuz'][0][0])&(X<k['yuz'][1][0]))|(Y<k['yuz'][1][1]-50)
    for f in k['kare']:f['et'][(f['et']==AGIZ)&~agiz&orta]=AK
ak_kaynak={n:en_buyuk(KALIP[n]['kare'][0]['et']==AK) for n in ('golge','findik')}
uc_kaynak=[f['et']==KUYRUK for f in G['kare']]
for t,k in KALIP.items():
    for i,f in enumerate(k['kare']):
        e=f['et'];bas=yuz(e);sirt=np.isin(e,(SIRT,SIRTLEKE))
        if t in ('bulut','pamuk'):e[np.isin(e,(KURK,LEKE))&agza(tasi(agiz_kaynak,T['yuz'],k['yuz']))]=AGIZ
        kurk=np.isin(e,(KURK,LEKE))
        if t in UCU[1:]:X=np.arange(B);percem=X[:,None]<k['percem'][0]+(X-k['percem'][1])*k['percem'][2]
        if t in ak_kaynak:f['ak']=e==AK
        else:
            m=tasi(ak_kaynak['golge'],G['yuz'],k['yuz']);y=np.where((m&kurk).any(1))[0].min()+(62 if t=='zeytin' else 26)
            def uc(a,b):x=np.where(m[a])[0];v=np.where(m[b])[0];return x.min(),x.max(),((x.min()+x.max())-(v.min()+v.max()))/2/(b-a)
            x0,x1,eg=uc(y,y+40)
            for q in range(0,y):m[q]=False;o=eg*(y-q)*.6;m[q,max(0,int(x0+o)):int(x1+o)+1]=True
            if t in UCU:                              # perçem de ak olur; sınırı dibindeki iki çizgi ucundan geçer
                m|=percem
            alt=np.where(m.any(1))[0].max()-22;x0,x1,_=uc(alt,alt+3);
            for q in range(90):w=max(0,q-8)//2;m[alt+q,x0-w:x1+1+w]=True
            f['ak']=m&kurk
        f['leke']=(e==LEKE) if t=='bulut' else basa(tasi(leke_kaynak,BL['yuz'],k['yuz']))&(np.isin(e,(KURK,AK)))
        if t in UCU[1:]:f['leke']=f['leke']&~percem
        b=BL['kare'][min(i,5)]['et'];bs=np.isin(b,(SIRT,SIRTLEKE))
        if t=='bulut':f['sirtleke']=e==SIRTLEKE
        else:
            h=kutu(sirt&(np.arange(B)[None,:]>300))
            if t=='tarcin':h=kutu(bs)
            f['sirtleke']=kutudan(N.binary_dilation(b==SIRTLEKE,iterations=3),kutu(bs),h)&sirt
        if t=='tarcin':
            g=np.isin(e,(SIRT,));f['et']=e=np.where(en_buyuk(uc_kaynak[i]&g&(f['cizgi']<.5)),KUYRUK,e).astype(np.uint8);f['sirtleke']&=e!=KUYRUK
def sabitle(f,g):
    """Nefes karesinde yalnız sırt kabarır: baş, kulak, pati ve kuyruk ilk kareden gelir, kaymış ikinci çizgi silinir."""
    yuvar=lambda r:np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r+.3
    L0,L1=f['cizgi'],g['cizgi'];on=(f['et']!=SIRT)&(f['et']>0)
    dis=(f['et']==SIRT)&(N.distance_transform_edt(f['S'])<10)
    on|=N.binary_dilation(on,yuvar(9))&(L0>.02)&~dis
    art=(L1>.5)&~on;band=N.binary_dilation(on,yuvar(9))&~on
    kal=N.binary_dilation(N.binary_opening(art,yuvar(3)),yuvar(2))|~band
    L=np.where(on,L0,L1*kal)
    dista=N.distance_transform_edt(g['S'])<14
    L=np.where((N.binary_closing(L>.5,yuvar(7))&dista|N.binary_closing(L>.5,yuvar(3)))&art,np.maximum(L,L1),L)   # sırtın çizgisi kulağa kadar uzansın
    duz=np.clip((N.gaussian_filter((L>.5).astype(float),2)-.5)*3+.5,0,1);yama=N.binary_dilation(on,yuvar(11))&~on
    L=np.where(yama,duz,L)                       # birleşme yerinde çapak kalmasın
    dikis=N.binary_dilation(on,iterations=3)&~N.binary_erosion(on,iterations=3);L=np.where(dikis,np.maximum(L,N.grey_closing(L,footprint=yuvar(2))),L)
    govde=(g['et']==SIRT)&(L1<.5)&~on
    S=N.binary_fill_holes(N.binary_closing(on&f['S']|(L>.5)|govde,iterations=2))&(g['S']|f['S'])
    g['cizgi']=np.where(N.binary_dilation(S,iterations=2),L,0);g['S']=S
    g['et']=np.where(on,f['et'],SIRT).astype(np.uint8);g['et'][~S]=0
def ara_kare(f,g):
    """İki nefes karesinin ortası: kabarmış kare, sırtın aldığı yolun yarısı kadar geri çekilir."""
    y=lambda q:cv2.GaussianBlur(q['cizgi'].astype(np.float32),(0,0),2)
    m=N.binary_dilation(f['et']==SIRT,iterations=22)&(np.arange(B)[None,:]>330);m&=~N.binary_dilation(np.isin(f['et'],(KURK,KULAK,IC,AGIZ,YANAK,PATI)),iterations=6)
    _,M=cv2.findTransformECC(y(f),y(g),np.eye(2,3,dtype=np.float32),cv2.MOTION_AFFINE,(3,300,1e-7),m.astype(np.uint8),5)
    yari=np.float32((M+np.eye(2,3))/2)      # ara karenin noktası kabarmış karede nereye düşer
    tam=lambda q:cv2.warpAffine(q,yari,(B,B),flags=cv2.INTER_NEAREST|cv2.WARP_INVERSE_MAP)
    return dict(S=tam(g['S'].astype(np.uint8))>0,al=g['al'],cizgi=cv2.warpAffine(g['cizgi'],yari,(B,B),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP),kara=g['kara'],et=tam(g['et']))
def lekeyi_yay(m):
    """Sarkık kulağın örttüğü yer dik kulakta açılır: göz lekesi başın sağ kenarına, küçüğü sol kenarına kadar gider."""
    b=en_buyuk(m);r=np.zeros_like(m);y0=kutu(b)[1]+34;sol=lambda y:np.where(b[y])[0].min()
    eg=(sol(y0)-sol(y0+24))/24
    y1=kutu(b)[3]-20
    for y in range(B):
        if y>y1:r[y,sol(y1):]=True
        elif y<y0:r[y,max(0,int(sol(y0)+eg*(y0-y)*1.1)):]=True
        elif b[y].any():r[y,sol(y):]=True
    return r|(m&~b)
# yeni sekiz biçim: yüzün deseni kaynağından taşınır, sırtın lekesi Bulut'unkinden
for t,k in YENI.items():
    M=np.float32(k['M']);kay=KALIP[k['soy']];k['yuz']=[tuple(M@[x,y,1]) for x,y in kay['yuz']];k['kare']=[]
    gec=lambda m:cv2.warpAffine(m.astype(np.float32),M,(B,B),flags=cv2.INTER_LINEAR)>.5
    for i in (0,1):
        f=ayir(os.path.join(S43,f'{t}-{i}.png'),k['yer'],k['yuz'][2],k['kare'][0]['et'] if i else None,k.get('bol',()))
        if 'dolu' in k:
            x0,y0,x1,y1=k['dolu'];c=f['cizgi'][y0:y1,x0:x1];c[N.binary_closing(c>.9,iterations=2)]=1
        k['kare'].append(f)
    f,g=k['kare'];k['ara']=ara_kare(f,g);sabitle(f,g);sabitle(f,k['ara']);kf=kay['kare'][0]
    for f in k['kare']:
        e=f['et'];dik='-dik' in t and k['soy']!='golge'
        if k['soy'] in ('bulut','pamuk'):e[(e==KURK)&agza(tasi(agiz_kaynak,T['yuz'],k['yuz']),t.startswith('pamuk-dik'))]=AGIZ
        f['ak']=gec(kf['ak'])&(e==KURK)
        f['leke']=(lekeyi_yay(basa(tasi(leke_kaynak,BL['yuz'],k['yuz']))) if dik else gec(kf['leke']))&np.isin(e,(KURK,AK))
        L,n=N.label(f['leke']);say=N.sum(f['cizgi']<.5,L,range(n+1));f['leke']&=(say>700)[L]   # kenarda kırıntı kalmasın
        sirt=e==SIRT;b=BL['kare'][0]['et']
        f['sirtleke']=kutudan(N.binary_dilation(b==SIRTLEKE,iterations=3),kutu(np.isin(b,(SIRT,SIRTLEKE))),kutu(sirt&(np.arange(B)[None,:]>300)))&sirt

YUM=.65
def boya(f,desen,renk):
    tuy,kulak,acik=map(rgb,renk);e=f['et']
    sinif=np.select([e==YANAK,e==IC,e==BEYAZ,np.isin(e,(KULAK,KUYRUK)),np.isin(e,(AGIZ,PATI))],[3,4,5,1,2],0)
    if desen=='alacali':sinif[f['ak']]=2
    if desen=='benekli':sinif[f['leke']|f['sirtleke']]=1
    ince=[N.gaussian_filter((sinif==j).astype(float),1.6) for j in range(6)];sinif=np.where(sinif>2,sinif,np.argmax(ince,0))   # pürüzsüz sınır
    renkler=[tuy,kulak,acik,rgb('ff704a'),rgb('f98f8f'),rgb('ffffff')]
    w=[N.gaussian_filter((sinif==j).astype(float),YUM) for j in range(6)]
    c=sum(v[...,None]*r for v,r in zip(w,renkler))
    # yumuşak kenar yalnız çizgisiz sınırda; çizginin altında ve düz yerde tek renk, dosya küçülür
    sert=(np.max(w,0)>.94)|(f['cizgi']>.6);c=np.where(sert[...,None],np.array(renkler)[sinif],np.round(c/12)*12)
    a=N.binary_erosion(f['S'],iterations=3)
    return np.dstack([np.where(a[...,None],c,0),a*255]).clip(0,255).astype(np.uint8)
def birlestir(alt,f):
    c=alt.astype(float);a=c[...,3:]/255;L=f['cizgi'][...,None]
    r=f['kara']*L+c[...,:3]*a*(1-L);A=L+a*(1-L);return np.dstack([r/np.maximum(A,1e-4),A*255]).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    toplam=0;tabaka=[];yaz=YENI if 'yeni' in sys.argv[1:] else {**KALIP,**YENI}
    for t,k in yaz.items():
        # yeni biçimlerde çizgi üç karedir; ortancanın altında birinci karenin renk katı durur
        for i,f in enumerate([k['kare'][0],k['ara'],k['kare'][1]] if t in YENI else k['kare']):
            L=f['cizgi'];r=np.zeros((B,B,4),np.uint8);r[...,:3]=f['kara'].round();r[...,3]=(L*255).round();r[r[...,3]==0]=0
            y=os.path.join(CIK,f'cizgi-{t}-{i}.webp');Image.fromarray(r).save(y,lossless=True,quality=90,method=4);toplam+=os.path.getsize(y)
        renkler=[KENDI[n] for n in (UCU if t.split('-')[0] in UCU else (t.split('-')[0],))]+PALET
        for desen in ('duz','alacali','benekli'):
            for r in renkler:
                if t in KALIP and (desen,r)==(OZGUN[t],KENDI[t]):continue        # bu köpeğin kendi çizimi zaten var
                kareler=[boya(f,desen,r) for f in k['kare']]
                y=os.path.join(CIK,f'{t}-{desen}-{r[0]}.webp');Image.fromarray(np.hstack(kareler)).save(y,lossless=True,quality=90,method=4);toplam+=os.path.getsize(y)
                tabaka.append((t,desen,r[0],birlestir(kareler[-1],k['kare'][-1])))
    print('dosya',len(os.listdir(CIK)),'toplam KB',toplam//1024)
    if sys.argv[1:] and sys.argv[1]!='yeni':
        for t in yaz:
            g=[x for x in tabaka if x[0]==t];n=len(g)//3;im=Image.new('RGB',(n*320,3*260),(181,211,191))
            for q,(_,_,_,p) in enumerate(g):
                z=Image.fromarray(p).resize((320,320),Image.LANCZOS);im.paste(z.crop((0,60,320,320)),(q%n*320,q//n*260),z.crop((0,60,320,320)))
            im.save(sys.argv[1]+'-'+t+'.png')
