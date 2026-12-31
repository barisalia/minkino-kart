package com.minkino.app;

import android.content.Context;
import android.net.Uri;
import android.webkit.MimeTypeMap;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.assetpacks.AssetPackLocation;
import com.google.android.play.core.assetpacks.AssetPackManager;
import com.google.android.play.core.assetpacks.AssetPackManagerFactory;
import com.google.android.play.core.assetpacks.AssetPackState;
import com.google.android.play.core.assetpacks.AssetPackStateUpdateListener;
import com.google.android.play.core.assetpacks.model.AssetPackErrorCode;
import com.google.android.play.core.assetpacks.model.AssetPackStatus;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/**
 * Arkadan inen oyunlar (Minik Dostlarım, Minik Şef, Minik Doktor): Google Play kurulumdan hemen sonra indirir.
 * JS (src/kabuk/oyun-paketi.ts): durum({oyun}), indir({oyun, izin}); olay 'ilerleme' {oyun, hazir, yuzde, neden}.
 * neden: '' | 'internet' | 'yer' | 'wifi' | 'hata'
 */
@CapacitorPlugin(name = "OyunPaketi")
public class OyunPaketiPlugin extends Plugin {

    private static final String[] OYUNLAR = { "pati", "sef", "doktor" };
    private AssetPackManager yonetici;
    private final AssetPackStateUpdateListener dinleyici = (durum) -> {
        if (durum.name().startsWith("oyun_")) notifyListeners("ilerleme", cevir(durum));
    };

    @Override
    public void load() {
        yonetici = AssetPackManagerFactory.getInstance(getContext().getApplicationContext());
        yonetici.registerListener(dinleyici);
    }

    @Override
    protected void handleOnDestroy() {
        if (yonetici != null) yonetici.unregisterListener(dinleyici);
    }

    private static JSObject sonuc(String oyun, boolean hazir, int yuzde, String neden) {
        return new JSObject().put("oyun", oyun).put("hazir", hazir).put("yuzde", yuzde).put("neden", neden);
    }

    private JSObject cevir(AssetPackState d) {
        String oyun = d.name().substring("oyun_".length());
        long toplam = d.totalBytesToDownload();
        int yuzde = toplam > 0 ? (int) Math.min(99, (d.bytesDownloaded() * 100) / toplam) : 0;
        switch (d.status()) {
            case AssetPackStatus.COMPLETED:
                return sonuc(oyun, yonetici.getPackLocation(d.name()) != null, 100, "");
            case AssetPackStatus.TRANSFERRING:
                return sonuc(oyun, false, 99, "");
            case AssetPackStatus.WAITING_FOR_WIFI:
            case AssetPackStatus.REQUIRES_USER_CONFIRMATION:
                return sonuc(oyun, false, yuzde, "wifi");
            case AssetPackStatus.FAILED:
            case AssetPackStatus.CANCELED:
                return sonuc(oyun, false, yuzde, neden(d.errorCode()));
            default:
                return sonuc(oyun, false, yuzde, "");
        }
    }

    private static String neden(int kod) {
        if (kod == AssetPackErrorCode.NETWORK_ERROR) return "internet";
        if (kod == AssetPackErrorCode.INSUFFICIENT_STORAGE) return "yer";
        return "hata";
    }

    private String oku(PluginCall call) {
        String oyun = call.getString("oyun", "");
        for (String o : OYUNLAR) if (o.equals(oyun)) return oyun;
        call.reject("oyun bilinmiyor");
        return null;
    }

    @PluginMethod
    public void durum(PluginCall call) {
        String oyun = oku(call);
        if (oyun == null) return;
        String ad = "oyun_" + oyun;
        if (yonetici.getPackLocation(ad) != null) {
            call.resolve(sonuc(oyun, true, 100, ""));
            return;
        }
        yonetici
            .getPackStates(Collections.singletonList(ad))
            .addOnSuccessListener((d) -> {
                AssetPackState s = d.packStates().get(ad);
                call.resolve(s == null ? sonuc(oyun, false, 0, "hata") : cevir(s));
            })
            .addOnFailureListener((e) -> call.resolve(sonuc(oyun, false, 0, "internet")));
    }

    @PluginMethod
    public void indir(PluginCall call) {
        String oyun = oku(call);
        if (oyun == null) return;
        String ad = "oyun_" + oyun;
        if (Boolean.TRUE.equals(call.getBoolean("izin", false))) {
            // Mobil internetle indirme sorusunu Google'ın kendi penceresi sorar
            getActivity().runOnUiThread(() -> yonetici.showConfirmationDialog(getActivity()));
        }
        yonetici
            .fetch(Collections.singletonList(ad))
            .addOnSuccessListener((d) -> {
                AssetPackState s = d.packStates().get(ad);
                call.resolve(s == null ? sonuc(oyun, false, 0, "") : cevir(s));
            })
            .addOnFailureListener((e) -> call.resolve(sonuc(oyun, false, 0, "internet")));
    }

    // ---------------------------------------------------------------- inen dosyayı oyuna verme

    /** Sayfanın istediği dosya inmiş bir pakette varsa oradan verir; yoksa null (dosya uygulamanın içindedir). */
    static WebResourceResponse dosya(Context baglam, WebResourceRequest istek) {
        Uri adres = istek.getUrl();
        String yol = adres.getPath();
        if (!"localhost".equals(adres.getHost()) || yol == null || yol.contains("..") || !yol.matches(".*\\.(webp|png|jpe?g|mp3|m4a|ogg|wav|mp4|webm)$")) return null;
        AssetPackManager y = AssetPackManagerFactory.getInstance(baglam.getApplicationContext());
        for (String oyun : OYUNLAR) {
            AssetPackLocation yer = y.getPackLocation("oyun_" + oyun);
            if (yer == null || yer.assetsPath() == null) continue;
            File f = new File(yer.assetsPath(), "public" + yol);
            if (!f.isFile()) continue;
            try {
                Map<String, String> bas = new HashMap<>();
                bas.put("Cache-Control", "no-cache");
                String uzanti = yol.substring(yol.lastIndexOf('.') + 1).toLowerCase();
                String tur = MimeTypeMap.getSingleton().getMimeTypeFromExtension(uzanti);
                if (tur == null) tur = "webp".equals(uzanti) ? "image/webp" : "application/octet-stream";
                String aralik = istek.getRequestHeaders().get("Range");
                if (aralik == null) aralik = istek.getRequestHeaders().get("range");
                int kod = 200;
                if (aralik != null && aralik.matches("bytes=\\d+-\\d*")) {
                    // Capacitor'ın kendi sunucusuyla aynı: akış baştan verilir, atlamayı WebView yapar
                    String[] p = aralik.substring(6).split("-");
                    long boy = f.length();
                    long son = p.length > 1 ? Math.min(Long.parseLong(p[1]), boy - 1) : boy - 1;
                    bas.put("Accept-Ranges", "bytes");
                    bas.put("Content-Range", "bytes " + p[0] + "-" + son + "/" + boy);
                    kod = 206;
                }
                return new WebResourceResponse(tur, null, kod, kod == 206 ? "Partial Content" : "OK", bas, new FileInputStream(f));
            } catch (IOException e) {
                return null;
            }
        }
        return null;
    }
}
