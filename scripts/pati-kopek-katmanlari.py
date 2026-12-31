"""Pati köpeklerinin (ve yürüyen kedinin) renk katmanlarını Astra'nın özgün sayfalarından keser.
Yeni çizim yapmaz. Her katman aynı çizimin parçasıdır:
  tuy / kulak / acik  tek renk maske; siyah çizginin altına doğru uzar, arada boşluk kalmaz
  cizgi               yalnız siyah çizgi, göz, burun, yanak, dil; kenarı yumuşak
Kıvrık kuyruk aynalanır: kökü uzun kuyruktaki gibi sol altta durur.
Ardından scripts/pati-kopek-konturu.py koşulur; kulak, kuyruk ve gövde çizgisini başın kalınlığına getirir.
Kullanım: python -I scripts/pati-kopek-katmanlari.py [çıkış klasörü] [ad,ad]
Sayfalar: assets/pati-yeni/kopek/cizim/atlas.png ve atlas-*.png
"""
import sys,os
import numpy as np
from PIL import Image
from scipy import ndimage as N
ESKI=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','pati-yeni')
KAY=os.path.join(ESKI,'kopek','cizim');CIK=sys.argv[1] if len(sys.argv)>1 else ESKI

SUP=2          # içeride bu kat büyük çalışılır, küçültülünce kenar yumuşar
UZA=3.0        # dolgunun çizgi altına girme payı (kaynak pikseli)
KENAR=2.6      # dolgu dış kenara en çok bu kadar yaklaşır
kat='kopek/cizim/{}-{}.png';bk='bakis/{}-{}.webp';ad='adim/{}-{}.png'
# sayfa, kutu, eski ad kalıbı, ad, sayfadaki dolgular, aynala, çizgi rengi
T=(255,161,36);K=(188,92,24);A=(253,245,228)
G=(246,158,58);GA=(255,216,156)
S=(240,166,86);SA=(253,236,212)
Y=(222,158,84);YK=(166,98,60);YA=(254,229,208)
koyu=(32,19,16);siyah=(11,11,11)
ISLER=[]
for a,b in dict(bas=(53,58,396,416),uyku=(450,58,791,416),sevin=(858,58,1203,416),govde=(41,499,418,826),uzun=(101,882,382,1213),kivrik=(478,932,742,1201)).items():
    ISLER.append(('atlas',b,kat,a,{'tuy':T,'acik':A},a=='kivrik',koyu))
for a,b in dict(sarkik=(511,489,707,822),dik=(915,508,1155,800)).items():ISLER.append(('atlas',b,kat,a,{'tuy':K,'acik':A},False,koyu))
ISLER.append(('atlas',(891,940,1168,1181),kat,'damga',{'tuy':T,'acik':A},False,koyu))
yz=[(96,31,462,305),(577,31,942,305),(1059,31,1426,305),(85,349,486,668),(566,349,966,668),(1047,349,1447,668),(141,702,414,999),(623,704,896,999),(1106,704,1379,1001)]
for i,t in enumerate(['zeytin','pamuk','golge']):
    for j,p in enumerate(['bas','uyku','sevin']):ISLER.append(('yuzler',yz[i*3+j],kat,t+'-'+p,{'tuy':G,'acik':GA},False,siyah))
for t,b in dict(zeytin=(153,381,636,679),pamuk=(845,290,1335,678),golge=(1601,198,2010,677)).items():ISLER.append(('govdeler',b,kat,t+'-govde',{'tuy':G,'acik':GA},False,siyah))
for t,b in dict(bas=(29,145,403,541),pamuk=(437,160,824,527),zeytin=(869,193,1268,514),golge=(1312,166,1661,557)).items():ISLER.append(('yanlar',b,bk,t,{'tuy':S,'acik':SA},False,siyah))
for t,b in {'kopek-0':(109,153,522,474),'kopek-1':(763,155,1158,469),'kedi-0':(119,659,530,1110),'kedi-1':(774,657,1169,1110)}.items():ISLER.append(('adimlar',b,ad,t,{'tuy':Y,'kulak':YK,'acik':YA},True,(39,30,32)))
OZEL={'beyaz':(253,253,253),'yanak':(253,98,68),'yanak2':(255,136,111),'pembe':(255,140,145),'dil':(255,128,100),'agiz':(92,22,14)}
sayfa={}
def oku(n):
    if n not in sayfa:
        a=np.asarray(Image.open(os.path.join(KAY,('atlas' if n=='atlas' else 'atlas-'+n)+'.png')).convert('RGBA')).astype(np.float32)
        sayfa[n]=a
    return sayfa[n]
