WITH RECURSIVE p AS (
  SELECT id, pokok, tenor_bulan, cair, bunga_tahunan / 12 AS r,
         ROUND(pokok * (bunga_tahunan / 12) / (1 - POWER(1 + bunga_tahunan / 12, -tenor_bulan)), 0) AS angsuran
  FROM pinjaman
  WHERE id = 1
), jadwal AS (
  SELECT 0 AS ke, cair AS jatuh_tempo, 0::numeric AS bunga, 0::numeric AS bayar_pokok, pokok::numeric AS sisa
  FROM p
  UNION ALL
  SELECT j.ke + 1,
         (p.cair + (j.ke + 1) * INTERVAL '1 month')::date,          -- selalu dari tanggal cair, bukan dari baris sebelumnya
         ROUND(j.sisa * p.r, 0),
         h.bayar_pokok,
         j.sisa - h.bayar_pokok
  FROM jadwal j
  CROSS JOIN p
  CROSS JOIN LATERAL (
    SELECT CASE WHEN j.ke + 1 = p.tenor_bulan THEN j.sisa           -- angsuran terakhir melunasi sisa pembulatan
                ELSE p.angsuran - ROUND(j.sisa * p.r, 0) END AS bayar_pokok
  ) h
  WHERE j.ke < p.tenor_bulan
)
SELECT ke, jatuh_tempo, ROUND(bunga + bayar_pokok, 0) AS angsuran, bunga,
       ROUND(bayar_pokok, 0) AS bayar_pokok, ROUND(sisa, 0) AS sisa
FROM jadwal
WHERE ke > 0
ORDER BY ke;
