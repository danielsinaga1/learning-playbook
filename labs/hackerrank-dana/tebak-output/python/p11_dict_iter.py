saldo = {"a": 1, "b": 0}
try:
    for k in saldo:
        if saldo[k] == 0:
            del saldo[k]
except RuntimeError:
    print("RuntimeError")
print(saldo)
