// iPhone paketi tek parça: arkadan inen oyunların kayıtlarını Xcode projesinden çıkarır; oyunlar uygulamanın içinde kalır.
// Apple, On-Demand Resources'ı hiç kullanmamış uygulamalardan 2027 başında almayı bırakıyor (duyuru: 12 Kasım 2026).
// Yükleme bu yüzden reddedilirse codemagic.yaml'da OYUN_AYIR: "hayir" yapılır, bu betik çalışır.
import { readFileSync, writeFileSync } from 'node:fs';
const yol = process.argv[2] ?? 'ios/App/App.xcodeproj/project.pbxproj';
const eski = readFileSync(yol, 'utf8');
const yeni = eski
  .replace(/^\t*KnownAssetTags = \([^)]*\);\r?\n/m, '')
  .split('\n').filter((s) => !/oyun_(pati|sef|doktor)|ENABLE_ON_DEMAND_RESOURCES|ON_DEMAND_RESOURCES_PREFETCH_ORDER/.test(s)).join('\n');
if (yeni === eski || /oyun_(pati|sef|doktor)|KnownAssetTags/.test(yeni)) throw new Error('Proje dosyası beklenen gibi değil');
if ((yeni.match(/[{(]/g) ?? []).length !== (yeni.match(/[})]/g) ?? []).length) throw new Error('Ayraçlar tutmuyor');
writeFileSync(yol, yeni);
console.log('Oyunlar uygulamanın içinde kalacak.');
