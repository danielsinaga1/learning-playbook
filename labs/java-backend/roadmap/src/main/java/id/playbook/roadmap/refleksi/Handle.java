package id.playbook.roadmap.refleksi;

import java.lang.invoke.MethodHandles;
import java.lang.invoke.VarHandle;
import java.math.BigDecimal;

public final class Handle {

    private Handle() {
    }

    public static class KonversiKurs {
        private BigDecimal kursTerakhir = new BigDecimal("16350");    // private: dibaca lewat privateLookupIn

        public BigDecimal keRupiah(BigDecimal usd) {
            return usd.multiply(kursTerakhir);
        }

        public static String kodeMataUang() {
            return "IDR";
        }
    }

    /** VarHandle: operasi atomik pada field biasa. Begini AtomicLong dan kawan-kawan bekerja di dalam. */
    public static class RekeningAtomik {
        private static final VarHandle SALDO;

        static {
            try {
                SALDO = MethodHandles.lookup().findVarHandle(RekeningAtomik.class, "saldo", long.class);
            } catch (ReflectiveOperationException e) {
                throw new ExceptionInInitializerError(e);
            }
        }

        private volatile long saldo;

        public RekeningAtomik(long saldoAwal) {
            this.saldo = saldoAwal;
        }

        public boolean debit(long nominal) {
            long lama;
            do {
                lama = (long) SALDO.getVolatile(this);
                if (lama < nominal) return false;                        // saldo tidak cukup
            } while (!SALDO.compareAndSet(this, lama, lama - nominal));  // CAS gagal = ada yang mendahului: ulangi
            return true;
        }

        public long saldo() {
            return saldo;
        }
    }
}
