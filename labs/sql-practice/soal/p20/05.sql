-- Dormant per 30 September 2026: 180 hari tanpa aktivitas NASABAH (biaya dan bunga dari sistem tidak dihitung)
SELECT r.no_rek, n.nama,
       MAX(m.waktu)::date                          AS aktivitas_nasabah,
       DATE '2026-09-30' - COALESCE(MAX(m.waktu)::date, r.dibuka) AS hari_diam
FROM rekening r
JOIN nasabah n USING (cif)
LEFT JOIN mutasi m ON m.no_rek = r.no_rek AND m.kanal <> 'SISTEM'   -- syarat di ON, bukan di WHERE
GROUP BY r.no_rek, n.nama, r.dibuka
HAVING DATE '2026-09-30' - COALESCE(MAX(m.waktu)::date, r.dibuka) >= 180
   AND r.dibuka <= DATE '2026-09-30' - 180                           -- rekening baru tidak ikut
ORDER BY hari_diam DESC;
