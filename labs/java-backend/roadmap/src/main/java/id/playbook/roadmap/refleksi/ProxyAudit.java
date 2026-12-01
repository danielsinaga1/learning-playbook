package id.playbook.roadmap.refleksi;

import java.lang.reflect.InvocationHandler;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.Arrays;
import java.util.List;

/** Dynamic proxy JDK: membuat objek yang mengimplementasikan interface saat runtime. Inilah inti AOP berbasis proxy. */
public final class ProxyAudit {

    private ProxyAudit() {
    }

    @SuppressWarnings("unchecked")
    public static <T> T bungkus(Class<T> antarmuka, T target, List<String> log) {
        InvocationHandler handler = (proxy, method, args) -> {
            Method asli = target.getClass().getMethod(method.getName(), method.getParameterTypes());
            Anotasi.Audit audit = asli.getAnnotation(Anotasi.Audit.class);   // anotasi ada di implementasi
            String label = audit == null ? method.getName() : audit.aksi();
            log.add("mulai " + label + " " + Arrays.toString(args));
            try {
                Object hasil = method.invoke(target, args);
                log.add("selesai " + label);
                return hasil;
            } catch (InvocationTargetException e) {
                log.add("gagal " + label + ": " + e.getCause().getMessage());
                throw e.getCause();          // lempar exception ASLI, bukan pembungkus dari refleksi
            }
        };
        return (T) Proxy.newProxyInstance(antarmuka.getClassLoader(), new Class<?>[]{antarmuka}, handler);
    }

    /** Versi salah: membiarkan InvocationTargetException keluar dari handler. */
    @SuppressWarnings("unchecked")
    public static <T> T bungkusSalah(Class<T> antarmuka, T target) {
        InvocationHandler handler = (proxy, method, args) -> method.invoke(target, args);
        return (T) Proxy.newProxyInstance(antarmuka.getClassLoader(), new Class<?>[]{antarmuka}, handler);
    }
}
