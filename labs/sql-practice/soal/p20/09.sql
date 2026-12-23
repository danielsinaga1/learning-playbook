CREATE TABLE permintaan_transfer (
  kunci_idempotensi TEXT PRIMARY KEY, dari TEXT NOT NULL, ke TEXT NOT NULL, nominal NUMERIC(14, 2) NOT NULL
);

-- Kiriman pertama: permintaan dicatat dan kedua saldo berubah dalam satu statement
WITH baru AS (
  INSERT INTO permintaan_transfer VALUES ('TRX-9001', 'R-001', 'R-002', 500000)
  ON CONFLICT (kunci_idempotensi) DO NOTHING
  RETURNING dari, ke, nominal
), gerak AS (
  SELECT dari AS no_rek, -nominal AS delta FROM baru
  UNION ALL
  SELECT ke, nominal FROM baru
)
UPDATE rekening r SET saldo = r.saldo + g.delta
FROM gerak g
WHERE r.no_rek = g.no_rek
RETURNING r.no_rek, g.delta, r.saldo;

-- Aplikasi mengulang karena timeout: kunci sama, tidak ada baris yang berubah
WITH baru AS (
  INSERT INTO permintaan_transfer VALUES ('TRX-9001', 'R-001', 'R-002', 500000)
  ON CONFLICT (kunci_idempotensi) DO NOTHING
  RETURNING dari, ke, nominal
), gerak AS (
  SELECT dari AS no_rek, -nominal AS delta FROM baru
  UNION ALL
  SELECT ke, nominal FROM baru
)
UPDATE rekening r SET saldo = r.saldo + g.delta
FROM gerak g
WHERE r.no_rek = g.no_rek
RETURNING r.no_rek, g.delta, r.saldo;

SELECT no_rek, saldo FROM rekening WHERE no_rek IN ('R-001', 'R-002') ORDER BY no_rek;
