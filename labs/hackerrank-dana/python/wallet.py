"""Soal wallet Phase 1 -> Phase 2 dalam Python (aturan dan urutan validasi sama dengan versi Java)."""
import sys


class Wallet:
    def __init__(self):
        self.balances = {}   # Phase 1: state inti
        self.tx_request = {}  # Phase 2: txId -> detail request pertama
        self.tx_result = {}   # Phase 2: txId -> hasil pertama
        self.total_out = {}   # Phase 2: user -> total transfer keluar

    def create(self, user):
        if user in self.balances:
            return "ERROR user exists"
        self.balances[user] = 0
        return "OK"

    def top_up(self, user, amount):
        if user not in self.balances:
            return "ERROR user not found"
        if amount <= 0:
            return "ERROR invalid amount"
        self.balances[user] += amount
        return str(self.balances[user])

    def balance(self, user):
        if user not in self.balances:
            return "ERROR user not found"
        return str(self.balances[user])

    # Phase 2: pembungkus idempotent di atas transfer Phase 1
    def transfer(self, tx_id, src, dst, amount):
        request = (src, dst, amount)
        if tx_id in self.tx_request:
            if self.tx_request[tx_id] == request:
                return self.tx_result[tx_id]
            return "ERROR inconsistent request"
        result = self._do_transfer(src, dst, amount)
        self.tx_request[tx_id] = request
        self.tx_result[tx_id] = result
        if result == "OK":
            self.total_out[src] = self.total_out.get(src, 0) + amount
        return result

    # Phase 1: aturan transfer, urutan validasi jelas
    def _do_transfer(self, src, dst, amount):
        if src not in self.balances or dst not in self.balances:
            return "ERROR user not found"
        if src == dst:
            return "ERROR same account"
        if amount <= 0:
            return "ERROR invalid amount"
        if self.balances[src] < amount:
            return "ERROR insufficient balance"
        self.balances[src] -= amount
        self.balances[dst] += amount
        return "OK"

    # Phase 2: n user dengan transfer keluar terbesar, seri -> nama
    def top(self, n):
        if not self.total_out or n <= 0:
            return "EMPTY"
        urut = sorted(self.total_out.items(), key=lambda kv: (-kv[1], kv[0]))
        return ", ".join(f"{user}({total})" for user, total in urut[:n])


def proses(lines):
    w = Wallet()
    out = []
    for line in lines:
        p = line.split()
        if not p:
            continue
        try:
            cmd = p[0]
            if cmd == "CREATE":
                res = w.create(p[1])
            elif cmd == "TOPUP":
                res = w.top_up(p[1], int(p[2]))
            elif cmd == "TRANSFER":
                res = w.transfer(p[1], p[2], p[3], int(p[4]))
            elif cmd == "BALANCE":
                res = w.balance(p[1])
            elif cmd == "TOP":
                res = w.top(int(p[1]))
            else:
                res = "ERROR unknown command"
        except (IndexError, ValueError):
            res = "ERROR invalid input"
        out.append(res)
    return out


if __name__ == "__main__":
    sys.stdout.write("".join(r + "\n" for r in proses(sys.stdin)))
