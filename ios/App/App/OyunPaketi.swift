import Foundation
import Capacitor

/// Arkadan inen oyunlar (Minik Dostlarım, Minik Şef, Minik Doktor): App Store'un isteğe bağlı kaynakları (On-Demand Resources).
/// Dosyalar Apple'ın sunucusundadır; etiketler oyun_pati, oyun_sef, oyun_doktor. İnen dosyayı sayfaya OyunYolu verir.
/// JS (src/kabuk/oyun-paketi.ts): durum({oyun}), indir({oyun, izin}); olay 'ilerleme' {oyun, hazir, yuzde, neden}.
final class OyunPaketleri {
    static let ortak = OyunPaketleri()
    static let oyunlar = ["pati", "sef", "doktor"]

    private let kilit = NSLock()
    /// İstek elde tutulduğu sürece sistem inen dosyaları silmez
    private var istekler: [String: NSBundleResourceRequest] = [:]
    private var inenler: [String: URL] = [:]
    private var suruyor: Set<String> = []
    private var izleyiciler: [String: NSKeyValueObservation] = [:]
    var bildir: ((String, Bool, Int, String) -> Void)?

    func hazir(_ oyun: String) -> Bool {
        kilit.lock(); defer { kilit.unlock() }
        return inenler[oyun] != nil
    }

    func yuzde(_ oyun: String) -> Int {
        kilit.lock(); defer { kilit.unlock() }
        if inenler[oyun] != nil { return 100 }
        return min(99, Int((istekler[oyun]?.progress.fractionCompleted ?? 0) * 100))
    }

    /// Sayfanın istediği dosya inmiş bir oyunda varsa tam yolu
    func dosya(_ yol: String) -> String? {
        kilit.lock(); let kokler = Array(inenler.values); kilit.unlock()
        for kok in kokler {
            let tam = kok.path + yol
            // Klasör sayılmaz: "/" adresi paketin köküne denk gelir, ana menü açılmazdı
            var klasor: ObjCBool = false
            if FileManager.default.fileExists(atPath: tam, isDirectory: &klasor), !klasor.boolValue { return tam }
        }
        return nil
    }

    /// Daha önce indiyse hemen açılır (internet gerekmez); inmediyse false
    func eldekiniAc(_ oyun: String, _ bitti: @escaping (Bool) -> Void) {
        if hazir(oyun) { bitti(true); return }
        kilit.lock()
        if suruyor.contains(oyun) { kilit.unlock(); bitti(false); return }
        kilit.unlock()
        let istek = NSBundleResourceRequest(tags: ["oyun_" + oyun])
        istek.conditionallyBeginAccessingResources { varsa in
            if varsa { self.yerlestir(oyun, istek) }
            bitti(varsa && self.hazir(oyun))
        }
    }

    private func yerlestir(_ oyun: String, _ istek: NSBundleResourceRequest) {
        guard let kok = istek.bundle.url(forResource: "oyun_" + oyun, withExtension: nil) else { return }
        // Yer daralınca sistem en son bunları silsin
        istek.bundle.setPreservationPriority(1.0, forTags: ["oyun_" + oyun])
        kilit.lock()
        istekler[oyun] = istek
        inenler[oyun] = kok
        kilit.unlock()
    }

    func indir(_ oyun: String) {
        eldekiniAc(oyun) { varsa in
            if varsa { self.bildir?(oyun, true, 100, ""); return }
            self.kilit.lock()
            if self.suruyor.contains(oyun) { self.kilit.unlock(); return }
            self.suruyor.insert(oyun)
            let istek = NSBundleResourceRequest(tags: ["oyun_" + oyun])
            self.istekler[oyun] = istek
            self.kilit.unlock()
            var son = -1
            let izleyici = istek.progress.observe(\.fractionCompleted) { p, _ in
                let y = min(99, Int(p.fractionCompleted * 100))
                if y != son { son = y; self.bildir?(oyun, false, y, "") }
            }
            self.kilit.lock(); self.izleyiciler[oyun] = izleyici; self.kilit.unlock()
            istek.beginAccessingResources { hata in
                if hata == nil { self.yerlestir(oyun, istek) }
                self.kilit.lock()
                self.izleyiciler[oyun] = nil
                self.suruyor.remove(oyun)
                if hata != nil { self.istekler[oyun] = nil }
                self.kilit.unlock()
                if self.hazir(oyun) { self.bildir?(oyun, true, 100, ""); return }
                self.bildir?(oyun, false, 0, Self.neden(hata))
            }
        }
    }

    private static func neden(_ hata: Error?) -> String {
        guard let h = hata as NSError? else { return "hata" }
        if h.domain == NSURLErrorDomain { return "internet" }
        if h.domain == NSCocoaErrorDomain {
            if h.code == NSBundleOnDemandResourceOutOfSpaceError || h.code == NSBundleOnDemandResourceExceededMaximumSizeError { return "yer" }
        }
        return h.underlyingErrors.contains { ($0 as NSError).domain == NSURLErrorDomain } ? "internet" : "hata"
    }
}

/// Capacitor'ın dosya yolu bulucusu: inen oyunun dosyası kendi yerinden, gerisi uygulamanın içinden
struct OyunYolu: Router {
    private var asil = CapacitorRouter()
    var basePath: String {
        get { asil.basePath }
        set { asil.basePath = newValue }
    }

    func route(for path: String) -> String {
        if !path.contains(".."), let inen = OyunPaketleri.ortak.dosya(path) { return inen }
        return asil.route(for: path)
    }
}

@objc(OyunPaketiPlugin)
public class OyunPaketiPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "OyunPaketiPlugin"
    public let jsName = "OyunPaketi"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "durum", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "indir", returnType: CAPPluginReturnPromise)
    ]

    public override func load() {
        OyunPaketleri.ortak.bildir = { [weak self] oyun, hazir, yuzde, neden in
            self?.notifyListeners("ilerleme", data: ["oyun": oyun, "hazir": hazir, "yuzde": yuzde, "neden": neden])
        }
    }

    private func oku(_ call: CAPPluginCall) -> String? {
        guard let oyun = call.getString("oyun"), OyunPaketleri.oyunlar.contains(oyun) else {
            call.reject("oyun bilinmiyor")
            return nil
        }
        return oyun
    }

    @objc func durum(_ call: CAPPluginCall) {
        guard let oyun = oku(call) else { return }
        OyunPaketleri.ortak.eldekiniAc(oyun) { hazir in
            call.resolve(["oyun": oyun, "hazir": hazir, "yuzde": OyunPaketleri.ortak.yuzde(oyun), "neden": ""])
        }
    }

    @objc func indir(_ call: CAPPluginCall) {
        guard let oyun = oku(call) else { return }
        OyunPaketleri.ortak.indir(oyun)
        call.resolve(["oyun": oyun, "hazir": OyunPaketleri.ortak.hazir(oyun), "yuzde": OyunPaketleri.ortak.yuzde(oyun), "neden": ""])
    }
}
