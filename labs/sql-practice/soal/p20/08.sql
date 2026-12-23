WITH aktif AS (                              -- satu baris per nasabah per bulan aktif (aktivitas sistem tidak dihitung)
  SELECT DISTINCT n.cif, DATE_TRUNC('month', n.bergabung)::date AS kohort,
         (EXTRACT(YEAR FROM m.waktu) * 12 + EXTRACT(MONTH FROM m.waktu)
          - EXTRACT(YEAR FROM n.bergabung) * 12 - EXTRACT(MONTH FROM n.bergabung))::int AS bulan_ke
  FROM nasabah n
  JOIN rekening r USING (cif)
  JOIN mutasi m   USING (no_rek)
  WHERE m.kanal <> 'SISTEM'
), ukuran AS (                               -- penyebut dari tabel nasabah: yang tidak pernah aktif tetap dihitung
  SELECT DATE_TRUNC('month', bergabung)::date AS kohort, COUNT(*) AS nasabah
  FROM nasabah
  GROUP BY 1
)
SELECT TO_CHAR(u.kohort, 'YYYY-MM') AS kohort, u.nasabah,
       COUNT(a.cif) FILTER (WHERE bulan_ke = 0) * 100 / u.nasabah AS m0_persen,
       COUNT(a.cif) FILTER (WHERE bulan_ke = 1) * 100 / u.nasabah AS m1_persen,
       COUNT(a.cif) FILTER (WHERE bulan_ke = 2) * 100 / u.nasabah AS m2_persen
FROM ukuran u
LEFT JOIN aktif a USING (kohort)
GROUP BY u.kohort, u.nasabah
ORDER BY u.kohort;
