# Wallet API (latihan format project back-end)

Lengkapi REST API dompet digital dengan Spring Boot. Nilai dihitung dari hidden test;
setiap test yang lulus menambah skor. Nominal dalam rupiah (bilangan bulat).
Semua error dikembalikan sebagai JSON {"error": "<KODE>"}.

POST /api/wallets                    body {"owner": "Sari"}
  201 + header Location, body {"id": 1, "owner": "Sari", "balance": 0}
  400 VALIDATION_FAILED bila owner kosong

GET /api/wallets/{id}
  200 {"id", "owner", "balance"}  |  404 WALLET_NOT_FOUND

POST /api/wallets/{id}/topup         body {"amount": 50000}
  200 wallet terbaru
  400 VALIDATION_FAILED bila amount kosong, <= 0, bukan angka, atau JSON rusak
  404 WALLET_NOT_FOUND

POST /api/transfers                  header Idempotency-Key (wajib)
                                     body {"fromId": 1, "toId": 2, "amount": 10000}
  201 {"transferId": "TRF-000001", "fromId", "toId", "amount", "status": "SUCCESS"}
  400 IDEMPOTENCY_KEY_REQUIRED bila header tidak ada
  400 VALIDATION_FAILED bila body tidak valid atau fromId == toId
  404 WALLET_NOT_FOUND
  422 INSUFFICIENT_BALANCE (saldo tidak berubah; key boleh dipakai lagi)
  Key yang sama + body yang sama: kembalikan respons pertama apa adanya
    (status 201, header Idempotent-Replayed: true), tanpa debit ulang.
  Key yang sama + body berbeda: 409 IDEMPOTENCY_KEY_REUSED

GET /api/wallets/{id}/transactions?page=0&size=20
  200 {"page", "size", "total", "data": [{"type", "amount", "balanceAfter"}]}
  type: TOPUP | TRANSFER_OUT | TRANSFER_IN, urut terbaru lebih dulu
  400 VALIDATION_FAILED bila page < 0 atau size di luar 1..100

Request bisa datang bersamaan dari banyak thread: total saldo semua wallet
tidak boleh berubah karena transfer.
