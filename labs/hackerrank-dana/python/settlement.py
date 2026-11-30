"""Soal simulasi: pembayaran merchant & settlement (Phase 1) + idempotency & refund parsial (Phase 2)."""
import sys


class Idempoten:
    """Phase 2: satu pembungkus idempotent untuk PAY dan REFUND."""

    def __init__(self):
        self.detail = {}
        self.hasil = {}

    def jalankan(self, id_, detail_baru, proses):
        if id_ in self.detail:
            if self.detail[id_] == detail_baru:
                return self.hasil[id_]
            return "ERROR inconsistent request"
        h = proses()
        self.detail[id_] = detail_baru
        self.hasil[id_] = h
        return h


class Gateway:
    def __init__(self):
        self.saldo = {}         # user -> saldo
        self.mdr_bps = {}       # merchant -> fee (basis point)
        self.belum_settle = {}  # merchant -> dana belum disettle
        self.sukses = {}        # payId -> [user, merchant, amount, direfund]
        self.idem_pay = Idempoten()
        self.idem_refund = Idempoten()

    def user(self, user, awal):
        if user in self.saldo:
            return "ERROR user exists"
        if awal < 0:
            return "ERROR invalid amount"
        self.saldo[user] = awal
        return "OK"

    def merchant(self, merchant, bps):
        if merchant in self.mdr_bps:
            return "ERROR merchant exists"
        if bps < 0 or bps > 10_000:
            return "ERROR invalid fee"
        self.mdr_bps[merchant] = bps
        return "OK"

    def pay(self, pay_id, user, merchant, amount):
        return self.idem_pay.jalankan(pay_id, (user, merchant, amount),
                                      lambda: self._do_pay(pay_id, user, merchant, amount))

    def _do_pay(self, pay_id, user, merchant, amount):
        if user not in self.saldo:
            return "ERROR user not found"
        if merchant not in self.mdr_bps:
            return "ERROR merchant not found"
        if amount <= 0:
            return "ERROR invalid amount"
        if self.saldo[user] < amount:
            return "ERROR insufficient balance"
        fee = (amount * self.mdr_bps[merchant] + 5_000) // 10_000  # half-up ke rupiah
        self.saldo[user] -= amount
        self.belum_settle[merchant] = self.belum_settle.get(merchant, 0) + amount - fee
        self.sukses[pay_id] = [user, merchant, amount, 0]
        return f"OK {fee}"

    def refund(self, refund_id, pay_id, amount):
        return self.idem_refund.jalankan(refund_id, (pay_id, amount), lambda: self._do_refund(pay_id, amount))

    def _do_refund(self, pay_id, amount):
        p = self.sukses.get(pay_id)
        if p is None:
            return "ERROR payment not found"
        if amount <= 0:
            return "ERROR invalid amount"
        user, merchant, total, direfund = p
        if amount > total - direfund:
            return "ERROR refund exceeds payment"
        p[3] += amount
        self.saldo[user] += amount
        self.belum_settle[merchant] = self.belum_settle.get(merchant, 0) - amount
        return f"OK {total - p[3]}"

    def settle(self, merchant):
        if merchant not in self.mdr_bps:
            return "ERROR merchant not found"
        return str(self.belum_settle.pop(merchant, 0))

    def balance(self, user):
        if user not in self.saldo:
            return "ERROR user not found"
        return str(self.saldo[user])


def proses(lines):
    g = Gateway()
    out = []
    for line in lines:
        p = line.split()
        if not p:
            continue
        try:
            cmd = p[0]
            if cmd == "USER":
                res = g.user(p[1], int(p[2]))
            elif cmd == "MERCHANT":
                res = g.merchant(p[1], int(p[2]))
            elif cmd == "PAY":
                res = g.pay(p[1], p[2], p[3], int(p[4]))
            elif cmd == "REFUND":
                res = g.refund(p[1], p[2], int(p[3]))
            elif cmd == "SETTLE":
                res = g.settle(p[1])
            elif cmd == "BALANCE":
                res = g.balance(p[1])
            else:
                res = "ERROR unknown command"
        except (IndexError, ValueError):
            res = "ERROR invalid input"
        out.append(res)
    return out


if __name__ == "__main__":
    sys.stdout.write("".join(r + "\n" for r in proses(sys.stdin)))
