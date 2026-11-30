from decimal import ROUND_HALF_UP, Decimal

d = Decimal
print(0.1 + 0.2 == 0.3, d("0.1") + d("0.2") == d("0.3"))
print(d(0.1) == d("0.1"))
print(d("2.675").quantize(d("0.01"), rounding=ROUND_HALF_UP))
