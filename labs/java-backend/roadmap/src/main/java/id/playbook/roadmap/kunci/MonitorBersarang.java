package id.playbook.roadmap.kunci;

/**
 * Nested monitor lockout. wait() hanya melepas monitor objek yang di-wait (dalam),
 * sedangkan monitor luar tetap dipegang, sehingga thread yang hendak memberi sinyal tertahan di pintu luar.
 */
public final class MonitorBersarang {

    private final Object luar = new Object();
    private final Object dalam = new Object();
    private String notifikasi;

    public String ambil() throws InterruptedException {
        synchronized (luar) {
            synchronized (dalam) {
                while (notifikasi == null) {
                    dalam.wait();           // melepas 'dalam', tetapi 'luar' tetap dipegang
                }
                String hasil = notifikasi;
                notifikasi = null;
                return hasil;
            }
        }
    }

    public void kirim(String isi) {
        synchronized (luar) {               // tertahan di sini selama penerima menunggu sambil memegang 'luar'
            synchronized (dalam) {
                notifikasi = isi;
                dalam.notifyAll();
            }
        }
    }
}
