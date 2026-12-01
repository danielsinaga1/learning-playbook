package id.playbook.roadmap.refleksi;

import java.math.BigDecimal;

/** Class domain untuk lab refleksi (data fiktif). */
public final class Domain {

    private Domain() {
    }

    @Anotasi.Domain("nasabah")
    @Anotasi.JejakBuild
    public static class DataNasabah {
        private static final String SUMBER = "core";       // static: dilewati penyamar
        private final String nama;
        @Anotasi.Sensitif
        private final String nik;
        @Anotasi.Sensitif(tampil = 2)
        private final String noPonsel;

        public DataNasabah(String nama, String nik, String noPonsel) {
            this.nama = nama;
            this.nik = nik;
            this.noPonsel = noPonsel;
        }
    }

    public static class NasabahPrioritas extends DataNasabah {   // mewarisi @Domain karena @Inherited
        public NasabahPrioritas(String nama, String nik, String noPonsel) {
            super(nama, nik, noPonsel);
        }
    }

    public interface LayananTransfer {
        String transfer(String dari, String ke, BigDecimal nominal);

        BigDecimal saldo(String rekening) throws java.io.IOException;
    }

    public static class LayananTransferBank implements LayananTransfer {
        @Override
        @Anotasi.Audit(aksi = "TRANSFER")
        public String transfer(String dari, String ke, BigDecimal nominal) {
            if (nominal.signum() <= 0) throw new IllegalArgumentException("nominal harus positif");
            return "TRX-" + dari.substring(6) + "-" + ke.substring(6);
        }

        @Override
        @Anotasi.Jadwal("08:00")
        @Anotasi.Jadwal("16:00")
        public BigDecimal saldo(String rekening) throws java.io.IOException {
            if (rekening.startsWith("0")) throw new java.io.IOException("core banking tidak merespons");
            return new BigDecimal("1500000");
        }

        @Deprecated(since = "2.0", forRemoval = true)
        public String transferLama(String dari, String ke) {
            return "pakai transfer(dari, ke, nominal)";
        }
    }
}
