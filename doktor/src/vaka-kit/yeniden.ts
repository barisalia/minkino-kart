// "Yeniden oyna": yeni sahne kurulup çizimleri çözülürken ekran yarım saniye bomboş fon kalıyordu (14 Aralık). Eski sahne
// yenisi görünene dek yerinde durur, sonra daralan bir daireyle kapanır (iki oda üst üste saydamlaşıp çift görüntü vermesin).
/** @param eski biten oyunun sahnesi (döngüsü ve dinleyicileri kapatılmış) @param baslat oyunu baştan kuran çağrı (kökü boşaltır) */
export function yenidenOyna(kok: HTMLElement, eski: HTMLElement, sure: (ms: number) => number, baslat: () => void): void {
  baslat();
  if (kok.dataset.durum !== 'yukleniyor') return;
  eski.querySelectorAll('.vk-altta').forEach(e => e.remove());      // görünmeyen yakın plan bellekte beklemesin
  eski.inert = true;
  eski.style.pointerEvents = 'none';
  eski.style.zIndex = '1';
  kok.append(eski);
  const cek = () => {
    izle.disconnect(); clearTimeout(enGec);
    const sil = () => eski.remove();
    void eski.animate([{ clipPath: 'circle(1300px at 1024px 576px)' }, { clipPath: 'circle(0px at 1024px 576px)' }], { duration: sure(480), easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' }).finished.then(sil, sil);
  };
  const izle = new MutationObserver(() => { if (kok.dataset.durum !== 'yukleniyor') cek(); });
  izle.observe(kok, { attributes: true, attributeFilter: ['data-durum'] });
  const enGec = setTimeout(cek, 6000);
}
