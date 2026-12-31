import sys, subprocess, wave, numpy as np
F, SRC, OUT, TMP = sys.argv[1:5]
SR=44100
def oku(p):
    b=subprocess.run([F,'-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,dtype=np.float32).astype(float)
# kaynak dosya, olculen midi (dosya adi yazili nota; ksilofon bir oktav ince calar)
kay={'C4':72.11,'G4':79.14,'C5':84.15}
notalar=[('do5',72,'C4'),('re5',74,'C4'),('mi5',76,'G4'),('fa5',77,'G4'),('sol5',79,'G4'),('la5',81,'G4'),('si5',83,'C5'),('do6',84,'C5')]
UZ=1.6; SON=0.35
for ad,hedef,k in notalar:
    a=oku(f'{SRC}/Xylo_Medium_{k}_ff_01_far.wav')
    bas=int(np.argmax(np.abs(a)>0.02*np.max(np.abs(a))))
    a=a[max(0,bas-22):]                      # vurustan 0,5 ms once basla
    oran=2**((hedef-kay[k])/12)              # >1 tiz
    n=int(len(a)/oran)
    a=np.interp(np.arange(n)*oran,np.arange(len(a)),a)
    a=a[:int(UZ*SR)]
    if len(a)<int(UZ*SR): a=np.pad(a,(0,int(UZ*SR)-len(a)))
    f=int(SON*SR); a[-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2
    a[:22]*=np.linspace(0,1,22)
    rms=np.sqrt(np.mean(a[:int(0.25*SR)]**2)); a*=0.16/rms
    pk=np.max(np.abs(a))
    if pk>0.89: a*=0.89/pk
    w=wave.open(f'{TMP}/{ad}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((a*32767).astype(np.int16).tobytes()); w.close()
    subprocess.run([F,'-v','error','-y','-i',f'{TMP}/{ad}.wav','-c:a','libmp3lame','-b:a','160k',f'{OUT}/{ad}.mp3'],check=True)
    print(ad, k, f'{hedef-kay[k]:+.2f} yarim ses', 'tepe', round(float(np.max(np.abs(a))),2))