def yeniden(a,wh):return np.asarray(Image.fromarray(a.astype(np.float32),'F').resize(wh,Image.BICUBIC))
def yuva(r):
    y,x=np.ogrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r+.5
SEC=set(sys.argv[2].split(",")) if len(sys.argv)>2 else None
for syf,kutu,kalip,isim,dolgu,ayna,murekkep in ISLER:
    if SEC and isim not in SEC:continue
    a=oku(syf);H,W=a.shape[:2]
    # Eski parçanın siluetine en iyi oturan kutu
    ea=None
    for k in list(dolgu)+['cizgi']:
        i=np.asarray(Image.open(os.path.join(ESKI,kalip.format(isim,k))).convert('RGBA').getchannel('A')).astype(np.float32)/255
        ea=i if ea is None else 1-(1-ea)*(1-i)
    eh,ew=ea.shape;en=None
    al=a[...,3]/255
    lb,_=N.label(al[kutu[1]-6:kutu[3]+6,kutu[0]-6:kutu[2]+6]>.02);sb=np.bincount(lb.ravel());sb[0]=0;tek=lb==sb.argmax()
    tam=np.zeros_like(al);tam[kutu[1]-6:kutu[3]+6,kutu[0]-6:kutu[2]+6]=al[kutu[1]-6:kutu[3]+6,kutu[0]-6:kutu[2]+6]*tek
    for l in range(4):
        for u in range(4):
            for r in range(4):
                for d in range(4):
                    k=(kutu[0]-l,kutu[1]-u,kutu[2]+r,kutu[3]+d)
                    p=yeniden(tam[k[1]:k[3],k[0]:k[2]],(ew//2,eh//2))
                    if ayna:p=p[:,::-1]
                    if en is None:kuc=yeniden(ea,(ew//2,eh//2))
                    f=float(np.abs(p-kuc).mean())
                    if en is None or f<en[0]:en=(f,k)
    fark,k=en
    pay=4;x0,y0,x1,y1=k
    cw,ch=ew,eh;sx=cw*SUP/(x1-x0);sy=ch*SUP/(y1-y0);q=(sx+sy)/2   # q: kaynak pikseli başına iç piksel
    im=np.zeros((y1-y0+2*pay,x1-x0+2*pay,4),np.float32)
    im[...]=a[y0-pay:y1+pay,x0-pay:x1+pay];im[...,3]*=tam[y0-pay:y1+pay,x0-pay:x1+pay]>0
    af=im[...,3:]/255;rgb=im[...,:3]*af+np.array(murekkep,np.float32)*(1-af)
    bw,bh=round(im.shape[1]*sx),round(im.shape[0]*sy)
    rgb=np.stack([yeniden(N.gaussian_filter(rgb[...,c],.45),(bw,bh)) for c in range(3)],-1).clip(0,255)
    alf=yeniden(im[...,3]/255,(bw,bh)).clip(0,1)
    ic=N.binary_opening(alf>.5,yuva(2))
    disu=N.distance_transform_edt(ic)
    M=np.array(murekkep,np.float32);lum=rgb@np.array([.299,.587,.114],np.float32)
    adlar=list(dolgu)+[o for o in OZEL];renk=np.array([dolgu.get(n,OZEL.get(n)) for n in adlar],np.float32)
    uz=np.linalg.norm(rgb[...,None,:]-renk,axis=-1);yak=uz.argmin(-1)
    cek=np.full(ic.shape,-1,np.int16)
    for n in range(len(adlar)):
        m=ic&(yak==n)&(uz[...,n]<(26 if adlar[n]=='agiz' else 48))
        cek[N.binary_opening(m,yuva(max(2,round(q*(1.3 if adlar[n]!='agiz' else 2)))))]=n
    # Birbirine değen aydınlık bölge: göz akı tek başınadır; krem içindeki beyaz da kremdir
    ay=ic&(np.linalg.norm(rgb-M,axis=-1)>70)
    lab,nl=N.label(ay)
    by,kr=adlar.index('beyaz'),adlar.index('acik')
    c1=np.bincount(lab[cek==by],minlength=nl+1);c2=np.bincount(lab[cek==kr],minlength=nl+1)
    m=(cek==by)|(cek==kr);cek[m]=np.where(c1[lab[m]]>c2[lab[m]],by,kr)
    # küçük parlama noktaları açmada silinmesin
    kucuk=ay&(cek<0)
    for n in range(1,nl+1):
        if c1[n]+c2[n]==0:
            r=lab==n
            if (cek[r]<0).all() and r.sum()>12*q and rgb[r].mean(0).min()>150:cek[r&(lum>190)]=by
    _,(iy,ix)=N.distance_transform_edt(cek<0,return_indices=True)
    taban=cek[iy,ix];trenk=np.stack([N.gaussian_filter(rgb[...,c],1) for c in range(3)],-1)[iy,ix]
    v=trenk-M;t=((rgb-M)*v).sum(-1)/(v*v).sum(-1).clip(1)
    mur=ic&(t<.5)
    # Mürekkepsiz sınır (tüy-krem, krem-yanak): en yakın renk karar verir, sonra yumuşatılır
    var=[n for n in range(len(adlar)) if (cek==n).any()]
    puan=np.stack([N.gaussian_filter((np.where(np.isin(yak,var),yak,taban)==n)*1.*(ic&~mur),q*.8) for n in var],0)
    uzak=N.distance_transform_edt(~mur)>q*1.6
    karar=np.array(var)[puan.argmax(0)]
    # yalnız iki dolgunun gerçekten buluştuğu yerde karar değişir
    komsu=np.stack([N.binary_dilation(cek==n,iterations=max(1,round(q*2.6))) for n in var],0).sum(0)>1
    et=np.where(komsu&uzak&ic,karar,taban)
    dl=[adlar.index(n) for n in dolgu]
    boya=ic&~mur
    # Siyahla çevrili her bölge tek başına değerlendirilir: çizgiye yakın noktalar rengini
    # kendi bölgesinin içinden alır, çizginin öbür yanından değil
    pl,pn=N.label(boya);dil=N.find_objects(pl);saf=uzak&boya
    for n in range(1,pn+1):
        b=dil[n-1];r=pl[b]==n;c=cek[b][r];c=c[c>=0]
        if c.size and (c==by).mean()>.5:
            et[b][r]=by
            g=N.distance_transform_edt(~(r&(cek[b]==by)),return_indices=True)[1]
            trenk[b][r]=trenk[b][g[0],g[1]][r]
        elif c.size:
            d=r&saf[b] if (r&saf[b]).any() else r&(cek[b]>=0)
            g=N.distance_transform_edt(~d,return_indices=True)[1]
            et[b][r]=(et[b][g[0],g[1]] if (r&saf[b]).any() else cek[b][g[0],g[1]])[r]
        elif c.size==0 and r.sum()<14*q*q:
            mur[b][r]=True;boya[b][r]=False      # iki çizgi arasındaki iğne ucu aralık kapanır
        else:
            f=rgb[b][r].mean(0)-M;f/=np.linalg.norm(f)+1e-6
            v2=renk[dl]-M;v2/=np.linalg.norm(v2,axis=1)[:,None]
            et[b][r]=dl[int((v2@f).argmax())]
    kat_={}
    for n,i in zip(dolgu,dl):
        g=boya&(et==i)
        g=N.binary_opening(g,yuva(1)) if g.any() else g
        kat_[n]=g
    oz=boya&~np.isin(et,dl)
    ciz=mur|oz
    artik=boya&~oz&~np.any(list(kat_.values()),0)      # tek piksellik kırıntı dolguya katılır
    kat_[list(dolgu)[0]]|=artik&(et==dl[0])
    for n,i in list(zip(dolgu,dl))[1:]:kat_[n]|=artik&(et==i)
    izin=disu>KENAR*q
    cikti={}
    sira=list(dolgu)
    for s,n in enumerate(sira):
        g=kat_[n]
        if not g.any():cikti[n]=g;continue
        yakin=N.distance_transform_edt(~g)<=UZA*q
        ust=np.zeros_like(g)
        for m2 in sira[s+1:]:ust|=kat_[m2]
        cikti[n]=g|(yakin&izin&(ciz|ust))
    def kucult(x):
        px,py=round(pay*sx),round(pay*sy);x=x[py:py+ch*SUP,px:px+cw*SUP]
        x=x.reshape(ch,SUP,cw,SUP).mean((1,3))
        return x[:,::-1] if ayna else x
    yol=lambda n:os.path.join(CIK,kalip.format(isim,n))
    os.makedirs(os.path.dirname(yol('x')),exist_ok=True)
    def yaz(p,r):
        i=Image.fromarray(r,'RGBA')
        i.save(p,lossless=True,method=6) if p.endswith('.webp') else i.save(p,optimize=True)
    for n in sira:
        m=kucult(cikti[n].astype(np.float32));r=np.full((ch,cw,4),255,np.uint8);r[...,3]=np.rint(m*255);yaz(yol(n),r)
    # Dış kenarda özgün çizimin kendi yumuşaklığı korunur
    m=ciz.astype(np.float32)
    cr=np.where(oz[...,None],trenk,M)
    A_=kucult(m);C_=np.stack([kucult(cr[...,c]*m) for c in range(3)],-1)/np.maximum(A_,1e-4)[...,None]
    r=np.zeros((ch,cw,4),np.uint8);r[...,:3]=np.rint(np.where(A_[...,None]>0,C_,M).clip(0,255));r[...,3]=np.rint(A_*255);yaz(yol('cizgi'),r)
    print(f'{isim:13} fark {fark:.4f} kutu {tuple(k[i]-kutu[i] for i in range(4))} {cw}x{ch} q{q:.2f}',{adlar[n]:int((et[boya]==n).sum()) for n in var},flush=True)

# Kıvırcığın uyanık yüzlerinde sağ kaş bukleye değiyordu; ikisi uyuyan yüzdeki ayrık hâlinden alınır.
def parcalar(a):
    l,n=N.label(a[...,3]>0,np.ones((3,3)));r=[]
    for i,(y,x) in enumerate(N.find_objects(l)):
        if x.start>=300 and x.stop<=400 and y.start>=80 and y.stop<=195 and (l==i+1).sum()>60:r.append((l==i+1,y.start))
    return sorted(r,key=lambda p:p[1])
yp=lambda p:os.path.join(CIK,kat.format('pamuk-'+p,'cizgi'))
if all(os.path.exists(yp(p)) for p in ('bas','sevin','uyku')):
    u=np.asarray(Image.open(yp('uyku')).convert('RGBA'));up=parcalar(u)
    for p in ('bas','sevin'):
        a=np.asarray(Image.open(yp(p)).convert('RGBA')).copy();bitisik=parcalar(a)
        if len(bitisik)!=1 or len(up)!=2:continue
        a[bitisik[0][0]]=0
        for (m,_),yukari in zip(up,(0,4)):
            y,x=np.where(m);a[y+bitisik[0][1]-up[0][1]-yukari,x]=u[y,x]
        Image.fromarray(a).save(yp(p),optimize=True);print('pamuk-'+p,'kaşı ayrıldı')
