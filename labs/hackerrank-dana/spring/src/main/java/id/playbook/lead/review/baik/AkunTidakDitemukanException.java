package id.playbook.lead.review.baik;

public class AkunTidakDitemukanException extends RuntimeException {

    public AkunTidakDitemukanException(String akun) {
        super("Akun tidak ditemukan: " + akun);
    }
}
