package id.playbook.roadmap.jvm;

import java.net.URL;
import java.net.URLClassLoader;

/** Jalankan: java -cp target/classes id.playbook.roadmap.jvm.DemoDuaLoader */
public class DemoDuaLoader {

    public static void main(String[] args) throws Exception {
        URL lokasi = KelasContoh.Plugin.class.getProtectionDomain().getCodeSource().getLocation();
        try (URLClassLoader terpisah = new URLClassLoader(new URL[]{lokasi}, null)) {
            Object plugin = terpisah.loadClass(KelasContoh.Plugin.class.getName()).getDeclaredConstructor().newInstance();
            KelasContoh.Plugin p = (KelasContoh.Plugin) plugin;     // nama class sama, loader berbeda
            System.out.println(p.nama());
        }
    }
}
